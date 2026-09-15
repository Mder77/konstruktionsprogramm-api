# Lokale KI auf der Windows-CAD-Workstation einrichten

Dieses Paket prüft zuerst, ob Ollama bereits installiert ist. Es führt nur dann eine Installation aus, wenn `ollama --version` nicht gefunden wird. Ist eine Mindestversion vorgegeben und die vorhandene Version zu alt, wird eine Aktualisierung gestartet. Eine aktuelle Installation bleibt unverändert.

## Ausführung

1. Entpacken Sie das Paket in einen lokalen Ordner.
2. Starten Sie `start-local-ai.cmd` per Doppelklick.
3. Das schwarze Fenster bleibt jetzt geöffnet und zeigt am Ende die erkannte Ollama-Version sowie `ollama list` an.
4. Zusätzlich wird im gleichen Ordner die Datei `local-ai-install.log` geschrieben.
5. Schließen Sie das Fenster erst, nachdem Sie die Ausgabe gelesen oder die Logdatei geprüft haben.

Wenn Ollama bereits installiert war, wird der offizielle Aktualisierungslauf mit `-UpdateIfInstalled` gestartet. Eine Neuinstallationsfrage wird nicht gestellt.

## Manuelle Prüfung

Falls das Fenster schon geschlossen wurde, öffnen Sie ein neues PowerShell-Fenster und führen Sie aus:

```powershell
ollama --version
ollama list
```

Wenn `ollama --version` eine Versionsnummer ausgibt, ist Ollama erreichbar. Wenn `ollama list` `qwen3:14b` auflistet, ist auch das Modell vorhanden. Falls das Modell fehlt:

```powershell
ollama pull qwen3:14b
```

## Direkte PowerShell-Ausführung

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\install-local-ai.ps1 -UpdateIfInstalled -InstallModel -Model qwen3:14b
```

Das Skript ruft für die Installation bzw. Aktualisierung das offizielle Ollama-Skript unter `https://ollama.com/install.ps1` ab. Prüfen Sie bei Firmenrechnern vorher die IT-Richtlinien und erlauben Sie gegebenenfalls die Ausführung durch Ihre IT-Abteilung.

Das Paket installiert keinen Whisper-Dienst. Dieser wird als eigener lokaler Dienst eingerichtet und später über die konfigurierte Whisper-Adresse verbunden.

## Browser mit Ollama verbinden

Wenn `ollama list` funktioniert, die Weboberfläche aber keine Verbindung herstellen kann, starten Sie zusätzlich `configure-ollama-browser-access.cmd`. Das Skript setzt `OLLAMA_ORIGINS` für die Weboberfläche, startet Ollama neu und lässt das Fenster zur Kontrolle geöffnet. Danach klicken Sie im Browser erneut auf **Verbindung prüfen**.

Das Skript erlaubt die konkrete Manus-Webadresse sowie lokale Entwicklungsadressen. Es weist ausdrücklich darauf hin, dass Ollama normalerweise keine eigene Benutzeranmeldung besitzt.
