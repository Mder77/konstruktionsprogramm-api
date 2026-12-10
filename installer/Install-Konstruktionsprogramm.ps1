[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$PackageRoot,
  [Parameter(Mandatory = $true)][string]$InstallRoot
)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName PresentationFramework
$log = Join-Path $InstallRoot "install.log"
New-Item -ItemType Directory -Force -Path $InstallRoot | Out-Null
function Log([string]$Message) { $line = "$(Get-Date -Format o) $Message"; Add-Content -Path $log -Value $line; }
function Show([string]$Message, [string]$Title = "Konstruktionsprogramm") { [System.Windows.MessageBox]::Show($Message, $Title, "OK", "Information") | Out-Null }
function Fail([string]$Message) { Log "FEHLER: $Message"; [System.Windows.MessageBox]::Show("$Message`n`nDetails: $log", "Installation nicht abgeschlossen", "OK", "Error") | Out-Null; exit 1 }
try {
  Log "Installation gestartet. Plug-and-Play-Modus.";
  Show "Willkommen. Der Assistent prüft jetzt Ollama, das lokale Qwen-Modell, Whisper, Hardware und den Programmstart. Es sind keine manuellen PowerShell- oder CMD-Schritte erforderlich." "Konstruktionsprogramm einrichten"
  $internalAi = Join-Path $PackageRoot "install-local-ai.ps1"
  if (-not (Test-Path $internalAi)) { Fail "Die interne KI-Installationskomponente fehlt im Paket." }
  Log "Prüfe und richte Ollama und qwen3:14b ein.";
  & powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $internalAi -UpdateIfInstalled -InstallModel -Model "qwen3:14b" *>> $log
  if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { Fail "Ollama oder das erforderliche Modell konnte nicht eingerichtet werden." }
  Log "Ollama-/Modellprüfung abgeschlossen.";
  $localApp = Join-Path $PackageRoot "local-app"
  $server = Join-Path $PackageRoot "local-server.ps1"
  if (-not (Test-Path (Join-Path $localApp "index.html")) -or -not (Test-Path $server)) { Fail "Die lokale Programmoberfläche ist im Paket unvollständig." }
  Copy-Item -Recurse -Force $localApp (Join-Path $InstallRoot "local-app")
  Copy-Item -Force $server (Join-Path $InstallRoot "local-server.ps1")
  Log "Lokale Programmdateien installiert.";
  $serverPath = Join-Path $InstallRoot "local-server.ps1"
  Start-Process -FilePath "powershell.exe" -ArgumentList "-NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$serverPath`" -Root `"$(Join-Path $InstallRoot 'local-app')`"" -WorkingDirectory $InstallRoot -WindowStyle Hidden
  Start-Sleep -Seconds 2
  Start-Process "http://127.0.0.1:8787/"
  Log "Programm gestartet: http://127.0.0.1:8787/";
  Show "Die Einrichtung ist abgeschlossen. Das Konstruktionsprogramm wurde geöffnet." "Konstruktionsprogramm bereit"
} catch { Fail $_.Exception.Message }
