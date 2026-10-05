# Harness und Policy Enforcement

## Pflichtgates
1. `pnpm check` – TypeScript
2. `pnpm test` – Servertests
3. `pnpm vitest run --config client-vitest.config.ts` – Clienttests
4. `pnpm build` – Produktionsbuild
5. Format-/Lintprüfung, sobald im Projekt aktiviert
6. Secret-, Lizenz-, Abhängigkeits- und SBOM-Prüfung vor Pilot/Produktion
7. Traceability-Prüfung: Anforderung → Test oder manuelle Prüfung

## Regeln
- Änderungen nur versioniert und mit verständlichem Zweck.
- KI-generierter Code wird wie fremder Code geprüft.
- Keine echten Geheimnisse oder Unternehmensdaten in Prompts, Tests oder Logs.
- Pflichtgate-Fehler blockieren die Freigabe.
- Ausnahmen benötigen Begründung, Risiko, Gegenmaßnahme, Verantwortlichen und Ablaufdatum.

## Lokale Entwicklung
Testdaten synthetisch oder ausdrücklich freigegeben verwenden. Externe Schnittstellen im Test möglichst mocken oder auf die erlaubte Liste begrenzen.
