# Projektrichtlinien – Konstruktionsprogramm API

## 1. Bedienprinzip: Plug-and-Play

- Der Anwender soll **keine PowerShell- oder Kommandozeilenkenntnisse** benötigen.
- Der Installationsweg besteht aus: **Download → Installer starten → Installationsdialog folgen → Programm öffnet sich**.
- Alle bisher manuellen Schritte werden durch verständliche Dialoge, Statusanzeigen und automatische Prüfungen ersetzt.
- Fehlermeldungen müssen in Alltagssprache erklären:
  1. was erkannt wurde,
  2. was fehlt,
  3. was automatisch versucht wird,
  4. welche konkrete Benutzeraktion – falls überhaupt nötig – erforderlich ist.
- Der Installer darf keine stillen Änderungen durchführen. Pfade, Datenschutzmodus und Startoptionen werden angezeigt.

## 2. Automatische lokale KI-Erkennung

Beim ersten Start prüft der Assistent automatisch:

- ob Ollama installiert ist,
- welche Version vorhanden ist,
- ob der lokale Dienst erreichbar ist,
- ob das erforderliche Modell vorhanden ist,
- ob ein Update nötig ist,
- ob Whisper lokal installiert und erreichbar ist,
- ob GPU, VRAM und Arbeitsspeicher für den gewählten Betriebsmodus ausreichen.

Wenn Ollama oder Whisper fehlen, bietet der Dialog Installation und Einrichtung an. Wenn sie vorhanden sind, wird nur aktualisiert oder konfiguriert, wenn dies erforderlich und vom Anwender bestätigt ist. Das Standardmodell bleibt `qwen3:14b`, sofern die Hardwareprüfung keine andere sichere Empfehlung ergibt.

## 3. Keine manuelle PowerShell als Standard

- PowerShell-Skripte dürfen intern verwendet werden, bleiben aber vollständig hinter dem Installer verborgen.
- Der Anwender kopiert keine Skripte und gibt keine Befehle in CMD oder PowerShell ein.
- Jeder interne Schritt erhält ein Protokoll und einen Rücksetzpunkt.
- Der Installer erkennt vorhandene Versionen und vermeidet doppelte Installationen.
- Ein separater Windows-Connector ist nicht vorgesehen; die installierte Anwendung erkennt Inventor, 3ds Max und lokale KI direkt auf dem Rechner.

## 4. Hybrid- und Offline-Grundsatz

- CAD-Daten, Kundenwissen, Firmenrichtlinien und lokale KI-Daten bleiben standardmäßig lokal oder im ausdrücklich gewählten Firmenserverbereich.
- Netzwerkübertragung ist standardmäßig deaktiviert, wenn sie für den jeweiligen Vorgang nicht erforderlich ist.
- Der Knowledge-Vault zeigt sichtbar, welche Daten lokal bleiben und welche Daten einen externen Transfer anfordern würden.
- Es werden keine ungeprüften Kundendaten an externe KI-Dienste gesendet.

## 5. Konstruktionslogik

- Große Baugruppen werden standardmäßig als Skeleton-Struktur geplant.
- Unterbaugruppen erhalten eigene Skeletons, wenn räumliche, funktionale oder konstruktive Trennung sinnvoll ist.
- Gemeinsame Nullpunkte, XYZ-Platzierung, UCS/WCS und Abhängigkeiten werden bereits im Plan festgelegt.
- Das Programm fragt fehlende Angaben dialogorientiert ab, bevor ein ausführbarer Auftrag entsteht.
- Recherche, Annahme, Entscheidung, Konstruktionskommando und Fertigungsfreigabe bleiben getrennt.
- Eine lokale KI darf Vorschläge machen, aber keine technische oder fertigungstechnische Endfreigabe ersetzen.

## 6. Projektchat und Wissen

Jedes Projekt besitzt einen Projektchat für Recherche, P&ID, Kataloge, Fotos, Firmenvorgaben, Konstruktionsentscheidungen, Visualisierung und Audio. Inhalte werden projektbezogen gespeichert und in der Projektakte versioniert.

Wissenshierarchie:

1. Programmwissen
2. Firmenwissen und Firmenrichtlinien
3. Kundenwissen
4. Projektwissen
5. aktueller Dialog und Auftrag

Freigegebenes Wissen darf neue Aufgaben beeinflussen. Neue Erkenntnisse werden zunächst als prüfpflichtige Kandidaten gespeichert und nicht automatisch als allgemeine Regel übernommen.

## 7. CAD-, Visualisierungs- und Audioübergabe

- Inventor erhält prüfpflichtige Manifeste für IPT, IAM, IDW/DWG, Excel und iLogic.
- 3ds Max erhält separate Szenen-, Kamera-, Material- und Renderaufträge.
- Audio erhält separate Audio-Cues und Lizenzhinweise.
- Skripte, Prompts, Versionen, Eingaben, Ausgaben und Ausführungsprotokolle werden in der Projektakte gespeichert.
- Unklare oder nicht kommerziell freigegebene Assets werden blockiert.

## 8. Mehrbenutzerbetrieb

- Mehrere angemeldete Benutzer dürfen Aufgaben in eigenen Projekten einreichen.
- Projekte besitzen Rollen: viewer, operator, reviewer und owner.
- Aufgaben werden serverseitig persistent gespeichert und nach PC- oder Dienstneustart wieder aufgenommen.
- Worker-Leases verhindern verlorene oder doppelt ausgeführte Aufgaben.
- GPU-/VRAM-Kapazität, Worker-Typ, Priorität und Projekt-Sperren bestimmen die parallele Abarbeitung.
- Derselbe exklusive Projektauftrag darf nicht gleichzeitig von zwei Workern verändert werden.
- Benutzer sehen nur Projekte und Aufträge, für die sie berechtigt sind.
- Jede Zustandsänderung wird mit Benutzer, Zeit, Auftrag und Begründung protokolliert.

## 9. Sicherer lokaler Windows-Agent

Der lokale Agent führt ausschließlich freigegebene Manifeste aus.

Pflichtregeln:

- keine beliebige Shell-Ausführung,
- Netzwerk standardmäßig deaktiviert,
- nur erlaubte Anwendungen wie Inventor oder 3ds Max,
- nur erlaubte Dateiendungen,
- kein Parent-Traversal in Pfaden,
- Zeitlimit und Lease für jeden Auftrag,
- menschliche Freigabe vor CAD-, Render- oder Audioausführung,
- nachvollziehbares Ergebnis- und Fehlerprotokoll.

## 10. Vier-Augen-Prinzip und Ingenieurprüfung

- Ein KI-Modell darf Zeichnungen und Manifeste vorprüfen.
- Eine zweite Prüfung kann Abweichungen, fehlende Angaben und Plausibilitätsprobleme markieren.
- Die endgültige Freigabe für Konstruktion, Fertigung oder sicherheitsrelevante Auslegung erfolgt durch einen Menschen.
- Vorauslegungen nach Normen wie EN 13445 oder EN 1090 sind ausdrücklich als Vorauslegung zu kennzeichnen.

## 11. Test- und Freigaberegel

Jede größere Erweiterung benötigt:

- TypeScript-Prüfung,
- automatisierte Unit-Tests,
- Produktions-Build,
- Prüfung der Datenbankmigration,
- Sicherheitsprüfung der Freigabegates,
- dokumentierten Meilenstein,
- anschließend einen begrenzten PC-Test mit Inventor und lokaler KI.

Der erste reale PC-Test soll über den Installationsdialog und die Projektoberfläche erfolgen, nicht über manuelle PowerShell-Befehle.

## 12. Ziel des nächsten PC-Tests

Der Anwender soll auf einem Windows-Rechner:

1. den Installer herunterladen,
2. den Installationsdialog starten,
3. automatische Erkennung von Ollama, Whisper, Modell, GPU und Inventor beobachten,
4. ein Beispielprojekt öffnen,
5. einen geprüften Skeleton-Auftrag einreichen,
6. die lokale KI analysieren lassen,
7. das Inventor-Manifest anzeigen und freigeben,
8. die lokale Ausführung und das Auditprotokoll kontrollieren.

## 13. Prüfbare Compliance- und Claude-Audit-Architektur

Das Programm führt versionierte Kontrollen für DSGVO/BDSG, EU AI Act, BSIG/NIS2, BSI IT-Grundschutz, BSI C5, ISO/IEC 27001, Cyber Resilience Act sowie OWASP ASVS und OpenSSF. Eine Unternehmens-IT kann daraus Status, Evidenzlücken und Maßnahmen prüfen. Fehlende Nachweise erhalten `unknown` und gelten nicht als erfüllt.

Die Route `/compliance-audit` erzeugt einen lokalen Auditbericht und ein Claude-kompatibles JSON-Prüfpaket. Claude darf daraus eine Vorprüfung erzeugen, aber keine Zertifizierung oder Rechtsberatung. Projektdateien, Kundendaten, CAD-Geometrie und Geheimnisse werden nicht exportiert. Eine externe Übertragung bleibt standardmäßig durch Vault und Netzwerkpolicy blockiert und benötigt eine sichtbare Freigabe.

Unternehmensbezogene Nachweise werden ausschließlich unter **Einstellungen → Unternehmens-Compliance** gepflegt. Sie werden lokal beziehungsweise im ausdrücklich gewählten Firmenserverbereich gespeichert, beim Audit automatisch eingelesen und nicht in das Claude-Payload übernommen. Nach einer freigegebenen Claude-Prüfung kann die Antwort lokal eingefügt und als `ready_for_human_review` gekennzeichneter Gesamtbericht gespeichert werden.

Nach einer Prüfinstallation ist der automatisierte IT-Prüflauf verbindlich auszuführen. Er prüft erreichbare Oberfläche, lokalen Speicher, Transferpolicy, Payload-Datenminimierung und Berichtserzeugung. Nicht automatisch beweisbare Punkte werden als manuelle IT-Gates ausgewiesen; ein `pass` des automatischen Teils ist keine Produktions- oder Rechtsfreigabe.

## 14. Fortlaufende Revisionen

Jede Änderung an Quellcode, Installer, Buildquelle, Dokumentation mit Produktwirkung oder ausgeliefertem Paket erhält eine neue, eindeutig höhere Revision. Bereits verwendete Revisionsnummern dürfen nicht wiederverwendet werden. Eine Revision wird vor dem Ausgeben des Artefakts in Release-Manifest, Dateinamen, Prüfsumme und Projektakte aktualisiert. Buildquellen, Testpakete und fertige Windows-Installer erhalten jeweils eigene, nachvollziehbare Artefaktnamen. Ein Paket darf nicht als fertiger Installer bezeichnet werden, wenn keine entsprechende `.exe` oder `.msi` enthalten ist.

## 15. Fertigteil- und Recherchequellenregel

Ein Modul darf nur dann als Fertigteil eingesetzt werden, wenn eine konkrete Quelle recherchiert, frei verfügbar beziehungsweise rechtlich nutzbar und im Projektmanifest dokumentiert ist. Die Quelle, Lizenz- oder Nutzungsgrundlage, Recherchezeit, Übernahmeentscheidung und gegebenenfalls die technische Spezifikation werden in der Projektakte abgelegt.

Wurde kein solches Fertigteil recherchiert und freigegeben, wird das Modul automatisch als Eigenkonstruktion beziehungsweise Skeleton-Konstruktion geplant. Die KI darf kein Fertigteil allein aufgrund einer allgemeinen Vermutung, eines Namens oder eines Internetbildes einsetzen. Bilder und Recherchetreffer sind zunächst nur Referenzen und ersetzen keine freigegebene Fertigteilquelle.

## 16. Führende Projektdokumentation

Pflichtenheft, allgemeines Projekthandbuch, Projektrichtlinien, Entwicklungsdokumentation, Anforderungsregister, Betriebs- und Testhandbuch sowie Revisionshistorie werden verbindlich im Projektordner unter `docs/` geführt. `docs/PROJEKTHANDBUCH.md` und `docs/DOKUMENTENREGISTER.md` definieren die führende Ablage und die Zuständigkeit der einzelnen Dokumente.

Der Chat ist keine dauerhafte Primärablage. Jede relevante Entscheidung, Anforderung, Einschränkung, Prüferkenntnis und Freigabe wird in der passenden Datei im Projektordner nachgeführt und versioniert. Dokumentationsänderungen mit Produktwirkung erhalten eine neue Revision. Fehlende oder noch nicht auf einem Windows-PC geprüfte Funktionen werden ausdrücklich als offen dokumentiert.


## 17. Einmalige Projektbeschreibung und zentrale Standards

Der Projektarbeitsbereich ist der einzige führende Einstieg für Projektname und Projektbeschreibung. Beim Öffnen eines gespeicherten Projekts werden Name, versionierte Beschreibung, Projektakte und bisherige Entscheidungen geladen. Der Inventor-Dialog übernimmt diese Daten automatisch und fragt sie nicht noch einmal vollständig ab.

Nummernkreise, getrennte Datei- und Zeichnungsnummernregeln, Lastfälle, Betriebsbedingungen und Fertigungsarten werden zentral unter den Projekteinstellungen gepflegt. Globale Werte gelten als Standard für neue und bestehende Projekte. Ein projektbezogener Override wird ausschließlich im jeweiligen Projekt gespeichert und wirkt nur dort. Der Inventor-Dialog zeigt diese übernommenen Werte an und beschränkt seine Rückfragen auf fehlende technische Details.

Damit bleibt der Dialog kurz und fachlich sinnvoll: Beschreibung und Standards werden einmal erfasst, anschließend in CAD-, Fertigungs- und Visualisierungsaufträge übernommen. Die lokale KI darf daraus Vorschläge und Rückfragen ableiten, aber keine menschliche technische oder fertigungstechnische Freigabe ersetzen.


## 18. Handbuchverwaltung in den Einstellungen (R1.4.74)

Das allgemeine Projekthandbuch wird unter **Einstellungen → Projekt- und Konstruktionsstandards** als globaler Firmenstandard eingesehen und lokal bearbeitet. Für ein aktives Projekt steht dort zusätzlich ein eigenes, projektbezogenes Handbuch zur Verfügung. Projektregeln überschreiben globale Regeln nur innerhalb dieses Projekts. Beide Inhalte werden getrennt gespeichert, versioniert und in der Projektakte nachvollziehbar geführt.

Die Handbuchfelder besitzen eine sichtbare lokale Spracheingabe. Whisper verarbeitet die Aufnahme ausschließlich über die lokale Bridge; der erkannte Text wird als `[Sprachentwurf]` ergänzt. Speichern ist nicht gleich Freigabe: Neue oder geänderte Regeln bleiben prüfpflichtige Entwürfe/Kandidaten, bis ein berechtigter Mensch sie freigibt. Die lokale KI verwendet beim Konstruktionsprompt die Hierarchie Standard-Handbuch, Firmenregeln, Benutzerregeln und Projektregeln, meldet Konflikte und führt keine ungeklärten externen Transfers oder technischen Endfreigaben aus.

## 19. Verbindlicher Ablauf für Projektbeschreibung und CAD-Rückfragen

Die Projektbeschreibung im Projektarbeitsbereich ist die einzige führende Eingabequelle. Der Anwender soll technische Ergänzungen nicht in einem zweiten vollständigen Dialog wiederholen müssen. Nach der lokalen Strukturanalyse erscheinen die offenen CAD-Fragen rechts im selben Arbeitsbereich. Jede beantwortete Frage wird sofort projektbezogen persistiert und aus der offenen Liste entfernt; Pflichtfragen blockieren die menschliche Strukturfreigabe, bis sie beantwortet sind.

Der Inventor-Dialog ist danach nur noch eine Übergabe- und Freigabestufe. Er übernimmt Projektname, Beschreibung, globale Standards, Projekt-Overrides und CAD-Antworten. Er zeigt nur Restfragen, die im Arbeitsbereich noch nicht beantwortet wurden. Einstellungen sind der verbindliche Ort für globale und projektbezogene Projektpfade, Nummernkreise, Fertigungsarten, Lastfälle, Handbuchregeln und Vorlagen.

Auch bei diesem vereinfachten Ablauf bleibt die Sicherheitsgrenze unverändert: Die lokale KI schlägt vor und fragt nach, aber sie erteilt keine technische Endfreigabe. Manifest, menschliche Freigabe und native Inventor-Ausführung werden getrennt protokolliert. Erst die freigegebene native Windows-Brücke darf Dateien erzeugen; ohne Windows-Test mit echter Inventor-Installation wird keine erfolgreiche automatische CAD-Erzeugung behauptet.

## 20. Ziel der nächsten Windows-Version: Inventor-Dateien erzeugen

Die nächste ausgelieferte Windows-Version führt den geprüften und menschlich freigegebenen Inventor-Auftrag über die native lokale Brücke aus. Die Brücke erkennt Inventor, öffnet es und erzeugt die im Manifest vorgesehenen IPT-/IAM-Dateien im Projektordner. Status, Dateien, Inventor-Version und Fehler werden in der Projektakte protokolliert. JSON-Manifest speichern allein gilt nicht als Konstruktionserzeugung.

Eine Erfolgsmeldung ist nur zulässig, wenn die native Ausführung die erzeugten Dateien bestätigt. Ohne installierte Inventor-Version oder ohne realen Windows-PC-Smoke-Test bleibt der Status offen; die Linux-Sandbox darf keine erfolgreiche Inventor-COM-Ausführung vortäuschen.
