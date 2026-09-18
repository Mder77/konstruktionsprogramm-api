# Lokaler 3ds-Max-Visualisierungs-Connector

Der Connector läuft auf der Windows-CAD-Workstation mit Autodesk Inventor und Autodesk 3ds Max. Er liest ein heruntergeladenes `*-3dsmax-szenario.json` im Format `konstruktionsprogramm.3dsmax-scenario.v1`.

## Dry-Run

```powershell
.\run-3dsmax-visualization.ps1 -ManifestPath .\container-3dsmax-szenario.json
```

Der Runner prüft das Manifest, fordert die sichtbare Eingabe `YES` an, kopiert den Auftrag in den Arbeitsordner und startet 3ds Max noch nicht.

## Lokale Ausführung

```powershell
.\run-3dsmax-visualization.ps1 -ManifestPath .\container-3dsmax-szenario.json -Execute
```

Vor der Ausführung muss der Benutzer das Szenario bestätigen. Der Runner sucht 3ds Max 2026 oder 2025, startet das MAXScript und schreibt ein Ausführungsprotokoll. Die aktuelle MAXScript-Stufe erzeugt eine Review-Szene; der vollständige JSON-Parser, Inventor-FBX-Import, Materialaufbau, Kamerafahrten und Render-Queue werden im nächsten Connector-Meilenstein ergänzt.

Es werden keine bestehenden Szenen automatisch überschrieben. Der Auftrag bleibt bis zur technischen Prüfung mit `humanReviewRequired=true` gekennzeichnet.
