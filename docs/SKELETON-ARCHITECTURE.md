# Verbindliche Skeleton-Architektur für große Baugruppen

Bei jeder großen Baugruppe wird zuerst eine Skeleton-Architektur geplant. Der KI-Agent erkennt aus der Beschreibung, wo voraussichtlich Konstruktionsaufwand, räumliche Schnittstellen oder wiederholbare Einheiten entstehen.

Die erste Frage lautet:

> Welche einzelnen Umgebungen, funktionalen Unterbaugruppen und wiederverwendbaren Einheiten benötigen jeweils ein eigenes Skeleton?

Dabei wird zunächst **für jeden größeren Baugruppenblock ein Skeleton reserviert**. Ob dieses Skeleton später als aktive Konstruktionssteuerung verwendet wird oder ob in die zugehörige IAM ein vorhandenes Kauf- beziehungsweise Fertigteil eingesetzt wird, bleibt eine nachgelagerte Entscheidung.

## Beispiel Industrieanlage

```text
Industrieanlage_Skeleton.ipt
Industrieanlage.iam
├── Servercontainer_Skeleton.ipt → Servercontainer.iam
├── Serverraum_Skeleton.ipt → Serverraum.iam
├── Server_Skeleton.ipt → Server.iam × 24
├── Wärmekraftwerk_Skeleton.ipt → Wärmekraftwerk.iam
└── Trafostation_Skeleton.ipt → Trafostation.iam
```

Die Beschreibung kann beispielsweise lauten:

> Der große Serverraum steht in einem Container. Darin befinden sich Regale mit Servern. Der Serverraum bekommt ein eigenes Skeleton, ebenso der Container, das Wärmekraftwerk und die Trafostation. Die Server werden als wiederholbare Einheit vorbereitet. Ob einzelne Komponenten später selbst konstruiert oder als Fertigbauteile eingebaut werden, wird anschließend entschieden.

## Aufwandserkennung

Der Planer bewertet zunächst Hinweise auf:

- mehrere Komponenten,
- eigene räumliche Umgebungen,
- Rohr-, Kabel- oder Medienanbindungen,
- Regale und wiederholte Einheiten,
- kundenspezifische Geometrie,
- definierte Anschlussflächen und Schnittstellen.

Daraus entsteht je Modul ein Aufwand `low`, `medium` oder `high` sowie die Empfehlung `recommended` oder `reserved` für die aktive Skeleton-Nutzung.

- **Hoher Aufwand:** Skeleton-Nutzung wird empfohlen; zuerst Schnittstellen und Einbauräume festlegen.
- **Mittlerer Aufwand:** Skeleton reservieren und Konstruktion gegen Fertigteil prüfen.
- **Geringer Aufwand:** Skeleton als Platzhalter vorhalten; ein Fertigteil kann später eingesetzt werden.

## Verfeinerungsstufen

1. **Envelope:** Außenhülle und Einbauraum.
2. **Interface:** Schnittstellen, Anschlüsse, Achsen und Leitparameter.
3. **Detailed:** fertigungsgerechte Konstruktion und Zeichnungen.

Die lokale KI kann Module einzeln weiter ausarbeiten, ohne die gesamte Oberbaugruppe neu aufzubauen. Die Entscheidung „selbst konstruieren oder Fertigteil einsetzen“ wird im Plan protokolliert. Abweichungen von der Skeleton-Regel müssen begründet und freigegeben werden.
