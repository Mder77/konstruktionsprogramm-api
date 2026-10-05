# 04 – Betrieb, Backup und Rollback

## Lokaler Betrieb
Ollama und Whisper laufen auf dem Anwender-PC. Die Anwendung zeigt Endpunkt, Modell, GPU-Diagnose und Verbindungsstatus an. CAD-Ausführung bleibt lokal und wird nicht still im Hintergrund gestartet.

## Backup
Vor Kopieren, Umbenennen oder Referenzreparatur werden Originale, Manifest und Auditdaten in der Projektakte gesichert. Wissenspakete werden versioniert und mit Integritätsprüfung abgelegt.

## Rollback
Fehlerhafte Kopier- oder Umbenennungsvorgänge werden über Backup-Manifest und Referenzplan zurückgesetzt. Wissenspakete können durch eine ältere freigegebene Version ersetzt werden.

## Monitoring
Erfasst werden Anwendungsversion, Vorgangs-ID, Status, Fehlerklasse und Zeitstempel. Keine Tokens, privaten Schlüssel oder unnötigen personenbezogenen Inhalte in Logs.

## Wiederherstellungstest
Vor Pilotbetrieb: Testprojekt kopieren, absichtlich einen Konflikt erzeugen, Rollback ausführen und Ergebnis manuell bestätigen.
