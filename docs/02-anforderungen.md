# 02 – Anforderungen und Akzeptanzkriterien

| ID | Anforderung | Akzeptanzkriterium | Nachweis |
|---|---|---|---|
| REQ-001 | Lokale KI verwenden | Ollama/Whisper-Endpunkte sind konfigurierbar und Verbindungsergebnis wird verständlich angezeigt | Local-AI-Tests, manueller PC-Test |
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
| REQ-013 | Lokale Live-Mitschrift | Eine laufende Aufnahme bleibt geöffnet und wird fortlaufend in kurze lokale Whisper-Abschnitte geteilt; der Aufnahme- und Verarbeitungsstatus erscheint direkt am aktiven Feld; jedes Ergebnis wird sichtbar in das aktive Projektname- oder Beschreibungsfeld ergänzt; bei fehlender oder nicht antwortender Whisper-Runtime beendet die Anwendung die Aufnahme innerhalb von höchstens 15 Sekunden mit einer verständlichen Diagnose | TypeScript-Prüfung, Vitest-Suite, Produktionsbuild, Windows-PC-Smoke-Test mit Mikrofon und lokaler Whisper-Runtime sowie kontrolliertem Fehlerfall |

Neue Anforderungen erhalten eine ID und einen Test- oder manuellen Prüfverweis, bevor sie als erledigt gelten.
