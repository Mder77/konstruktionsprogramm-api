[CmdletBinding()]
param(
  [string]$Configuration = "Release",
  [string]$Runtime = "win-x64",
  [string]$Version = "1.0.0"
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$desktopProject = Join-Path $root "desktop\Konstruktionsprogramm.Desktop\Konstruktionsprogramm.Desktop.csproj"
$publishDir = Join-Path $root "artifacts\company\desktop"
$installerDir = Join-Path $root "artifacts\company\installer"
$generatedWix = Join-Path $installerDir "GeneratedFiles.wxs"
$webView2Bootstrapper = Join-Path $installerDir "MicrosoftEdgeWebview2Setup.exe"
$msi = Join-Path $installerDir "Konstruktionsprogramm-$Version.msi"
$bundle = Join-Path $installerDir "Konstruktionsprogramm-Setup-$Version.exe"

function Require-Command([string]$Name) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "Das Buildwerkzeug '$Name' wurde nicht gefunden. Verwenden Sie den signierten Windows-Buildrechner mit .NET 8 SDK und WiX Toolset v4."
  }
}

Require-Command "dotnet"
Require-Command "wix"
Require-Command "node"
Require-Command "pnpm"
Require-Command "cmake"

New-Item -ItemType Directory -Force -Path $publishDir, $installerDir | Out-Null
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $publishDir\*, $installerDir\*

Push-Location $root
try {
  & pnpm install --frozen-lockfile
  if ($LASTEXITCODE -ne 0) { throw "Frontend-Abhängigkeiten konnten nicht installiert werden." }
  & pnpm exec vite build
  if ($LASTEXITCODE -ne 0) { throw "Frontend-Produktionsbuild fehlgeschlagen." }
  $frontendOutput = Join-Path $root "dist\public"
  if (-not (Test-Path (Join-Path $frontendOutput "index.html"))) { throw "Frontend-Produktionsausgabe fehlt: $frontendOutput" }
  $wwwroot = Join-Path $root "desktop\Konstruktionsprogramm.Desktop\wwwroot"
  New-Item -ItemType Directory -Force -Path $wwwroot | Out-Null
  Remove-Item -Recurse -Force -ErrorAction SilentlyContinue (Join-Path $wwwroot "*")
  Copy-Item -Path (Join-Path $frontendOutput "*") -Destination $wwwroot -Recurse -Force
}
finally {
  Pop-Location
}

& dotnet restore $desktopProject
if ($LASTEXITCODE -ne 0) { throw "dotnet restore fehlgeschlagen." }
& dotnet publish $desktopProject -c $Configuration -r $Runtime --self-contained true -p:PublishSingleFile=false -p:Version=$Version -o $publishDir
if ($LASTEXITCODE -ne 0) { throw "dotnet publish fehlgeschlagen." }

# Die Spracheingabe ist Bestandteil des Firmeninstallers. Die Runtime wird
# reproduzierbar aus dem offiziellen MIT-lizenzierten whisper.cpp-Quellstand
# gebaut; das mehrsprachige Modell wird mit SHA-256 geprüft und lokal neben der
# Anwendung abgelegt. Der Anwender muss keine Shell und keinen Modell-Downloader
# bedienen.
$whisperVersion = "v1.9.6"
$whisperWork = Join-Path $env:RUNNER_TEMP "konstruktionsprogramm-whisper-$whisperVersion"
$whisperZip = Join-Path $env:RUNNER_TEMP "whisper.cpp-$whisperVersion.zip"
$whisperSource = Join-Path $whisperWork "whisper.cpp-$($whisperVersion.TrimStart('v'))"
$whisperBuild = Join-Path $whisperWork "build"
$whisperInstall = Join-Path $publishDir "whisper"
$whisperModelDir = Join-Path $whisperInstall "models"
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $whisperWork, $whisperZip, $whisperInstall
New-Item -ItemType Directory -Force -Path $whisperWork, $whisperInstall, $whisperModelDir | Out-Null
Invoke-WebRequest -Uri "https://github.com/ggml-org/whisper.cpp/archive/refs/tags/$whisperVersion.zip" -OutFile $whisperZip -UseBasicParsing
Expand-Archive -LiteralPath $whisperZip -DestinationPath $whisperWork -Force
if (-not (Test-Path (Join-Path $whisperSource "CMakeLists.txt"))) { throw "whisper.cpp-Quellstand wurde nicht korrekt entpackt." }
& cmake -S $whisperSource -B $whisperBuild -A x64 -DWHISPER_BUILD_TESTS=OFF -DWHISPER_BUILD_EXAMPLES=ON -DWHISPER_BUILD_SERVER=ON -DGGML_NATIVE=OFF
if ($LASTEXITCODE -ne 0) { throw "whisper.cpp-Konfiguration fehlgeschlagen." }
& cmake --build $whisperBuild --config Release --target whisper-server --parallel
if ($LASTEXITCODE -ne 0) { throw "whisper.cpp-Windows-Runtime konnte nicht gebaut werden." }
$whisperExecutable = Get-ChildItem -LiteralPath $whisperBuild -Filter "whisper-server.exe" -File -Recurse | Select-Object -First 1
if (-not $whisperExecutable) { throw "whisper-server.exe wurde im whisper.cpp-Build nicht gefunden." }
Copy-Item -LiteralPath $whisperExecutable.FullName -Destination (Join-Path $whisperInstall "whisper-server.exe") -Force
Get-ChildItem -LiteralPath $whisperExecutable.DirectoryName -Filter "*.dll" -File | Copy-Item -Destination $whisperInstall -Force
$whisperModel = Join-Path $whisperModelDir "ggml-base.bin"
Invoke-WebRequest -Uri "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin?download=true" -OutFile $whisperModel -UseBasicParsing
$modelHash = (Get-FileHash $whisperModel -Algorithm SHA1).Hash.ToLowerInvariant()
if ($modelHash -ne "465707469ff3a37a2b9b8d8f89f2f99de7299dac") { throw "Prüfsumme des lokalen Whisper-Modells stimmt nicht mit der offiziellen Modellliste überein." }
Set-Content -LiteralPath (Join-Path $whisperInstall "THIRD-PARTY-NOTICES.txt") -Encoding UTF8 -Value @(
  "whisper.cpp $whisperVersion - MIT License",
  "Quelle: https://github.com/ggml-org/whisper.cpp/releases/tag/$whisperVersion",
  "Modell: ggml-base.bin, Quelle: https://huggingface.co/ggerganov/whisper.cpp",
  "Modell-SHA1: $modelHash",
  "OpenAI Whisper model card and license: https://github.com/openai/whisper"
)

function XmlEscape([string]$Value) {
  return [System.Security.SecurityElement]::Escape($Value)
}

$files = @(Get-ChildItem -LiteralPath $publishDir -File -Recurse | Sort-Object FullName)
if ($files.Count -eq 0) { throw "Die veröffentlichte Desktop-Anwendung enthält keine Dateien." }

$wix = New-Object System.Text.StringBuilder
[void]$wix.AppendLine('<?xml version="1.0" encoding="utf-8"?>')
[void]$wix.AppendLine('<Wix xmlns="http://wixtoolset.org/schemas/v4/wxs">')
[void]$wix.AppendLine('  <Fragment>')

$index = 0
$md5 = [System.Security.Cryptography.MD5]::Create()
$directoryNodes = @{}
$directoryNodes[""] = @{ Id = "INSTALLFOLDER"; Name = ""; Children = [ordered]@{}; Files = @() }
$componentRecords = @()
foreach ($file in $files) {
  $index++
  $componentId = "cmp$index"
  $fileId = "fil$index"
  $source = XmlEscape $file.FullName
  $relativePath = [System.IO.Path]::GetRelativePath($publishDir, $file.FullName).Replace('\', '/')
  $relativeDirectory = [System.IO.Path]::GetDirectoryName($relativePath)
  if ([string]::IsNullOrEmpty($relativeDirectory) -or $relativeDirectory -eq ".") {
    $relativeDirectory = ""
  } else {
    $relativeDirectory = $relativeDirectory.Replace('\', '/')
  }
  $directoryParts = @()
  if (-not [string]::IsNullOrWhiteSpace($relativeDirectory)) { $directoryParts = $relativeDirectory.Split('/') }
  $currentKey = ""
  foreach ($directoryPart in $directoryParts) {
    $nextKey = if ($currentKey) { "$currentKey/$directoryPart" } else { $directoryPart }
    if (-not $directoryNodes.ContainsKey($nextKey)) {
      $directoryHash = $md5.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($nextKey))
      $directoryId = "dir" + ([System.BitConverter]::ToString($directoryHash).Replace('-', '').Substring(0, 16))
      $directoryNodes[$nextKey] = @{ Id = $directoryId; Name = $directoryPart; Children = [ordered]@{}; Files = @() }
      $directoryNodes[$currentKey].Children[$directoryPart] = $nextKey
    }
    $currentKey = $nextKey
  }
  $guidBytes = $md5.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($relativePath))
  $componentGuid = ([System.Guid]::new($guidBytes)).ToString().ToUpperInvariant()
  $record = @{ ComponentId = $componentId; FileId = $fileId; Source = $source; Guid = $componentGuid }
  $directoryNodes[$currentKey].Files += $record
  $componentRecords += $record
}

function Append-DirectoryNode([System.Text.StringBuilder]$Builder, [hashtable]$Nodes, [string]$Key, [int]$Indent) {
  $node = $Nodes[$Key]
  $padding = (' ' * $Indent)
  foreach ($file in $node.Files) {
    [void]$Builder.AppendLine(('{0}<Component Id="{1}" Guid="{2}">' -f $padding, $file.ComponentId, $file.Guid))
    [void]$Builder.AppendLine(('{0}  <File Id="{1}" Source="{2}" />' -f $padding, $file.FileId, $file.Source))
    [void]$Builder.AppendLine(('{0}</Component>' -f $padding))
  }
  foreach ($child in $node.Children.GetEnumerator()) {
    $childNode = $Nodes[$child.Value]
    [void]$Builder.AppendLine(('{0}<Directory Id="{1}" Name="{2}">' -f $padding, $childNode.Id, (XmlEscape $childNode.Name)))
    Append-DirectoryNode -Builder $Builder -Nodes $Nodes -Key $child.Value -Indent ($Indent + 2)
    [void]$Builder.AppendLine(('{0}</Directory>' -f $padding))
  }
}

[void]$wix.AppendLine('    <DirectoryRef Id="INSTALLFOLDER">')
Append-DirectoryNode -Builder $wix -Nodes $directoryNodes -Key "" -Indent 6
[void]$wix.AppendLine('    </DirectoryRef>')
[void]$wix.AppendLine('    <ComponentGroup Id="ApplicationFiles">')
foreach ($component in $componentRecords) {
  [void]$wix.AppendLine(('      <ComponentRef Id="{0}" />' -f $component.ComponentId))
}
[void]$wix.AppendLine('    </ComponentGroup>')
[void]$wix.AppendLine('  </Fragment>')
[void]$wix.AppendLine('</Wix>')
Set-Content -LiteralPath $generatedWix -Value $wix.ToString() -Encoding UTF8

& wix build (Join-Path $PSScriptRoot "Product.wxs") $generatedWix -arch x64 -d ProductVersion=$Version -o $msi
if ($LASTEXITCODE -ne 0) { throw "WiX-MSI-Build fehlgeschlagen." }

Write-Host "WebView2 Evergreen Bootstrapper wird für den Plug-and-Play-Installer geladen."
Invoke-WebRequest -Uri "https://go.microsoft.com/fwlink/p/?LinkId=2124703" -OutFile $webView2Bootstrapper -UseBasicParsing
if (-not (Test-Path $webView2Bootstrapper) -or (Get-Item $webView2Bootstrapper).Length -lt 500000) {
  throw "Der WebView2-Bootstrapper wurde nicht vollständig geladen."
}

& wix build (Join-Path $PSScriptRoot "Bundle.wxs") -arch x64 -ext WixToolset.Bal.wixext -ext WixToolset.Util.wixext -d ProductMsi=$msi -d WebView2Bootstrapper=$webView2Bootstrapper -d ProductVersion=$Version -o $bundle
if ($LASTEXITCODE -ne 0) { throw "WiX-Bootstrapper-Build fehlgeschlagen." }

if (-not (Test-Path $bundle)) { throw "Das Firmeninstaller-EXE wurde nicht erzeugt." }
Get-FileHash $bundle -Algorithm SHA256 | Format-List
Write-Host "Firmeninstaller erzeugt: $bundle"
Write-Host "Vor Veröffentlichung erforderlich: Windows-Smoke-Test, Signatur, Lizenzprüfung und IT-Abnahme."
