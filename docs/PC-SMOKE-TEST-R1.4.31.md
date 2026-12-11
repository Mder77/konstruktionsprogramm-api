# PC-Smoke-Test R1.4.31

## Zweck

Dieser Test prüft die neue Spracheingabe im nativen Konstruktionsprogramm. Der Test wird ausschließlich über den Windows-Installer und die Programmoberfläche durchgeführt. Manuelle PowerShell- oder CMD-Schritte sind nicht Bestandteil des Tests.

## Ablauf

1. R1.4.31-Setup über den Windows-Installer installieren und die Anwendung über die Desktop-Verknüpfung öffnen.
2. Im Startarbeitsbereich prüfen, dass kein externes Firefox-/Chrome-Fenster erforderlich ist.
3. Im Feld **Projektname** den Button **Projektname sprechen** wählen, einen Namen sprechen und die Aufnahme stoppen. Prüfen, dass das lokale Whisper-Transkript als Projektname übernommen wird.
4. Eine Konstruktionsbeschreibung über **Auftrag sprechen** aufnehmen und stoppen. Prüfen, dass sie in das Beschreibungsfeld übernommen wird.
5. **Neues Projekt lokal anlegen** wählen. Prüfen, dass die Projektanlage ohne externe Übertragung bestätigt wird und als Entwurf gekennzeichnet bleibt.
6. **Plan mit lokaler KI erzeugen** wählen. Prüfen, dass nur ein prüfpflichtiger Plan entsteht und keine CAD-Ausführung oder Freigabe automatisch erfolgt.
7. In **Inventor-Dialog** wechseln und prüfen, dass **Spracheingabe starten** und **Aufnahme stoppen** sichtbar sind. Das Transkript muss in den Anwendungsfall übernommen werden.
8. Im Projektchat prüfen, dass Projektname, Beschreibung und Chat-/Manifestdaten getrennt und lokal gespeichert bleiben.

## Erwartetes Ergebnis

- Spracheingabe ist im Projektstart und im Inventor-Dialog sichtbar.
- Whisper wird lokal verwendet; bei fehlender lokaler Whisper-Verbindung wird eine verständliche Fehlermeldung angezeigt.
- Ein neues Projekt kann per gesprochener Beschreibung vorbereitet und lokal angelegt werden.
- Die Anwendung erzeugt nur prüfpflichtige Entwürfe und Manifeste.
- Menschliche technische, fertigungstechnische und sicherheitsrelevante Freigaben bleiben erforderlich.

## Automatische Prüfungen

- `pnpm check`
- `pnpm test -- --run`
- `pnpm build`
- `git diff --check`
