# Referenz-Neuaufbau und Lizenzgrenzen

## 1. Zweck

Die Anwendung soll aus technischen Referenzen eigenständige, parametrische Projekte vorbereiten können. Unterstützte Eingangsarten sind:

- PDF- und gescannte 2D-Zeichnungen einschließlich Drei-Tafel-Ansichten und Stücklisten
- Bilder und Fotos als visuelle Referenzen
- AutoCAD DWG
- MicroStation DGN
- Inventor IPT, IAM und IDW
- SolidWorks SLDPRT, SLDASM und SLDDRW
- STEP/STP als neutrale 3D-Geometrie
- zugehörige Excel-Parameter und Stücklisten

## 2. Technischer Workflow

1. Quellen werden lokal ausgewählt, klassifiziert und in der Projektakte registriert.
2. PDF und Bilder werden über OCR, Ansichts- und Maßstabanalyse vorbereitet.
3. IPT/IAM/IDW und SolidWorks-Dateien werden hinsichtlich Baugruppenstruktur, sichtbaren Parametern, Referenzen, Zeichnungen und Stücklisten analysiert.
4. STEP wird als BRep-Quelle importiert und einer Feature-Erkennung unterzogen. Feature-Zuordnungen mit geringer Sicherheit werden als Rückfrage markiert.
5. Die lokale KI erzeugt einen Neuaufbauplan mit Bauteilen, Baugruppen, Skeletons, UCS, Parametern, Werkstoffen, Fertigungsarten und fehlenden Angaben.
6. Der lokale Windows-Agent erzeugt nur nach Freigabe neue Inventor-Dateien: IPT, IAM, IDW/PDF, Excel-/iLogic-Übergabe, Stückliste und Prüfjournal.
7. Jede neue Datei erhält einen neuen Namen, eine neue Nummer, neue Parameter und neue Referenzen. Quelldateien werden nicht überschrieben.
8. Ein Vier-Augen-Review prüft Quellenzuordnung, Maßstab, Stückliste, Geometrie, Abhängigkeiten, Toleranzen und Zeichnungen.

## 3. Education- und Studentenlizenzdateien

Technisch können Education-/Studenten-Dateien als Referenz gelesen und für einen Neuaufbau verwendet werden, sofern Autodesk-Dateiformat, Version und lokale Lizenz die Analyse erlauben. Die Anwendung behandelt diese Quellen standardmäßig als `reference_only`.

Wichtig: Eine Studenten- oder Education-Datei wird dadurch nicht automatisch zu einer kommerziell freigegebenen Datei. Education-Dateien können Kennzeichnungen und Nutzungsbeschränkungen enthalten. Vor kommerzieller Nutzung müssen die Herkunft, die Lizenzbedingungen, die Rechte des Auftraggebers und die Zulässigkeit des geplanten Neuaufbaus geprüft werden. Das Programm dokumentiert diese Prüfung, ersetzt aber keine Lizenz- oder Rechtsberatung.

Der sichere technische Weg lautet daher: Quelldatei unverändert als Referenz archivieren, Anforderungen und Maße nachvollziehbar extrahieren, Geometrie/Skizzen/Parameter/iLogic neu erstellen, neue Dateinamen und neue Verknüpfungen erzeugen und die unabhängige Ausgabe durch Menschen freigeben.

## 4. Was bereits vorbereitet ist

- Die Oberfläche `/referenz-neuaufbau` unterstützt alle genannten Quelltypen.
- Das Manifestformat `konstruktionsprogramm.reference-rebuild.v2` beschreibt Analysemodus, Herkunft, Unabhängigkeitsregel, Ausgaben, Prüfungen und Lizenzhinweis.
- Der lokale Agentenvertrag enthält die Operation `reference_rebuild_manifest`.
- Der Batch-Neuaufbau enthält bereits PDF, DWG, DGN, SolidWorks und STEP mit Rückfragen, Stücklistenabgleich, Abhängigkeitsbaum und Reviewstatus.
- Automatisierte Tests prüfen die Formatklassifizierung und die unabhängigen Ausgaben.

## 5. Noch auf Windows nachzuweisen

Die Linux-Sandbox kann Inventor und SolidWorks nicht ausführen. Auf dem Windows-Ziel-PC müssen noch nachgewiesen werden: echte Dateianalyse, PDF-/Bild-OCR, Autodesk-API-Zugriff, SolidWorks-Import, STEP-Feature-Erkennung, Erzeugung der neuen IPT/IAM/IDW-Dateien, Excel-/iLogic-Verknüpfung, Dateireparatur und Öffnen der unabhängigen Ausgabe in einer professionellen Inventor-Lizenz.

Bis zu diesem Nachweis lautet der Status **vorbereitet / review_required**, nicht „produktionsfertig freigegeben“.
