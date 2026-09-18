# Lokaler 3ds-Max-Visualisierungs-Connector

Der Connector läuft auf der Windows-CAD-Workstation mit Autodesk Inventor und Autodesk 3ds Max. Er liest ein heruntergeladenes `*-3dsmax-szenario.json` im Format `konstruktionsprogramm.3dsmax-scenario.v2`.

## Dry-Run

```powershell
.\run-3dsmax-visualization.ps1 -ManifestPath .\container-3dsmax-szenario.json
```

Der Runner prüft das Manifest und alle in `source.cadAssets` genannten Dateien, fordert die sichtbare Eingabe `YES` an, schreibt eine Statusdatei und startet 3ds Max noch nicht.

## Lokale Ausführung

```powershell
.\run-3dsmax-visualization.ps1 -ManifestPath .\container-3dsmax-szenario.json -Execute
```

Der Runner sucht 3ds Max 2026 oder 2025, übergibt Manifest, Ausgabeordner und Statuspfad über lokale Umgebungsvariablen und startet das MAXScript. Das Skript importiert vorhandene CAD-Dateien, bereitet KI-Materialien, Beleuchtung, Kameras und den gewünschten Renderer vor und schreibt den Status `scene_prepared_check_render_output`.

Die Ausführung bleibt lokal und benötigt keinen Netzwerkzugriff. Es werden keine bestehenden Szenen automatisch überschrieben. Die finale Renderausgabe muss in 3ds Max geprüft werden; `humanReviewRequired=true` bleibt verpflichtend.
