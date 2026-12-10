# Betriebs- und Testhandbuch

## 1. Standardbetrieb

Der Anwender lädt die signierte Installationsdatei herunter, startet sie per Doppelklick und folgt dem Installationsdialog. Es werden keine CMD- oder PowerShell-Schritte erwartet. Der Installer erkennt Ollama, das Modell, Whisper, GPU/VRAM, RAM, Inventor, AutoCAD und 3ds Max und zeigt fehlende Voraussetzungen verständlich an.

Nach der Installation öffnet sich die WPF-Anwendung. Im Projekt wird das Manifest importiert oder über den Projektchat erzeugt. Die Anwendung zeigt vor jeder CAD-, Export-, Render- oder Audioausführung eine sichtbare Freigabe mit Pfad, Eingaben, Version, Prüfsumme, erwarteten Ausgaben und Risiko.

## 2. Manifestfreigabe

Vor der Freigabe müssen Projekt, Benutzerrolle, Dateien, Dateiendungen, Pfade, Modellversion, Ausgabeverzeichnis, Backup und externe Transfers geprüft sein. `viewer` darf lesen; `operator` darf vorbereiten und einreichen; `reviewer` prüft technische Ergebnisse; `owner` verwaltet Projekt und Berechtigungen.

Ein Auftrag mit ungeklärtem Vault-Transfer, fehlender Prüfsumme, Parent-Traversal, fehlendem Backup, unzulässigem Programm oder fehlender menschlicher Freigabe wird blockiert.

## 3. R1-Windows-Test

Der erste Test erfolgt über den Installer und die Programmoberfläche:

1. Installer auf einem Windows-Test-PC ausführen.
2. Diagnosebericht in der Anwendung öffnen.
3. Lokalen Arbeitsbereich auswählen.
4. Synthetisches Inventor-Skeleton-Manifest importieren.
5. Freigabejournal prüfen.
6. Inventor-Übergabe aus der Oberfläche starten.
7. Exportmanifest und Hash prüfen.
8. 3ds-Max-Manifest freigeben.
9. MAXScript über den lokalen Agenten übergeben.
10. Review-Szene öffnen und Objekte, Kameras, Materialien, Audio-Marker und Status prüfen.
11. Erst danach einen kleinen Test-Render freigeben.
12. Ergebnis und Logs in der Projektakte ablegen.

Manuelle PowerShell- oder CMD-Ausführung ist kein Ersatz für diesen Test. Falls der Installer noch nicht signiert oder nicht produktionsreif ist, wird das im Testprotokoll als R1-Einschränkung vermerkt.

## 4. Abnahme der Industriecontainer-Demo

Das Manifest `docs/manifests/industriecontainer-inventor-demo.v1.json` wird über die Anwendung eingereicht. Die Abnahme prüft zuerst die Skeleton-Struktur und die räumlichen Abhängigkeiten. Danach werden Inventor-Export, 3ds-Max-Import und die fortgeschrittene Szenenerzeugung geprüft.

Die 3ds-Max-Szene muss mindestens diese benannten Bereiche zeigen: `KP_BueroContainer`, `KP_Serverrack_*`, `KP_Waermekraftwerk`, `KP_Abgasleitung`, `KP_Industriekamin`, `KP_Trafostation`, `KP_CAM_*` und `KP_AUDIO_*`.

## 5. Fehlerdiagnose

| Symptom | Prüfung | Maßnahme |
|---|---|---|
| Ollama nicht erreichbar | Installer-Diagnose und lokaler Endpunkt | Dienst im Dialog reparieren; keine öffentliche Freigabe |
| Modell fehlt | Modellprüfung | erforderliches Modell dialoggeführt installieren |
| Inventor fehlt | Versions-/Pfadprüfung | kompatible Lizenz und Installation prüfen |
| Export leer | Projekt, Revision, Backup, Agent-Log | Auftrag nicht erneut blind starten; Manifest prüfen |
| Teile falsch positioniert | Einheiten, gemeinsamer Ursprung, UCS | Skeleton-Review und Exportparameter korrigieren |
| 3ds Max importiert nicht | Dateiformat, Pfad, Hash, Version | Asset neu freigeben oder Format wechseln |
| Render blockiert | Freigabevariable bzw. Agentenstatus | sichtbare menschliche Renderfreigabe erteilen |
| Audio fehlt | Lizenz- und Assetjournal | Cue als ausstehend markieren; nicht ungeprüft verwenden |

## 6. Rollback

Vor CAD- und Exportaufträgen wird ein Backup oder unveränderlicher Revisionstand erstellt. Bei Fehlern wird der Auftrag auf `failed_review` gesetzt, die Ausgaben werden isoliert und die letzte freigegebene Revision bleibt aktiv. Es gibt keinen automatischen Überschreibungsversuch ohne neue Freigabe.

## 7. Testnachweis

Für jeden Windows-Test sind Datum, Rechner, Windows-Version, Installer-Version, Inventor-Version, 3ds-Max-Version, Ollama-Modell, GPU/VRAM, RAM, Manifest-Hash, Bediener, Reviewer, Logs und Ergebnis zu dokumentieren. Ein erfolgreicher Linux-Build ersetzt nicht den Autodesk-PC-Test.
