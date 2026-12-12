
## 22. Automatische Erstbereitstellung und Pfadeinstellungen

Beim ersten Start richtet die Anwendung automatisch die Standardstruktur ein. Der Anwender muss keine Ordner manuell anlegen. Angelegt beziehungsweise vorbereitet werden Standardbibliotheken, Kaufteile, Templates, öffentliche Projekte, Standard-Konstruktionshandbuch, Benutzerprojekte, User-Konstruktionshandbuch, persönliches Wissen, Logs, Inventor-Projektordner, Automatisierung und Visualisierung.

Die Standardpfade werden im Installations- oder Erststartmanifest festgelegt. Im normalen Konstruktionsdialog werden keine Pfade abgefragt. Pfade dürfen ausschließlich im Bereich **Einstellungen** geändert werden. Eine Änderung benötigt eine verständliche Vorschau, Prüfung auf Schreibrechte, Prüfung der Projekt- und Bibliotheksintegrität, sichtbare Bestätigung, Audit-Eintrag und eine Rollback-Möglichkeit.

Die Ablagehierarchie ist:

- gemeinsamer öffentlicher oder Firmenserverbereich: Standardbibliotheken, Kaufteile, Templates, Standardhandbuch und freigegebene Projekte;
- Projektbereich: konkrete CAD-Dateien, Projektbibliothek, Projekt-Excel, Manifeste, Visualisierung, Fertigung und Projektakte;
- Windows-Benutzerprofil: persönliche Projekte, User-Handbuch, persönliche Wissenskandidaten, Dialoge und Benutzerlogs.

Im zentralen Serverbetrieb wird der öffentliche Bereich auf einen freigegebenen Firmenpfad oder Server-Share abgebildet. Benutzerbereiche bleiben anhand Benutzer-ID und Rolle getrennt. Ein Projekt kann öffentlich freigegeben werden, ohne das persönliche User-Handbuch oder persönliche Dialogwissen zu veröffentlichen.

## 23. Handbuchhierarchie und KI-Verhalten

Das Standard-Konstruktionshandbuch ist die gemeinsame, versionierte Basis. Firmenhandbuch und Firmenrichtlinien können diese Basis für den Firmenbereich ergänzen. Das User-Konstruktionshandbuch enthält persönliche Präferenzen und vom Benutzer bestätigte Regeln. Projektregeln gelten nur im jeweiligen Projekt.

Die Priorität lautet Standard → Firma → User → Projekt. Konflikte werden angezeigt und blockieren die automatische Ausführung, bis der Benutzer entscheidet. Eine Spracheingabe wie „Ergänze mein Handbuch um diese Regel“ erzeugt einen Regelkandidaten mit Quelle, Begründung, Beispielen, Geltungsbereich und Konfidenz. Erst nach menschlicher Freigabe wird er aktiv. Das Standardhandbuch wird durch persönliche Dialoge nicht direkt überschrieben.

## 24. Prüfbare Compliance- und IT-Audit-Architektur

Die Anwendung muss durch eine Unternehmens-IT prüfbar sein. Datenschutz, Informationssicherheit, KI-Einsatz, Lieferkette, Cloudbetrieb und lokale Windows-Ausführung werden als versionierte Kontrollen mit eindeutiger Control-ID, Rechts- oder Standardquelle, Status, Evidenz, Schweregrad, Empfehlung, Prüfer und Zeitstempel geführt. Fehlende Nachweise erhalten den Status `unknown` und dürfen nicht als erfüllt gelten.

Als Prüfquellen werden DSGVO, BDSG, EU AI Act, deutsches BSIG/NIS2, BSI IT-Grundschutz, BSI C5 für Cloudbetrieb, ISO/IEC 27001, Cyber Resilience Act, OWASP ASVS und OpenSSF Scorecard unterstützt. Die konkrete Anwendbarkeit wird je Unternehmen, Datenverarbeitung, Branche und Bereitstellungsmodell entschieden. Eine automatische Prüfung ist keine Zertifizierung und keine Rechtsberatung.

Das Modul `client/src/lib/complianceAudit.ts` führt eine lokale deterministische Vorprüfung aus. Die Oberfläche `/compliance-audit` zeigt die Kontrollen und erzeugt einen Auditbericht sowie ein Claude-Prüfpaket. Das Format `konstruktionsprogramm.claude-audit-payload.v1` enthält nur Kontrollmetadaten und Nachweisstatus. Es darf keine Kundendaten, CAD-Geometrie, Projektdateien, Firmengeheimnisse oder Zugangsdaten enthalten.

Claude darf das Prüfpaket automatisch auswerten und je Kontrolle Status, Schweregrad, Begründung, Evidenzlücken und Empfehlungen liefern. Der Prüfvertrag verlangt, dass Claude fehlende Nachweise als `unknown` markiert, keine Tatsachen erfindet, Rechtsanforderungen von technischen Kontrollen trennt und keine Zertifizierung ausgibt. Die finale Freigabe erfolgt durch IT, Datenschutz, Informationssicherheit und gegebenenfalls die Geschäftsleitung.

Eine externe Übertragung des Claude-Prüfpakets ist standardmäßig blockiert. Sie benötigt eine sichtbare Ziel-, Zweck-, Umfang-, Aufbewahrungs- und Löschentscheidung im Knowledge-Vault. Jede Übertragung, Prüfung, Änderung des Kontrollkatalogs und Freigabe wird auditierbar protokolliert.

Unter `/einstellungen/compliance` müssen unternehmensbezogene Nachweise und der Prüfauftrag gepflegt werden können. Organisation, verantwortliche Funktion, Prüfumfang, Fälligkeit und Evidenzstatus werden lokal beziehungsweise im ausdrücklich gewählten Firmenserverbereich gespeichert und automatisch beim nächsten Audit verwendet. Der Bericht muss ohne erneute manuelle Übertragung der Nachweise erzeugbar sein.

Nach einer freigegebenen Claude-Vorprüfung muss die Antwort lokal übernommen und mit dem deterministischen Audit zu einem gekennzeichneten finalen Bericht zusammengeführt werden können. Der Status lautet bis zur menschlichen Prüfung `ready_for_human_review`; das Programm darf daraus weder eine Zertifizierung noch eine Rechtsberatung ableiten.

Nach jeder Prüfinstallation muss die Unternehmens-IT einen automatisierten IT-Prüflauf aus der Programmoberfläche starten können. Der Prüflauf überprüft reproduzierbar die erreichbare Oberfläche, den lokalen Arbeitsbereich, die eingestellte Transferpolicy, die Datenminimierung des Claude-Payloads und die Erzeugbarkeit des versionierten Auditberichts. Das Ergebnis wird als maschinenlesbarer IT-Abnahmebericht mit Zeitstempel, Umgebungshinweisen, Einzelstatus und Kontroll-ID gespeichert.

Automatisch nicht beweisbare Punkte wie Authentifizierung, Rollen/MFA, Windows-Agent, Netzwerkblockade, Verschlüsselung, Backup/Wiederherstellung und rechtliche Anwendbarkeit werden im selben Bericht als verpflichtende manuelle IT-Gates ausgewiesen. Ein vollständiger automatischer Lauf darf keine menschliche Unternehmensfreigabe ersetzen.

## 25. Kontextbezogenes Weiterbauen in Inventor

Während Inventor geöffnet ist, muss der Anwender die lokale KI aus dem Konstruktionsdialog oder per Sprache anweisen können, im aktuell betrachteten Kontext weiterzuarbeiten. Der Kontext kann eine geöffnete Skizze, ein ausgewähltes Bauteil, eine Unterbaugruppe oder die Oberbaugruppe sein; Zoomstufe und Auswahl dienen dabei nur als zusätzliche Kontextsignale und ersetzen keine eindeutige Objekt-ID.

Vor jeder Ausführung muss die Inventor-Schnittstelle den aktiven Dokumenttyp, die Dokument-ID beziehungsweise den stabilen Pfad, die Auswahlhierarchie, den Bearbeitungsstatus, die Arbeitsfeatures, Einheiten und relevante Abhängigkeiten als Kontext-Snapshot erfassen. Die KI erstellt daraus einen prüfbaren Änderungsplan und fragt fehlende Angaben ab. Ein Plan darf nur nach sichtbarer menschlicher Freigabe als Manifest an den lokalen Windows-Agenten übergeben werden.

Die Ausführung erfolgt in Inventor über eine erlaubte API-/iLogic-Aktion mit Zeitlimit, gesperrtem Projektkontext und Ergebnisprotokoll. Änderungen an einer Unterbaugruppe dürfen keine unbeabsichtigten Änderungen an referenzierten Stamm- oder Kaufteilen auslösen. Vorher-/Nachher-Snapshot, betroffene Dateien, Rückgängig- beziehungsweise Rollback-Informationen, Vorschau und Freigabe werden in der Projektakte versioniert gespeichert. Die lokale KI darf vorbereiten, prüfen und Vorschläge machen; die technische Endfreigabe bleibt beim Menschen.

## 26. Durchgängige Spracheingabe und gesprochene Projektanlage

Die zentralen Einstiegsvorgänge müssen neben Texteingabe auch über lokale Spracheingabe möglich sein. Dazu gehören mindestens die Vergabe des Projektnamens, die Beschreibung des Konstruktions-, Fertigungs- oder Visualisierungsauftrags, Rückfragen im Projektchat, der Inventor-/CAD-Dialog sowie die Übergabe an nachgelagerte Fachmodule. Die Spracheingabe wird über den lokal betriebenen Whisper-Dienst transkribiert. Ein externer Browserdienst oder eine ungeklärte externe Übertragung darf nicht als Standardziel verwendet werden.

Im Startarbeitsbereich muss der Anwender ein neues Projekt durch Sprechen anlegen können. Der gesprochene Projektname wird in das Projektfeld übernommen; die gesprochene Beschreibung wird als Projektauftrag übernommen und kann vor der weiteren Verarbeitung manuell korrigiert werden. Über die sichtbare Aktion **Neues Projekt lokal anlegen** wird daraus ein lokaler Projektentwurf mit Projektname, Beschreibung, Erstellzeitpunkt, Status, Lokalitätskennzeichnung und dem Hinweis auf menschliche Prüfung gespeichert. Die Projektanlage darf keine CAD-Dateien erzeugen und keine technische, fertigungstechnische oder sicherheitsrelevante Freigabe darstellen.

Nach der gesprochenen Projektanlage darf die lokale KI aus der Beschreibung einen prüfpflichtigen Skeleton- und Aufgabenplan erzeugen. Fehlende Angaben werden dialogisch nachgefragt. Ein Plan, ein Manifest oder eine Fachübergabe darf erst nach sichtbarer Prüfung und menschlicher Freigabe als ausführbarer Auftrag behandelt werden. Transkript, korrigierte Fassung, Rückfragen, Entscheidungen, Plan und Freigaben werden getrennt und versioniert in der Projektakte geführt.

Der Inventor-/CAD-Dialog muss sichtbare Aktionen **Spracheingabe starten** und **Aufnahme stoppen** bereitstellen. Das fertige Transkript wird in das zentrale Feld für den Anwendungsfall übernommen, ohne bestehende Antworten ungeprüft freizugeben. Mikrofonfehler, fehlender lokaler Whisper-Dienst und Transkriptionsfehler werden verständlich angezeigt. Die endgültige CAD-, Fertigungs- und sicherheitsrelevante Freigabe bleibt beim Menschen.

## 27. Fertigteil- und Recherchequellenregel

Ein Fertigteil darf nur eingesetzt werden, wenn eine konkrete, frei verfügbare beziehungsweise rechtlich nutzbare Quelle recherchiert, technisch zugeordnet und im Projektmanifest dokumentiert wurde. Quelle, Lizenz- oder Nutzungsgrundlage, Recherchezeitpunkt, technische Spezifikation und menschliche Übernahmeentscheidung werden in der Projektakte versioniert abgelegt. Internetbilder und allgemeine Suchtreffer sind lediglich Referenzen.

Wenn kein recherchiertes und freigegebenes Fertigteil vorliegt, muss das Programm das betroffene Modul als Eigenkonstruktion beziehungsweise Skeleton-Konstruktion planen. Eine KI darf ohne dokumentierte Quelle kein Fertigteil vorschlagen oder einsetzen. Diese Regel gilt für Inventor-, Visualisierungs-, Einkaufs- und Fertigungsaufträge.

Die Abnahmekriterien umfassen: gesprochener Projektname wird übernommen, gesprochene Projektbeschreibung wird übernommen, neuer Projektentwurf wird lokal gespeichert, Inventor-/CAD-Spracheingabe ist sichtbar und übernimmt das Transkript, und kein Schritt startet ohne die jeweils erforderliche menschliche Prüfung. Der verbindliche manuelle Nachweis erfolgt über den Windows-Installer und die native Programmoberfläche; manuelle PowerShell- oder CMD-Schritte sind kein Bestandteil des Anwender-Workflows.

## 28. Geführter Projekt- und Strukturablauf

Der zentrale Arbeitsablauf ist projektbezogen und in einer festen, nachvollziehbaren Reihenfolge zu führen:

1. Der Anwender legt ein Vorhaben mit eindeutiger Projekt-ID und Namen an oder öffnet ein bereits gespeichertes Vorhaben.
2. Im Projektbeschreibungsbereich wird der technische, fertigungstechnische oder visuelle Zweck beschrieben. Die Beschreibung kann später erweitert, korrigiert und versioniert werden; ältere Fassungen bleiben in der Projektakte erhalten.
3. Die Beschreibung ist dem aktiven Projekt eindeutig zugeordnet. Ein Wechsel zu einem anderen Vorhaben darf weder Beschreibung, Chat, Annahmen, Manifeste noch Freigaben des vorherigen Projekts vermischen.
4. Erst aus der gespeicherten Beschreibung wird die Anlagen- beziehungsweise Produktstruktur ermittelt. Die KI schlägt Oberbaugruppe, Unterbaugruppen, Bauteile, Schnittstellen, Abhängigkeiten, gemeinsame Nullpunkte sowie XYZ-/UCS-Platzierungen vor und fragt fehlende Angaben ab.
5. Nach menschlicher Prüfung wird die Skeleton-Bauweise festgelegt. Erst danach werden Inventor-Übergabe, Stückliste, Fertigungs-/Einkaufsklassifizierung, Zeichnungspläne und Visualisierungsaufträge vorbereitet.
6. Jede spätere Erweiterung der Beschreibung erzeugt eine neue versionierte Projektbeschreibung und eine nachvollziehbare Auswirkungsprüfung auf Struktur, Skeleton, Stückliste, Zeichnungen und bereits freigegebene Manifeste.

Die Oberfläche muss gespeicherte Vorhaben sichtbar anbieten. Ein allgemeiner Einstieg wie „Projekt- und Konstruktionsarbeitsbereich“ ist zu verwenden; projekt- oder beispielbezogene Begriffe wie „Skeleton Industrieanlage“ dürfen keine feste Hauptnavigation bilden. Die Projektanlage und Beschreibungserweiterung erzeugen noch keine technische Endfreigabe. CAD-, Fertigungs- und Sicherheitsfreigaben bleiben getrennte menschliche Entscheidungen.

## 29. Projektstamm, Projektsuche und Projektakte

Im Schritt „Projekt anlegen oder gespeichertes Projekt öffnen“ muss ein oberster Projektstamm sichtbar hinterlegt und direkt dort änderbar sein. Beim ersten Start wird ein lokaler Standardpfad vorgeschlagen. Gespeicherte Projekte werden unter diesem Stamm gesucht und als Dropdown mit den 20 zuletzt angelegten eindeutigen Projekten angeboten. Ein Projektwechsel darf nur den aktiven Projektkontext wechseln und keine Daten anderer Projekte vermischen.

Beim Anlegen legt das Programm für jedes Projekt eine logisch und physisch nachvollziehbare Ordnerstruktur unterhalb des Projektstamms vor. Sie umfasst mindestens den Projektordner mit `Projektakte/Pflichtenheft`, `Projektakte/Projekthandbuch`, `CAD`, `_automation`, `Visualisierung` und `Fertigung`. Projektbeschreibung und Pflichtenheft werden dort versioniert abgelegt; Manifeste, Skripte, Ein-/Ausgaben, Protokolle, Annahmen, Entscheidungen und Freigaben werden derselben Projektakte zugeordnet. Die Anwendung zeigt den gewählten Stamm und die vorgesehene Ablagestruktur verständlich an.

Der Standard bleibt lokal. Eine Ablage auf einem Firmenserver ist nur nach ausdrücklicher Auswahl eines freigegebenen Firmenbereichs zulässig. Der Knowledge-Vault muss den Zielbereich sichtbar ausweisen und ungeklärte externe Transfers blockieren. Eine Pfadänderung benötigt eine sichtbare Bestätigung, eine Schreib-/Erreichbarkeitsprüfung im nativen Installer- beziehungsweise Agentenpfad und einen Audit-Eintrag.

## 30. Vollautomatische lokale Inventor- und 3ds-Max-Ausführung

Das Konstruktionsprogramm muss aus seiner installierten nativen Anwendung heraus die lokal installierten Versionen von Autodesk Inventor und Autodesk 3ds Max erkennen, die ausführbaren Programme öffnen und die für das freigegebene Projekt erforderlichen Dateien, Manifeste und Skripte erzeugen können. Ein separater Windows-Connector ist nicht erforderlich und darf nicht der Standardweg sein.

Für Inventor umfasst der Ablauf mindestens: Projekt- und Arbeitsordner vorbereiten, `.ipj`-Projektkontext prüfen oder anlegen, Skeleton-Oberbaugruppe und freigegebene Unterbaugruppen beziehungsweise Bauteile als prüfpflichtige Dateien erzeugen, Stücklisten-/Fertigungsmanifeste vorbereiten, Inventor über die native lokale Brücke öffnen, die freigegebene Aktion ausführen und Ergebnis, Pfade, Version, Eingaben, Ausgaben und Fehler in der Projektakte protokollieren.

Für 3ds Max umfasst der Ablauf mindestens: freigegebene Inventor-Ausgaben beziehungsweise Referenzen übernehmen, eine projektbezogene `.max`-Szene und zugehörige MaxScript-/Automatisierungsdateien vorbereiten, Materialien, Licht, Umgebung und Kamerafahrten aus dem freigegebenen Visualisierungsmanifest anlegen, 3ds Max über die native lokale Brücke öffnen, die freigegebene Szene beziehungsweise das Skript ausführen und die Ausgabe sowie Fehler in der Projektakte protokollieren.

Jeder externe Programmlauf benötigt ein versioniertes prüfpflichtiges Manifest, eine sichtbare menschliche Freigabe und ein Ausführungsprotokoll. Die lokale KI darf Pläne und Skripte vorbereiten und ein Vier-Augen-Modell darf vorprüfen; die technische, fertigungstechnische, sicherheitsrelevante und kundenbezogene Endfreigabe bleibt beim Menschen. Unklare Pfade, fehlende Programme, nicht unterstützte Versionen, fehlende Vorlagen oder fehlerhafte Referenzen müssen den Lauf vor der Ausführung blockieren und verständlich anzeigen.

Der Abnahmetest erfolgt auf einem Windows-PC mit tatsächlich installierten Autodesk-Produkten: Erkennung, Öffnen, Dateierzeugung, Skript-/Manifestübergabe, Szeneaufbau, Rendering beziehungsweise Videoexport und Protokollprüfung. Ein Quellcode- oder Linux-Test gilt nicht als Nachweis einer funktionierenden Inventor-/3ds-Max-Ausführung. Der aktuelle Implementierungsstand darf diese Anforderung erst nach bestandenem PC-Smoke-Test als erfüllt kennzeichnen.


## 31. Projektstandards und vereinfachter Inventor-Ablauf (R1.4.66)

Die Einstellungen enthalten getrennte Standardwerte für den globalen Firmen-/Benutzerbereich und für das aktive Projekt. Unterstützt werden Projektstamm, Dateinummernregel, Zeichnungsnummernregel, Fertigungsarten und Lastfälle. Der effektive Projektwert wird nachvollziehbar aus globalem Standard und projektbezogenem Override gebildet; ein Projekt-Override darf den globalen Standard nur für dieses Projekt überschreiben.

Der Inventor-Dialog erhält die gespeicherte, versionierte Projektbeschreibung des aktiven Projekts als führende Quelle. Bereits vorhandene Angaben werden nicht erneut vollständig abgefragt. Fehlende Hauptmaße, Lastfälle, Fertigungsarten oder andere Pflichtinformationen werden als graue Hinweise beziehungsweise gezielte Ergänzungsfragen im Dialog dargestellt.

Die Aktion „Freigeben, Inventor öffnen und erzeugen“ darf nur bei vollständigem Manifest ausgeführt werden. Das Manifest enthält neben Projektbeschreibung, Projektpfad und Standards mindestens Skeleton-Datei und freigegebene Untermodule. Es wird mit menschlichem Status `approved` an die lokale native Brücke übergeben; die Brücke prüft Pfad und Freigabe, öffnet die erkannte Inventor-Version und protokolliert Ergebnis oder Fehler. Ein erfolgreicher Windows-/Inventor-PC-Test ist für die Erfüllung weiterhin erforderlich.


## 32. Führende Projektbeschreibung und zentrale Konstruktionsstandards

Der Anwender legt ein Projekt an oder öffnet ein gespeichertes Projekt und vergibt den Projektnamen nur dort. Die ausführliche Projektbeschreibung wird ebenfalls ausschließlich im projektbezogenen Projektarbeitsbereich erfasst, versioniert gespeichert und dem Projektnamen zugeordnet. Diese Beschreibung ist die führende Quelle für den nachfolgenden CAD-, Fertigungs- und Visualisierungsablauf.

Der dialogische Inventor-Bereich darf Projektname und Projektbeschreibung nicht erneut als vollständige Pflichtabfrage verlangen. Er übernimmt beides automatisch aus dem aktiven Projekt. Ebenso übernimmt er die globalen beziehungsweise projektbezogenen Einstellungen für Dateinummernregel, Zeichnungsnummernregel, Lastfälle, Betriebsbedingungen und Fertigungsarten. Im CAD-Dialog werden nur noch tatsächlich fehlende technische Ergänzungen abgefragt, zum Beispiel Hauptmaße, Skeleton-Module, Koordinaten, Werkstoffe oder besondere Abhängigkeiten.

Globale Standards werden unter den Projekteinstellungen als Firmen-/Benutzerstandard gepflegt. Ein aktives Projekt kann diese Werte unter seinen projektbezogenen Einstellungen überschreiben. Die Priorität lautet globaler Standard → projektbezogener Override → explizite, dokumentierte Einzelentscheidung. Änderungen werden lokal, projektgetrennt und auditierbar gespeichert. Ein Wechsel des Projekts darf keine Eingaben oder Standards eines anderen Projekts vermischen.

Für einen Druckbehälterbetrieb kann beispielsweise der globale Lastfall „Innendruck“ samt relevanten Betriebsbedingungen hinterlegt werden. Ein einzelnes Projekt darf diese Vorgabe ergänzen oder überschreiben, ohne den Firmenstandard zu verändern.

## 33. Einmalige Projektquelle und offene CAD-Fragen

Der Anwender gibt Projektname und ausführliche Projektbeschreibung ausschließlich im Projektarbeitsbereich ein. Diese gespeicherte Beschreibung ist die führende Quelle für den Konstruktionsauftrag und wird versioniert in der Projektakte geführt. Der dialogische Inventor-Schritt darf diese Angaben nicht nochmals vollständig abfragen.

Nach der Strukturanalyse zeigt der Projektarbeitsbereich offene technische CAD-Fragen sichtbar auf der rechten Seite. Dazu gehören insbesondere Hauptbaugruppe und Unterbaugruppen, Skeleton-Module sowie Hauptmaße, Abstände und Koordinaten. Ergänzende Fragen zu Werkstoffen, Zeichnungsstandard und Vorlagen werden dort ebenfalls angeboten. Jede Antwort wird projektbezogen gespeichert; beantwortete Fragen verschwinden aus der Liste. Pflichtfragen bleiben sichtbar, bis sie beantwortet sind.

Die Strukturfreigabe ist erst möglich, wenn alle erforderlichen offenen Fragen beantwortet wurden. Danach übernimmt der Inventor-Dialog die Projektbeschreibung, globale Standards, Projekt-Overrides und die im Arbeitsbereich beantworteten CAD-Daten. Der Inventor-Dialog zeigt nur noch tatsächlich fehlende Restfragen. Die Stufen Manifest speichern, menschlich freigeben und native Inventor-Ausführung bleiben getrennt.

Globale Werte wie Projektpfad, Datei- und Zeichnungsnummernregeln, Fertigungsarten, Lastfälle, Handbuchregeln und Vorlagen werden unter den Einstellungen gepflegt. Projektbezogene Änderungen werden ausschließlich beim jeweiligen Projekt gespeichert und überschreiben globale Werte nur für dieses Projekt. Die native Erstellung von IPT-/IAM-/IDW-Dateien darf nur über ein menschlich freigegebenes Manifest erfolgen; ein Windows-PC-Smoke-Test mit echter Inventor-Installation ist vor einer Funktionsbehauptung erforderlich.

## 34. Nächste Version: ausführbare Inventor-Dateierzeugung

Die nächste Windows-Version muss den freigegebenen Inventor-Auftrag nicht nur als JSON speichern, sondern ihn über die native WPF-/WebView2-Anwendung an die erkannte, lokal installierte Inventor-Version übergeben. Nach menschlicher Freigabe erzeugt der lokale CAD-Agent die im Manifest vorgesehenen Skeleton-, IPT- und IAM-Dateien, legt sie im Projektpfad ab und protokolliert Ergebnis, Pfade, Inventor-Version und Fehler in der Projektakte. Eine Ausführung ohne freigegebenes Manifest, außerhalb erlaubter Projektpfade oder über beliebige Shell-Befehle ist verboten.

Die Anwendung darf die Inventor-Dateierzeugung erst als erfolgreich melden, wenn der native Windows-Agent die Dateien tatsächlich zurückmeldet. Der Sandbox-Build ist kein Ersatz für den PC-Smoke-Test mit echter Inventor-Installation und COM-Ausführung.
