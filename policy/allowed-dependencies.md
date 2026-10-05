# Erlaubte Abhängigkeiten

Direkte Abhängigkeiten werden nur mit reproduzierbar fixierter Version verwendet. Änderungen werden geprüft und dokumentiert.

| Bereich | Erlaubt | Zweck |
|---|---|---|
| UI | React, Tailwind, Radix/shadcn-Komponenten | Benutzeroberfläche |
| API | Express, tRPC | typisierte lokale/serverseitige Schnittstelle |
| Daten | Drizzle, MySQL/TiDB-Treiber | strukturierte Metadaten |
| Tests | Vitest, TypeScript | automatisierte Prüfungen |
| Lokale KI | Ollama-/Whisper-HTTP-Endpunkte | lokale Inferenz |

Vor Pilot/Produktion: Lizenzinventar, SBOM und Schwachstellenprüfung erzeugen. Keine ungeprüften Pakete oder `latest`-Abhängigkeiten hinzufügen.
