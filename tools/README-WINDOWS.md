# Plug-and-Play-Installer für die Windows-CAD-Workstation

Der Anwender benötigt für die Einrichtung keine PowerShell- oder CMD-Kenntnisse. Der vorgesehene Weg ist ausschließlich:

1. Installationspaket herunterladen.
2. Die Installationsdatei per Doppelklick starten.
3. Dem Installationsdialog folgen.
4. Auf **Einrichten und starten** klicken.

Der Assistent prüft automatisch Ollama, Version, lokale Erreichbarkeit, das erforderliche Modell `qwen3:14b`, Whisper, GPU/VRAM, Arbeitsspeicher, Inventor und 3ds Max. Fehlende Komponenten werden im Dialog eingerichtet. Vorhandene Komponenten bleiben unverändert, sofern kein Update oder keine Konfiguration erforderlich ist. Jeder Schritt wird in einem verständlichen lokalen Installationsprotokoll dokumentiert.

## Verhalten bei vorhandener Ollama-Installation

Ist Ollama bereits installiert, erkennt der Assistent die Version. Eine zu alte Version wird als Update vorgeschlagen. Eine aktuelle Installation wird nicht erneut installiert. Das Modell wird nur nach der lokalen Prüfung ergänzt, wenn es fehlt.

## Fehlerführung

Wenn eine Komponente nicht erreichbar ist, zeigt der Assistent die Ursache und den nächsten automatischen Schritt an. Der Anwender soll keine Befehle kopieren und keine PowerShell öffnen müssen. Nicht verfügbare optionale Anwendungen wie Inventor oder 3ds Max werden als deaktivierte Integration angezeigt; die übrige Anwendung bleibt nutzbar.

## Datenschutz

Ollama, Qwen und Whisper werden bevorzugt lokal betrieben. Der Installer zeigt den lokalen Datenschutzmodus an. Netzwerkzugriffe werden nur für ausdrücklich erforderliche Installations- oder Updatepakete verwendet und im Protokoll erfasst. Projekt- und Kundendaten werden nicht ungefragt an externe Dienste übertragen.

## Noch ausstehender PC-Meilenstein

Die automatische Erkennung und Zustandsplanung sind im Programm vorbereitet und getestet. Der erste reale Windows-Test muss noch mit einem signierten Installationspaket erfolgen. Dabei wird geprüft, ob Ollama, das Modell, Whisper, die CAD-Versionen und die Programmöffnung auf dem Zielrechner tatsächlich automatisch funktionieren.

Interne PowerShell-Dateien dürfen für den Installer weiterverwendet werden, sind aber kein Benutzerinterface und werden nicht als manueller Bedienweg dokumentiert.
