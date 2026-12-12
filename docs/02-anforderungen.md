# 02 – Anforderungen und Akzeptanzkriterien

| ID | Anforderung | Akzeptanzkriterium | Nachweis |
|---|---|---|---|
| REQ-001 | Lokale KI verwenden | Ollama/Whisper-Endpunkte sind konfigurierbar; der Firmeninstaller erkennt vorhandene lokale Runtimes oder installiert die freigegebene Whisper-Komponente mit lokalem Modell und zeigt das Verbindungsergebnis verständlich an | Local-AI-Tests, Installerprüfung, manueller PC-Test |
| REQ-002 | Hardware flexibel erkennen | Eine oder mehrere GPUs werden aus Diagnosedaten übernommen; bei fehlendem VRAM wird gewartet oder seriell gearbeitet | GPU-Diagnose-Tests |
| REQ-003 | Parallel bauen | Unabhängige Unterbaugruppen erhalten eigene Arbeitsbereiche und dürfen parallel geplant werden | Multi-Agent-Tests |
| REQ-004 | Wissen kontrolliert übernehmen | Wissenspakete werden geprüft und als Kandidaten importiert; Aktivierung erfordert Freigabe | Knowledge-Package-Tests |
| REQ-005 | Kundendaten schützen | Feedbackexport enthält standardmäßig keine Projektnamen oder Geometrien und wird nicht automatisch übertragen | Datenschutz- und Exporttests |
| REQ-006 | CAD-Änderungen nachvollziehen | Umbenennen, Kopieren und Referenzreparatur erzeugen einen prüfbaren Plan und blockieren bei Konflikten | Workflow-Tests |
| REQ-007 | Fertigung unterstützen | Eigenfertigung erzeugt Zeichnungs-/Arbeitsauftragsbedarf; Einkauf erzeugt Spezifikationsbedarf | Fertigungsjournal-Tests |
| REQ-008 | Menschliche Freigabe | Keine automatische Inventor-Ausführung ohne explizite Freigabe und Audit-Eintrag | Integrationsprüfung |
| REQ-009 | Kontextbezogen in Inventor weiterbauen | Bei geöffneter Skizze, ausgewähltem Bauteil, Unterbaugruppe oder Oberbaugruppe kann der Anwender einen sprachlichen/textlichen Auftrag erteilen; der Kontext-Snapshot enthält Dokument, Auswahlhierarchie und Abhängigkeiten, und die Ausführung erfolgt ausschließlich über freigegebenes Manifest | Inventor-Kontext-Integrationstest, manueller PC-Test |
| REQ-010 | Durchgängige lokale Spracheingabe und Projektanlage | Projektname und Konstruktionsbeschreibung können per lokaler Whisper-Spracheingabe übernommen werden; ein neuer Projektentwurf wird über die Oberfläche lokal mit Prüfstatus gespeichert; der Inventor-/CAD-Dialog übernimmt ein Transkript in den Anwendungsfall; keine automatische CAD-Freigabe | TypeScript-Prüfung, Vitest-Suite, Produktionsbuild, dokumentierter Windows-PC-Smoke-Test über Installer und native Oberfläche |
| REQ-011 | Zentraler Projektstamm und Projektakte | Im ersten Schritt ist ein lokaler Standard-Projektstamm sichtbar und änderbar; Projekte werden darunter gesucht und als Dropdown der 20 neuesten eindeutigen Projekte angeboten; jedes neue Projekt erhält Pflichtenheft-, Projekthandbuch-, CAD-, Automatisierungs-, Visualisierungs- und Fertigungsablagen | Registry-Test, TypeScript-Prüfung, Produktionsbuild, Windows-PC-Smoke-Test mit Schreib-/Pfadprüfung |
| REQ-012 | Ältere Projekte öffnen | Neben den 20 neuesten Projekten kann der Anwender eine vollständige Ansicht aller eindeutigen Projekte im aktiven Projektstamm öffnen und ein älteres Projekt laden | UI-Prüfung, Registry-Test, TypeScript-Prüfung, dokumentierter Windows-PC-Smoke-Test |
| REQ-013 | Lokale Live-Mitschrift | Eine laufende Aufnahme bleibt geöffnet und wird fortlaufend in kurze lokale Whisper-Abschnitte geteilt; der Aufnahme- und Verarbeitungsstatus erscheint direkt am aktiven Feld; jedes Ergebnis wird sichtbar in das aktive Projektname- oder Beschreibungsfeld ergänzt; der Firmeninstaller stellt die freigegebene Runtime und das lokale Modell bereit; bei fehlender oder nicht antwortender Runtime beendet die Anwendung die Aufnahme innerhalb von höchstens 15 Sekunden mit einer verständlichen Diagnose | TypeScript-Prüfung, Vitest-Suite, Produktionsbuild, Installerprüfung, Windows-PC-Smoke-Test mit Mikrofon und lokaler Whisper-Runtime sowie kontrolliertem Fehlerfall |
| REQ-014 | Vollautomatische lokale Inventor-/3ds-Max-Ausführung | Die native Anwendung erkennt die freigegebenen lokalen Autodesk-Versionen, öffnet Inventor und 3ds Max, erzeugt aus freigegebenen Manifesten die erforderlichen CAD-, Szenen- und Automatisierungsdateien, übergibt Skripte lokal, protokolliert Start/Ergebnis/Fehler und blockiert bei fehlender menschlicher Freigabe; ein separater Windows-Connector ist nicht erforderlich | Native Windows-Integrationstest mit Inventor und 3ds Max, Datei-/Manifestprüfung, Rendering-/Videoexporttest und dokumentierter menschlicher Abnahme |

| REQ-015 | Projektweite Konstruktionsstandards und führender Inventor-Ablauf | Einstellungen erlauben getrennte globale Standardwerte und aktive projektbezogene Überschreibungen für Projektpfad, Datei-/Zeichnungsnummern, Fertigungsarten und Lastfälle. Der Inventor-Dialog übernimmt die gespeicherte Projektbeschreibung, zeigt fehlende Angaben nur als gezielte Hinweise an und übergibt nach menschlicher Freigabe ein `approved`-Manifest mit Skeleton und Untermodulen an die native Brücke | TypeScript-Prüfung, Vitest-Suite, Produktionsbuild, Manifest-/Pfadprüfung und dokumentierter Windows-PC-Smoke-Test mit Inventor |

| REQ-016 | Robuste lokale Dialektspracheingabe | Die Whisper-Bridge übergibt deutschen Fachkontext, stabile Dekodierparameter und mindestens fünfsekündige Live-Segmente; offensichtliche Musik-/Klingelmarkierungen werden lokal entfernt. Der Datenpfad bleibt ausschließlich lokal | Unit-Test, TypeScript-Prüfung, Produktionsbuild und Windows-PC-Smoke-Test mit bayerischer Sprache |

| REQ-017 | Sichtbarer CAD-Freigabe- und Ausführungsablauf | Der Inventor-Dialog trennt Manifest speichern, menschliche Freigabe und „Inventor öffnen und Auftrag ausführen“. Der Ausführungsbutton bleibt bis zur Freigabe deaktiviert und zeigt die native Rückmeldung oder den konkreten Grund für einen Abbruch | UI-Test, TypeScript-Prüfung, Produktionsbuild und Windows-PC-Smoke-Test mit Inventor |

| REQ-018 | Projektbezogene Dialogpersistenz und Varianten | Inventor-Eingaben werden lokal pro Projekt gespeichert, beim erneuten Öffnen vorausgefüllt und können ausdrücklich als Vorlage für eine neue Variante übernommen werden; Projektgrenzen bleiben getrennt | Unit-Test, TypeScript-Prüfung, Produktionsbuild und UI-Smoke-Test mit Projektwechsel |

Neue Anforderungen erhalten eine ID und einen Test- oder manuellen Prüfverweis, bevor sie als erledigt gelten.

## REQ-019 – Einmalige Projektquelle und offene CAD-Fragen

Projektname und Projektbeschreibung werden einmalig im Projektarbeitsbereich eingegeben und versioniert gespeichert. Nach der Strukturanalyse werden fehlende technische Angaben rechts als offene Fragen dargestellt. Beantwortete Fragen verschwinden, Pflichtfragen blockieren die Strukturfreigabe, und die Antworten werden projektbezogen für den Inventor-Auftrag gespeichert.

## REQ-020 – Einstellungen statt Doppelerfassung

Globale Standards und projektbezogene Overrides für Projektpfad, Nummernregeln, Fertigungsarten, Lastfälle, Handbuch und Vorlagen werden in den Einstellungen gepflegt. Der Inventor-Dialog übernimmt diese Werte und fragt sie nicht nochmals vollständig ab.


## REQ-021 – Direkte Beschreibungskonstruktion und Detailstufe

Die Konstruktionsbeschreibung ist die zentrale, projektunabhängig flexible Quelle. Die lokale KI darf kein projektspezifisch fest verdrahtetes Generatormodul voraussetzen, sondern leitet Plan, Komponenten, Mengen, Geometriehinweise und Abhängigkeiten aus der Beschreibung ab. Der Anwender wählt zwischen visueller Darstellung mit plausiblen Abmessungen, Konzept/CAD und fertigungsnaher Ausarbeitung. Die gewählte Detailstufe wird in Plan und Manifest gespeichert.

## REQ-022 – Cursor-basierte Live-Mitschrift

Die lokale Spracheingabe wird sichtbar in das große Projektbeschreibungsfeld geschrieben. Bei Beginn der Aufnahme wird die Cursorposition übernommen; jeder erkannte Abschnitt wird an dieser Position eingefügt, sodass vorhandener Text erhalten bleibt und der Anwender danach an jeder Stelle weiterarbeiten kann.

## REQ-023 – Quellengebundene Webrecherche als optionaler Eingang

Bei ausdrücklicher Freigabe darf ein getrennter Rechercheprozess öffentliche technische Referenzen, Beispielanlagen und Bildquellen sammeln. Quellen, Annahmen, Rechte-/Lizenzstatus und übernommene Merkmale werden in der Projektakte dokumentiert. Die Recherche erzeugt nur einen prüfpflichtigen Vorschlag und keine automatische Kopie oder technische Endfreigabe.


## REQ-024 – Einheitlicher Projektarbeitsbereich

Ein separater Inventor-/CAD-Eingabedialog wird nicht als Benutzerseite angeboten. Projektbeschreibung, Pflichtfragen, Detailstufe, Manifest speichern, menschliche Strukturfreigabe und die Ausführung des freigegebenen lokalen Inventor-Auftrags werden im Projektarbeitsbereich gebündelt. Die native Inventor-Brücke bleibt eine interne, freigabepflichtige Ausführungskomponente.


## REQ-025 – Iterativer Konstruktions- und Annäherungsprozess

Nach jeder lokalen Strukturerzeugung kann der Anwender den Vorschlag sichten, Abweichungen und Änderungswünsche beschreiben und diese als neue versionierte Fassung in den Projektkontext übernehmen. Die Struktur wird anschließend erneut aus der vollständigen aktualisierten Beschreibung abgeleitet. Keine Iterationsrunde erteilt automatisch eine technische oder fertigungstechnische Endfreigabe.


## REQ-026 – Änderung der aktuellen Variante

Der Anwender kann bei einer Iterationsrunde wählen, ob die aktuelle Variante geändert oder eine neue Variante aus dem aktuellen Stand abgeleitet werden soll. Der gewählte Änderungsmodus wird im Projektkontext, Manifest und Ausführungsprotokoll gespeichert. Eine native Änderung bestehender Inventor-Dateien darf erst nach Windows-COM-Implementierung und dokumentiertem PC-Smoke-Test als ausführbar gelten.
