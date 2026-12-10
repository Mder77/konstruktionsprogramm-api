# Native Windows-Shell

Die langfristige Desktoparchitektur verwendet WPF als native Windows-Shell und WebView2 für die bestehende React-Oberfläche. Dadurch bleiben die bereits entwickelten Projekt-, KI-, Fertigungs- und Warteschlangenfunktionen erhalten, während Dateioperationen, lokale Prozesse, Installer, Hardwarediagnose und CAD-Übergaben nativ kontrolliert werden.

## Windows-Build

Der Build muss auf Windows mit Visual Studio 2022 oder dem .NET 8 SDK erfolgen:

```powershell
dotnet restore desktop\Konstruktionsprogramm.sln
dotnet build desktop\Konstruktionsprogramm.sln -c Release -p:Platform=x64
```

Die Linux-Sandbox kann die WPF-Anwendung nicht kompilieren und Autodesk Inventor oder 3ds Max nicht starten. Diese Grenze ist im R1-Harness dokumentiert.

## Sicherheitsgrenzen der Shell

WebView2 erhält eine lokale virtuelle Origin. Navigation zu fremden Ursprüngen und ungefragte neue Fenster werden blockiert. Die native Shell darf später nur über typisierte, freigegebene Manifeste mit dem lokalen Agenten kommunizieren. Beliebige Shell-Befehle werden nicht aus dem Frontend angenommen.

## PC-Test heute

1. Auf dem Windows-PC den WPF-Build beziehungsweise den Installer starten.
2. Prüfen, ob die Anwendung ohne Browserfenster als eigenes Programm öffnet.
3. Im Installationsdialog Ollama, Qwen, Whisper, GPU/RAM und Autodesk-Versionen prüfen.
4. Ein kleines freigegebenes Inventor-Skeleton-Projekt auswählen.
5. Inventor-Erkennung und Manifestvorschau prüfen.
6. Den Auftrag erst nach menschlicher Freigabe ausführen.
7. Danach die erzeugten Inventor-Dateien, Excel/iLogic-Übergabe und das Audit prüfen.
8. Einen separaten 3ds-Max-Visualisierungsauftrag mit vereinfachter Szene vorbereiten.
9. 3ds Max erst nach Prüfung von Szene, Kamera, Materialien, Audio-Cues und Ausgabeordner starten.

Die erste Abnahme soll mit einem kleinen Testprojekt erfolgen. Eine komplexe Baugruppe wird erst nach erfolgreichem Smoke-Test verwendet.
