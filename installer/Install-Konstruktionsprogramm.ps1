[CmdletBinding()]
param(
  [string]$PackageRoot = $PSScriptRoot,
  [string]$InstallRoot = (Join-Path $env:LOCALAPPDATA "Konstruktionsprogramm")
)

$ErrorActionPreference = "Stop"
$PackageRoot = [System.IO.Path]::GetFullPath(([string]$PackageRoot).Trim().Trim('"'))
$InstallRoot = [System.IO.Path]::GetFullPath(([string]$InstallRoot).Trim().Trim('"'))
$log = Join-Path $InstallRoot "install.log"
New-Item -ItemType Directory -Force -Path $InstallRoot | Out-Null

function Log([string]$Message) {
  $line = "$(Get-Date -Format o) $Message"
  Add-Content -Path $log -Value $line
}

# Die WPF-Steuerung liegt bewusst in typisiertem C#-Code auf einem eigenen STA-Thread.
# PowerShell ruft nur noch stabile Host-Methoden auf und steuert keine WPF-Ereignisschleife direkt.
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName WindowsBase
$uiCode = @"
using System;
using System.Threading;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Threading;

namespace Konstruktionsprogramm {
  public sealed class InstallerUiHost {
    private readonly ManualResetEvent _ready = new ManualResetEvent(false);
    private Thread _thread;
    private Application _application;
    private Window _window;
    private TextBlock _status;
    private TextBlock _hint;
    private ProgressBar _progress;
    private Button _closeButton;
    private Exception _startupError;

    public static InstallerUiHost Start() {
      var host = new InstallerUiHost();
      host._thread = new Thread(host.RunUi);
      host._thread.IsBackground = true;
      host._thread.SetApartmentState(ApartmentState.STA);
      host._thread.Start();
      if (!host._ready.WaitOne(TimeSpan.FromSeconds(15))) {
        throw new InvalidOperationException("Die WPF-Oberflaeche wurde innerhalb von 15 Sekunden nicht bereit.");
      }
      if (host._startupError != null) {
        throw new InvalidOperationException("Die WPF-Oberflaeche konnte nicht gestartet werden: " + host._startupError.Message, host._startupError);
      }
      return host;
    }

    private void RunUi() {
      try {
        _application = new Application();
        _application.ShutdownMode = ShutdownMode.OnMainWindowClose;

        _window = new Window();
        _window.Title = "Konstruktionsprogramm einrichten";
        _window.Width = 650;
        _window.Height = 255;
        _window.ResizeMode = ResizeMode.NoResize;
        _window.WindowStartupLocation = WindowStartupLocation.CenterScreen;
        _window.Topmost = true;

        var panel = new StackPanel();
        panel.Margin = new Thickness(28);

        var heading = new TextBlock();
        heading.Text = "Konstruktionsprogramm wird eingerichtet";
        heading.FontSize = 21;
        heading.FontWeight = FontWeights.SemiBold;
        heading.Foreground = new SolidColorBrush(Color.FromRgb(24, 54, 74));

        _status = new TextBlock();
        _status.Margin = new Thickness(0, 18, 0, 8);
        _status.FontSize = 14;
        _status.TextWrapping = TextWrapping.Wrap;

        _progress = new ProgressBar();
        _progress.Height = 22;
        _progress.Minimum = 0;
        _progress.Maximum = 100;

        _hint = new TextBlock();
        _hint.Margin = new Thickness(0, 10, 0, 0);
        _hint.Foreground = new SolidColorBrush(Color.FromRgb(104, 121, 133));
        _hint.Text = "Bitte nichts schliessen. Die naechsten Schritte werden automatisch ausgefuehrt.";

        _closeButton = new Button();
        _closeButton.Content = "Schliessen";
        _closeButton.Width = 110;
        _closeButton.HorizontalAlignment = HorizontalAlignment.Right;
        _closeButton.Margin = new Thickness(0, 16, 0, 0);
        _closeButton.IsEnabled = false;
        _closeButton.Click += delegate { _window.Close(); };

        panel.Children.Add(heading);
        panel.Children.Add(_status);
        panel.Children.Add(_progress);
        panel.Children.Add(_hint);
        panel.Children.Add(_closeButton);
        _window.Content = panel;
        _application.MainWindow = _window;
        _window.Show();
        _ready.Set();
        _application.Run();
      } catch (Exception exception) {
        _startupError = exception;
        _ready.Set();
      }
    }

    private void OnUi(Action action) {
      if (_window == null || _window.Dispatcher == null) {
        throw new InvalidOperationException("Die WPF-Oberflaeche ist nicht verfuegbar.");
      }
      if (_window.Dispatcher.CheckAccess()) {
        action();
      } else {
        _window.Dispatcher.Invoke(action);
      }
    }

    public void SetProgress(int percent, string status, string hint) {
      OnUi(delegate {
        _status.Text = status ?? String.Empty;
        _progress.Value = Math.Max(0, Math.Min(100, percent));
        _hint.Text = hint ?? String.Empty;
      });
    }

    public void Complete(string status, string hint) {
      OnUi(delegate {
        _status.Text = status ?? "Installation abgeschlossen.";
        _progress.Value = 100;
        _hint.Text = hint ?? String.Empty;
        _closeButton.Content = "Fertig - Fenster schliessen";
        _closeButton.IsEnabled = true;
        var timer = new DispatcherTimer();
        timer.Interval = TimeSpan.FromSeconds(8);
        timer.Tick += delegate {
          timer.Stop();
          _window.Close();
        };
        timer.Start();
      });
    }

    public void Fail(string message, string hint) {
      OnUi(delegate {
        _status.Foreground = new SolidColorBrush(Color.FromRgb(162, 61, 54));
        _status.Text = "Installation nicht abgeschlossen: " + (message ?? String.Empty);
        _hint.Text = hint ?? String.Empty;
        _closeButton.IsEnabled = true;
      });
    }

    public void Close() {
      if (_window != null && !_window.Dispatcher.HasShutdownStarted) {
        OnUi(delegate { _window.Close(); });
      }
    }
  }
}
"@
try {
  Add-Type -TypeDefinition $uiCode -ReferencedAssemblies @("PresentationCore", "PresentationFramework", "WindowsBase") -ErrorAction Stop
} catch {
  throw "Der typisierte Windows-Installationsdialog konnte nicht vorbereitet werden: $($_.Exception.Message)"
}

try {
  $ui = [Konstruktionsprogramm.InstallerUiHost]::Start()
  if ($null -eq $ui) { throw "Der typisierte Windows-Installationsdialog lieferte kein gueltiges UI-Objekt." }
} catch {
  Write-Error -Message "Konstruktionsprogramm-Installer: $($_.Exception.Message)" -ErrorAction Continue
  exit 1
}

function Set-UiProgress([int]$Percent, [string]$Message, [string]$HintMessage = "Bitte nichts schliessen. Die naechsten Schritte werden automatisch ausgefuehrt.") {
  Log $Message
  $ui.SetProgress($Percent, $Message, $HintMessage)
  Start-Sleep -Milliseconds 120
}

function Finish-Error([string]$Message) {
  Log "FEHLER: $Message"
  Write-Error -Message "Konstruktionsprogramm-Installer: $Message" -ErrorAction Continue
  try { $ui.Fail($Message, "Details stehen in: $log") } catch { Log "UI-Fehler bei Fehleranzeige: $($_.Exception.Message)" }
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
  } catch { Log "Hardware-Erkennung eingeschraenkt: $($_.Exception.Message)" }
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

try {
  Set-UiProgress 5 "Installation gestartet. Installationsordner wird geprueft."
  if (-not (Test-Path -LiteralPath $PackageRoot -PathType Container)) { Finish-Error "Der interne Runtime-Ordner wurde nicht gefunden." }
  Set-UiProgress 15 "Pruefe die interne KI-Installationskomponente."
  $internalAi = Join-Path $PackageRoot "install-local-ai.ps1"
  if (-not (Test-Path $internalAi)) { Finish-Error "Die interne KI-Installationskomponente fehlt im Paket." }
  Set-UiProgress 25 "Pruefe Ollama und richte das erforderliche Modell qwen3:14b ein." "Je nach Internet- und Rechnerleistung kann dieser Schritt einige Minuten dauern."
  $previousErrorAction = $ErrorActionPreference
  try {
    $ErrorActionPreference = "Continue"
    & powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $internalAi -InstallModel -Model "qwen3:14b" *>> $log
    $ollamaExitCode = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $previousErrorAction
  }
  if ($ollamaExitCode -and $ollamaExitCode -ne 0) { Finish-Error "Ollama oder das erforderliche Modell konnte nicht eingerichtet werden. Exitcode: $ollamaExitCode" }
  Set-UiProgress 55 "Ollama und das lokale KI-Modell sind geprueft. Hardware und Autodesk-Anwendungen werden erkannt."
  try { New-Workspace } catch { Log "WARNUNG: Workspace-Erstbereitstellung uebersprungen: $($_.Exception.Message)" }
  Set-UiProgress 70 "Standardordner, Handbuecher und der erste Projektarbeitsbereich werden vorbereitet."
  $localApp = Join-Path $PackageRoot "local-app"
  $server = Join-Path $PackageRoot "local-server.ps1"
  if (-not (Test-Path (Join-Path $localApp "index.html")) -or -not (Test-Path $server)) { Finish-Error "Die lokale Programmoberflaeche ist im Paket unvollstaendig." }
  Remove-Item -Recurse -Force -ErrorAction SilentlyContinue -LiteralPath (Join-Path $InstallRoot "local-app")
  Copy-Item -Recurse -Force -LiteralPath $localApp -Destination (Join-Path $InstallRoot "local-app")
  Copy-Item -Force -LiteralPath $server -Destination (Join-Path $InstallRoot "local-server.ps1")
  Set-UiProgress 88 "Programmdateien wurden installiert. Lokale Oberflaeche wird gestartet."
  $serverPath = Join-Path $InstallRoot "local-server.ps1"
  Start-Process -FilePath "powershell.exe" -ArgumentList "-NoLogo -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$serverPath`" -Root `"$(Join-Path $InstallRoot 'local-app')`"" -WorkingDirectory $InstallRoot -WindowStyle Hidden
  Start-Sleep -Seconds 2
  Start-Process "http://127.0.0.1:8787/"
  $desktopInfo = New-DesktopShortcut $serverPath (Join-Path $InstallRoot "local-app")
  Set-UiProgress 100 "Installation abgeschlossen. Das Programm wurde im Browser geoeffnet." "Desktop-Verknuepfung: Konstruktionsprogramm`nInstallationspfad: $InstallRoot`nVerknuepfung: $($desktopInfo.shortcut)"
  $ui.Complete("Installation abgeschlossen. Das Programm wurde im Browser geoeffnet.", "Desktop-Verknuepfung: Konstruktionsprogramm`nInstallationspfad: $InstallRoot`nVerknuepfung: $($desktopInfo.shortcut)")
  Start-Sleep -Seconds 8
  try { $ui.Close() } catch { }
} catch {
  Finish-Error $_.Exception.Message
}
