# 06 – Freigabe und Definition of Done

## Aktueller Freigabeumfang
Nur lokaler Prototyp/Testbetrieb. Nicht für Produktions-CAD, automatische Fertigungsfreigabe oder externe Kundenfreigabe bestimmt.

## Pflichtnachweise
- Quellcode und Versionsreferenz
- Anforderungen-/Testmatrix
- Architektur- und Datenflussbeschreibung
- Build-, Test- und Policy-Report
- Abhängigkeits-/Lizenzübersicht
- Sicherheits- und Datenschutzbewertung
- Betriebs-, Backup- und Rollback-Anleitung
- bekannte Einschränkungen und offene Risiken

## Gates
G01 Struktur/Dokumente, G02 Format/Lint, G03 Typprüfung, G04 Tests, G05 Secrets/Sicherheit, G06 Abhängigkeiten/Lizenzen, G07 Policy/Harness, G08 Clean Build, G09 Artefakte/Version, G10 Traceability, G11 kontrollierter Smoke-Test, G12 Freigabeentscheidung.

Für G09 gilt zusätzlich: Jede Änderung erhält eine neue, eindeutig höhere Revision. Keine Revisionsnummer wird wiederverwendet. Dateiname, Manifest, Prüfsumme und Artefakttyp müssen übereinstimmen. Ein Quellpaket darf nicht als fertiger Installer ausgegeben werden; dafür muss das Paket eine tatsächlich erzeugte `.exe` oder `.msi` enthalten.

## Bekannte Einschränkungen
Echte Inventor-/SolidWorks-Ausführung, Windows-GPU-Erkennung, Lizenzprüfung und Wiederherstellung müssen in kontrollierter Zielumgebung nachgewiesen werden. KI-Ergebnisse ersetzen keine Ingenieurprüfung.
