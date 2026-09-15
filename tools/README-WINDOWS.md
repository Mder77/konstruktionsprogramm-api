# Lokale KI auf der Windows-CAD-Workstation einrichten

Dieses Paket prüft zuerst, ob Ollama bereits installiert ist. Es führt nur dann eine Installation aus, wenn `ollama --version` nicht gefunden wird. Ist eine Mindestversion vorgegeben und die vorhandene Version zu alt, wird eine Aktualisierung gestartet. Eine aktuelle Installation bleibt unverändert.

## Ausführung

1. Entpacken Sie das Paket in einen lokalen Ordner.
2. Starten Sie `start-local-ai.cmd` per Doppelklick. Die Startdatei installiert Ollama, falls es fehlt, und startet bei vorhandener Installation den offiziellen Aktualisierungslauf.
3. Öffnen Sie alternativ PowerShell im Ordner.
3. Alternativ kann die Prüfung ohne Modellinstallation ausgeführt werden:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\install-local-ai.ps1
```

Für die empfohlene Installation mit Qwen3-14B:

```powershell
.\install-local-ai.ps1 -InstallModel -Model qwen3:14b
```

Für die normale Ausführung mit automatischer Aktualisierung einer vorhandenen Installation:

```powershell
.\install-local-ai.ps1 -UpdateIfInstalled -InstallModel -Model qwen3:14b
```

Das Skript ruft für die Installation bzw. Aktualisierung das offizielle Ollama-Skript unter `https://ollama.com/install.ps1` ab. Prüfen Sie bei Firmenrechnern vorher die IT-Richtlinien und erlauben Sie gegebenenfalls die Ausführung durch Ihre IT-Abteilung.

## Zustände

| Zustand | Verhalten |
|---|---|
| Ollama fehlt | Offizielles Installationsskript wird ausgeführt; danach wird die Version erneut geprüft. |
| Ollama vorhanden und aktuell | Keine Installation und keine Aktualisierung. Optional wird nur das Modell geprüft bzw. geladen. |
| Ollama vorhanden, aber veraltet | Offizielles Aktualisierungsskript wird ausgeführt. |
| PATH nach Installation noch nicht aktualisiert | PowerShell neu öffnen und Skript erneut starten. |

Das Paket installiert keinen Whisper-Dienst. Dieser wird als eigener lokaler Dienst eingerichtet und später über die konfigurierte Whisper-Adresse verbunden.
