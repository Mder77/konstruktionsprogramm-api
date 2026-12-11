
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
