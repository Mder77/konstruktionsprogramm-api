# Compliance-, IT- und Claude-Audit-Rahmen

**Stand:** 10.12.2026 · **Geltung:** Produktentwicklung und zukünftige Windows-/Serverbereitstellung

Das Konstruktionsprogramm wird so gebaut, dass eine Unternehmens-IT die technischen Nachweise prüfen und ein externes KI-Modell wie Anthropic Claude einen strukturierten Vorprüfbericht erstellen kann. Der Export ist ein Prüfwerkzeug. Er ist keine Rechtsberatung, keine Zertifizierung und ersetzt keine Freigabe durch Datenschutzbeauftragte, CISO, IT-Revision oder Geschäftsleitung.

## Anwendbare Regelwerke

Die Datenschutz-Grundverordnung (DSGVO) ist die primäre Referenz für personenbezogene Daten. Für die Produktarchitektur sind insbesondere Zweckbindung und Datenminimierung, Verantwortlichkeit, Datenschutz durch Technikgestaltung, Auftragsverarbeitung, Verzeichnisführung, Sicherheit, Datenschutzverletzungen, Datenschutz-Folgenabschätzung und Drittlandtransfers relevant [1]. Das deutsche Bundesdatenschutzgesetz ergänzt die DSGVO. Je nach Verarbeitung sind unter anderem Beschäftigtendaten, Datenschutzbeauftragte, Datenschutz durch Technikgestaltung, Protokollierung und besondere Verarbeitungsvorschriften zu prüfen [2].

Der EU AI Act ist für den Einsatz und die Bereitstellung von KI-Systemen relevant. Die Architektur übernimmt deshalb KI-Kompetenz, Risiko- und Zweckklassifikation, Daten- und Modellinventar, Protokollierung, Transparenz, menschliche Aufsicht, Genauigkeit, Robustheit und Cybersicherheit als prüfbare Kontrollen [3]. Die konkrete Einordnung hängt vom tatsächlichen Zweck und vom Einsatzkontext ab.

Für Unternehmen, die unter das deutsche BSIG in Umsetzung der NIS2-Anforderungen fallen, sind Risikomanagement, Vorfallbehandlung, Betriebskontinuität und Wiederherstellung, Lieferkettensicherheit, sichere Entwicklung und Wartung, Wirksamkeitsprüfung, Schulungen, Kryptografie, Zugriffskontrolle und gegebenenfalls MFA nachzuweisen [4]. Ob ein Unternehmen in den Anwendungsbereich fällt, wird nicht vom Programm behauptet, sondern als IT- und Rechtsprüfung erfasst.

Der BSI IT-Grundschutz dient als deutscher methodischer Prüfrahmen. Das BSI beschreibt ein prozessorientiertes, digital auswertbares Regelwerk, mit dem Anforderungen computerunterstützt geprüft und Abweichungen gewarnt werden können [5]. Für Cloudbetrieb ergänzt BSI C5 die Prüfung von Cloud-Anbietern, Berichten, geteilter Verantwortung, Datenstandorten und Restrisiken [6]. ISO/IEC 27001:2022 wird als freiwilliger internationaler ISMS-Referenzrahmen unterstützt. Eine Zertifizierung ist ein eigenständiger Organisationsprozess [7].

Bei einer Vermarktung als Produkt mit digitalen Elementen wird zusätzlich die Anwendbarkeit des Cyber Resilience Act geprüft. Die Kommission nennt den 11. September 2026 für Meldepflichten und den 11. Dezember 2027 für die Hauptpflichten [8]. Für die technische Entwicklung werden OWASP ASVS sowie OpenSSF-Scorecard als ergänzende technische Prüfquellen verwendet [9] [10].

## Prüfbare Produktanforderungen

Jede Prüfung erhält eine eindeutige Control-ID, Quelle, Status, Evidenz, Schweregrad, Empfehlung, Prüfer und Zeitstempel. Zulässige Statuswerte sind `pass`, `fail`, `partial` und `unknown`. Fehlende Nachweise gelten nicht als erfüllt. Das Audit bewertet mindestens:

- Datenschutzgrundsätze, Zweck, Rechtsgrundlage, Löschung, DPIA und Drittlandtransfer;
- Verschlüsselung ruhender und übertragener Daten, Schlüsselverwaltung und Zugriffsschutz;
- Rollen, Least Privilege, MFA, Projekttrennung und Rezertifizierung;
- unveränderliche Audit-Logs, Zeitquelle, Export, Aufbewahrung und Löschkonzept;
- KI-Modellinventar, Zweck, Risikoklasse, Prompt-/Output-Protokoll, KI-Kompetenz und menschliche Aufsicht;
- Vorfallmanagement, Backup, Wiederherstellungstest und Business Continuity;
- Abhängigkeitsinventar, Lockfiles, SBOM, Lizenzprüfung und Schwachstellenmanagement;
- Cloudvertrag, Unterauftragnehmer, Standort, C5-Nachweis und Restrisikoentscheidung;
- sichere Entwicklung, Review, Tests, signierte Artefakte und Schwachstellen-Meldeweg.

Die Implementierung liegt in `client/src/lib/complianceAudit.ts`. Die Oberfläche `/compliance-audit` erzeugt einen lokalen Auditbericht und ein Claude-Prüfpaket. Das Prüfpaket enthält nur Kontrollmetadaten und Evidenzstatus. Kundendaten, CAD-Geometrie, Projektwissen, Zugangsdaten und geheime Dateien werden nicht in den Export aufgenommen.

## Claude-Prüfvertrag

Claude darf den exportierten Prüfdatensatz gegen die enthaltenen Control-IDs auswerten. Der Vertrag verlangt, dass Claude keine Tatsachen erfindet, fehlende Evidenz als `unknown` markiert, Rechtsanforderungen von technischen Kontrollen trennt und keine Zertifizierung ausstellt. Das Ergebnis enthält je Kontrolle Status, Schweregrad, Begründung, Evidenzlücken und Handlungsempfehlung. Die finale Bewertung bleibt bei der zuständigen menschlichen IT-, Datenschutz- oder Sicherheitsfunktion.

Der Claude-Export darf nur nach Freigabe des Knowledge-Vault und der Netzwerkpolicy extern übertragen werden. Standardmäßig bleibt der Export lokal. Für eine externe Prüfung werden Ziel, Zweck, Datenumfang, Rechtsgrundlage beziehungsweise Unternehmensfreigabe, Aufbewahrung und Löschung protokolliert. Bei vertraulichen Unternehmensdaten ist ein lokales oder ausdrücklich freigegebenes Firmenmodell zu bevorzugen.

## Abnahme und Aktualisierung

Der Compliance-Katalog wird versioniert. Eine Änderung an Rechtsquellen, BSI-Regelwerk, Cloudanbieter, KI-Modell, Datenfluss oder Rollenmodell erzeugt eine neue Auditversion. Jede Freigabe enthält die verwendete Quellenversion und einen nachvollziehbaren Prüfzeitpunkt. Das Programm zeigt an, dass ein automatischer Claude-Bericht nur eine Vorprüfung ist.

## Unternehmensbezogene Nachweise und Berichtserstellung

Unter `/einstellungen/compliance` trägt die zuständige Unternehmensfunktion Organisation, Prüfverantwortung, Prüfzeitpunkt, Prüfumfang und die Nachweisstatus ein. Diese Angaben werden im Prototyp lokal im Arbeitsbereich gespeichert und nicht in das Claude-Prüfpayload übernommen. Der Auditbericht liest die gespeicherten Nachweise automatisch ein und kann jederzeit neu erstellt werden.

Für die externe Vorprüfung wird ein datensparsames Claude-Payload ohne Unternehmensname, Kundendaten, Projektdateien oder CAD-Geometrie erzeugt. Nach der Claude-Prüfung kann die Antwort lokal eingefügt werden; das Programm erstellt daraus einen gekennzeichneten finalen Bericht mit lokalem Audit, Claude-Vorprüfung und dem Status `ready_for_human_review`. Dieser Status ist keine Zertifizierung. Die externe Übertragung und die abschließende Unternehmensfreigabe bleiben menschliche Entscheidungen.

Für die Unternehmens-IT stellt die Oberfläche zusätzlich einen automatisierten Prüflauf für die Prüfinstallation bereit. Er erzeugt den Bericht `konstruktionsprogramm.it-installation-audit.v1` mit reproduzierbaren Checks für Oberfläche, lokalen Speicher, Transferbegrenzung, Payload-Minimierung und Audit-Erzeugung. Authentifizierung, MFA, Windows-Agent, Netzwerkisolation, Verschlüsselung, Backup/Wiederherstellung und Rechtsanwendbarkeit werden ausdrücklich als manuelle Gates ausgewiesen.

## References

[1]: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng "Regulation (EU) 2016/679 General Data Protection Regulation"
[2]: https://www.gesetze-im-internet.de/bdsg_2018/ "Bundesdatenschutzgesetz"
[3]: https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng "Regulation (EU) 2024/1689 Artificial Intelligence Act"
[4]: https://www.gesetze-im-internet.de/bsig_2025/BJNR12D0B0025.html "Gesetz über das Bundesamt für Sicherheit in der Informationstechnik"
[5]: https://www.bsi.bund.de/DE/Themen/Unternehmen-und-Organisationen/Standards-und-Zertifizierung/IT-Grundschutz/it-grundschutz_node.html "BSI IT-Grundschutz"
[6]: https://www.bsi.bund.de/EN/Themen/Unternehmen-und-Organisationen/Informationen-und-Empfehlungen/Empfehlungen-nach-Angriffszielen/Cloud-Computing/Kriterienkatalog-C5/kriterienkatalog-c5_node.html "BSI Cloud Computing Compliance Criteria Catalogue C5"
[7]: https://www.iso.org/standard/27001 "ISO/IEC 27001:2022 Information security management systems"
[8]: https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act "European Commission Cyber Resilience Act"
[9]: https://owasp.org/projects/asvs "OWASP Application Security Verification Standard"
[10]: https://openssf.org/projects/scorecard/ "OpenSSF Scorecard"
