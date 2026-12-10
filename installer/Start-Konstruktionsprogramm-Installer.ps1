param(
  [string]$PackageRoot,
  [string]$InstallRoot
)

$ErrorActionPreference = "Stop"
$errorLog = Join-Path ([Environment]::GetFolderPath("LocalApplicationData")) "Konstruktionsprogramm\installer-start.log"

try {
  $target = Join-Path $PackageRoot "Install-Konstruktionsprogramm.ps1"
  if (-not (Test-Path -LiteralPath $target -PathType Leaf)) {
    throw "Die interne Installationsdatei wurde nicht gefunden."
  }
  & powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -STA -File $target -PackageRoot $PackageRoot -InstallRoot $InstallRoot
  if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) {
    throw "Der Installationsprozess wurde mit dem Fehlercode $LASTEXITCODE beendet."
  }
} catch {
  $message = $_.Exception.Message
  try {
    $folder = Split-Path -Parent $errorLog
    New-Item -ItemType Directory -Force -Path $folder | Out-Null
    Add-Content -LiteralPath $errorLog -Value "$(Get-Date -Format o) FEHLER: $message"
  } catch { }
  try {
    Add-Type -AssemblyName PresentationFramework -ErrorAction Stop
    [System.Windows.MessageBox]::Show(
      "Die Installation konnte nicht gestartet werden.`n`n$message`n`nDetails: $errorLog",
      "Konstruktionsprogramm – Installationsfehler",
      [System.Windows.MessageBoxButton]::OK,
      [System.Windows.MessageBoxImage]::Error
    ) | Out-Null
  } catch {
    # Der Prozess bleibt verborgen; der Fehler steht dann im lokalen Startprotokoll.
  }
  exit 1
}
