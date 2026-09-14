# Grenze zwischen Konstruktionsprogramm und externem Sicherheitsagenten

Der Schutz der Konstruktionsdaten durch einen KI-Agenten ist ein **separates Programm**. Das Konstruktionsprogramm implementiert daher keine eigene automatische Kontosperrung und keine konkurrierende Sicherheitslogik. Es stellt nur die notwendigen Integrationspunkte bereit.

## Verantwortungsbereiche

| Konstruktionsprogramm | Externer Sicherheitsagent |
|---|---|
| Projekte, Parameter, CAD-Referenzen und Kopierjournale | Anomalieerkennung und Zugriffsschutz |
| Inventor-/iLogic-Aufträge | Anmelde- und Sitzungsüberwachung |
| Dateiversionen und fachliche Freigaben | Warnungen, Exportkontrolle und ggf. Sperrungen |
| technische Änderungsprotokolle | Sicherheits-Audit und Admin-Eskalation |

## Integrationsprinzip

Der Sicherheitsagent erhält bevorzugt **Ereignismetadaten**, nicht automatisch die CAD-Dateiinhalte. Geeignete Ereignisse sind beispielsweise:

- Anmeldung und Abmeldung,
- Projektzugriff,
- Kopierjournal erstellt oder freigegeben,
- ungewöhnlich viele Downloads oder Exporte,
- fehlgeschlagene Berechtigungsprüfung,
- Änderung eines Speicherprofils,
- Start oder Abschluss eines CAD-Agent-Auftrags.

Die Konstruktions-API bleibt dabei die führende Quelle für technische Daten. Der Sicherheitsagent kann ein Ereignis mit `allow`, `warn`, `restrict` oder `block` bewerten. Eine dauerhafte Sperre oder Rechteänderung muss von der dafür vorgesehenen Sicherheitsadministration bestätigt werden.

## Sicherheitsprinzipien

1. Keine CAD-Dateien oder Excel-Inhalte an den externen Agenten senden, sofern das nicht ausdrücklich freigegeben ist.
2. Ereignisse signieren und mit einer Korrelations-ID versehen.
3. Sicherheitsentscheidungen unveränderlich protokollieren.
4. Integrationsausfälle als „Sicherheitsprüfung nicht verfügbar“ melden, nicht stillschweigend ignorieren.
5. Die Konstruktions-API darf keine Sicherheitsregeln selbst verändern.
6. Ein Notfall- und Entsperrprozess bleibt außerhalb der normalen Konstruktionsrollen.

Die konkrete Authentifizierung und das Ereignisformat werden erst festgelegt, sobald das separate Sicherheitsprogramm und dessen API bekannt sind.
