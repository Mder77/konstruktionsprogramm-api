# Inventor → 3ds Max: erste Exportstrecke

Die API enthält jetzt einen typisierten Exportplan für den lokalen Visualisierungs-Agenten. Der Agent soll auf einer Windows-Workstation mit Inventor und 3ds Max laufen.

## Ablauf

```text
Inventor-Baugruppe + Revision
          ↓
API erstellt Exportmanifest
          ↓
Lokaler CAD-/Visualisierungs-Agent
          ↓
Inventor öffnet Baugruppe und exportiert
          ↓
FBX/STEP/OBJ/STL + Manifest
          ↓
3ds Max importiert und bereitet die Szene vor
```

## Unterstützte Modi

| Modus | Zweck |
|---|---|
| `linked` | Referenzierbarer Visualisierungsstand für spätere Aktualisierung |
| `frozen` | unveränderlicher Stand für einen Film oder eine Freigabe |
| `simplified` | vereinfachte Geometrie für große Anlagen und schnelle Szenen |

Das Manifest hält Projekt-ID, Inventor-Datei, Revision, Einheiten, Format, Zielpfad und Exportoptionen fest. Standardformat für die Visualisierung ist FBX, weil Autodesk FBX Geometrie, Materialien, Beleuchtung und Animationsdaten zwischen kompatiblen Anwendungen übertragen kann. STEP, OBJ und STL sind zusätzlich vorgesehen.

## API-Vertrag

Der geschützte Endpunkt `visualizationExport.createPlan` erstellt zunächst nur den Auftrag. Er kopiert oder exportiert noch keine CAD-Datei. Die tatsächliche Ausführung gehört in den lokalen Agenten, der Inventor und 3ds Max auf dem Windows-Arbeitsplatz ansteuert. Dadurch bleiben CAD-Dateien im vorgesehenen Speicherort und die Webanwendung bleibt von Autodesk-Installationen unabhängig.

## Interaktiver Inventor-Kontext

Für das Weiterbauen während der Sichtprüfung wird ein separater Kontext-Snapshot benötigt. Der Adapter muss aktives Dokument, Auswahlhierarchie, Skizze beziehungsweise Bauteil oder Unterbaugruppe, Einheiten, relevante Parameter und Referenzen erfassen. Die KI darf daraus einen Änderungsplan erstellen, aber keine direkte unbestätigte Änderung senden. Vor Ausführung vergleicht der lokale Agent den Snapshot mit dem weiterhin geöffneten Inventor-Kontext; bei einer geänderten Auswahl, Revision oder Datei wird der Auftrag angehalten und erneut zur Freigabe vorgelegt.

## Nächste Integrationsstufe

1. Lokalen Agenten als Windows-Dienst oder Tray-Anwendung definieren.
2. Inventor-Kontextadapter für aktives Dokument und Auswahlhierarchie implementieren.
3. Inventor-API/iLogic-Exportregel für FBX und die weiteren Formate implementieren.
4. 3ds-Max-Python- beziehungsweise MAXScript-Importskript ergänzen.
5. Export- und Importprüfungen mit Hash, Revision und Einheiten zurückmelden.
6. Danach Szenenaufbau, Materialzuweisung, Kamerafahrten und Renderauftrag anbinden.
