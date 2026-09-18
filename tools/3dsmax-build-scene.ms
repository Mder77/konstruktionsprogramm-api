/* Konstruktionsprogramm -> Autodesk 3ds Max
   Sicherheitsmodus: liest nur ein geprüftes Szenario-Manifest und baut eine Review-Szene.
   Kein automatisches Überschreiben bestehender Szenen und kein finaler Produktionsfreigabestatus. */

fn kpReadManifest path = (
    if not doesFileExist path then throw ("Manifest nicht gefunden: " + path)
    local text = (openFile path mode:"rt")
    local content = ""
    while not eof text do content += (readLine text) + "\n"
    close text
    content
)

fn kpCreateReviewScene manifestPath = (
    local manifestText = kpReadManifest manifestPath
    resetMaxFile #noPrompt
    -- Der lokale Agent ergänzt in der nächsten Stufe den JSON-Parser und importiert
    -- die in source.cadAssets referenzierten FBX-Dateien.
    local root = dummy name:"Konstruktionsprogramm_Szenario"
    root.boxsize = [100,100,100]
    root.wirecolor = color 30 90 120
    local label = text name:"Konstruktionsprogramm_Review" text:"3ds-Max Review: Manifest geladen"
    label.parent = root
    label.pos = [0,0,60]
    format "Manifest geladen: %\n" manifestPath
    format "Nächste Stufe: CAD-Import, Materialien, Kamerafahrten und Render-Queue.\n"
    select root
)

-- Ausführung durch den Windows-Runner:
-- kpCreateReviewScene @manifestPath
