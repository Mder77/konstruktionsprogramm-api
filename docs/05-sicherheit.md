# 05 – Sicherheit und Datenschutz

## Grundsatz
Die lokale KI erhält nur Daten, die der Anwender für den konkreten Auftrag freigegeben hat. Kundenwissen wird nicht automatisch an Entwicklung oder Hersteller übertragen.

## Schutzmaßnahmen
- Eingaben und Dateiformate validieren
- Dateipfade auf erlaubte Projektbereiche begrenzen
- keine Secrets in Code, Prompts, Tests oder Logs
- Uploads und Ressourcen begrenzen
- externe Endpunkte dokumentieren und standardmäßig lokal halten
- Fehler nach außen verständlich, intern mit Vorgangs-ID nachvollziehbar machen
- Feedbackexport nur nach ausdrücklicher Einwilligung und anonymisiert

## Bedrohungen
Manipulierte Wissenspakete, unerlaubte CAD-Dateiänderung, Pfad-Traversal, Modell-Prompt-Injection, Datenabfluss, fehlerhafte Referenzreparatur und unbegrenzte Modell-/Dateiressourcen.

## Offene Prüfung
Vor R2/R3: Threat Model, Berechtigungskonzept, Datenschutzbewertung, Lizenzprüfung und unabhängiger Review.
