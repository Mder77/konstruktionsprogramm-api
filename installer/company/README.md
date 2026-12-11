# Firmenkunden-Installer

Dieser Ordner enthält den reproduzierbaren Windows-Buildpfad für die native Desktop-Version. Das Ergebnis ist eine einzelne Bootstrapper-Datei `Konstruktionsprogramm-Setup-<Version>.exe`.

Der Build verwendet die WPF-/WebView2-Shell unter `desktop/Konstruktionsprogramm.Desktop`, veröffentlicht sie selbständig für `win-x64`, baut daraus ein MSI und verpackt dieses anschließend mit WiX Burn.

Der Build wird auf einem Windows-Buildrechner mit .NET 8 SDK und WiX Toolset v4 ausgeführt. Der Linux-Sandbox fehlen WPF-, .NET-Windows- und WiX-Buildwerkzeuge; deshalb kann hier kein fertiges Windows-EXE wahrheitsgemäß erzeugt oder ausgeführt werden.

Der Build ist:

```powershell
powershell.exe -ExecutionPolicy Bypass -File installer\company\Build-Firmeninstaller.ps1 -Version 1.0.0
```

Für eine Firmenfreigabe müssen das erzeugte EXE und die MSI-Datei signiert werden. WebView2, Ollama, Whisper und Autodesk werden über die nativen Capability- und Installationsadapter angebunden. Der Installer darf vorhandene Komponenten nur nach sichtbarer Prüfung und Bestätigung aktualisieren.

Der Firmeninstaller startet die native WPF-Anwendung. Firefox und eine externe Browser-Registerkarte gehören nicht zum Zielpfad. Die vorhandene React-/TypeScript-Oberfläche wird innerhalb der WPF-Anwendung über WebView2 geladen.

Nach erfolgreicher Installation legt der Firmeninstaller keine Desktop- oder Startmenü-Verknüpfung an. Die Anwendung liegt ausschließlich im Installationsordner:

`C:\Program Files\Konstruktionsprogramm\Konstruktionsprogramm.exe`

Damit werden in der noch nicht produktiv verwendeten Testinstallation keine Verknüpfungen oder zusätzlichen Startobjekte angelegt. Der Windows-PC-Smoke-Test startet die EXE direkt aus diesem Installationsordner. Eine spätere, ausdrücklich gewünschte Verknüpfung ist eine separate Installationsentscheidung und nicht Bestandteil dieses Pakets.

Der Bootstrapper prüft vor der MSI-Installation die Microsoft Edge WebView2 Evergreen Runtime. Fehlt sie, wird der offizielle Microsoft-Bootstrapper im sichtbaren Installationsablauf automatisch ausgeführt. Die native Anwendung prüft beim Start zusätzlich Runtime und `wwwroot/index.html`; bei einem fehlenden Pfad erscheint eine konkrete Reparaturmeldung statt eines unverständlichen Abbruchs.
