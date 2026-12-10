
## 9. Compliance- und IT-Prüfung

Die IT-Prüfung wird über `/compliance-audit` gestartet. Zuerst erzeugt das Programm lokal einen Kontrollbericht. Jede Kontrolle enthält Quelle, Status, Evidenz und offene Maßnahme. `unknown` bedeutet fehlender Nachweis und nicht bestanden.

Für eine Claude-Vorprüfung wird ausschließlich `claude-audit-payload.json` exportiert. Vor einer externen Übertragung müssen Knowledge-Vault, Ziel, Zweck, Datenumfang, Aufbewahrung, Löschung und Unternehmensfreigabe geprüft werden. Projektdateien, CAD-Geometrie, Kundenwissen und Zugangsdaten gehören nicht in das Paket.

Der Claude-Bericht wird als Vorprüfung abgelegt. Die zuständige IT-, Datenschutz- oder Informationssicherheitsfunktion entscheidet anschließend über Maßnahmen und Freigabe. Eine automatische Aussage „konform“ oder „zertifiziert“ ist nicht zulässig.

Für die Abnahme sind mindestens ein lokaler Auditlauf, ein absichtlich fehlender Nachweis, ein blockierter externer Transfer, ein gültiges Claude-Payload-Schema, ein reproduzierbarer Zeitstempel und ein menschlicher Freigabeeintrag zu prüfen.
