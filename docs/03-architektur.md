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

## Kontextkanal für geöffnete Inventor-Dokumente

Der lokale Inventor-Adapter liest bei einer Benutzeraktion ausschließlich den freigegebenen Bearbeitungskontext: aktives Dokument, stabile Dokument-ID/Pfad, Auswahlkette von Oberbaugruppe über Unterbaugruppe bis Bauteil oder Skizze, Einheiten, relevante Parameter und Abhängigkeiten. Eine reine Bildschirmposition oder Zoomstufe wird niemals als ausreichende Zieladressierung verwendet.

Der Kontext-Snapshot wird zusammen mit dem KI-Auftrag versioniert. Die KI erzeugt daraus einen Änderungsplan mit betroffenen Dateien und erwarteten Ergebnissen. Erst nach menschlicher Freigabe wird daraus ein eingeschränktes Inventor-/iLogic-Manifest. Der lokale Agent prüft vor Ausführung, dass das Dokument und die Auswahl noch mit dem Snapshot übereinstimmen; bei Abweichung wird der Auftrag angehalten und eine neue Bestätigung verlangt.

## Sicherheitsprinzipien
Keine Secrets im Frontend oder Repository. Keine impliziten externen Uploads. Projektwissen bleibt vom globalen Herstellerwissen getrennt. CAD-Dateien werden vor Änderungen gesichert und Referenzreparaturen protokolliert.

## Änderungsregel
Jede Änderung erhält Zweck, Tests, Dokumentation und einen wiederherstellbaren Checkpoint.
