# Kopierworkflow mit Referenzreparatur

Beim Kopieren einer Konstruktion wird zuerst eine vollständige Alt-zu-Neu-Dateikarte gebildet. Für jede kopierte IPT-, IAM- und IDW-Datei werden Quelle, Ziel, Dateityp, Aktion und bekannte Referenzen protokolliert. Interne Verweise werden ausschließlich auf Zieldateien derselben Kopiertransaktion umgeleitet; Normteile können als unveränderte Bibliotheksreferenzen erhalten bleiben.

## Freigabegates

Die Anwendung prüft Dateinamen, Nummern, doppelte Ziele, fehlende Referenzen und gesperrte Dateien. Nicht eindeutig zuordenbare Verweise erzeugen einen Konflikt und blockieren die Transaktion. Vor der Ausführung wird ein Backup im Unterordner `_automation/backup-before-copy` vorgesehen. Zusätzlich wird ein `rollback-manifest.json` erzeugt, damit die Operation nachvollziehbar zurückgenommen werden kann.

## Änderungsprotokoll

Das Originalprojekt bleibt unverändert. Jede Zieldatei erhält eine dokumentierte Quelle. Eine manuelle Namensänderung im Kopierjournal setzt den Status **Reparatur offen** und wird in den Reparaturplan aufgenommen. Die Ausführung wird erst nach Prüfung und Freigabe möglich.

Der Computer-Test muss später mit einer echten Inventor-Baugruppe prüfen, ob die erzeugten Zielreferenzen durch Inventor tatsächlich geöffnet, gespeichert und in abhängigen IDW-Dateien aktualisiert werden können.
