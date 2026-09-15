# Lokaler Windows-Launcher

Dieser Launcher öffnet die Konstruktionsoberfläche lokal unter `http://127.0.0.1:8787`. Dadurch greift der Browser von einer lokalen HTTP-Seite auf Ollama unter `http://127.0.0.1:11434` zu. Die öffentliche HTTPS-Vorschau wird für den lokalen Ollama-Test nicht verwendet.

## Start

1. Entpacken Sie das Paket vollständig.
2. Starten Sie zuerst Ollama; `ollama list` muss `qwen3:14b` anzeigen.
3. Doppelklicken Sie `start-local-construction-program.cmd`.
4. Lassen Sie das schwarze Fenster geöffnet. Der Browser öffnet automatisch die Seite `http://127.0.0.1:8787/lokale-ki/verbinden`.
5. Tragen Sie dort ein:

```text
Ollama-Adresse:  http://127.0.0.1:11434
Ollama-Modell:   qwen3:14b
Whisper-Adresse: http://127.0.0.1:8178
```

6. Klicken Sie auf **Speichern** und anschließend **Verbindung prüfen**.

Die Oberfläche wird aus dem mitgelieferten Ordner `local-app` bedient. Es wird kein Cloud-Login und kein Zugriff auf Manus-MCP-Werkzeuge benötigt. Der Launcher verändert Inventor nicht.

## Voraussetzungen

- Windows 10 oder neuer
- Ollama mit `qwen3:14b`
- Python 3, falls es nicht bereits installiert ist
- Ollama muss lokal laufen

Wenn die Verbindung weiterhin fehlschlägt, prüfen Sie zuerst in CMD:

```cmd
curl http://127.0.0.1:11434/api/tags
```

