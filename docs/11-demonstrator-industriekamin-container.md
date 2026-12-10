# Demonstrator: Bürocontainer, Server, Kraftwerk und Industriekamin

## 1. Zweck

Der Demonstrator zeigt den geplanten End-to-End-Weg: fachliche Beschreibung, Skeleton-Planung in Inventor, räumlich abhängige Unterbaugruppen, Excel-/iLogic-Vorbereitung, kontrollierter CAD-Export, Szenenaufbau in 3ds Max und vorbereitete Kamerafahrt mit Audio-Markern.

Die Anlage ist eine Vision-/Review-Szene. Sie ist kein freigegebenes Fertigungsmodell, keine Energie- oder Sicherheitsauslegung und kein Nachweis für Bitcoin-Ertrag, Druck, Temperatur, Emissionen oder Netzanschluss.

## 2. Anlagenstruktur

- 20-Fuß-Bürocontainer mit Außenstrukturblech, Tür und Serverraum.
- Sechs Serverracks mit insgesamt 24 wiederholbaren Servermodulen.
- Servermodule mit Gehäuse, Status-LED und Platzhalter für freigegebene Kaufteilmodelle.
- Wärmekraftwerk-Container mit Kühlung, Wartungsklappe und Statusanzeige.
- Isolierte Abgasleitung vom Kraftwerk zum Industriekamin.
- Industriekamin mit Schaft, Krone, Ringen und Verstrebungen.
- Trafostation mit Warnfeld und Statusbeschriftung.
- Betonfläche, Grasinseln und Wolken für die äußere Umgebung.

## 3. Inventor-Aufbau

Der Aufbau beginnt mit `SK-000 Hauptanlage`. Darunter liegen eigene Skeletons für Bürocontainer, Serverraum, wiederholbare Servereinheit, Kraftwerk, Abgasleitung, Kamin und Trafostation. Die im Manifest angegebenen Ursprünge dienen als nachvollziehbare räumliche Einbaupositionen. Die konkrete Inventor-Geometrie muss auf dem Windows-PC erzeugt und geprüft werden.

Die Modellierungsentscheidung lautet: Konstruktionsaufwand wird im Skeleton vorbereitet; Kaufteile bleiben als spezifizierte Komponenten austauschbar. Gemeinsame Nullpunkte und dokumentierte UCS verhindern eine unkontrollierte Ansammlung unabhängiger Ursprünge.

## 4. Export und Übergabe

1. Inventor-Projekt und Skeleton werden aus dem Programm heraus als freigegebener Auftrag geplant.
2. Der lokale Agent prüft Projektpfad, Dateiendungen, Freigabe, Backup und Prüfsumme.
3. Inventor exportiert den freigegebenen Stand bevorzugt als FBX; STEP, OBJ und STL sind zusätzliche Formate.
4. Der Export wird mit Revision, Einheiten, Ursprungsdefinition und Hash in der Projektakte gespeichert.
5. 3ds Max importiert nur freigegebene Assets und erzeugt die Review-Szene.

## 5. Kamerafahrt

| Shot | Inhalt |
|---|---|
| 01 | Anflug über die Betonfläche zur Gesamtanlage |
| 02 | Eintritt in den Bürocontainer |
| 03 | Serverracks und Status-LEDs |
| 04 | Kraftwerk, Wartungsklappe und Kühlung |
| 05 | Abgasleitung und sichtbare Isolierung |
| 06 | Flug am Industriekamin nach oben |
| 07 | Trafostation und Gesamtübersicht |

Die Kameras sind in der Review-Szene vorhanden. Eine Produktionssequenz wird erst nach menschlicher Freigabe gerendert.

## 6. Audio-Cues

Die Szene enthält räumliche Marker für Schritte, Serverlüfter, Rohrströmung, Kaminwind, Trafobrummen und Intro-Musik. Diese Marker sind keine fertigen Aufnahmen. Audio-Dateien dürfen nur mit dokumentierter Lizenz oder als lokal erzeugte, freigegebene KI-Ausgabe verwendet werden.

## 7. Abnahmekriterien

- Manifest wird als `humanReviewRequired=true` erkannt.
- Alle Skeletons besitzen ID, Zweck, Ursprung und UCS.
- Alle Demo-Komponenten sind einem Modus `in_house` oder `purchased` zugeordnet.
- Exportformate und Zielpfade sind dokumentiert.
- 3ds-Max-Skript erzeugt Container, Server, Kraftwerk, Rohrleitung, Kamin, Trafostation und Umgebung.
- Kameras und Audio-Cue-Marker sind in der Szene auffindbar.
- Render bleibt ohne sichtbare Freigabe blockiert.
- Windows-Test protokolliert Inventor-Version, 3ds-Max-Version, verwendeten Renderer, Importwarnungen, Renderausgabe und Rollback.

## 8. Grenzen

Die Linux-Sandbox kann Autodesk Inventor, 3ds Max und den Windows-Agenten nicht ausführen. Deshalb sind die Artefakte vorbereitet, aber nicht als tatsächliche Autodesk-Erzeugung abgenommen. Maße, Normen, Statik, Thermik, Abgas, Brandschutz, Schallschutz, elektrische Auslegung und Fertigung müssen separat menschlich geprüft werden.
