# Visualisierungsstudio für Autodesk 3ds Max

Das Programm enthält jetzt die vorbereitete Schnittstelle für freie Szenariobeschreibungen. Der Benutzer beschreibt auf Deutsch die gewünschte Anlage, Umgebung, Materialien und Kamerafahrten. Die lokale Qwen-Instanz erzeugt daraus ein strukturiertes Szenario. Inventor-CAD-Modelle und 3ds-Max-Umgebung werden getrennt behandelt.

## Ablauf

1. Auf `/visualisierung` wird ein Filmszenario eingegeben.
2. Qwen läuft lokal über Ollama; die Beschreibung verlässt den Rechner nicht, sofern der lokale Endpunkt verwendet wird.
3. Die Antwort wird in CAD-Assets, Umgebung, Materialien, Kamerashots und Renderparameter überführt.
4. Ein Manifest im Format `konstruktionsprogramm.3dsmax-scenario.v1` wird heruntergeladen.
5. Ein späterer Windows-Agent liest das Manifest, exportiert die freigegebene Inventor-Baugruppe und erstellt in Autodesk 3ds Max die Szene.
6. 3ds Max übernimmt Import, Materialien, Licht, Kamerafahrten und lokales Rendering.

Die aktuelle Ausbaustufe erzeugt den Szenenauftrag; sie startet noch keinen Renderprozess. Der nächste lokale Connector-Schritt ist ein 3ds-Max-Python-/MAXScript-Runner mit Importprüfung, Szenenaufbau, Kamerafahrten, Renderausgabe und Hash-/Revisionsprotokoll. Jede Ausgabe bleibt zunächst `humanReviewRequired=true`.

## Produktname

Das Autodesk-Produkt für die komplexe 3D-Szenenerstellung, Animation und Filmrendering ist **Autodesk 3ds Max**. Inventor bleibt das technische CAD-System; 3ds Max ist das Visualisierungs- und Animationssystem.
