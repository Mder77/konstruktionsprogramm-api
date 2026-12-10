# Pflichtenheft – Konstruktionsprogramm mit lokaler KI, CAD-Automation und Serverbetrieb

**Projekt:** KonstruktionsAPI / Konstruktionsprogramm  
**Version:** 1.1  
**Stand:** 10.12.2026  
**Status:** Anforderungen und Zielarchitektur verbindlich dokumentiert  
**Aktuelle Risikoklasse:** R1 für Prototyp und Testdaten

## 1. Ziel und Zweck

Das Programm ist eine dialogbasierte Konstruktions- und Automationsplattform für lokale KI, Autodesk Inventor, AutoCAD und 3ds Max. Es unterstützt die Planung von Skeleton-Baugruppen, parametrischen Bauteilen, Excel-/iLogic-Übergaben, Fertigungsunterlagen, Altbestandsrekonstruktion, Visualisierung, Audio und Video.

Das Programm erstellt Vorschläge, Pläne, Manifeste, Modelle, Zeichnungen, Arbeitsaufträge, Spezifikationen und Visualisierungen. Die technische, statische, normative, fertigungstechnische und sicherheitsrelevante Endfreigabe bleibt immer bei Menschen.

## 2. Bedienung und Installation

Der Anwender benötigt keine PowerShell- oder CMD-Kenntnisse. Der Standardweg ist: eine Installationsdatei herunterladen, per Doppelklick starten, dem Installationsdialog folgen und danach das Programm öffnen.

Der einzelne signierte Installer erkennt Windows, .NET, WebView2, Ollama, Ollama-Version, lokale API-Erreichbarkeit, das erforderliche Modell `qwen3:14b`, Whisper, GPU, VRAM, RAM, Inventor, AutoCAD und 3ds Max. Fehlende Komponenten werden dialoggeführt installiert. Vorhandene Komponenten werden nur bei bestätigtem Bedarf aktualisiert oder konfiguriert. Interne PowerShell darf verborgen eingesetzt werden; manuelle Skripte sind kein Bedienweg.

Der Installer protokolliert Erkennung, Installation, Update, Konfiguration, Fehler, Rollback und Programmstart. Das Programm startet nach erfolgreicher Einrichtung automatisch.

## 3. Zielarchitektur

Die langfristige Desktoparchitektur ist eine native Windows-Shell mit WPF und eingebettetem WebView2. Die vorhandene React-Oberfläche bleibt als Frontend erhalten. WPF übernimmt Fenster, Dateiauswahl, lokale Dienste, Hardwarediagnose, Installer, Knowledge-Vault, CAD-Übergabe und sichere Kommunikation mit dem lokalen Agenten.

Der Browser ist nur ein optionaler zusätzlicher Remote-Zugang. Der Standardbetrieb erfolgt in der installierten Desktopanwendung. WebView2 erhält eine lokale virtuelle Origin. Fremde Navigation und ungeprüfte neue Fenster werden blockiert.

Die Anwendung muss lokal auf einem Windows-Konstruktions-PC sowie zentral auf einer leistungsfähigen Windows-Workstation oder einem Windows-Server mit großem RAM, viel GPU-VRAM und optional mehreren GPUs betrieben werden können.

## 4. Lokaler und zentraler Betrieb

Im lokalen Betrieb liegen Ollama, Whisper, Inventor, AutoCAD, 3ds Max, Projekte und der Knowledge-Vault auf dem Konstruktions-PC.

Im Serverbetrieb liegen KI-Modelle, CAD-Anwendungen, Projekte, Datenbank, Warteschlange und Worker auf dem zentralen Windows-System. Die Benutzer greifen über den Desktop-Client sicher zu. Sie können Projekte anlegen, Sprache und Text eingeben, Dateien freigeben, Aufträge einreichen, Rückfragen beantworten und Ergebnisse prüfen, ohne CAD-Programme auf jedem Benutzer-PC zu installieren.

Der Serverbetrieb benötigt TLS, Anmeldung, Projekttrennung, Rollen, Audit, Backups, Wiederherstellung, Worker-Leases und eine Lizenzprüfung der eingesetzten Autodesk-Produkte. Ein ungeschützter Remote-Desktop ist kein Automationsvertrag.

## 5. Lokale KI und Multi-Agenten

Ollama ist die bevorzugte lokale Laufzeit. `qwen3:14b` ist das Standardmodell, sofern die Hardwareprüfung nichts anderes empfiehlt. Whisper verarbeitet Sprache bevorzugt lokal und deutschsprachig.

GPU- und VRAM-Diagnose erkennt eine oder mehrere Grafikkarten. Der Multi-Agenten-Orchestrator verteilt unabhängige Aufgaben nach VRAM, Modell, Worker-Typ, Priorität, Projekt-Sperre und Auslastung. OCR, Recherche, Planung, Rekonstruktionsanalyse, Konstruktionsplanung, Visualisierung und Audio dürfen parallel vorbereitet werden.

Die KI fragt fehlende Eingaben ab und zeigt Annahmen, Unsicherheiten und Freigaben. Sie darf CAD-Dateien nicht ohne freigegebenes Manifest verändern.

## 6. Wissensarchitektur und Knowledge-Vault

Wissen wird in Programmwissen, Firmenwissen, Kundenwissen, Projektwissen und aktuelle Dialoge getrennt. Firmen können Konstruktionshandbücher, Fertigungsrichtlinien, mathematische Beziehungen, P&IDs, Kataloge, Lagerbestände, Materiallisten, Zeichnungsvorlagen und interne Standards hochladen.

Der Knowledge-Vault zeigt sichtbar, welche Daten lokal bleiben, im gewählten Firmenserver liegen oder nach außen übertragen würden. Ungeklärte Transfers werden blockiert. Dialogerkenntnisse werden als Kandidaten mit Quelle, Projekt, Benutzer, Zeit und Freigabestatus gespeichert. Eine allgemeine Regel entsteht erst nach Prüfung.

## 7. Projektchat und Dialog

Jedes Projekt besitzt einen Projektchat für Recherche, Annahmen, Entscheidungen, Konstruktionskommandos, Rückfragen, Freigaben und Übergaben. Text und lokale Whisper-Spracheingabe sind möglich. Chat, Recherche, Annahmen, Entscheidungen und Freigaben bleiben getrennt und versioniert.

## 8. Skeleton- und CAD-Konstruktion

Große Baugruppen werden zuerst als Skeleton-Struktur geplant. Für Container, Serverraum, Servereinheiten, Kraftwerk, Rohrleitung, Kamin und Trafostation werden eigene Baugruppenbereiche vorgeschlagen, wenn dies räumlich oder funktional sinnvoll ist.

Skeletons erhalten gemeinsame oder dokumentierte Nullpunkte. XYZ-Richtung, UCS/WCS, Einbaulage, Abstände, Rotationen und Abhängigkeiten werden gespeichert. Unterbaugruppen werden an ihrer vorgesehenen Position geplant und nicht nur unverbunden auf 0,0,0 abgelegt.

Die Anwendung unterscheidet vollständige Fertigungskonstruktion, vereinfachte Oberflächenmodelle, Platzhalter, Kaufteile, Normteile und reine Visualisierungsmodelle.

## 9. Inventor, AutoCAD, Excel und iLogic

Inventor-, AutoCAD-, Excel-/iLogic- und Zeichnungsaufträge werden als prüfpflichtige Manifeste gespeichert. iLogic ist der bevorzugte Übergabemechanismus für Inventor-Parameter. Eine Excel-Übergabe enthält Schlüsselparameter und mindestens 30 Textparameter mit Zellzuordnung.

Beim Kopieren von Varianten werden IPT, IAM, IDW, DWG, Excel, iLogic, Skeletons und Referenzen über eine vollständige Alt-zu-Neu-Dateikarte verarbeitet. Konflikte blockieren die Transaktion. Originale bleiben unverändert. Dateiumbenennungen und Referaturreparaturen erzeugen einen Prüfplan und Audit-Eintrag.

## 10. Fortgeschrittene Industriecontainer-Demo

Die erste fortgeschrittene End-to-End-Demo besteht aus einem 20-Fuß-Bürocontainer mit Serverraum und Bitcoin-Schürfservern, einem Wärmekraftwerk-Container, einer isolierten Abgasleitung zu einem Industriekamin, Wärmerückgewinnung zur Stromerzeugung und einer Trafostation.

Der Inventor-Teil enthält Skeletons für Hauptanlage, Bürocontainer, Serverraum, wiederholbare Servereinheiten, Kraftwerk, Rohrleitung, Kamin und Trafostation. Für Visualisierung werden die freigegebenen Inventor-Exporte als FBX, OBJ, STEP oder vereinfachte Geometrie an 3ds Max übergeben.

Die 3ds-Max-Szene enthält Umgebung, Betonfläche, Gras, Wolken, Materialien, Container, Serverracks, Rohrisolierung, Kamin, Kraftwerk, Trafostation, Beleuchtung, Statusanzeigen und Kamerafahrten. Die Fahrt beginnt außerhalb, führt in den Bürocontainer, zeigt Server und Kraftwerk, folgt der Abgasleitung zum Kamin, fliegt am Kamin hoch und endet an Trafostation und Gesamtanlage.

Audio-Cues dürfen Schritte, Lüfter, Serverrauschen, Rohrströmung, Kraftwerksgeräusche, Trafobrummen und Musik enthalten. Asset-Herkunft und Lizenzstatus werden protokolliert. Rendern erfolgt nur nach menschlicher Freigabe.

## 11. Fertigung und Arbeitsvorbereitung

Das Fertigungsjournal unterscheidet Eigenfertigung, Rohmaterial, Zuschnitt, Drehteil, Laserbauteil, Schweißbaugruppe, Bohr-/Reibarbeit, Werkstattauftrag und Einkaufsteil. Werkstoffe, Oberflächenrauheiten, Zuschnittmaße und Arbeitsplätze werden vorgeschlagen und manuell änderbar gemacht.

Eigenfertigung erzeugt je nach Bedarf Fertigungszeichnung, Laserdatei, Drehzeichnung, Arbeitsauftrag, Zuschnittmaß und Arbeitsanleitung. Auch Teile ohne Zeichnung benötigen einen PDF-Arbeitsauftrag mit QR-Code und zugehörigen Unterlagen. Einkaufsteile erhalten eine Spezifikation.

## 12. Altbestand und Fremdformate

PDF, DWG, DGN/MicroStation, SolidWorks und STEP/STP werden in Batch-Jobs analysiert. PDF-Drei-Tafel-Ansichten, Maße, OCR und Stücklisten werden für parametrische Inventor-Neuaufbauten verwendet. SolidWorks erhält eine Neuaufbaustrategie. STEP erhält Feature-Erkennung und verpflichtende Zuordnungskontrolle.

Unsichere Geometrie, fehlende Maße und unvollständige Stücklisten erzeugen blockierende Rückfragen. Ausgaben bleiben bis zur menschlichen Prüfung `review_required`.

## 13. 3ds Max, Visualisierung, Audio und Video

Szenarien werden aus natürlicher Sprache als Manifest mit CAD-Assets, Umgebung, Materialien, Licht, Kameras, Renderer, Audio-Cues und Ausgabepfad beschrieben. 3ds-Max-Skripte, Kamerawege, Materialzuweisungen, Renderparameter, Audio-Skripte und Ergebnisse werden in der Projektakte gespeichert.

Die KI darf komplexe Anlagen, Landschaften, Wolken, Bäume, Gras und realistische Oberflächen planen. Der Benutzer wählt, ob ein Fertigungsmodell, Oberflächenmodell, vereinfachtes Modell oder Visualisierungsmodell erforderlich ist.

## 14. Vorauslegung und Vier-Augen-Prinzip

Die KI darf Vorauslegungen für Rahmen, Achsen, Druckbehälter, Stutzen, Rohrleitungen und Stahlkonstruktionen erstellen. EN 13445 und EN 1090 können als Hintergrundwissen berücksichtigt werden. Jede solche Ausgabe wird als Vorauslegung gekennzeichnet.

Ein KI-Modell darf prüfen und ein zweites Modell darf Fehler markieren. Die endgültige CAD-, Fertigungs-, Sicherheits- und Normfreigabe erteilen Menschen. Rollen sind `viewer`, `operator`, `reviewer` und `owner`.

## 15. Lokaler Agent, Warteschlange und Audit

Der lokale Agent führt ausschließlich menschlich freigegebene Manifeste aus. Beliebige Shell-Ausführung ist verboten. Netzwerk ist standardmäßig deaktiviert. Nur erlaubte Anwendungen, Dateiendungen und Projektpfade werden zugelassen. Parent-Traversal wird blockiert.

Aufträge werden persistent gespeichert. Worker-Leases ermöglichen Wiederaufnahme nach Neustart. GPU-/VRAM-Kapazität, Worker-Typ, Priorität und Projekt-Sperren bestimmen die Planung. Jeder Statuswechsel, jede Freigabe, Rückfrage, Änderung und Ausführung wird auditiert.

## 16. Sicherheit, Datenschutz und Lizenzen

CAD-Daten, Kundenwissen, Firmenrichtlinien und lokale KI bleiben lokal oder im ausdrücklich gewählten Firmenserverbereich. Externe Endpunkte werden dokumentiert und standardmäßig deaktiviert. Eingaben, Dateiformate, Pfade, Uploads und Ressourcen werden validiert.

Fremde CAD-Daten, Bilder, Modelle, Geräusche und Musik dürfen nur mit erforderlichen Nutzungsrechten verarbeitet werden. Nicht freigegebene Assets werden markiert oder blockiert.

## 17. Harness und Risikoklassen

R1 gilt für den lokalen Prototyp mit Testdaten. Pflicht sind `pnpm check`, `pnpm test`, Clienttests, `pnpm build`, Basis-Sicherheitsprüfung und dokumentierter Smoke-Test.

R2 gilt für Unternehmensdaten, Firmenwissen, Mehrbenutzerbetrieb, serverseitige Persistenz und interne CAD-Projekte. Zusätzlich sind Threat Model, Rollenprüfung, Datenschutzbewertung, Migrationstest, Auditprüfung und unabhängiger Review erforderlich.

R3 gilt für vertrauliche, personenbezogene, geschäftskritische oder sicherheits-/fertigungsrelevante Daten. Zusätzlich sind formale Freigabe, signierter Installer und Agent, Backup-/Recovery-Test, Lizenzprüfung, Sicherheitsreview und Ziel-PC-Test erforderlich.

Jede größere Änderung wird versioniert dokumentiert und auf Anforderung, Test oder manuelle Prüfung zurückgeführt. KI-generierter Code wird wie fremder Code geprüft. Pflichtgate-Fehler blockieren die Freigabe.

## 18. Softwareentwicklungsdokumentation

Für jede Funktion werden Zweck, Scope, Architektur, Datenfluss, Sicherheitsgrenze, Abhängigkeiten, Testfälle, bekannte Einschränkungen, Freigabestatus und Rückrollback dokumentiert. Die Dokumentation wird gemeinsam mit dem Code versioniert und im Projektordner abgelegt.

Ein Meilenstein enthält mindestens Änderungsbeschreibung, betroffene Dateien, Testnachweis, Buildnachweis, offene Risiken, manuelle PC-Prüfung und Entscheidung über die nächste Risikostufe. Der Projektordner enthält Pflichtenheft, Architektur, Betrieb, Sicherheit, Test- und Freigabedokumente sowie Szenen- und CAD-Manifeste.

## 19. Abnahme

Die Abnahme erfolgt zuerst mit einem kleinen Inventor-Smoke-Test. Danach wird die fortgeschrittene Industriecontainer-Demo ausgeführt: Inventor-Skeletons und Baugruppen, CAD-Export, 3ds-Max-Import, Szenenaufbau, Kamerafahrt, Material-/Lichtplanung, Audio-Cues, Review und freigegebener Render.

Die Linux-Sandbox kann WPF, Inventor und 3ds Max nicht ausführen. Die echte Erstellung der Autodesk-Dateien und der Renderausgabe wird daher auf dem Windows-Ziel-PC nachgewiesen. Bis dahin bleibt die Umsetzung R1-Testsoftware.

## 20. Allgemeiner CAD-Verarbeitungsprozessor und Datei-Journal

Die Anwendung enthält einen allgemeinen **CAD-Verarbeitungs- und Kopierprozessor**. Er ist nicht auf ein Beispielprojekt beschränkt. Der Benutzer wählt einen Ordner oder einzelne Dateien aus; das Programm journalisiert jede Datei, erkennt Format und mögliche Verarbeitung und lässt pro Zeile eine Aufgabe auswählen.

Unterstützte Aufgaben sind:

- reines Kopieren eines bestehenden Projektes als neue Variante,
- PDF-/2D-/DWG-/DGN-Neuaufbau in neue IPT-, IAM-, IDW- und PDF-Ausgaben,
- Fremd-CAD-/STEP-Neuaufbau als unabhängige Inventor-Dateien,
- IPT/IAM in neue IDW-Zeichnungen,
- IDW in PDF-Zeichnungen,
- IAM/IAM-Batch in Excel-Stücklisten,
- Kombinationen dieser Schritte in einem persistenten Batch-Auftrag.

Das Journal zeigt Quelle, erkannte Dateiklasse, Zielname, gewählte Aufgabe, erwartete Ausgaben, Referenzstrategie, Status, Warnungen und Rückfragen. Dateien können abgehakt oder abgewählt werden. Der Auftrag wird erst nach Prüfung als ausführbares Manifest freigegeben.

## 21. Variantenkopie, Referenzen und Vault-ähnliche Strategie

Für Variantenkopien werden zwei Prinzipien unterstützt. Bei **unabhängiger Variante** werden veränderbare IPT-, IAM-, IDW-, DWG-, Excel-, iLogic- und Skeleton-Dateien mit neuen Namen und Nummern kopiert. Interne Referenzen werden über eine Alt-zu-Neu-Dateikarte repariert. Das Quellprojekt bleibt unverändert.

Bei **Referenzen erhalten** bleiben ausdrücklich freigegebene Normteile, Kaufteile oder Stammdateien als externe Referenz bestehen. Nur veränderbare Dateien werden kopiert. Die Strategie ist sichtbar und je Datei auswählbar: `independent_copy`, `reuse_standard_reference` oder `preserve_external_reference`.

Der Ansatz verbindet das SolidWorks-Variantenprinzip mit einer kontrollierten Vault-ähnlichen Referenzverwaltung. Er ist keine Behauptung einer Autodesk-Vault-API-Kompatibilität. Die tatsächliche Inventor-Referenzreparatur, Sperrlogik, Versionsbehandlung und Ausführung müssen auf dem Windows-Ziel-PC mit der installierten Inventor-Version geprüft werden.

Jeder Verarbeitungsauftrag erzeugt Backup-Pfad, Rollback-Manifest, Zielstruktur, Prüfsumme, Statusjournal und Audit. Namenskonflikte, fehlende Referenzen, unzulässige Pfade, ungeklärte Rechte oder nicht unterstützte Dateitypen blockieren den Batch.
