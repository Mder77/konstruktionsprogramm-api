[CmdletBinding()]
param(
  [string]$PackageRoot = $PSScriptRoot,
  [string]$InstallRoot = (Join-Path $env:LOCALAPPDATA "Konstruktionsprogramm")
)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName PresentationFramework
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class InstallerConsole {
  [DllImport("kernel32.dll")] public static extern IntPtr GetConsoleWindow();
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
}
"@
$PackageRoot = [System.IO.Path]::GetFullPath(([string]$PackageRoot).Trim().Trim('"'))
$InstallRoot = [System.IO.Path]::GetFullPath(([string]$InstallRoot).Trim().Trim('"'))
$log = Join-Path $InstallRoot "install.log"
New-Item -ItemType Directory -Force -Path $InstallRoot | Out-Null
function Log([string]$Message) { $line = "$(Get-Date -Format o) $Message"; Add-Content -Path $log -Value $line }

$installerWindow = [System.Windows.Window]::new()
if ($null -eq $installerWindow) { throw "Der WPF-Installationsdialog konnte nicht initialisiert werden." }
$installerWindow.Title = "Konstruktionsprogramm einrichten"
$installerWindow.Width = 650
$installerWindow.Height = 255
$installerWindow.ResizeMode = "NoResize"
$installerWindow.WindowStartupLocation = "CenterScreen"
$installerWindow.Topmost = $true
$panel = New-Object System.Windows.Controls.StackPanel
$panel.Margin = New-Object System.Windows.Thickness(28)
$heading = New-Object System.Windows.Controls.TextBlock
$heading.SetValue([System.Windows.Controls.TextBlock]::TextProperty, "Konstruktionsprogramm wird eingerichtet")
$heading.FontSize = 21
$heading.FontWeight = "SemiBold"
$heading.Foreground = "#18364A"
$status = New-Object System.Windows.Controls.TextBlock
$status.Margin = New-Object System.Windows.Thickness(0, 18, 0, 8)
$status.FontSize = 14
$status.TextWrapping = "Wrap"
$progress = New-Object System.Windows.Controls.ProgressBar
$progress.Height = 22
$progress.Minimum = 0
$progress.Maximum = 100
$hintText = New-Object System.Windows.Controls.TextBlock
$hintText.Margin = New-Object System.Windows.Thickness(0, 10, 0, 0)
$hintText.Foreground = "#687985"
$hintText.SetValue([System.Windows.Controls.TextBlock]::TextProperty, "Bitte nichts schließen. Die nächsten Schritte werden automatisch ausgeführt.")
$closeButton = New-Object System.Windows.Controls.Button
$closeButton.Content = "Schließen"
$closeButton.Width = 110
$closeButton.HorizontalAlignment = "Right"
$closeButton.Margin = New-Object System.Windows.Thickness(0, 16, 0, 0)
$closeButton.IsEnabled = $false
$closeButton.Add_Click({ $installerWindow.Close() })
[void]$panel.Children.Add($heading)
[void]$panel.Children.Add($status)
[void]$panel.Children.Add($progress)
[void]$panel.Children.Add($hintText)
[void]$panel.Children.Add($closeButton)
$installerWindow.Content = $panel

function Set-TextBlock([System.Windows.Controls.TextBlock]$Control, [string]$Value) {
  $Control.SetValue([System.Windows.Controls.TextBlock]::TextProperty, [string]$Value)
}

function Update-Progress([int]$Percent, [string]$Message, [string]$HintMessage = "Bitte nichts schließen. Die nächsten Schritte werden automatisch ausgeführt.") {
  Log $Message
  Set-TextBlock $status $Message
  $progress.Value = $Percent
  Set-TextBlock $hintText $HintMessage
  $installerWindow.Dispatcher.Invoke([action]{}, [System.Windows.Threading.DispatcherPriority]::Render)
  Start-Sleep -Milliseconds 120
}
function Finish-Error([string]$Message) {
  Log "FEHLER: $Message"
  Write-Error -Message "Konstruktionsprogramm-Installer: $Message" -ErrorAction Continue
  $progress.Foreground = "#B24D45"
  $status.Foreground = "#A23D36"
  Set-TextBlock $status "Installation nicht abgeschlossen: $Message"
  Set-TextBlock $hintText "Details stehen in: $log"
  $closeButton.IsEnabled = $true
  $installerWindow.Close()
  exit 1
}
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
    $gpus = @(Get-CimInstance Win32_VideoController -ErrorAction Stop | ForEach-Object { [ordered]@{ name = [string]$_.Name; adapterRamGB = if ($_.AdapterRAM) { [Math]::Round(([double]$_.AdapterRAM / 1GB), 1) } else { $null } } })
  } catch { Log "Hardware-Erkennung eingeschränkt: $($_.Exception.Message)" }
  return [ordered]@{ memoryGB = $memoryGB; gpus = $gpus }
}
function New-Workspace {
  $publicRoot = Join-Path ([Environment]::GetFolderPath("CommonApplicationData")) "Konstruktionsprogramm"
  $userRoot = Join-Path $env:LOCALAPPDATA "Konstruktionsprogramm"
  $projectRoot = Join-Path (Join-Path $userRoot "Projekte") "Neues_Projekt"
  $paths = @((Join-Path $publicRoot "Bibliotheken"), (Join-Path $publicRoot "Kaufteile"), (Join-Path $publicRoot "Vorlagen"), (Join-Path $publicRoot "Projekte"), (Join-Path $publicRoot "Handbuecher"), $projectRoot, (Join-Path $projectRoot "_automation"), (Join-Path $projectRoot "_visualization"), (Join-Path $projectRoot "_project"), (Join-Path $projectRoot "_automation\logs"), (Join-Path $userRoot "Handbuecher"), (Join-Path $userRoot "Wissen"), (Join-Path $userRoot "Logs"))
  foreach ($path in $paths) { New-Item -ItemType Directory -Force -Path $path | Out-Null }
  $standardSource = Join-Path $PackageRoot "handbooks\standard-konstruktionshandbuch.md"
  $userSource = Join-Path $PackageRoot "handbooks\user-konstruktionshandbuch-template.md"
  $standardTarget = Join-Path $publicRoot "Handbuecher\standard-konstruktionshandbuch.md"
  $userTarget = Join-Path $userRoot "Handbuecher\user-konstruktionshandbuch.md"
  if ((Test-Path $standardSource) -and -not (Test-Path $standardTarget)) { Copy-Item $standardSource $standardTarget }
  if ((Test-Path $userSource) -and -not (Test-Path $userTarget)) { Copy-Item $userSource $userTarget }
  $workspace = [ordered]@{ format = "konstruktionsprogramm.installed-workspace.v1"; generatedAt = (Get-Date).ToUniversalTime().ToString("o"); paths = [ordered]@{ publicRoot = $publicRoot; userRoot = $userRoot; projectRoot = $projectRoot; standardHandbook = $standardTarget; userHandbook = $userTarget }; applications = @(Detect-Applications); hardware = Get-HardwareSnapshot; policy = [ordered]@{ pathsEditableOnlyInSettings = $true; networkDefault = "off"; humanApprovalRequired = $true; originalFilesProtected = $true } }
  $workspace | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $InstallRoot "workspace-detection.json") -Encoding UTF8
}


function New-DesktopShortcut([string]$ServerPath, [string]$AppRoot) {
  $launcher = Join-Path $InstallRoot "Start-Konstruktionsprogramm.vbs"
  $serverEscaped = $ServerPath.Replace('"', '""')
  $appEscaped = $AppRoot.Replace('"', '""')
  $launcherContent = @"
Set shell = CreateObject("WScript.Shell")
shell.Run "powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""$serverEscaped"" -Root ""$appEscaped""", 0, False
WScript.Sleep 2000
shell.Run "http://127.0.0.1:8787/", 1, False
"@
  Set-Content -LiteralPath $launcher -Value $launcherContent -Encoding ASCII
  $desktop = [Environment]::GetFolderPath("Desktop")
  $shortcutPath = Join-Path $desktop "Konstruktionsprogramm.lnk"
  $shell = New-Object -ComObject WScript.Shell
  $shortcut = $shell.CreateShortcut($shortcutPath)
  $shortcut.TargetPath = Join-Path $env:WINDIR "System32\wscript.exe"
  $shortcut.Arguments = "`"$launcher`""
  $shortcut.WorkingDirectory = $InstallRoot
  $shortcut.Description = "Konstruktionsprogramm lokal starten"
  $shortcut.IconLocation = Join-Path $env:WINDIR "System32\shell32.dll,21"
  $shortcut.Save()
  return [ordered]@{ launcher = $launcher; shortcut = $shortcutPath }
}

$installation = {
try {
  Update-Progress 5 "Installation gestartet. Installationsordner wird geprüft."
  if (-not (Test-Path -LiteralPath $PackageRoot -PathType Container)) { Finish-Error "Der interne Runtime-Ordner wurde nicht gefunden." }
  Update-Progress 15 "Prüfe die interne KI-Installationskomponente."
  $internalAi = Join-Path $PackageRoot "install-local-ai.ps1"
  if (-not (Test-Path $internalAi)) { Finish-Error "Die interne KI-Installationskomponente fehlt im Paket." }
  Update-Progress 25 "Prüfe Ollama und richte das erforderliche Modell qwen3:14b ein." "Je nach Internet- und Rechnerleistung kann dieser Schritt einige Minuten dauern."
  $previousErrorAction = $ErrorActionPreference
  try {
    $ErrorActionPreference = "Continue"
    & powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $internalAi -InstallModel -Model "qwen3:14b" *>> $log
    $ollamaExitCode = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $previousErrorAction
  }
  if ($ollamaExitCode -and $ollamaExitCode -ne 0) { Finish-Error "Ollama oder das erforderliche Modell konnte nicht eingerichtet werden. Exitcode: $ollamaExitCode" }
  Update-Progress 55 "Ollama und das lokale KI-Modell sind geprüft. Hardware und Autodesk-Anwendungen werden erkannt."
  try { New-Workspace } catch { Log "WARNUNG: Workspace-Erstbereitstellung übersprungen: $($_.Exception.Message)" }
  Update-Progress 70 "Standardordner, Handbücher und der erste Projektarbeitsbereich werden vorbereitet."
  $localApp = Join-Path $PackageRoot "local-app"
  $server = Join-Path $PackageRoot "local-server.ps1"
  if (-not (Test-Path (Join-Path $localApp "index.html")) -or -not (Test-Path $server)) { Finish-Error "Die lokale Programmoberfläche ist im Paket unvollständig." }
  Remove-Item -Recurse -Force -ErrorAction SilentlyContinue -LiteralPath (Join-Path $InstallRoot "local-app")
  Copy-Item -Recurse -Force -LiteralPath $localApp -Destination (Join-Path $InstallRoot "local-app")
  Copy-Item -Force -LiteralPath $server -Destination (Join-Path $InstallRoot "local-server.ps1")
  Update-Progress 88 "Programmdateien wurden installiert. Lokale Oberfläche wird gestartet."
  $serverPath = Join-Path $InstallRoot "local-server.ps1"
  Start-Process -FilePath "powershell.exe" -ArgumentList "-NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$serverPath`" -Root `"$(Join-Path $InstallRoot 'local-app')`"" -WorkingDirectory $InstallRoot -WindowStyle Hidden
  Start-Sleep -Seconds 2
  Start-Process "http://127.0.0.1:8787/"
  $desktopInfo = New-DesktopShortcut $serverPath (Join-Path $InstallRoot "local-app")
  Update-Progress 100 "Installation abgeschlossen. Das Programm wurde im Browser geöffnet." "Desktop-Verknüpfung: Konstruktionsprogramm`nInstallationspfad: $InstallRoot`nVerknüpfung: $($desktopInfo.shortcut)"
  $closeButton.Content = "Fertig - Fenster schliessen"
  $closeButton.IsEnabled = $true
  $completionTimer = New-Object System.Windows.Threading.DispatcherTimer
  $completionTimer.Interval = [TimeSpan]::FromSeconds(8)
  $completionTimer.Add_Tick({ $completionTimer.Stop(); $installerWindow.Close() })
  $completionTimer.Start()
} catch { Finish-Error $_.Exception.Message }
}.GetNewClosure()

$installerWindow.Add_ContentRendered({
  $installerWindow.Dispatcher.BeginInvoke([action]{ & $installation }) | Out-Null
})
$wpfApplication = [System.Windows.Application]::new()
if ($null -eq $wpfApplication) { throw "Die WPF-Anwendung konnte nicht initialisiert werden." }
$wpfApplication.ShutdownMode = [System.Windows.ShutdownMode]::OnMainWindowClose
$wpfApplication.Run($installerWindow) | Out-Null
