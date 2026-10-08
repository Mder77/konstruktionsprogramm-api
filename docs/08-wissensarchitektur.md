# Wissensarchitektur für CAD-Projekte

## Drei getrennte Ebenen

| Ebene | Speicherort | Inhalt | Gültigkeit |
|---|---|---|---|
| Programmwissen | `_knowledge\program` | allgemeine CAD-/Inventor-Regeln, Skeleton-Prinzipien, Sicherheits- und Freigabelogik | alle Installationen nach Freigabe |
| Firmenwissen | Firmenhauptordner, `_knowledge` | Lagerkataloge, bevorzugte Blechstärken, Fertigungsrichtlinien, Konstruktionshandbuch, Firmenstandards und Inventor-Optionen | alle Projekte der Firma |
| Projektwissen | Projektordner, `_knowledge` | P&ID, Fotos, projektspezifische Kataloge, Fittings, Anschlussregeln, Gehäusemaße, Schweiß-/Klemmvorgaben | nur dieses Projekt |

## Priorität

Die Anwendung lädt nur freigegebene Quellen. Bei widersprüchlichen Vorgaben gilt: **Projektwissen überschreibt Firmenwissen, Firmenwissen überschreibt allgemeines Programmwissen**. Jede Quelle bleibt mit Dateiname, Pfad, Herkunft, Freigabestatus und optionaler Prüfsumme nachvollziehbar.

## P&ID-Workflow

1. P&ID, Fotos, Datenblätter und Kataloge in den Projekt-Wissensordner importieren.
2. Quellen klassifizieren und auf Lesbarkeit, Vollständigkeit und Freigabe prüfen.
3. Rohrleitungs-, Behälter-, Instrumenten- und Anschlussstruktur als Baugruppenplan ableiten.
4. Fehlende Nennweiten, Werkstoffe, Druckstufen, Anschlussarten und Messstellen als Rückfragen markieren.
5. Erst nach menschlicher Freigabe Skeletons, Unterbaugruppen und Einbaulagen an Inventor übergeben.

Eine P&ID wird nicht ungeprüft in eine fertige Fertigungskonstruktion umgewandelt. Unsichere Zuordnungen bleiben blockiert und erscheinen im Review-Journal.

## Rückführung von Lernerkenntnissen

Freigegebene, allgemeine Regeln können als `developer-knowledge-return.v1` exportiert werden. Der Export ist zustimmungspflichtig und enthält weder Projektnamen, Firmennamen noch Quellgeometrie. Kunden- und Firmendaten bleiben im lokalen Vault und werden nicht automatisch an den Programmierer übertragen.
