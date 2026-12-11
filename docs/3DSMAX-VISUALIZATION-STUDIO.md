# Visualisierungsstudio für Autodesk 3ds Max

Das Programm enthält eine lokale KI-Schnittstelle für freie Szenariobeschreibungen. Der Benutzer beschreibt auf Deutsch die gewünschte Anlage, Umgebung, Oberflächen, Materialien, Lichtstimmung, Kamerafahrten und Ausgabe. Die lokale Qwen-Instanz erzeugt daraus ein strukturiertes Szenario. Inventor-CAD-Modelle und 3ds-Max-Umgebung werden getrennt behandelt.

## Ablauf

1. Auf `/visualisierung` wird ein Filmszenario eingegeben. Optional werden vorhandene Inventor-Dateien oder andere Eingabedateien über den späteren lokalen Connector zugeordnet.
2. Qwen läuft lokal über Ollama; die Beschreibung verlässt den Rechner nicht, sofern der lokale Endpunkt verwendet wird.
3. Die KI strukturiert CAD-Assets, Umgebung, Oberflächen, Materialien, Licht, Kamerafahrten und Renderer-Einstellungen.
4. Ein Manifest im Format `konstruktionsprogramm.3dsmax-scenario.v2` wird als prüfpflichtige Projektakte vorbereitet.
5. Der sichtbare Button „3ds Max öffnen und Szene übergeben“ fordert nach Rechteprüfung die menschliche Freigabe an. Die native WPF-Brücke erkennt die lokale 3ds-Max-Installation, legt das Manifest unter `Dokumente\Konstruktionsprogramm Projekte\<Projekt>\_automation\3dsmax` ab und startet anschließend ausschließlich die erkannte Anwendung.
6. Die aktuelle Revision erzeugt noch keine `.max`-Szene und führt kein MAXScript automatisch aus. Die nächste Ausbaustufe importiert die Inventor-Exporte, wendet die von der KI geplanten Materialien und Lichter an, setzt den gewählten Renderer und erzeugt die Kamerafahrten.
7. 3ds Max rendert die freigegebenen Shots lokal als MP4 oder Bildsequenz.

Die KI soll später die Renderer bedienen, aber niemals unkontrolliert vorhandene Szenen überschreiben oder ohne Review rendern. Jeder Auftrag bleibt bis zur technischen Prüfung mit `humanReviewRequired=true` gekennzeichnet. Die aktuelle Ausbaustufe startet noch keine Produktions-Render-Queue.
