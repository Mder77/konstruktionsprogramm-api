# 03 – Architektur und Datenflüsse

## Komponenten
- React/Tailwind-Frontend für Dialog, Journale und Freigaben
- Express/tRPC-Backend für projektbezogene Metadaten
- Drizzle/MySQL/TiDB für strukturierte Anwendungsdaten
- lokale Windows-Laufzeit für Ollama, Whisper, Inventor und 3ds Max
- Projektakte für Skripte, Berichte, Arbeitsaufträge und Auditdaten

## Vertrauensgrenzen
Browser/Webserver, lokaler KI-Endpunkt, CAD-Anwendung und Dateisystem sind getrennte Vertrauensbereiche. Direkte lokale Zugriffe erfolgen nur über den vorgesehenen lokalen Laufzeitpfad und nach Nutzeraktion.

## Datenfluss
Sprache/Datei → lokale Analyse → strukturierter Plan → Review/Journale → explizite Freigabe → lokale CAD-Ausführung → Audit/Projektakte.

## Sicherheitsprinzipien
Keine Secrets im Frontend oder Repository. Keine impliziten externen Uploads. Projektwissen bleibt vom globalen Herstellerwissen getrennt. CAD-Dateien werden vor Änderungen gesichert und Referenzreparaturen protokolliert.

## Änderungsregel
Jede Änderung erhält Zweck, Tests, Dokumentation und einen wiederherstellbaren Checkpoint.
