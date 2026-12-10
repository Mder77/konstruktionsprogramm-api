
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
