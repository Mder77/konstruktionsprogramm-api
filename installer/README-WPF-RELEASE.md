# WPF-Release und Ein-Datei-Installer

Die langfristige Installationsform ist eine einzelne signierte Windows-Setup-Datei. Sie installiert die WPF-Shell, WebView2-Abhängigkeit, lokale Frontenddateien, den kontrollierten lokalen Agenten und die erforderlichen Diagnosekomponenten.

Der aktuelle Quellpfad liegt unter `desktop/Konstruktionsprogramm.Desktop`. Die Linux-Sandbox kann WPF und Windows-Installer nicht kompilieren. Der Release-Build erfolgt auf einem Windows-Buildrechner:

```powershell
dotnet restore desktop\Konstruktionsprogramm.sln
dotnet publish desktop\Konstruktionsprogramm.Desktop\Konstruktionsprogramm.Desktop.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=false -o artifacts\desktop
```

Danach wird aus `artifacts\desktop` mit WiX Burn oder einem gleichwertigen signierbaren Bootstrapper die einzelne Setup-Datei erstellt. Der Installer darf intern PowerShell für Diagnose und Einrichtung starten, zeigt dem Anwender aber nur den geführten Dialog.

Vor der Einstufung als R2 oder R3 müssen auf Windows folgende Punkte nachgewiesen werden:

- Installation auf einem sauberen Windows-System,
- vorhandene, fehlende und veraltete Ollama-Installation,
- Modellprüfung und lokaler Ollama-Test,
- Ollama-Aufruf aus der WPF-/WebView2-Shell über die lokale Bridge `/api/local-ai/ollama`, ohne CMD- oder `OLLAMA_ORIGINS`-Schritt,
- Whisper-Erkennung,
- GPU-/VRAM-/RAM-Erkennung,
- Inventor-, AutoCAD- und 3ds-Max-Erkennung,
- Start der WPF-Anwendung ohne separates Browserfenster,
- kontrollierter Inventor-Smoke-Test,
- kontrollierter 3ds-Max-Smoke-Test,
- Rollback, Protokollierung und digitale Signatur.

Bis zu diesem Windows-Nachweis bleibt das Produkt R1-Testsoftware. Das bedeutet nicht, dass die Zielarchitektur offen ist: WPF mit WebView2 ist die festgelegte langfristige Methode.
