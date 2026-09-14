# Verbindliche Hardwarebasis für die lokale KI

Das Konstruktionsprogramm wird nicht für beliebige Büro-PCs ausgelegt. Für den produktiven CAD-Betrieb gilt eine leistungsfähige lokale Workstation als Pflichtvoraussetzung.

## Mindestprofil

| Komponente | Mindestvorgabe |
|---|---|
| Arbeitsspeicher | 32 GB RAM |
| Grafikkarte | mindestens mittelklassefähig, für lokale KI mit eigenem VRAM geeignet |
| Grafikspeicher | aktuell 16 GB VRAM gemeldet |
| Prozessor | Intel Core i7, 2,5 GHz gemeldet |
| CAD-Arbeitsplatz | Inventor und lokale CAD-Agenten müssen parallel nutzbar sein |
| Speicher | schnelle SSD für CAD-, Modell- und Cache-Dateien |
| Betrieb | lokale Windows-Workstation für Inventor, iLogic und später 3ds Max |

Die konkrete GPU wird später anhand des exakten Modells erfasst. 16 GB VRAM erfüllen die vorläufige lokale KI-Anforderung für ein quantisiertes 14B-Modell; ohne ausreichend leistungsfähige GPU beziehungsweise ohne ausreichend leistungsfähige Hardware wird kein produktiver lokaler KI-Betrieb vorausgesetzt.

## Vorläufiges lokales KI-Profil

- **Hauptmodell:** Qwen3-14B, quantisiert, lokal über Ollama oder llama.cpp.
- **Spracheingabe:** lokales Whisper-Modell; die Modellgröße wird nach CPU/GPU-Leistung gewählt.
- **Bild- und Zeichnungsanalyse:** separates lokales Vision-Modell, nicht Bestandteil des CAD-Hauptmodells.
- **Ausgabe:** strikt strukturiertes JSON mit Bestätigungspflicht vor CAD-Änderungen.
- **Ausführung:** Inventor/iLogic und 3ds Max laufen über lokale Agenten auf der Windows-Workstation.

## Betriebsregel

Die Konstruktionsdaten verlassen die Workstation nicht. Das Sprachmodell darf keine CAD-Dateien direkt überschreiben. Es erzeugt ausschließlich geprüfte Pläne und Aufträge; die deterministischen CAD-Agenten führen freigegebene Aktionen aus.

## Konsequenz für die Entwicklung

Die Software erhält keinen schwachen Fallback-Modus, der die Produktivnutzung auf ungeeigneter Hardware vortäuscht. Beim ersten Start soll ein Hardwarecheck mindestens RAM, GPU-Verfügbarkeit, verfügbare VRAM-Information und freien SSD-Speicher erfassen. Bei Nichterfüllung wird der Benutzer gewarnt und die lokale KI nicht als produktionsbereit markiert.
