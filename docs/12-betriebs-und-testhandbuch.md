
## 9. Compliance- und IT-Prüfung

Die IT-Prüfung wird über `/compliance-audit` gestartet. Zuerst erzeugt das Programm lokal einen Kontrollbericht. Jede Kontrolle enthält Quelle, Status, Evidenz und offene Maßnahme. `unknown` bedeutet fehlender Nachweis und nicht bestanden.

Für eine Claude-Vorprüfung wird ausschließlich `claude-audit-payload.json` exportiert. Vor einer externen Übertragung müssen Knowledge-Vault, Ziel, Zweck, Datenumfang, Aufbewahrung, Löschung und Unternehmensfreigabe geprüft werden. Projektdateien, CAD-Geometrie, Kundenwissen und Zugangsdaten gehören nicht in das Paket.

Der Claude-Bericht wird als Vorprüfung abgelegt. Die zuständige IT-, Datenschutz- oder Informationssicherheitsfunktion entscheidet anschließend über Maßnahmen und Freigabe. Eine automatische Aussage „konform“ oder „zertifiziert“ ist nicht zulässig.

Für die Abnahme sind mindestens ein lokaler Auditlauf, ein absichtlich fehlender Nachweis, ein blockierter externer Transfer, ein gültiges Claude-Payload-Schema, ein reproduzierbarer Zeitstempel und ein menschlicher Freigabeeintrag zu prüfen.

## 10. Allgemeine Anweisung: Fertigteile nur mit dokumentierter Quelle

Ein Fertigteil darf nur eingesetzt werden, wenn eine konkrete, frei verfügbare beziehungsweise rechtlich nutzbare Quelle recherchiert und im Projektmanifest dokumentiert wurde. Dazu gehören mindestens Quelle, Lizenz- oder Nutzungsgrundlage, Recherchezeitpunkt, technische Spezifikation und menschliche Übernahmeentscheidung. Internetbilder oder allgemeine Suchtreffer sind nur Referenzen und keine Freigabe.

Wenn kein recherchiertes und freigegebenes Fertigteil vorliegt, muss die lokale KI die Eigenkonstruktion beziehungsweise Skeleton-Konstruktion planen. Sie darf in diesem Fall kein Fertigteil vorschlagen oder einsetzen. Diese Regel gilt für Inventor, 3ds Max, Kaufteilvorschläge und alle nachgelagerten Fertigungs- oder Visualisierungsaufträge.

## 11. Arbeitsweise: Projekt zuerst, Beschreibung danach, Struktur anschließend

Jedes Vorhaben beginnt mit der Anlage oder Auswahl eines konkreten Projekts. Im allgemeinen Projekt- und Konstruktionsarbeitsbereich wird die Beschreibung unmittelbar diesem aktiven Projekt zugeordnet und lokal beziehungsweise im freigegebenen Firmenbereich gespeichert. Die Beschreibung ist kein flüchtiges Eingabefeld: Ergänzungen und Korrekturen werden als neue Fassungen mit Zeitstempel, Projekt-ID und Änderungsgrund abgelegt.

Die empfohlene Reihenfolge lautet:

1. Projekt anlegen oder gespeichertes Projekt öffnen.
2. Beschreibung des Vorhabens eingeben, sprechen, prüfen und speichern.
3. Fehlende technische Angaben im Dialog beantworten.
4. Aus der Beschreibung die Oberbaugruppe, Unterbaugruppen und Bauteile ableiten lassen.
5. Gemeinsame Nullpunkte, XYZ-/UCS-Platzierung, Abhängigkeiten und Skeleton-Bauweise prüfen und freigeben.
6. Erst danach Inventor-Auftrag, Stückliste, Klassifizierung, Fertigungszeichnungen, Einkaufsspezifikationen und Visualisierung vorbereiten.

Arbeitet der Anwender am nächsten Tag an einem anderen Vorhaben, wird dieses aus der Liste gespeicherter Projekte geöffnet. Beschreibung, Projektchat, Recherche, Annahmen, Entscheidungen und Manifeste bleiben getrennt. Wird die Beschreibung eines bestehenden Projekts erweitert, muss die Anwendung den betroffenen Struktur- und Freigabestand sichtbar als erneut prüfpflichtig markieren.

Die Hauptnavigation verwendet allgemeine Begriffe. „Industrieanlage“, „Dampflok“ und „Gemüsefahrzeug“ sind Projektbeispiele und keine fest eingebauten Arbeitsbereiche.

## 12. Projektchat: Diagnose der lokalen KI-Brücke

Der Button „Mit lokaler KI analysieren“ verwendet ausschließlich die typisierte WebView2-Nachrichtenbrücke. Der Browser sendet eine Korrelations-ID; WPF reicht den freigegebenen Auftrag intern an den lokalen Dienst unter `127.0.0.1:11434` weiter und antwortet mit derselben ID. Direkte Browserzugriffe auf Ollama sind nicht erforderlich.

Beim ersten Aufruf darf die Brücke den lokalen Ollama-Dienst automatisch starten. Der Projektchat wartet deshalb bis zu 150 Sekunden; dieses Zeitfenster liegt über dem nativen Dienst-/HTTP-Limit und verhindert den früheren voreiligen 10-Sekunden-Abbruch. Bei HTTP-Fehlern wird die technische Meldung aus der lokalen Bridge im Projektchat angezeigt. Bleibt eine gültige Nachricht ohne Antwort, ist der native Installerstand beziehungsweise die WebView2-Initialisierung zu prüfen; die Bridge muss auch bei unerwarteten Ausnahmen eine korrelierte Fehlerantwort liefern.

## 13. Windows-PC-Smoke-Test: Inventor erzeugt Bauteile

Dieser Test darf erst nach Installation auf einem Windows-PC mit erkannter Inventor-Version durchgeführt werden. Im Projektarbeitsbereich werden Projektname und Beschreibung gespeichert, die Skeleton-Struktur wird analysiert und anschließend über **Freigeben, Inventor starten und Bauteile erzeugen** ausdrücklich freigegeben. Die native Brücke muss daraufhin Inventor öffnen und in `Dokumente\\Konstruktionsprogramm Projekte\\<Projekt>\\CAD\\Inventor` mindestens das Haupt-Skeleton als `.ipt`, ein `.ipt` je freigegebenem Modul und die Hauptbaugruppe als `.iam` erzeugen.

Nach dem Lauf sind die erzeugten Dateien in Inventor zu öffnen und auf gültige Dokumenttypen, WCS/UCS-Platzierung, erwartete Dateinamen und lesbare Referenzen zu prüfen. Unter `_automation\\inventor\\logs` muss ein Ausführungsprotokoll mit `status=created`, Skeleton-Pfad, Baugruppenpfad und Part-Anzahl liegen. Bei fehlender Freigabe darf die native Brücke keine Inventor-Erzeugung starten. Ein fehlgeschlagener COM-Aufruf ist ein Testfehler und darf nicht als erfolgreiche CAD-Erzeugung angezeigt werden.

Die Sandbox kann diesen Test nicht ersetzen: Sie enthält weder Windows-COM noch Inventor. Vor einer Firmenauslieferung sind deshalb zusätzlich der native .NET-Build, Installer, Erkennung der installierten Inventor-Version, dieser Smoke-Test und die menschliche technische Prüfung zu dokumentieren.


## 14. Lokale Whisper-Spracheingabe ab R1.4.50

Die native WPF-/WebView2-Bridge verarbeitet Sprache ausschließlich lokal. Bei einer Aufnahme wird zuerst `127.0.0.1:8178` geprüft. Ist der Dienst nicht erreichbar, sucht die Bridge nur in den festgelegten lokalen Installationsorten nach `Konstruktionsprogramm.WhisperHost.exe`, `whisper-server.exe` oder `whisper.cpp.exe` und startet ausschließlich die erkannte erlaubte Anwendung mit den festen Argumenten `--host 127.0.0.1 --port 8178`. Eine beliebige Shell, ein frei eingegebener Pfad oder ein externer Upload wird nicht verwendet. Für whisper.cpp muss ein lokales Modell im Unterordner `models` vorhanden sein; ein Download wird nicht im Hintergrund ausgelöst.

Der bevorzugte HTTP-Vertrag ist `POST /transcribe` mit den Multipart-Feldern `file` und `language`. Für eine erkannte whisper.cpp-Runtime wird kontrolliert zusätzlich `POST /inference` unterstützt. Fehlende Runtime, fehlendes Modell, Startfehler und ein nicht antwortender Dienst werden als getrennte Bridge-Diagnosen an die Oberfläche zurückgegeben.

### Verbindlicher Windows-PC-Smoke-Test

1. R1.4.50-Setup per Doppelklick installieren und die native Anwendung über die Desktopverknüpfung öffnen.
2. In der lokalen KI-Einrichtung prüfen, dass die Whisper-Komponente und das lokale deutsche Modell erkannt werden.
3. Im Projekt- oder Inventor-Dialog Aufnahme starten; das aktive Mikrofon-Signal muss sichtbar sein.
4. Aufnahme beenden; die Oberfläche muss sichtbar auf lokale Verarbeitung wechseln.
5. Falls Whisper vorher beendet wurde, muss die Bridge die erlaubte Runtime automatisch starten. Das Transkript muss danach in das aktive Feld übernommen werden.
6. Für den Fehlerfall Runtime und Modell kontrolliert deaktivieren. Die Oberfläche muss eine konkrete Diagnose ausgeben und darf weder einen erfolgreichen Lauf vortäuschen noch auf eine manuelle PowerShell-/CMD-Eingabe verweisen.
7. Aufnahme, Startentscheidung, Runtimepfad, Modellstatus, Ergebnis und Fehler müssen in der lokalen Projektakte beziehungsweise im nativen Ausführungslog nachvollziehbar sein.

Die Sandbox kann diesen Windows-/Whisper-Prozess nicht ausführen. Der Test ist deshalb vor einer produktiven Firmenfreigabe auf einem Windows-PC mit installierter, lizenzrechtlich geprüfter Whisper-Runtime zu dokumentieren.

## 14. Lokale Whisper-Spracheingabe ab R1.4.50

Die native WPF-/WebView2-Bridge verarbeitet Sprache ausschließlich lokal. Bei einer Aufnahme wird zuerst `127.0.0.1:8178` geprüft. Ist der Dienst nicht erreichbar, sucht die Bridge nur in den festgelegten lokalen Installationsorten nach `Konstruktionsprogramm.WhisperHost.exe`, `whisper-server.exe` oder `whisper.cpp.exe` und startet ausschließlich die erkannte erlaubte Anwendung mit den festen Argumenten `--host 127.0.0.1 --port 8178`. Eine beliebige Shell, ein frei eingegebener Pfad oder ein externer Upload wird nicht verwendet. Für whisper.cpp muss ein lokales Modell im Unterordner `models` vorhanden sein; ein Download wird nicht im Hintergrund ausgelöst.

Der bevorzugte HTTP-Vertrag ist `POST /transcribe` mit den Multipart-Feldern `file` und `language`. Für eine erkannte whisper.cpp-Runtime wird kontrolliert zusätzlich `POST /inference` unterstützt. Fehlende Runtime, fehlendes Modell, Startfehler und ein nicht antwortender Dienst werden als getrennte Bridge-Diagnosen an die Oberfläche zurückgegeben.

### Verbindlicher Windows-PC-Smoke-Test

1. R1.4.50-Setup per Doppelklick installieren und die native Anwendung über die Desktopverknüpfung öffnen.
2. In der lokalen KI-Einrichtung prüfen, dass die Whisper-Komponente und das lokale deutsche Modell erkannt werden.
3. Im Projekt- oder Inventor-Dialog Aufnahme starten; das aktive Mikrofon-Signal muss sichtbar sein.
4. Aufnahme beenden; die Oberfläche muss sichtbar auf lokale Verarbeitung wechseln.
5. Falls Whisper vorher beendet wurde, muss die Bridge die erlaubte Runtime automatisch starten. Das Transkript muss danach in das aktive Feld übernommen werden.
6. Für den Fehlerfall Runtime und Modell kontrolliert deaktivieren. Die Oberfläche muss eine konkrete Diagnose ausgeben und darf weder einen erfolgreichen Lauf vortäuschen noch auf eine manuelle PowerShell-/CMD-Eingabe verweisen.
7. Aufnahme, Startentscheidung, Runtimepfad, Modellstatus, Ergebnis und Fehler müssen in der lokalen Projektakte beziehungsweise im nativen Ausführungslog nachvollziehbar sein.

Die Sandbox kann diesen Windows-/Whisper-Prozess nicht ausführen. Der Test ist deshalb vor einer produktiven Firmenfreigabe auf einem Windows-PC mit installierter, lizenzrechtlich geprüfter Whisper-Runtime zu dokumentieren.

## 15. Projektanlage und projektbezogenes Pflichtenheft

Der zentrale Arbeitsbereich beginnt mit einer eigenen Projektmaske. Zuerst wird ein Projektname angelegt oder ein gespeichertes Projekt geöffnet, zum Beispiel „Industrieanlage“. Erst danach wird die zweite Maske für den Projektkontext freigeschaltet. Dieser Kontext ist das fortlaufende projektbezogene Pflichtenheft: Beschreibung, offene Fragen, Recherchefakten, Annahmen und Konstruktionsabsicht werden dort ergänzt, versioniert gespeichert und dem aktiven Projekt zugeordnet. Eine neue oder geänderte Fassung setzt die nachfolgende Strukturprüfung wieder auf prüfpflichtig.

Die Strukturermittlung bleibt gesperrt, solange kein Projekt angelegt/geöffnet und kein Projektkontext gespeichert wurde. Die Bezeichnung „Projektchat“ ist kein paralleler Hauptarbeitsbereich mehr; der dialogische Projektkontext gehört zur zentralen Projektmaske. Die frühere Route bleibt ausschließlich für gespeicherte Altverknüpfungen kompatibel.

## 16. Zentraler Projektstamm und Projektakte

Im ersten Schritt **Projekt anlegen oder gespeichertes Projekt öffnen** wird der oberste Projektpfad angezeigt und kann dort geändert werden. Beim ersten Start wird ein lokaler Standardpfad vorgeschlagen. Die Projektliste wird ausschließlich aus diesem Projektstamm gespeist und als Dropdown mit den 20 zuletzt angelegten eindeutigen Projekten angezeigt. Ein Wechsel des Projektstamms ändert den Suchbereich, vermischt aber keine Projekte.

Beim Anlegen erhält jedes Projekt einen eigenen Ordner unterhalb des Projektstamms. Die Anwendung führt dafür mindestens folgende Ablagebereiche: `Projektakte/Pflichtenheft`, `Projektakte/Projekthandbuch`, `CAD`, `_automation`, `Visualisierung` und `Fertigung`. Das versionierte Pflichtenheft entsteht aus der Projektbeschreibung und bleibt zusammen mit Fassungen, Manifests, Annahmen, Entscheidungen, Freigaben und Ausführungsprotokollen der Projektakte zugeordnet. Der Registry-Eintrag speichert den Projektstamm, den Projektordner und die vorgesehenen Unterordner nachvollziehbar.

Der Pfadwechsel wird sichtbar bestätigt. Die Anwendung darf keine ungeklärte externe Übertragung auslösen; ein Firmenserverpfad ist nur zulässig, wenn er ausdrücklich als freigegebener Firmenbereich gewählt wurde. Vor einer produktiven Windows-Abnahme ist zu prüfen, dass der native Agent die Struktur am gewählten lokalen oder freigegebenen Firmenpfad anlegt, Schreibrechte erkennt und die Projektakte nicht außerhalb dieses Bereichs ablegt.

Die kompakte Dropdown-Ansicht zeigt zunächst die 20 neuesten eindeutigen Projekte. Sind ältere Projekte im aktiven Projektstamm vorhanden, kann der Anwender **Ältere Projekte öffnen** wählen. Dadurch wird die vollständige eindeutige Projektliste eingeblendet. Nach der Auswahl werden Name, Beschreibung, Fassungen und Projektakte des gewählten Vorhabens geladen; mit **Nur letzte 20 anzeigen** wird wieder auf die kompakte Ansicht zurückgeschaltet.

## 17. Lokale Live-Mitschrift

Die Sprachaufnahme verwendet die native WebView2-Mikrofonberechtigung ausschließlich für den lokalen Programmursprung. Während die Aufnahme läuft, wird sie automatisch in kurze lokale Audioabschnitte geteilt. Jeder abgeschlossene Abschnitt wird über die typisierte Whisper-Bridge an `127.0.0.1:8178` übergeben; das Ergebnis wird unmittelbar in der sichtbaren Live-Mitschrift und im aktiven Projektname- oder Pflichtenheftfeld ergänzt. Es wird keine Browser-Spracherkennung und kein externer Upload verwendet.

Beim Beenden wird noch der letzte Abschnitt verarbeitet. Die Übernahme bleibt editierbar und muss vor dem Speichern geprüft werden. Der verbindliche Windows-Smoke-Test muss Mikrofonfreigabe, sichtbare Live-Mitschrift, lokale Abschnittsverarbeitung, Übernahme in Projektname und Beschreibung sowie verständliche Fehler bei fehlender Whisper-Runtime prüfen. Eine Live-Mitschrift darf keine technische oder fertigungstechnische Freigabe auslösen.

### R1.4.61: deterministischer Whisper-Fehlerabschluss

Ab R1.4.61 verwendet Whisper ein eigenes Zeitlimit. Der Ollama-Timeout von 150 Sekunden darf nicht für Audioabschnitte wiederverwendet werden. Eine einzelne Whisper-Anfrage erhält höchstens 12 Sekunden native HTTP-Zeit und höchstens 15 Sekunden WebView2-Wartezeit. Bei Überschreitung beendet die Anwendung die Aufnahme automatisch, zeigt die Diagnose direkt am betroffenen Feld und verlangt keinen manuellen CMD-/PowerShell-Schritt. Der Test gilt als nicht bestanden, wenn die Anzeige länger als 15 Sekunden ohne Statuswechsel bei „Verarbeitung“ bleibt.

### R1.4.62: kontinuierliche Aufnahme

Die MediaRecorder-Aufnahme bleibt ab R1.4.62 während des gesamten Sprechens aktiv. Vollständige, jeweils etwa 2,5 Sekunden lange WebM-Abschnitte werden intern ohne sichtbaren Bedienabbruch nacheinander aufgenommen und lokal an Whisper übergeben. Der Sprechen-Button darf deshalb nicht nach dem ersten Abschnitt automatisch in den Ruhezustand wechseln. Beim manuellen Stoppen wird zuerst der letzte vollständige Abschnitt verarbeitet und danach der erkannte Projektname beziehungsweise die Beschreibung übernommen.

### R1.4.63: Whisper als Installerbestandteil

Der Firmeninstaller baut die offizielle whisper.cpp-Runtime für Windows x64 aus dem festgelegten MIT-lizenzierten Release-Quellstand und legt sie unter `whisper\whisper-server.exe` ab. Das mehrsprachige Modell `ggml-base.bin` wird während des Windows-Builds aus der offiziellen whisper.cpp-Modellquelle geladen, per SHA-1 gegen die offizielle Modellliste geprüft und unter `whisper\models` installiert. Die Lizenz- und Quellenhinweise werden als `THIRD-PARTY-NOTICES.txt` ausgeliefert. Nach der Installation muss die native Bridge die Runtime ohne manuelle CMD-/PowerShell-Schritte mit `-m models\ggml-base.bin --host 127.0.0.1 --port 8178` starten können.

## 18. R1.4.65: Whisper-HTTP-400-Korrektur

Die MediaRecorder-Segmente entstehen weiterhin lokal als WebM. Vor der Übergabe an die native Whisper-Bridge dekodiert die installierte WebView2-Anwendung jedes Segment lokal und erzeugt mono, 16-kHz-PCM-WAV. Die Bridge sendet dieses Ergebnis als Multipart-Feld `file` mit `audio/wav` und `.wav`-Dateinamen an `/transcribe` beziehungsweise kontrolliert an `/inference`.

Der Windows-PC-Smoke-Test muss nach der Installation mindestens ein deutsches Segment aufnehmen und prüfen, dass kein HTTP-400 wegen eines nicht unterstützten WebM-Formats erscheint, die Live-Mitschrift sichtbar aktualisiert wird und die WAV-Umwandlung ohne externe Übertragung erfolgt. Ein Fehler bei der lokalen Dekodierung muss verständlich angezeigt werden und darf nicht als erfolgreiche Transkription gelten.


## 19. R1.4.67: Bayerische Dialekte und technische Fachsprache

Die lokale Whisper-Anfrage erhält neben `language=de` einen deutschen Konstruktionskontext mit Fachwörtern wie Megawatt, Kühlmittel, Übergabestation, Wärmetauscher, Industriekamin, Auslegung und Lastfall. Die native Bridge übergibt diesen Kontext als `prompt` und setzt die Temperatur auf `0`, damit kurze Abschnitte nicht unnötig kreativ vervollständigt werden.

Die Live-Segmente im Projektarbeitsbereich werden auf fünf Sekunden verlängert. Dadurch erhält Whisper mehr phonetischen Zusammenhang als bei den bisherigen 2,5 Sekunden. Der Text wird anschließend ausschließlich lokal von offensichtlichen `[Musik]`-, `[Klingel]`- und vergleichbaren Markierungen bereinigt. Inhaltliche Korrekturen bleiben editierbar und müssen vom Anwender geprüft werden.

Der PC-Smoke-Test muss zusätzlich einen bayerisch gesprochenen technischen Beispielsatz prüfen, mindestens „ein Megawatt Leistung“, „Kühlmittel/Kühlkreislauf“ und „Übergabestation“. Zu dokumentieren sind Rohtranskript, bereinigtes Transkript und die verwendete lokale Runtime/Modellversion.


## 20. R1.4.71: Fülllaute und Audioereignisse

Vor der Übernahme in Projektname, Projektbeschreibung oder Inventor-Dialog bereinigt die lokale Transkriptverarbeitung erkannte Markierungen für Musik, Klingeln und Sprechen sowie eigenständige deutsche Fülllaute wie „äh“, „ähm“, „ehm“ und „hm“. Die Bereinigung erfolgt deterministisch lokal. Fachwörter, Zahlen und Einheiten werden nicht pauschal verändert. Der PC-Smoke-Test muss prüfen, dass aus „Ähm, ein Megawatt Leistung, [Musik] …“ kein Fülllaut und keine Audioereignismarkierung in den Projekttext übernommen wird.
