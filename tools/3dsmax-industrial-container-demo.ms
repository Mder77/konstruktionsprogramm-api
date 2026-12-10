/*
  Konstruktionsprogramm – fortgeschrittene Industriecontainer-Demo für 3ds Max
  Zweck: Review-Szene aus freigegebenem Manifest vorbereiten.
  Sicherheitsgrenze: kein beliebiger Shell-Aufruf, kein Rendern ohne sichtbare Freigabe.
*/

fn kpReadText path = (
    if path == undefined or path == "" or not doesFileExist path then throw ("Datei nicht gefunden: " + path)
    local f = openFile path mode:"rt"
    local t = ""
    while not eof f do t += (readLine f) + "\n"
    close f
    t
)

fn kpJson path = (
    local s = dotNetObject "System.Web.Script.Serialization.JavaScriptSerializer"
    s.DeserializeObject (kpReadText path)
)

fn kpMat name diffuseColor gloss:0.35 metal:false = (
    local m = standardMaterial name:("KP_" + name)
    m.diffuse = diffuseColor
    m.glossiness = gloss
    m.metalness = if metal then 0.65 else 0.0
    m
)

fn kpBox name p s mat = (
    local o = box name:name length:s.x width:s.y height:s.z
    o.pos = p
    o.material = mat
    o
)

fn kpCylinder name p radius height mat sides:32 = (
    local o = cylinder name:name radius:radius height:height sides:sides
    o.pos = p
    o.material = mat
    o
)

fn kpPipe name p radius height mat = (
    local o = cylinder name:name radius:radius height:height sides:32
    o.pos = p
    o.material = mat
    o
)

fn kpText name p value mat = (
    local o = text name:name text:value size:90 extrude:4
    o.pos = p
    o.material = mat
    o
)

fn kpLookCamera name p target = (
    local c = freeCamera name:name
    c.pos = p
    c.target = target
    c
)

fn kpLight name p colorValue multiplier = (
    local l = omniLight name:name
    l.pos = p
    l.rgb = colorValue
    l.multiplier = multiplier
    l
)

fn kpMakeContainer name p length:6058 width:2438 height:2591 bodyMat trimMat = (
    local root = dummy name:(name + "_ROOT")
    root.pos = p
    kpBox (name + "_Boden") [0,0,80] [length,width,160] bodyMat
    kpBox (name + "_Dach") [0,0,height-80] [length,width,160] bodyMat
    kpBox (name + "_Wand_L") [0,-width/2+80,height/2] [length,160,height] bodyMat
    kpBox (name + "_Wand_R") [0,width/2-80,height/2] [length,160,height] bodyMat
    kpBox (name + "_Wand_V") [-length/2+80,0,height/2] [160,width,height] bodyMat
    kpBox (name + "_Wand_H") [length/2-80,0,height/2] [160,width,height] bodyMat
    for x in #(-length/2+300, length/2-300) do (
        for y in #(-width/2+150, width/2-150) do kpBox (name + "_Eckprofil_" + x as string + "_" + y as string) [x,y,height/2] [160,160,height] trimMat
    )
    root
)

fn kpMakeDoor name p w h bodyMat frameMat = (
    kpBox (name + "_Blatt") p [w,80,h] bodyMat
    kpBox (name + "_RahmenOben") [p.x,p.y,p.z+h/2-35] [w+100,120,70] frameMat
    kpBox (name + "_RahmenLinks") [p.x-w/2,p.y,p.z] [70,120,h] frameMat
    kpBox (name + "_RahmenRechts") [p.x+w/2,p.y,p.z] [70,120,h] frameMat
)

fn kpMakeServerRack name p rackMat accentMat = (
    kpBox (name + "_Rahmen") p [900,900,2100] rackMat
    for z in #(250,550,850,1150,1450,1750) do (
        kpBox (name + "_Server_" + z as string) [p.x,p.y,p.z-1050+z] [820,760,130] accentMat
        local led = sphere name:(name + "_LED_" + z as string) radius:22
        led.pos = [p.x+380,p.y-390,p.z-1050+z]
        led.material = kpMat (name + "_LED_Mat_" + z as string) (color 30 220 100) gloss:0.8
    )
)

fn kpMakePowerUnit name p bodyMat hotMat = (
    kpBox (name + "_Gehaeuse") p [4300,2700,2500] bodyMat
    kpBox (name + "_Wartungsklappe") [p.x-2150,p.y,p.z] [80,2100,1900] hotMat
    for x in #(-1400,0,1400) do kpCylinder (name + "_Kuehler_" + x as string) [p.x+x,p.y-1450,p.z] 350 2000 hotMat
    kpCylinder (name + "_Abgasstutzen") [p.x+1500,p.y,p.z+1500] 280 1400 hotMat
    kpText (name + "_Status") [p.x-1600,p.y-1370,p.z+300] "HEAT-TO-POWER" (kpMat (name + "_StatusMat") (color 245 220 80) gloss:0.55)
)

fn kpMakeChimney name p steelMat = (
    kpCylinder (name + "_Schaft") [p.x,p.y,p.z+4500] 750 9000 steelMat
    kpCylinder (name + "_Krone") [p.x,p.y,p.z+9050] 900 350 steelMat
    for z in #(2200,4200,6200,8200) do (
        local ring = torus name:(name + "_Ring_" + z as string) radius1:760 radius2:55
        ring.pos = [p.x,p.y,p.z+z]
        ring.material = steelMat
    )
    for z in #(1800,3600,5400,7200) do (
        local brace = box name:(name + "_Brace_" + z as string) length:180 width:120 height:1800
        brace.pos = [p.x+700,p.y,p.z+z]
        brace.rotation = eulerangles 0 15 0
        brace.material = steelMat
    )
)

fn kpMakePipeRun name a b outerMat insulationMat = (
    local d = b-a
    local len = length d
    local mid = (a+b)/2
    local outer = cylinder name:(name + "_Rohr") radius:230 height:len sides:32
    outer.pos = mid
    outer.material = outerMat
    outer.rotation = (quat 0 0 0 1)
    local inner = cylinder name:(name + "_Isolierung") radius:330 height:len sides:32
    inner.pos = mid
    inner.material = insulationMat
    /* Orientierung wird bei der finalen Exportstufe anhand der UCS-Daten gesetzt. */
    outer
)

fn kpImportAssets data = (
    local source = data.Item["source"]
    if source != undefined and source.Item["cadAssets"] != undefined do (
        for item in source.Item["cadAssets"] do (
            local path = item as string
            if doesFileExist path do try (importFile path #noPrompt) catch (format "CAD-Import übersprungen: %\n" path)
        )
    )
    local v = data.Item["visualizationAssets"]
    if v != undefined do for item in v do (
        local path = item.Item["path"] as string
        if doesFileExist path do try (importFile path #noPrompt) catch (format "Visualisierungsimport übersprungen: %\n" path)
    )
)

fn kpAddEnvironment groundMat grassMat cloudMat = (
    local ground = plane name:"KP_Umgebung_Betonflaeche" width:36000 length:28000
    ground.material = groundMat
    ground.pos = [5000,0,0]
    for i = 1 to 18 do (
        local g = plane name:("KP_Grasflaeche_" + i as string) width:3200 length:1800
        g.material = grassMat
        g.pos = [random -12000 22000, random 3500 9000, 8]
    )
    for i = 1 to 8 do (
        local c = sphere name:("KP_Wolke_" + i as string) radius:(random 500 1200)
        c.scale = [2.5,1.1,0.7]
        c.pos = [random -9000 19000, random 6000 12000, random 5000 9000]
        c.material = cloudMat
    )
)

fn kpMakeCameras = (
    local cams = #()
    local c1 = kpLookCamera "KP_CAM_01_Anflug" [-9000,-8500,2200] [2500,0,1600]
    local c2 = kpLookCamera "KP_CAM_02_ContainerInnenraum" [-2200,-950,1400] [2200,0,1200]
    local c3 = kpLookCamera "KP_CAM_03_Serverracks" [2100,-1200,1300] [3000,0,1200]
    local c4 = kpLookCamera "KP_CAM_04_Kraftwerk" [7200,-5000,2800] [9000,0,1300]
    local c5 = kpLookCamera "KP_CAM_05_Rohrverbindung" [10500,-2200,4000] [12500,0,4500]
    local c6 = kpLookCamera "KP_CAM_06_Kaminflug" [11800,-2800,1800] [12500,0,8500]
    local c7 = kpLookCamera "KP_CAM_07_Trafo_und_Gesamtanlage" [17800,6500,4200] [6000,0,1800]
    append cams c1; append cams c2; append cams c3; append cams c4; append cams c5; append cams c6; append cams c7
    at time 0 c1.pos = [-9000,-8500,2200]
    at time 100 c1.pos = [3000,-6000,1800]
    at time 0 c5.pos = [9000,-3500,3200]
    at time 100 c5.pos = [12500,-3000,6500]
    at time 0 c6.pos = [11200,-2800,1800]
    at time 100 c6.pos = [12600,-2200,9500]
    cams
)

fn kpAudioMarkers = (
    local markers = #(
        #("KP_AUDIO_01_Schritte", [0,-800,20], "steps"),
        #("KP_AUDIO_02_Serverluefter", [2500,0,1100], "server_fans"),
        #("KP_AUDIO_03_Rohrstroemung", [10500,0,3200], "pipe_flow"),
        #("KP_AUDIO_04_Kaminwind", [12500,0,8500], "wind"),
        #("KP_AUDIO_05_TrafoBrummen", [14500,2600,1200], "transformer_hum"),
        #("KP_AUDIO_06_IntroMusik", [0,0,0], "music_intro")
    )
    for marker in markers do (
        local d = dummy name:marker[1]
        d.pos = marker[2]
        d.wirecolor = color 220 170 40
        setUserProp d "audioCue" marker[3]
    )
)

fn kpRenderIfApproved data cams = (
    local approved = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_RENDER_APPROVED"
    if approved != "YES" then (format "Review-Szene vorbereitet. Renderfreigabe fehlt.\n"; return false)
    local outDir = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_OUTPUT"
    if outDir == undefined or outDir == "" then outDir = getDir #renderOutput
    makeDir outDir
    local id = data.Item["scenarioId"] as string
    for i = 1 to cams.count do (
        local fileName = outDir + "\\" + id + "_shot_" + (i as string) + ".png"
        try (render camera:cams[i] outputFile:fileName vfb:false) catch (format "Renderfehler Shot %: %\n" i fileName)
    )
    true
)

fn kpWriteStatus state = (
    local p = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_STATUS"
    if p != undefined and p != "" do (
        local w = dotNetObject "System.IO.StreamWriter" p false
        w.WriteLine ("{\"maxStatus\":\"" + state + "\",\"updatedAt\":\"" + (localTime as string) + "\"}")
        w.Close()
    )
)

fn kpBuildIndustrialContainerDemo manifestPath = (
    local data = kpJson manifestPath
    resetMaxFile #noPrompt
    local root = dummy name:"KP_Industriecontainer_Demo_ROOT"
    local steel = kpMat "Verzinkter_Stahl" (color 125 135 145) gloss:0.52 metal:true
    local darkSteel = kpMat "Lackierter_Stahl" (color 42 52 60) gloss:0.45 metal:true
    local orange = kpMat "Sicherheitsorange" (color 220 95 25) gloss:0.38
    local insulation = kpMat "Rohrisolierung" (color 210 210 190) gloss:0.62
    local concrete = kpMat "Beton" (color 110 112 108) gloss:0.18
    local grass = kpMat "Gras" (color 50 95 38) gloss:0.12
    local cloud = kpMat "Wolke" (color 220 225 230) gloss:0.05
    local server = kpMat "Servergehaeuse" (color 55 62 70) gloss:0.68 metal:true
    local led = kpMat "LED_Status" (color 35 220 90) gloss:0.82

    kpAddEnvironment concrete grass cloud
    kpMakeContainer "KP_BueroContainer" [0,0,0] bodyMat:(kpMat "Containerblech" (color 155 165 175) gloss:0.32 metal:true) trimMat:darkSteel
    kpMakeDoor "KP_BueroTuer" [-2929,-1240,1300] 1000 2200 darkSteel orange
    for x in #(-1800,-600,600,1800) do kpMakeServerRack ("KP_Serverrack_" + x as string) [x,200,1250] server led
    kpMakeContainer "KP_KraftwerkContainer" [9000,0,0] bodyMat:orange trimMat:darkSteel
    kpMakePowerUnit "KP_Waermekraftwerk" [9000,0,1400] darkSteel orange
    kpMakePipeRun "KP_Abgasleitung" [10500,0,3000] [12500,0,4500] darkSteel insulation
    kpMakeChimney "KP_Industriekamin" [12500,0,0] steel
    kpBox "KP_Trafostation" [14500,2600,1100] [2600,2200,2200] darkSteel
    kpBox "KP_TrafoWarnfeld" [14500,1450,1100] [1800,30,1200] orange
    kpText "KP_TrafoStatus" [13800,1400,1600] "ENERGY MANAGEMENT" led
    kpImportAssets data
    kpLight "KP_Sun" [-6000,-8000,12000] (color 255 238 210) 1.8
    kpLight "KP_Fill" [5000,4000,5000] (color 170 200 255) 0.65
    kpLight "KP_ContainerInterior" [1800,0,2200] (color 255 220 150) 0.9
    local cameras = kpMakeCameras()
    kpAudioMarkers()
    local rendered = kpRenderIfApproved data cameras
    select root
    kpWriteStatus (if rendered then "render_finished_review_required" else "advanced_scene_prepared_render_blocked")
    format "Fortgeschrittene Industriecontainer-Szene vorbereitet: %\n" manifestPath
)

local manifest = sysInfo.environmentVariable "KONSTRUKTIONSPROGRAMM_MANIFEST"
if manifest != undefined and manifest != "" then kpBuildIndustrialContainerDemo manifest
