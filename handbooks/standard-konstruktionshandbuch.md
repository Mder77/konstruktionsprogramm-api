# Standard-Konstruktionshandbuch

**Status:** verbindliche Programm-Basis, Änderungen nur über versionierte Freigabe  
**Geltungsbereich:** alle Projekte, sofern Firmen-, User- oder Projektregeln nichts Spezifischeres freigeben

## 1. Grundprinzipien

1. Große Baugruppen zuerst als Skeleton-Struktur planen.
2. Gemeinsame Nullpunkte, XYZ-Richtung und dokumentierte UCS verwenden.
3. Unterbaugruppen räumlich an der vorgesehenen Einbaulage planen.
4. Fertigungs-, Visualisierungs-, Kaufteil- und Platzhaltermodelle unterscheiden.
5. Menschliche technische, fertigungstechnische und sicherheitsrelevante Endfreigabe verlangen.
6. Originaldateien nie ohne Backup und freigegebenes Änderungsmanifest überschreiben.

## 2. Projekt- und Ordnerprinzip

Gemeinsame Standardbibliotheken, freigegebene Kaufteile, Templates, Standardregeln und freigegebene Projekte liegen im öffentlichen Firmen-/Serverbereich. Persönliche Projekte, persönliche Dialoge, User-Handbuch, lokale Wissenskandidaten und persönliche Logs liegen im Benutzerprofil.

Ein Projekt enthält mindestens `_automation`, `_project`, `_visualization`, `CAD`, `Excel`, `Drawings`, `Manufacturing`, `References`, `Handbook` und `Logs`. Die genaue Projektstruktur wird durch das Projektmanifest versioniert.

## 3. Inventor-Regeln

Die KI darf Inventor-Version, Projektdatei, Vorlagen und Bibliothekspfade nur nach Analyse und Benutzerbestätigung einstellen. Eine `.ipj`-Datei wird neu oder als freigegebene Variante angelegt. Standardteile werden nicht kopiert, wenn sie als freigegebene Bibliotheks- oder Kaufteile markiert sind. Veränderte Dateien erhalten neue Dateinamen, Nummern und reparierte Referenzen.

Excel-/iLogic-Übergaben werden mit Parametern, Einheiten, Richtung und Quelle dokumentiert. Zeichnungen werden aus freigegebenen Templates erzeugt und bleiben prüfpflichtig.

## 4. Wissen und Lernen

Die KI darf aus Dialogen Regelkandidaten erstellen. Jeder Kandidat enthält Quelle, Projekt, Prompt-Hash, Begründung, Beispiele, Konfidenz und Status. Neue Regeln sind zunächst `candidate`. Erst ein menschlicher Reviewer darf sie als `approved` aktivieren.

Das Standardhandbuch wird nicht durch einen einzelnen Dialog überschrieben. Firmenregeln, User-Regeln und Projektregeln werden als getrennte versionierte Ebenen gespeichert.

## 5. Sicherheit und Freigaben

CAD-Manifeste, Referenz-Neuaufbau, Variantenkopien, Renderer, Audio und externe Transfers benötigen sichtbare Freigabe. Netzwerk ist standardmäßig aus. Ungeklärte Lizenz-, Pfad-, Referenz- oder Sicherheitsfragen blockieren die Ausführung.

## 6. Änderungsformat

Jede Erweiterung dieses Handbuchs benötigt:

- Änderungs-ID und Version
- auslösendes Dialog- oder Review-Journal
- betroffene Regel
- Begründung und Beispiel
- Risiko- und Geltungsbereich
- menschliche Freigabe
- Rücknahmemöglichkeit
