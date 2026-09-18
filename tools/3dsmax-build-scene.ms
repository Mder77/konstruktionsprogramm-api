/* Konstruktionsprogramm -> Autodesk 3ds Max
   Lokale KI-Ausführung: Manifest -> Review-Szene -> spätere Render-Queue.
   Der Runner setzt KONSTRUKTIONSPROGRAMM_MANIFEST und KONSTRUKTIONSPROGRAMM_OUTPUT. */

fn kpReadManifest path = (
    if path == undefined or path == "" or not doesFileExist path then throw ("Manifest nicht gefunden: " + path)
    local stream = openFile path mode:"rt"
    local content = ""
    while not eof stream do content += (readLine stream) + "\n"
    close stream
    content
)

fn kpJsonObject path = (
    -- Der .NET-Parser ist lokal und benötigt keine Netzwerkverbindung.
    local serializer = dotNetObject "System.Web.Script.Serialization.JavaScriptSerializer"
    serializer.DeserializeObject (kpReadManifest path)
)

fn kpMakeReviewCamera name position targetPosition = (
    local cam = freeCamera name:name
    cam.pos = position
    cam.target = targetPosition
    cam
)

fn kpMakeReviewLight name position lightColor multiplier = (
    local light = omniLight name:name
    light.pos = position
    light.rgb = lightColor
    light.multiplier = multiplier
    light
)

fn kpCreateReviewScene manifestPath = (
    local data = kpJsonObject manifestPath
    resetMaxFile #noPrompt
    local root = dummy name:"Konstruktionsprogramm_Szenario"
    root.boxsize = [100,100,100]
    root.wirecolor = color 30 90 120
    local ground = plane name:"KI_Umgebung_Boden" width:3000 length:3000
    ground.wirecolor = color 80 110 80
    local key = kpMakeReviewLight "KI_Licht_Hauptlicht" [1000,-1000,1500] (color 255 240 220) 1.2
    local fill = kpMakeReviewLight "KI_Licht_Fuellung" [-800,300,700] (color 190 210 255) 0.5
    local camera = kpMakeReviewCamera "KI_Kamera_Uebersicht" [1800,-1800,1100] [0,0,300]
    local interior = kpMakeReviewCamera "KI_Kamera_Innenraum" [300,-500,250] [0,0,250]
    local flyover = kpMakeReviewCamera "KI_Kamera_Kaminflug" [0,-2500,2200] [0,0,700]
    select root
    format "Lokales KI-Manifest geladen: %\n" manifestPath
    format "Review-Szene erstellt: Umgebung, Licht und Kameras sind vorbereitet.\n"
    format "Nächste lokale Agentenstufe: CAD-Assets importieren, Materialfelder anwenden, Renderer setzen und Shots rendern.\n"
)

localManifest = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_MANIFEST"
if localManifest != undefined and localManifest != "" then kpCreateReviewScene localManifest
