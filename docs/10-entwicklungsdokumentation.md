# Entwicklungsdokumentation

**Projekt:** KonstruktionsAPI / Konstruktionsprogramm  
**Stand:** 10.12.2026  
**Release-Linie:** R1-Demonstrator  
**Zweck:** Nachweisbare Entwicklung einer lokal oder serverseitig betreibbaren Konstruktionsplattform.

## 1. Entwicklungsgrundsätze

Die Anwendung wird inkrementell entwickelt. Jede größere Änderung erhält eine fachliche Beschreibung, einen technischen Änderungsnachweis, Tests, einen Buildnachweis und eine Risikobewertung. CAD-, Fertigungs- und sicherheitsrelevante Endentscheidungen bleiben menschliche Freigaben.

Die Dokumentation ist Teil des Produkts. Sie beschreibt nicht nur das Ziel, sondern den belegten Implementierungsstand. Nicht ausführbare Teile werden ausdrücklich als vorbereitet, simuliert oder auf Windows/Autodesk ausstehend markiert.

## 2. Architekturstand

Die Webanwendung basiert auf React 19, Vite, Express, tRPC und Drizzle. Sie stellt Projektchat, lokale KI-Anbindung, Knowledge-Vault, Projektmitglieder, Rollen, Konstruktionswarteschlange, Worker-Leases, Audit und Manifestplanung bereit.

Die langfristige Windows-Integration erfolgt über WPF mit eingebettetem WebView2. `LocalAgentContract.cs` begrenzt die ausführbaren Operationen auf freigegebene Manifeste für Inventor, AutoCAD, 3ds Max, OCR und Audio. Arbitrary Shell, Parent-Traversal und nicht erlaubte Dateitypen sind ausgeschlossen.

Die 3ds-Max-Strecke besteht aus einem JSON-Szenariomanifest, einer menschlichen Freigabe, dem lokalen Agenten und einem MAXScript. Inventor erzeugt bzw. exportiert die CAD-Dateien; 3ds Max übernimmt die getrennte Visualisierung.

## 3. Implementierter Meilenstein: fortgeschrittene Demo

Für die Industriecontainer-Demo wurden folgende Artefakte ergänzt:

| Artefakt | Zweck | Status |
|---|---|---|
| `docs/manifests/industriecontainer-inventor-demo.v1.json` | Skeleton-, Komponenten-, Export- und Freigabevertrag | vorbereitet |
| `tools/3dsmax-industrial-container-demo.ms` | Parametrischer Szenenaufbau in 3ds Max | vorbereitet, Windows-Test offen |
| `docs/11-demonstrator-industriekamin-container.md` | Fachlicher Ablauf und Abnahme | dokumentiert |
| `docs/12-betriebs-und-testhandbuch.md` | Bedienung, Freigabe und Fehlerdiagnose | dokumentiert |
| `docs/00-pflichtenheft-konstruktionsprogramm.md` | Dauerhafte Anforderungen | wiederhergestellt und erweitert |

Die Szene erzeugt Container, Serverracks mit wiederholbaren Servermodulen, Status-LEDs, Kraftwerk, Abgasleitung, Isolierung, Industriekamin, Trafostation, Betonfläche, Gras, Wolken, Beleuchtung, Kameras und Audio-Marker. Vorhandene CAD-Assets können über das Manifest importiert werden.

## 4. Traceability

| Anforderung | Umsetzung/Nachweis |
|---|---|
| Plug-and-Play-Installation | `installer/README-WPF-RELEASE.md`, Wizard-Tests, WPF-Architektur |
| Keine manuelle PowerShell | Installer und Agentenvertrag; PowerShell nur intern |
| lokale KI | Ollama-Konfiguration, lokaler Projektchat, lokaler Whisper-Pfad |
| lokaler Knowledge-Vault | Vault-Portale, Netzwerkpolicy und verschlüsseltes Envelope |
| Skeleton-first | Inventor-Demomanifest mit gemeinsamen XYZ/UCS-Ursprüngen |
| Inventor nach 3ds Max | Exportmanifest, Asset-Import im MAXScript |
| komplexe Szene | `3dsmax-industrial-container-demo.ms` |
| Kamerafahrten | sieben Review-Kameras mit zeitlichen Positionen |
| Audio | räumliche Audio-Cue-Marker im Szenenskript |
| menschliche Freigabe | `humanReviewRequired`, Render-Gate und Agentenvertrag |
| persistente Mehrbenutzerjobs | Schema, Job-Leases, Rollen und Audit |
| R1/R2/R3 | `policy/harness.md` und Pflichtenheft |

## 5. Pflichtprüfungen pro größerer Änderung

Vor einem Checkpoint werden ausgeführt:

1. `pnpm check`
2. `pnpm test`
3. Clienttests und Servertests
4. `pnpm build`
5. Prüfung der Migrationen, falls das Datenbankschema geändert wurde
6. Prüfung des Manifests auf Freigabe, Pfade, Prüfsumme, Dateiendungen und Parent-Traversal
7. Dokumentation der offenen Windows-, Inventor- und 3ds-Max-Nachweise

Für die aktuelle Szenenerweiterung sind TypeScript-, Test- und Produktionsbuilds als nächstes Pflicht-Gate erneut auszuführen. Der MAXScript-Parser und Autodesk-Import sind in der Linux-Sandbox nicht verfügbar und müssen auf dem Windows-Ziel-PC geprüft werden.

## 6. Sicherheits- und Risikobewertung

**R1:** Testdaten, lokale Sandbox, vorbereitete Szene, keine echte Produktionsfreigabe.  
**R2:** Firmen- oder Kundenwissen, Mehrbenutzerbetrieb und serverseitige Jobs.  
**R3:** vertrauliche, sicherheitsrelevante oder fertigungskritische Daten sowie produktiver CAD-Betrieb.

Risiken des aktuellen Meilensteins sind MAXScript-Version/Renderer-Kompatibilität, Autodesk-Lizenzen, Einheiten und Koordinatensysteme beim Import, unvollständige CAD-Assets, physikalisch nicht geprüfte Rohrverläufe und noch nicht erzeugte echte Audio-/Renderdateien. Diese Punkte blockieren eine produktive Freigabe, nicht die vorbereitete R1-Demo.

## 7. Änderungslog

### 2026-12-10 – Meilenstein Industriecontainer-Demo

- Leeres bzw. nicht wiederhergestelltes Pflichtenheft vollständig aus den Projektanforderungen rekonstruiert.
- Inventor-Handoff um Container, Serverraum, Servermodule, Kraftwerk, Abgasleitung, Kamin und Trafostation ergänzt.
- Neues fortgeschrittenes MAXScript mit parametrisierter Review-Szene, Umgebung, Beleuchtung, Kamerafahrten und Audio-Cues angelegt.
- Rendering bleibt bis `KONSTRUKTIONSPROGRAMM_RENDER_APPROVED=YES` blockiert.
- Dokumentation des Windows-Zieltests und der offenen Nachweise angelegt.

## 8. Freigabestatus

Der Stand ist **R1 vorbereitet**. Es ist noch kein Nachweis erbracht, dass Inventor oder 3ds Max auf einem Windows-PC gestartet und die Demo tatsächlich gerendert wurde. Die erste echte Abnahme muss über den signierten Installer und die Programmoberfläche erfolgen, nicht über manuell gestartete Skripte.
