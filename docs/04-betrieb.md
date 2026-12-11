# 04 – Betrieb, Backup und Rollback

## Lokaler Betrieb
Ollama und Whisper laufen auf dem Anwender-PC. Die native WPF-/WebView2-Shell spricht Ollama ausschließlich über die integrierte lokale Bridge an; deren festes Ziel ist `127.0.0.1:11434`. Die Anwendung zeigt Modell- und Verbindungsstatus an. Der Anwender muss keine Browserfreigabe, `OLLAMA_ORIGINS`-Variable, CMD- oder PowerShell-Anweisung ausführen. CAD-Ausführung bleibt lokal und wird nicht still im Hintergrund gestartet.

Wenn Ollama nicht erreichbar ist, öffnet der Anwender im Programm „Lokale KI einrichten“. Der Firmeninstaller prüft die Laufzeit und das konfigurierte Modell automatisch. Die Meldung „Ollama nicht erreichbar oder Browserzugriff blockiert“ gehört zu älteren Browser-Direktaufrufen und darf im aktuellen nativen Release nicht mehr ausgegeben werden.

## Backup
Vor Kopieren, Umbenennen oder Referenzreparatur werden Originale, Manifest und Auditdaten in der Projektakte gesichert. Wissenspakete werden versioniert und mit Integritätsprüfung abgelegt.

## Rollback
Fehlerhafte Kopier- oder Umbenennungsvorgänge werden über Backup-Manifest und Referenzplan zurückgesetzt. Wissenspakete können durch eine ältere freigegebene Version ersetzt werden.

## Monitoring
Erfasst werden Anwendungsversion, Vorgangs-ID, Status, Fehlerklasse und Zeitstempel. Keine Tokens, privaten Schlüssel oder unnötigen personenbezogenen Inhalte in Logs.

## Wiederherstellungstest
Vor Pilotbetrieb: Testprojekt kopieren, absichtlich einen Konflikt erzeugen, Rollback ausführen und Ergebnis manuell bestätigen.
