# Erlaubte Endpunkte

| Schnittstelle | Zweck | Authentifizierung | Daten | Status |
|---|---|---|---|---|
| lokale Ollama-Adresse, Standard `127.0.0.1:11434` | Text-/Planerzeugung | lokale Konfiguration | freigegebener Prompt | vorgesehen |
| lokaler Whisper-Dienst, Standard `127.0.0.1:8178` | Transkription | lokale Konfiguration | freigegebene Audiodatei | vorgesehen |
| Projekt-API | Metadaten und Journale | Anwendungssitzung | Projektmetadaten | vorhanden |
| Inventor/3ds Max | lokale Automatisierung | Nutzeraktion/Windows-Laufzeit | freigegebene CAD-Dateien | kontrollierter PC-Test |

Keine impliziten externen Uploads. Jeder neue Endpoint benötigt Zweck, Datenformat, Timeout, Retry, Fehlerbehandlung, Rate-Limit und Freigabe.
