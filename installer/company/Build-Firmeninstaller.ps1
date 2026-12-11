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

function XmlEscape([string]$Value) {
  return [System.Security.SecurityElement]::Escape($Value)
}

$files = @(Get-ChildItem -LiteralPath $publishDir -File -Recurse | Sort-Object FullName)
if ($files.Count -eq 0) { throw "Die veröffentlichte Desktop-Anwendung enthält keine Dateien." }

$wix = New-Object System.Text.StringBuilder
[void]$wix.AppendLine('<?xml version="1.0" encoding="utf-8"?>')
[void]$wix.AppendLine('<Wix xmlns="http://wixtoolset.org/schemas/v4/wxs">')
[void]$wix.AppendLine('  <Fragment>')
[void]$wix.AppendLine('    <ComponentGroup Id="ApplicationFiles" Directory="INSTALLFOLDER">')
$index = 0
$md5 = [System.Security.Cryptography.MD5]::Create()
foreach ($file in $files) {
  $index++
  $componentId = "cmp$index"
  $fileId = "fil$index"
  $source = XmlEscape $file.FullName
  $relativePath = [System.IO.Path]::GetRelativePath($publishDir, $file.FullName).Replace('\', '/')
  $guidBytes = $md5.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($relativePath))
  $componentGuid = ([System.Guid]::new($guidBytes)).ToString().ToUpperInvariant()
  [void]$wix.AppendLine(('      <Component Id="{0}" Guid="{1}">' -f $componentId, $componentGuid))
  [void]$wix.AppendLine(('        <File Id="{0}" Source="{1}" />' -f $fileId, $source))
  [void]$wix.AppendLine('      </Component>')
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
