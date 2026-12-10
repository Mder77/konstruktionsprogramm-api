# Zielarchitektur der verkaufsfähigen Windows-Version

## Produktentscheidung

Die verkaufsfähige Version ist eine native Windows-Anwendung. Firefox und ein sichtbarer Browser-Tab gehören nicht zum Zielprodukt.

Der Benutzer startet eine signierte Installationsdatei per Doppelklick. Danach startet ein eigenes Programmsymbol eine WPF-Anwendung. Diese Anwendung enthält die Projektoberfläche, den lokalen API-Prozess und die kontrollierten Integrationen zu Ollama, Whisper, Inventor, Excel/iLogic, AutoCAD und 3ds Max.

Die bestehende React-/TypeScript-Oberfläche bleibt als interne UI-Schicht erhalten. Sie wird im WPF-Fenster über WebView2 dargestellt. WebView2 ist dabei nur ein eingebetteter Rendering-Bestandteil der Anwendung. Es öffnet keinen externen Browser, verwendet keine Browser-Registerkarte und benötigt keine manuelle Browserkonfiguration. Schrittweise werden sicherheits- und arbeitskritische Bereiche als native WPF-Controls umgesetzt.

## Zielkomponenten

### Desktop-Host

- WPF auf .NET mit eigener STA-Anwendung und einem kontrollierten Lebenszyklus.
- Ein Prozess- und Sitzungsmanager für lokalen API-Server, lokale KI und Worker.
- Keine PowerShell-Ausführung für die Bedienoberfläche.
- PowerShell bleibt nur eine interne, signierte Installations- oder Diagnosekomponente.
- Keine sichtbare CMD- oder PowerShell-Bedienung für Anwender.
- Sauberes Beenden, Wiederanlauf und Protokollierung jeder Prozessänderung.

### Interne Oberfläche

- WPF-Hauptfenster mit eigener Navigation, Statusleiste, Projektwahl, Vault-Anzeige und Freigabestatus.
- WebView2 hostet zunächst die vorhandene React-Oberfläche innerhalb dieses Fensters.
- Der externe Firefox-Start wird aus dem Produktionspfad entfernt.
- Native WPF-Seiten werden zuerst für Installerstatus, Projektstart, Freigaben, Vault, Audit und Workerstatus erstellt.
- CAD-Journal, Skeleton-Planer und Projektchat werden danach schrittweise aus dem eingebetteten UI in native Seiten überführt.

### Lokale Dienste

- Lokaler API-Prozess mit zufälligem oder reserviertem Loopback-Port und Authentifizierung zwischen Host und API.
- Ollama, Whisper und Autodesk-Anwendungen werden über Capability-Adapter erkannt.
- Jeder Adapter meldet Version, Erreichbarkeit, Rechte, Lizenzstatus und unterstützte Aktionen.
- Der lokale Windows-Agent akzeptiert ausschließlich signierte, menschlich freigegebene Manifeste.
- Netzwerk bleibt standardmäßig ausgeschaltet; Transfers laufen über den sichtbaren Knowledge-Vault.

### Daten und Projekte

- Projektakten, Manifeste, Prompts, Skripte, Eingaben, Ausgaben und Protokolle bleiben versioniert.
- Benutzer, Rollen, Projektbereiche, Firmenwissen und persönliche Handbücher bleiben getrennt.
- Skeleton-Baugruppen, gemeinsame Nullpunkte, XYZ-/UCS-Platzierung und Abhängigkeiten werden als eigene Domänenobjekte gespeichert.
- Jede Zustandsänderung erzeugt einen Audit-Eintrag.

## Installationsprodukt

Die Zielinstallation ist ein signiertes Bootstrapper-EXE-Paket, zum Beispiel mit WiX Burn. Es prüft und installiert dialoggeführt:

- .NET Desktop Runtime beziehungsweise die gebündelte Runtime,
- WebView2 Runtime,
- lokale Anwendung und Datenordner,
- Ollama und das freigegebene Modell,
- Whisper-Komponente,
- erkannte GPU-/VRAM- und RAM-Ausstattung,
- Inventor, AutoCAD, Excel und 3ds Max.

Vorhandene Komponenten werden nicht ungefragt ersetzt. Änderungen benötigen einen sichtbaren Hinweis und eine Bestätigung. Der Installer legt keine Benutzerdateien in seinem Installationsverzeichnis ab. Er nutzt Programm-, Firmen- und Benutzerbereiche gemäß der Projektrichtlinie.

## Freigabestufen

Der aktuelle R1-Installer bleibt ein Testartefakt und wird nicht als Produktversion bezeichnet. Die Produktversion erhält erst dann eine Freigabe, wenn alle folgenden Gates dokumentiert sind:

1. TypeScript-Prüfung, Unit-Tests, Produktions-Build und Migrationsprüfung.
2. Windows-Test auf einem sauberen Rechner ohne manuelle PowerShell- oder CMD-Schritte.
3. Installation, Reparatur, Update, Deinstallation und Wiederherstellung.
4. Prüfung mit vorhandener und fehlender Ollama-/Whisper-/Autodesk-Installation.
5. Prüfung mit einer und zwei GPUs sowie mit unzureichender Hardware.
6. Prüfung der Rollen, Projekttrennung, Vault-Blockade und Auditprotokolle.
7. Prüfung der Manifestfreigabe und des Windows-Agenten mit erlaubten und verbotenen Eingaben.
8. Prüfung der Lizenz- und Drittanbieterdateien.
9. Signierter Installer, signierte Agent-Komponenten und veröffentlichte Prüfsummen.
10. Dokumentierte IT-, Datenschutz-, Sicherheits- und menschliche Fachfreigabe.

## Entwicklungsreihenfolge

Zuerst wird der WPF-Desktop-Host mit lokalem Prozessmanager, Crash-Recovery und eingebettetem UI gebaut. Danach wird der Browserstart aus dem Installer entfernt. Anschließend folgen native Projektstart-, Vault-, Audit- und Freigabeseiten. Erst danach werden die Autodesk-Adapter und die fachlichen Konstruktionsworkflows für eine echte Produktfreigabe aktiviert.

Ein Windows-PC-Test ist ein eigenes Abnahmetor. Die Linux-Sandbox kann TypeScript, Tests, Build, Paketstruktur und statische Regeln prüfen, aber keine echte WPF-, WebView2-, COM-, Ollama- oder Autodesk-Ausführung ersetzen.

## Produktstatus

Bis zur Erfüllung der Gates lautet der Status **Entwicklungsstand – nicht für Verkauf freigegeben**. Eine verkaufsfähige Version wird erst nach signiertem Installer, reproduzierbarer Windows-Abnahme, Sicherheitsprüfung und dokumentierter fachlicher Freigabe veröffentlicht.
