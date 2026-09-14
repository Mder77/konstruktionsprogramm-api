# Verbindliche Skeleton-Architektur für große Baugruppen

Bei jeder großen Baugruppe wird zuerst eine Skeleton-Architektur geplant. Der KI-Agent erzeugt nicht sofort Detailteile, sondern stellt als erste technische Frage:

> Welche einzelnen Umgebungen, funktionalen Unterbaugruppen und wiederverwendbaren Einheiten benötigen jeweils ein eigenes Skeleton?

## Beispiel Industrieanlage

```text
Industrieanlage_Skeleton.ipt
Industrieanlage.iam
├── Servercontainer_Skeleton.ipt → Servercontainer.iam
├── Serverraum_Skeleton.ipt → Serverraum.iam
├── Server_Skeleton.ipt → Server.iam × 24
└── Wärmekraftwerk_Skeleton.ipt → Wärmekraftwerk.iam
```

Die Skeletons enthalten die konstruktive Leitgeometrie, Skizzen, Achsen, Einbauräume, Schnittstellen und Schlüsselparameter. In die jeweilige IAM werden fertige Kaufteile, Normteile und die aus dem Skeleton abgeleiteten konstruierten Bauteile eingesetzt.

## Eingabe an die KI

Der Benutzer kann beispielsweise sagen:

> Der Container bekommt ein Skeleton. Der Serverraum bekommt ein eigenes Skeleton. Ein Server wird als wiederverwendbares Skeleton angelegt und in der Baugruppe mehrfach kopiert. Das Wärmekraftwerk bekommt ebenfalls ein eigenes Skeleton. Alles, was konstruiert werden muss, liegt im jeweiligen Skeleton; fertige Erzeugnisse werden in die IAM eingesetzt.

Die API wandelt diese Beschreibung in einen Architekturplan um. Der Plan unterscheidet Umgebungen, funktionale Unterbaugruppen und wiederholbare Einheiten. Jede Einheit erhält eine eigene Skeleton-Datei, eine IAM-Datei, eine Modul-ID und zunächst den Detailgrad `interface`.

## Verfeinerungsstufen

1. **Envelope:** Außenhülle und Einbauraum.
2. **Interface:** Schnittstellen, Anschlüsse, Achsen und Leitparameter.
3. **Detailed:** fertigungsgerechte Konstruktion und Zeichnungen.

Die lokale KI kann Module einzeln weiter ausarbeiten, ohne die gesamte Oberbaugruppe neu aufzubauen. Abweichungen von dieser Regel müssen begründet und freigegeben werden.
