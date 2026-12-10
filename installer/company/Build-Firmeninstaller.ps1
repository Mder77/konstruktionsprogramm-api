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
$msi = Join-Path $installerDir "Konstruktionsprogramm-$Version.msi"
$bundle = Join-Path $installerDir "Konstruktionsprogramm-Setup-$Version.exe"

function Require-Command([string]$Name) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "Das Buildwerkzeug '$Name' wurde nicht gefunden. Verwenden Sie den signierten Windows-Buildrechner mit .NET 8 SDK und WiX Toolset v4."
  }
}

Require-Command "dotnet"
Require-Command "wix"

New-Item -ItemType Directory -Force -Path $publishDir, $installerDir | Out-Null
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $publishDir\*, $installerDir\*

& dotnet restore $desktopProject
if ($LASTEXITCODE -ne 0) { throw "dotnet restore fehlgeschlagen." }
& dotnet publish $desktopProject -c $Configuration -r $Runtime --self-contained true -p:PublishSingleFile=false -p:Version=$Version -o $publishDir
if ($LASTEXITCODE -ne 0) { throw "dotnet publish fehlgeschlagen." }

& wix build (Join-Path $PSScriptRoot "Product.wxs") -arch x64 -d PublishDir=$publishDir -d ProductVersion=$Version -o $msi
if ($LASTEXITCODE -ne 0) { throw "WiX-MSI-Build fehlgeschlagen." }

& wix build (Join-Path $PSScriptRoot "Bundle.wxs") -arch x64 -ext WixToolset.Bal.wixext -d ProductMsi=$msi -d ProductVersion=$Version -o $bundle
if ($LASTEXITCODE -ne 0) { throw "WiX-Bootstrapper-Build fehlgeschlagen." }

if (-not (Test-Path $bundle)) { throw "Das Firmeninstaller-EXE wurde nicht erzeugt." }
Get-FileHash $bundle -Algorithm SHA256 | Format-List
Write-Host "Firmeninstaller erzeugt: $bundle"
Write-Host "Vor Veröffentlichung erforderlich: Windows-Smoke-Test, Signatur, Lizenzprüfung und IT-Abnahme."
