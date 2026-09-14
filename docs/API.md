# Konstruktionsprogramm API – erste Ausbaustufe

Die erste API-Grundlage bildet die hybride Produktverwaltung ab. Sie ist tRPC-basiert und bereits für die spätere Anbindung von Inventor/iLogic, Excel-Übergabesheets und einem lokalen CAD-Agenten strukturiert.

## Enthaltene Bereiche

| Bereich | Zweck |
|---|---|
| `health` | Öffentlicher Dienstestatus und Capability-Liste |
| `projects` | Projekte, konfigurierbarer Speicherort und Projektdateien |
| `projects.parameters` | Schlüsselparameter mit Richtung Excel → CAD, CAD → Excel oder bidirektional |
| `copyJournal` | Sichtbarer Kopierplan mit manuellen Dateinamen, achtstelligen Nummern und Freigabe |

## Kopierjournal-Workflow

1. `copyJournal.preview` erzeugt aus einer Quellstruktur einen persistenten Entwurf.
2. Die API schlägt für alle eigenen Komponenten achtstellige Dateinummern vor.
3. Normteile können im Modus `reuse_standards` ohne neue Dateinummer übernommen werden.
4. `copyJournal.updateItem` erlaubt die manuelle Änderung von Zielname, Nummer, Pfad und Aktion.
5. `copyJournal.approve` prüft doppelte Namen, fehlende Nummern und ungültige Nummern und setzt den Journalstatus auf `approved`.
6. Ein späterer CAD-Agent übernimmt ein freigegebenes Journal und führt die Inventor-kompatible Kopie, Referenzneuzuordnung, Excel-Kopie und iLogic-Aktualisierung aus.

## Bewusste Grenze dieser Ausbaustufe

Die API führt noch keine reale Inventor-Dateikopie aus. Sie bildet zunächst die kontrollierte, nachvollziehbare Auftrags- und Freigabeschicht. Dadurch kann die Referenz- und Kopierlogik unabhängig vom Windows-Arbeitsplatz entwickelt und getestet werden. Die nächste Integrationsstufe ist ein lokaler CAD-Agent auf dem Inventor-Arbeitsplatz.

## Geplante nächste Schnittstellen

- CAD-Agent-Aufträge und Laufstatus
- Excel-Übergabeblatt synchronisieren
- CAD-Rückgabeparameter und Stücklistenimport
- Dokument- und Zeichnungslinks
- Fertigungsregeln und Geometrieprüfungen
- lokale Spracheingabe und strukturierte Auftragsplanung
