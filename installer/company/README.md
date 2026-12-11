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

Nach erfolgreicher Installation ist die Anwendung ohne Shell- oder PowerShell-Kenntnisse erreichbar:

- Startmenü: **Konstruktionsprogramm** → **Konstruktionsprogramm**
- Desktop: Verknüpfung **Konstruktionsprogramm**
- Installationsordner: `C:\Program Files\Konstruktionsprogramm\Konstruktionsprogramm.exe`

Die beiden Verknüpfungen werden durch die MSI-Komponente `ApplicationShortcuts` angelegt und bei der Deinstallation entfernt. Der Abschluss des Installers gilt erst dann als praktisch geprüft, wenn mindestens die Startmenüverknüpfung sichtbar ist und die native Anwendung darüber geöffnet werden kann.

Der Bootstrapper prüft vor der MSI-Installation die Microsoft Edge WebView2 Evergreen Runtime. Fehlt sie, wird der offizielle Microsoft-Bootstrapper im sichtbaren Installationsablauf automatisch ausgeführt. Die native Anwendung prüft beim Start zusätzlich Runtime und `wwwroot/index.html`; bei einem fehlenden Pfad erscheint eine konkrete Reparaturmeldung statt eines unverständlichen Abbruchs.
