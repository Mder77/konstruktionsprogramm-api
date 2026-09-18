/* Konstruktionsprogramm -> Autodesk 3ds Max
   Lokale KI-Ausführung: Manifest -> Szene -> geprüfte Renderausgabe. */

fn kpReadManifest path = (
    if path == undefined or path == "" or not doesFileExist path then throw ("Manifest nicht gefunden: " + path)
    local stream = openFile path mode:"rt"
    local content = ""
    while not eof stream do content += (readLine stream) + "\n"
    close stream
    content
)

fn kpJsonObject path = (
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

fn kpColor value fallback = (
    if value == undefined then fallback else (color (value as integer) (value as integer) (value as integer))
)

fn kpCreateMaterial item index = (
    local materialName = try(item.Item["material"] as string) catch ("KI_Material_" + (index as string))
    local m = standardMaterial name:("KI_" + materialName)
    m.diffuse = (color 160 170 180)
    m.glossiness = 0.35
    m
)

fn kpImportCadAssets data = (
    local source = data.Item["source"]
    if source != undefined and source.Item["cadAssets"] != undefined do (
        local assets = source.Item["cadAssets"]
        for asset in assets do (
            local assetPath = asset as string
            if doesFileExist assetPath do try (importFile assetPath #noPrompt) catch (format "CAD-Import übersprungen: %\n" assetPath)
        )
    )
)

fn kpCreateMaterials data = (
    local scene = data.Item["scene"]
    local materials = if scene != undefined then scene.Item["materials"] else undefined
    if materials != undefined do for i = 1 to materials.Count do (kpCreateMaterial materials.Item[i] i)
)

fn kpCreateCameraShots data = (
    local shots = data.Item["shots"]
    local result = #()
    if shots != undefined do for i = 1 to shots.Count do (
        local shot = shots.Item[i]
        local cam = kpMakeReviewCamera ("KI_Shot_" + (i as string)) [500.0 * i,-650.0 * i,250.0 + (100.0 * i)] [0,0,250]
        at time 0 cam.pos = [500.0 * i,-650.0 * i,250.0 + (100.0 * i)]
        at time 100 cam.pos = [300.0 * i,-250.0 * i,500.0 + (150.0 * i)]
        append result cam
    )
    result
)

fn kpRenderApprovedShots cameras data = (
    local approved = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_RENDER_APPROVED"
    if approved != "YES" then (format "Renderfreigabe fehlt; es werden keine Bilder gerendert.\n"; return false)
    local outDir = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_OUTPUT"
    if outDir == undefined or outDir == "" then outDir = getDir #renderOutput
    makeDir outDir
    local scenarioId = data.Item["scenarioId"] as string
    for i = 1 to cameras.count do (
        local filename = outDir + "\\" + scenarioId + "_shot_" + (i as string) + ".png"
        try (render camera:cameras[i] outputFile:filename vfb:false) catch (format "Renderfehler bei Shot %: %\n" i filename)
    )
    true
)

fn kpConfigureRenderer data = (
    local renderData = data.Item["render"]
    local rendererName = if renderData != undefined then (renderData.Item["renderer"] as string) else "Arnold"
    format "KI-Renderer angefordert: %\n" rendererName
    -- Die konkrete Rendererklasse wird nur verwendet, wenn sie installiert ist.
    try (
        if rendererName == "Arnold" and (ClassOf Arnold_Renderer) != undefined do renderers.current = Arnold_Renderer()
    ) catch (format "Renderer nicht automatisch gesetzt; bitte in 3ds Max prüfen.\n")
    if renderData != undefined and renderData.Item["outputDirectory"] != undefined do (
        local outDir = renderData.Item["outputDirectory"] as string
        makeDir outDir
        rendOutputFilename = (outDir + "\\" + (data.Item["scenarioId"] as string) + ".png")
    )
)

fn kpWriteStatus data statusText = (
    local statusPath = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_STATUS"
    if statusPath != undefined and statusPath != "" do (
        local writer = dotNetObject "System.IO.StreamWriter" statusPath false
        writer.WriteLine ("{\"maxStatus\":\"" + statusText + "\",\"updatedAt\":\"" + (localTime as string) + "\"}")
        writer.Close()
    )
)

fn kpCreateReviewScene manifestPath = (
    local data = kpJsonObject manifestPath
    resetMaxFile #noPrompt
    local root = dummy name:"Konstruktionsprogramm_Szenario"
    root.boxsize = [100,100,100]
    root.wirecolor = color 30 90 120
    local ground = plane name:"KI_Umgebung_Boden" width:3000 length:3000
    ground.wirecolor = color 80 110 80
    kpMakeReviewLight "KI_Licht_Hauptlicht" [1000,-1000,1500] (color 255 240 220) 1.2
    kpMakeReviewLight "KI_Licht_Fuellung" [-800,300,700] (color 190 210 255) 0.5
    kpImportCadAssets data
    kpCreateMaterials data
    local cameras = kpCreateCameraShots data
    kpConfigureRenderer data
    local rendered = kpRenderApprovedShots cameras data
    select root
    kpWriteStatus data (if rendered then "render_finished_check_output" else "scene_prepared_check_render_output")
    format "Lokales KI-Manifest verarbeitet: %\n" manifestPath
    format "CAD-Import, Materialien, Licht, Kameras und Renderer wurden vorbereitet.\n"
)

localManifest = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_MANIFEST"
if localManifest != undefined and localManifest != "" then kpCreateReviewScene localManifest
