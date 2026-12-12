
## 10. Neuer Meilenstein: Standardorte, Handbücher und Erststart

Der Projektarbeitsbereich verwendet jetzt ein Workspace-Manifest v2. Es beschreibt neben Projekt-, Automatisierungs- und Visualisierungspfaden auch gemeinsame Bibliotheken, Kaufteile, Templates, öffentliche Projekte, Standardhandbuch sowie den benutzerbezogenen Bereich für Projekte, User-Handbuch, persönliches Wissen und Logs.

Die Produktentscheidung lautet: Erststart automatisch, Pfadänderung nur in Einstellungen. Der normale KI-Dialog soll direkt mit der Konstruktion beginnen und keine Dateipfade abfragen. Die WPF-/Windows-Laufzeit setzt ein sichtbar freigegebenes Manifest jetzt in lokale Projektordner sowie Inventor-Part- und Assembly-Dokumente um. Der Webprototyp kann diese native Aktion in der Linux-Sandbox nicht ausführen; der Windows-PC-Smoke-Test muss deshalb den tatsächlichen COM-Aufruf, die erzeugten IPT-/IAM-Dateien und das Ausführungsprotokoll prüfen.

Das Standard-Konstruktionshandbuch liegt versioniert unter `handbooks/standard-konstruktionshandbuch.md`. Die Vorlage für persönliche Regeln liegt unter `handbooks/user-konstruktionshandbuch-template.md`. Ein persönliches Handbuch darf durch die KI nur als Kandidat erweitert werden. Der Standard bleibt unverändert; Firmen-, User- und Projektregeln werden getrennt angewendet.

### Architekturentscheidung zur Serverablage

Gemeinsame Bibliotheken, freigegebene Kaufteile, Templates, Standardhandbuch und öffentliche Projekte werden im Serverbetrieb in einem kontrollierten Firmenbereich abgelegt. Benutzer-Handbuch, persönliche Dialoge und persönliche Projekte werden unter einer Benutzer-ID getrennt. Eine öffentliche Projektfreigabe veröffentlicht niemals automatisch persönliches Handbuchwissen.

## 11. Compliance-Audit und Claude-Prüfvertrag

Der Compliance-Meilenstein ergänzt eine deterministische lokale Vorprüfung in `client/src/lib/complianceAudit.ts`. Die Kontrollfamilien decken DSGVO/BDSG, EU AI Act, BSIG/NIS2, BSI IT-Grundschutz, BSI C5, ISO/IEC 27001, CRA sowie ergänzende OWASP-/OpenSSF-Prüfungen ab.

Die Anwendung erzeugt einen internen Auditbericht und ein minimiertes `konstruktionsprogramm.claude-audit-payload.v1`. Das Claude-Paket enthält keine Kundendaten, CAD-Geometrie oder Geheimnisse. Fehlende Nachweise werden als `unknown` behandelt. Der Claude-Output ist ein Vorprüfbericht und benötigt eine menschliche IT-, Datenschutz- oder Sicherheitsfreigabe.

Die UI `/compliance-audit` ermöglicht Einsicht und Export. Eine externe Übertragung bleibt durch die bestehende Vault-/Netzwerkpolicy blockiert, bis Ziel, Zweck, Umfang und Freigabe dokumentiert sind. Ein produktiver externer Modellaufruf wird nicht ohne explizit freigegebene Datenübertragung aktiviert.

## 12. Führende Dokumentation im Projektordner

Ab R1.4.64 werden Pflichtenheft, allgemeines Projekthandbuch, Projektrichtlinien, Entwicklungsdokumentation, Anforderungsregister, Betriebs-/Testhandbuch und Revisionshistorie ausdrücklich als führende Dateien unter `docs/` geführt. `docs/PROJEKTHANDBUCH.md` beschreibt den verbindlichen Änderungsprozess; `docs/DOKUMENTENREGISTER.md` ordnet jedes Dokument seinem Zweck zu.

Die Dokumentation wird gemeinsam mit dem Quellcode versioniert. Relevante Entscheidungen aus dem Chat werden in den passenden Projektdateien nachgetragen. Eine Funktion bleibt offen, bis ihr Prüfnachweis dokumentiert ist; insbesondere ersetzt Quellcodeprüfung keinen Windows-PC-Test mit tatsächlich installierten Autodesk-Produkten.


## 13. R1.4.66 – Projektstandards und führender Inventor-Dialog

`client/src/lib/projectDefaults.ts` kapselt globale und projektbezogene Standards. `ProjectSettings.tsx` speichert diese lokal, zeigt die wirksamen Werte an und ist unter `/einstellungen/projekt` erreichbar; der zentrale Projektarbeitsbereich verlinkt die Seite.

`InventorDialogue.tsx` übernimmt Projektname und Projektbeschreibung des aktiven Projekts, übernimmt die wirksamen Standards und weist nur auf fehlende Angaben hin. Der direkte Freigabeschritt setzt den Manifeststatus erst nach menschlicher Aktion auf `approved`. `buildInventorDialogueManifest` erzeugt zusätzlich einen stabilen Skeleton-Dateinamen und strukturierte Modulobjekte, damit `LocalCadBridge` nicht auf fehlende Manifestfelder trifft.

Die Änderung ist lokal, nutzt keine externe Übertragung und ersetzt keine technische Endfreigabe. TypeScript, Unit-Tests und Produktionsbuild sind Pflichtgates; die COM-Erzeugung von IPT/IAM bleibt bis zum Windows-PC-Smoke-Test mit installierter Inventor-Version ein offener Nachweis.


## 14. R1.4.67 – Dialektrobustheit der lokalen Spracheingabe

Der Whisper-Aufruf in `localAiClient.ts` übergibt einen lokalen deutschen Fachwortkontext und setzt deterministische Temperaturparameter. `LocalOllamaProxy.cs` reicht `prompt` und `temperature` an `/transcribe` beziehungsweise `/inference` weiter. Der Projektarbeitsbereich verarbeitet nun fünfsekündige Live-Segmente statt sehr kurzer 2,5-Sekunden-Fragmente. Offensichtliche Audioereignis-Markierungen werden vor der sichtbaren Übernahme lokal entfernt.

Das verbessert die Wahrscheinlichkeit für bayerische technische Sprache, ersetzt aber keinen größeren oder fein abgestimmten Whisper-Modelltest. Die tatsächliche Qualität hängt weiterhin von Mikrofon, Raumgeräuschen, Musik, Modellgröße und Windows-Runtime ab.


## 15. R1.4.68 – Sichtbarer Inventor-Freigabe- und Ausführungsablauf

Der dialogische Inventor-Bereich unterscheidet nun explizit drei Zustände: `review_required` nach dem Erzeugen des Manifests, `approved` nach der sichtbaren menschlichen Freigabe und die tatsächliche Ausführung über `launchInventorExecutionManifest`. „Nur Manifest speichern“ schreibt ausschließlich die Prüfdatei. „Manifest menschlich freigeben“ aktiviert erst den Ausführungsbutton. Eine Änderung an Antworten setzt die Freigabe zurück.

Die Spracheingabe verwendet keinen bayerischen Sonderfall mehr, sondern einen lokalen Kontext für regionale deutsche Aussprachen und die Ausgabe in Standarddeutsch. Der reale Inventor-PC-Smoke-Test bleibt erforderlich, weil die Linux-Sandbox keine Windows-COM-Schnittstelle und keine Inventor-Installation besitzt.


## 16. R1.4.69 – Projektbezogene Inventor-Persistenz

`inventorDialogue.ts` speichert Inventor-Antworten unter einem projektbezogenen lokalen Schlüssel. `InventorDialogue.tsx` lädt diese Antworten beim Öffnen des aktiven Projekts und übernimmt Projektname sowie führende Projektbeschreibung aus der aktiven Projektregistry. Über „Als Varianten-Vorlage speichern“ wird zusätzlich eine lokale Vorlage für ein neu angelegtes Projekt angeboten. Es erfolgt keine externe Übertragung; Projektwerte werden nicht mit anderen Projekten vermischt.


## 17. R1.4.70 – Projektführende Eingabe statt CAD-Doppelerfassung

Die aktive Projektregistry liefert Projektname und Projektbeschreibung an `InventorDialogue.tsx`. Bei einem aktiven Projekt werden diese Felder nicht erneut als Eingabemasken dargestellt. Globale und projektspezifische Standards kommen aus `projectDefaults.ts` und werden nur in den Einstellungen gepflegt. Im Dialog bleiben nur technische Ergänzungen wie Hauptmaße, Skeleton-Module, Werkstoffe und Vorlagen sichtbar.

Die Projektbeschreibung bleibt führend und wird als Grundlage für das Inventor-Manifest verwendet. Eine spätere Änderung des Projektkontexts muss weiterhin eine erneute Struktur- und Freigabeprüfung auslösen.


## 18. R1.4.74 – Bereinigte Spracheingabe

`cleanWhisperTranscript` entfernt lokale Audioereignismarkierungen und eigenständige deutsche Fülllaute vor der Anzeige. Damit bleibt die Rohantwort der lokalen Whisper-Runtime technisch nachvollziehbar, während Projekt- und CAD-Felder einen bereinigten Text erhalten. Eine fachliche Endprüfung durch den Anwender bleibt erforderlich.
