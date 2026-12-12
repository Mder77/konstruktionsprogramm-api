# Allgemeines Projekthandbuch – Konstruktionsprogramm API

**Dokumenten-ID:** KP-DOC-HB-001  
**Gültigkeitsbereich:** gesamtes Repository und alle daraus erzeugten Build- und Installationsartefakte  
**Führender Ablageort:** `docs/` im Projektordner  
**Status:** verbindliche Arbeitsgrundlage  
**Stand:** R1.4.82

## 1. Zweck

Dieses Projekthandbuch beschreibt, wie Anforderungen, Architektur, Richtlinien, Entwicklung, Tests, Freigaben, Betrieb und Änderungen des Konstruktionsprogramms dauerhaft im Projektordner geführt werden. Die Dokumentation ist Bestandteil der Lösung und darf nicht nur im Chat, im Arbeitsspeicher oder in einem externen Einzelprotokoll existieren.

## 2. Führende Dokumente

Die folgenden Dateien sind die verbindlichen Projektquellen:

- `docs/00-pflichtenheft-konstruktionsprogramm.md` – fachlicher und technischer Sollumfang;
- `docs/09-projektrichtlinien.md` – allgemeine, dauerhaft geltende Projektrichtlinien;
- `docs/10-entwicklungsdokumentation.md` – umgesetzte Architektur- und Entwicklungsentscheidungen;
- `docs/02-anforderungen.md` – nummeriertes Anforderungsregister mit Akzeptanz- und Prüfnachweisen;
- `docs/REVISION-HISTORY.md` – revisionssichere Änderungshistorie;
- `docs/12-betriebs-und-testhandbuch.md` – Installations-, Betriebs- und PC-Smoke-Test-Vorgehen;
- `docs/DOKUMENTENREGISTER.md` – Übersicht aller führenden Dokumente und ihrer Zuständigkeit.

Ergänzende Fachunterlagen bleiben ebenfalls unter `docs/` oder in eindeutig zugeordneten Unterordnern, zum Beispiel `docs/manifests/` und `handbooks/`. Dateien außerhalb dieser Struktur gelten nicht automatisch als führende Projektunterlage.

## 3. Aktualisierungsregeln

Jede fachlich, technisch oder produktwirksam relevante Änderung wird im selben Änderungsdurchlauf in allen betroffenen führenden Dokumenten nachgeführt. Neue Anforderungen erhalten eine REQ-ID. Produktwirksame Änderungen erhalten eine neue, noch nicht verwendete Revision. Die Revision wird in der Revisionshistorie, in betroffenen Dokumenten, in Manifesten und – falls ein Artefakt entsteht – in dessen Dateinamen und Prüfsummenbezug dokumentiert.

Eine Änderung gilt erst als dokumentiert, wenn Ziel, betroffene Dateien, Entscheidung, Prüfnachweis, bekannte Einschränkungen und offener PC-Test im Projektordner nachvollziehbar sind. Aussagen über funktionierende Windows-, Inventor-, 3ds-Max- oder Whisper-Ausführung dürfen erst nach dem jeweils vorgeschriebenen realen Test als erfüllt gekennzeichnet werden.

## 4. Ablage- und Versionsprinzip

Die Dokumentation wird gemeinsam mit dem Quellcode versioniert. Keine führende Projektunterlage wird still überschrieben, gelöscht oder ausschließlich durch einen Chatverlauf ersetzt. Historische Entscheidungen bleiben über Git-Revisionen und `REVISION-HISTORY.md` nachvollziehbar. Build- und Installationsartefakte werden getrennt von den Quellen abgelegt; ein Quellpaket darf nicht als fertiger Windows-Installer bezeichnet werden.

## 5. Freigabe und Verantwortlichkeit

Die Dokumentation bereitet die Prüfung durch Entwicklung, IT, Informationssicherheit, Datenschutz und fachlich verantwortliche Personen vor. Die lokale KI darf Dokumentationsentwürfe erstellen, aber keine technische, fertigungstechnische, sicherheitsrelevante oder rechtliche Endfreigabe ersetzen. Fehlende Nachweise werden als offen beziehungsweise `unknown` geführt.
