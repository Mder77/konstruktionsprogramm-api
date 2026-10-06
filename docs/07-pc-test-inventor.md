# 07 – PC-Test: Inventor-Erkennung und lokaler Arbeitsbereich

## Voraussetzungen
Windows-PC mit installiertem Inventor, Zugriff auf den Projektordner und Schreibrechte im gewünschten Arbeitsverzeichnis. Das Prüfskript startet Inventor nicht und verändert keine CAD-Dateien.

## Ausführung
PowerShell öffnen und in den Ordner mit `check-inventor-runtime.ps1` wechseln. Danach ausführen:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\check-inventor-runtime.ps1 `
  -ProjectFile "C:\Projekte\MeinProjekt\MeinProjekt.ipj" `
  -WorkspaceRoot "C:\Projekte\MeinProjekt\Konstruktionsprogramm" `
  -InitializeWorkspace `
  -OutputJson "C:\Projekte\MeinProjekt\Konstruktionsprogramm\Logs\inventor-runtime-check.json"
```

## Erwartete Ordner
Das Skript kann `Automation`, `Visualization`, `ProjectData`, `Backup` und `Logs` im angegebenen Arbeitsbereich anlegen.

## Ergebnis
`status = passed` bedeutet: Inventor.exe wurde gefunden und der Arbeitsbereich ist beschreibbar. `attention_required` bedeutet: mindestens eine Prüfung ist fehlgeschlagen oder erfordert Aufmerksamkeit. Die JSON-Datei soll anschließend im Chat oder als Datei bereitgestellt werden; sie enthält keine CAD-Geometrie und keine Zugangsdaten.

## Nächster kontrollierter Schritt
Nach `passed` wird noch kein komplexes Bauteil automatisch erzeugt. Zuerst wird ein synthetisches Smoke-Testprojekt geöffnet, ein Backup erstellt und eine einfache IPT-Ausgabe geprüft. Erst nach diesem Nachweis wird der komplexe Bauteiltest freigegeben.
