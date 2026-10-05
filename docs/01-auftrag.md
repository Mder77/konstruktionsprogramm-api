# 01 – Auftrag und Abgrenzung

## Zweck
Konstruktionsprogramm für lokale, dialogbasierte CAD-Planung und kontrollierte Automatisierung von Inventor bzw. später SolidWorks. Die lokale KI unterstützt Skeleton-Planung, Bauteil-/Baugruppenentwürfe, Excel/iLogic-Übergaben, Fertigungsplanung und Visualisierung.

## Beabsichtigter Einsatz
Aktueller Stand: lokaler Prototyp/Testbetrieb mit synthetischen oder vom Nutzer freigegebenen Beispieldaten. Keine automatische Fertigungs-, Sicherheits- oder Statikfreigabe.

## Nutzerrollen
- Product Owner/Fachanwender: fachliche Anforderungen, Tests und Abnahme
- Entwicklung/KI-Unterstützung: Architektur, Implementierung, Tests und Dokumentation
- IT/Informationssicherheit: Prüfung vor Unternehmensbetrieb
- Freigabestelle: Entscheidung über Pilot oder Produktion

## Risikoeinstufung
Aktuell R1 für den lokalen Prototyp ohne Unternehmensdaten. Aufstufung auf mindestens R2 bei Unternehmensdaten, Datenbank- oder ERP-Integration; R3 bei vertraulichen, personenbezogenen oder geschäftskritischen Daten.

## Nicht-Ziele
Keine automatische rechtliche, statische, normative oder fertigungstechnische Endfreigabe. Keine ungeprüfte Änderung an Produktions-CAD-Dateien. Keine automatische Übertragung von Kundenwissen an den Hersteller.

## Abnahmekriterien
Die Anwendung muss Fehler verständlich anzeigen, Änderungen protokollieren, lokale KI-Endpunkte transparent konfigurieren, Tests ausführen und vor CAD-Ausführung eine menschliche Freigabe verlangen.
