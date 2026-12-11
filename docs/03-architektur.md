# 03 – Architektur und Datenflüsse

## Komponenten
- React/Tailwind-Frontend für Dialog, Journale und Freigaben
- Express/tRPC-Backend für projektbezogene Metadaten
- Drizzle/MySQL/TiDB für strukturierte Anwendungsdaten
- lokale Windows-Laufzeit für Ollama, Whisper, Inventor und 3ds Max
- Projektakte für Skripte, Berichte, Arbeitsaufträge und Auditdaten

## Vertrauensgrenzen
Browser/Webserver, lokaler KI-Endpunkt, CAD-Anwendung und Dateisystem sind getrennte Vertrauensbereiche. Direkte lokale Zugriffe erfolgen nur über den vorgesehenen lokalen Laufzeitpfad und nach Nutzeraktion.

Die WPF-/WebView2-Shell stellt für Ollama eine eng begrenzte lokale Bridge unter `/api/local-ai/ollama` bereit. Sie leitet ausschließlich `GET /api/tags` und `POST /api/chat` an `http://127.0.0.1:11434` weiter. Andere Hosts, Pfade und Methoden werden abgewiesen. Dadurch benötigt der Anwender keine `OLLAMA_ORIGINS`-Änderung, keinen CMD-Befehl und keinen separaten Windows-Connector; die CAD- und KI-Daten bleiben auf der Workstation.

## Datenfluss
Sprache/Datei → lokale Analyse → strukturierter Plan → Review/Journale → explizite Freigabe → lokale CAD-Ausführung → Audit/Projektakte.

## Kontextkanal für geöffnete Inventor-Dokumente

Der lokale Inventor-Adapter liest bei einer Benutzeraktion ausschließlich den freigegebenen Bearbeitungskontext: aktives Dokument, stabile Dokument-ID/Pfad, Auswahlkette von Oberbaugruppe über Unterbaugruppe bis Bauteil oder Skizze, Einheiten, relevante Parameter und Abhängigkeiten. Eine reine Bildschirmposition oder Zoomstufe wird niemals als ausreichende Zieladressierung verwendet.

Der Kontext-Snapshot wird zusammen mit dem KI-Auftrag versioniert. Die KI erzeugt daraus einen Änderungsplan mit betroffenen Dateien und erwarteten Ergebnissen. Erst nach menschlicher Freigabe wird daraus ein eingeschränktes Inventor-/iLogic-Manifest. Der lokale Agent prüft vor Ausführung, dass das Dokument und die Auswahl noch mit dem Snapshot übereinstimmen; bei Abweichung wird der Auftrag angehalten und eine neue Bestätigung verlangt.

## Sicherheitsprinzipien
Keine Secrets im Frontend oder Repository. Keine impliziten externen Uploads. Projektwissen bleibt vom globalen Herstellerwissen getrennt. CAD-Dateien werden vor Änderungen gesichert und Referenzreparaturen protokolliert.

Die Bridge verwendet keinen System-Proxy, keine externen Ziele und keine beliebige Shell. Zeitüberschreitungen und nicht erreichbares Ollama werden als lokaler Verbindungsfehler angezeigt. Ein lokaler Windows-PC-Test bleibt erforderlich, weil die Linux-Sandbox die WPF-/WebView2-Kompilierung nicht ausführen kann.

## Änderungsregel
Jede Änderung erhält Zweck, Tests, Dokumentation und einen wiederherstellbaren Checkpoint.
