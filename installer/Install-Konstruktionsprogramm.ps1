[CmdletBinding()]
param(
  [string]$PackageRoot = $PSScriptRoot,
  [string]$InstallRoot = (Join-Path $env:LOCALAPPDATA "Konstruktionsprogramm")
)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName PresentationFramework
$PackageRoot = [System.IO.Path]::GetFullPath(([string]$PackageRoot).Trim().Trim('"'))
$InstallRoot = [System.IO.Path]::GetFullPath(([string]$InstallRoot).Trim().Trim('"'))
$log = Join-Path $InstallRoot "install.log"
New-Item -ItemType Directory -Force -Path $InstallRoot | Out-Null
function Log([string]$Message) { $line = "$(Get-Date -Format o) $Message"; Add-Content -Path $log -Value $line; }
function Show([string]$Message, [string]$Title = "Konstruktionsprogramm") { [System.Windows.MessageBox]::Show($Message, $Title, "OK", "Information") | Out-Null }
function Fail([string]$Message) { Log "FEHLER: $Message"; [System.Windows.MessageBox]::Show("$Message`n`nDetails: $log", "Installation nicht abgeschlossen", "OK", "Error") | Out-Null; exit 1 }
function Detect-Applications {
  $result = @()
  $autodeskRoot = Join-Path ([string]$env:ProgramFiles) "Autodesk"
  $inventor = @()
  $max = @()
  if (Test-Path -LiteralPath $autodeskRoot -PathType Container) {
    $inventor = @(Get-ChildItem -LiteralPath $autodeskRoot -Filter "Inventor.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1)
    $max = @(Get-ChildItem -LiteralPath $autodeskRoot -Filter "3dsmax.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1)
  }
  $result += [ordered]@{ name = "Autodesk Inventor"; detected = ($inventor.Count -gt 0); executable = if ($inventor.Count -gt 0) { $inventor[0].FullName } else { $null } }
  $result += [ordered]@{ name = "Autodesk 3ds Max"; detected = ($max.Count -gt 0); executable = if ($max.Count -gt 0) { $max[0].FullName } else { $null } }
  return $result
}
function Get-HardwareSnapshot {
  $memoryGB = $null
  $gpus = @()
  try {
    $computer = Get-CimInstance Win32_ComputerSystem -ErrorAction Stop
    $memoryGB = [Math]::Round(([double]$computer.TotalPhysicalMemory / 1GB), 1)
    $gpus = @(Get-CimInstance Win32_VideoController -ErrorAction Stop | ForEach-Object {
      [ordered]@{ name = [string]$_.Name; adapterRamGB = if ($_.AdapterRAM) { [Math]::Round(([double]$_.AdapterRAM / 1GB), 1) } else { $null } }
    })
  } catch { Log "Hardware-Erkennung eingeschränkt: $($_.Exception.Message)" }
  return [ordered]@{ memoryGB = $memoryGB; gpus = $gpus }
}
function New-Workspace {
  $publicRoot = Join-Path ([Environment]::GetFolderPath("CommonApplicationData")) "Konstruktionsprogramm"
  $userRoot = Join-Path $env:LOCALAPPDATA "Konstruktionsprogramm"
  $projectRoot = Join-Path (Join-Path $userRoot "Projekte") "Neues_Projekt"
  $paths = @(
    (Join-Path $publicRoot "Bibliotheken"), (Join-Path $publicRoot "Kaufteile"),
    (Join-Path $publicRoot "Vorlagen"), (Join-Path $publicRoot "Projekte"),
    (Join-Path $publicRoot "Handbuecher"), $projectRoot,
    (Join-Path $projectRoot "_automation"), (Join-Path $projectRoot "_visualization"),
    (Join-Path $projectRoot "_project"), (Join-Path $projectRoot "_automation\logs"),
    (Join-Path $userRoot "Handbuecher"), (Join-Path $userRoot "Wissen"), (Join-Path $userRoot "Logs")
  )
  foreach ($path in $paths) { New-Item -ItemType Directory -Force -Path $path | Out-Null }
  $standardSource = Join-Path $PackageRoot "handbooks\standard-konstruktionshandbuch.md"
  $userSource = Join-Path $PackageRoot "handbooks\user-konstruktionshandbuch-template.md"
  $standardTarget = Join-Path $publicRoot "Handbuecher\standard-konstruktionshandbuch.md"
  $userTarget = Join-Path $userRoot "Handbuecher\user-konstruktionshandbuch.md"
  if ((Test-Path $standardSource) -and -not (Test-Path $standardTarget)) { Copy-Item $standardSource $standardTarget }
  if ((Test-Path $userSource) -and -not (Test-Path $userTarget)) { Copy-Item $userSource $userTarget }
  $workspace = [ordered]@{
    format = "konstruktionsprogramm.installed-workspace.v1"
    generatedAt = (Get-Date).ToUniversalTime().ToString("o")
    paths = [ordered]@{ publicRoot = $publicRoot; userRoot = $userRoot; projectRoot = $projectRoot; standardHandbook = $standardTarget; userHandbook = $userTarget }
    applications = @(Detect-Applications)
    hardware = Get-HardwareSnapshot
    policy = [ordered]@{ pathsEditableOnlyInSettings = $true; networkDefault = "off"; humanApprovalRequired = $true; originalFilesProtected = $true }
  }
  $workspace | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $InstallRoot "workspace-detection.json") -Encoding UTF8
  Log "Standardorte, Handbücher, Projektordner und Workspace-Manifest vorbereitet."
}
try {
  Log "Installation gestartet. Plug-and-Play-Modus.";
  Log "PackageRoot: $PackageRoot";
  Log "InstallRoot: $InstallRoot";
  Show "Willkommen. Der Assistent prüft jetzt Ollama, das lokale Qwen-Modell, Hardware und installierte CAD-Anwendungen. Standardordner und Handbücher werden automatisch vorbereitet. Es sind keine manuellen PowerShell- oder CMD-Schritte erforderlich." "Konstruktionsprogramm einrichten"
  $internalAi = Join-Path $PackageRoot "install-local-ai.ps1"
  if (-not (Test-Path $internalAi)) { Fail "Die interne KI-Installationskomponente fehlt im Paket." }
  Log "Prüfe und richte Ollama und qwen3:14b ein.";
  & powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $internalAi -UpdateIfInstalled -InstallModel -Model "qwen3:14b" *>> $log
  if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) { Fail "Ollama oder das erforderliche Modell konnte nicht eingerichtet werden." }
  Log "Ollama-/Modellprüfung abgeschlossen.";
  try { New-Workspace } catch { Log "WARNUNG: Workspace-Erstbereitstellung übersprungen: $($_.Exception.Message)" }
  $localApp = Join-Path $PackageRoot "local-app"
  $server = Join-Path $PackageRoot "local-server.ps1"
  if (-not (Test-Path (Join-Path $localApp "index.html")) -or -not (Test-Path $server)) { Fail "Die lokale Programmoberfläche ist im Paket unvollständig." }
  Copy-Item -Recurse -Force -LiteralPath $localApp -Destination (Join-Path $InstallRoot "local-app")
  Copy-Item -Force -LiteralPath $server -Destination (Join-Path $InstallRoot "local-server.ps1")
  Log "Lokale Programmdateien installiert.";
  $serverPath = Join-Path $InstallRoot "local-server.ps1"
  Start-Process -FilePath "powershell.exe" -ArgumentList "-NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$serverPath`" -Root `"$(Join-Path $InstallRoot 'local-app')`"" -WorkingDirectory $InstallRoot -WindowStyle Hidden
  Start-Sleep -Seconds 2
  Start-Process "http://127.0.0.1:8787/"
  Log "Programm gestartet: http://127.0.0.1:8787/";
  Show "Die Einrichtung ist abgeschlossen. Standardordner, Handbücher und die Konstruktionsoberfläche wurden vorbereitet." "Konstruktionsprogramm bereit"
} catch { Fail $_.Exception.Message }
