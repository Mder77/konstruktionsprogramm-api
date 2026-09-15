[CmdletBinding(SupportsShouldProcess)]
param(
  [Parameter(Mandatory = $true)]
  [string]$ManifestPath,
  [string]$OutputRoot = "$env:USERPROFILE\Documents\Konstruktionsprogramm-Projekte",
  [switch]$OpenInventor
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path -LiteralPath $ManifestPath)) { throw "Manifestdatei nicht gefunden: $ManifestPath" }
$manifest = Get-Content -LiteralPath $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($manifest.format -ne "konstruktionsprogramm.inventor-handoff.v1") { throw "Unbekanntes Manifestformat: $($manifest.format)" }

$projectName = [string]$manifest.projectName
$safeName = ($projectName -replace '[^a-zA-Z0-9ÄÖÜäöüß _-]', '_').Trim()
if ([string]::IsNullOrWhiteSpace($safeName)) { $safeName = "Neue_Industrieanlage" }
$projectDir = Join-Path $OutputRoot $safeName
New-Item -ItemType Directory -Force -Path $projectDir | Out-Null
Copy-Item -LiteralPath $ManifestPath -Destination (Join-Path $projectDir "inventor-handoff.json") -Force

$actions = @()
$actions += [pscustomobject]@{ Reihenfolge = 1; Aktion = "create_skeleton"; Datei = [string]$manifest.mainSkeleton; Status = "vorbereitet" }
$i = 2
foreach ($module in @($manifest.modules)) {
  $actions += [pscustomobject]@{ Reihenfolge = $i; Aktion = [string]$module.inventorAction; Datei = [string]$module.suggestedFileName; Status = "vorbereitet" }
  $i++
}
$actions | Export-Csv -Path (Join-Path $projectDir "inventor-actions.csv") -NoTypeInformation -Encoding UTF8
@"
Konstruktionsprogramm – Inventor-Übergabe

Projekt: $projectName
Status: Dry-Run vorbereitet

Es wurden noch keine Inventor-Dateien überschrieben oder erzeugt.
Die geplanten Aktionen stehen in inventor-actions.csv.
Das Manifest liegt als inventor-handoff.json bei.

Nächster Schritt: Inventor-Connector mit konkreter Inventor-Version und Vorlagenpfaden konfigurieren.
"@ | Set-Content -Path (Join-Path $projectDir "README.txt") -Encoding UTF8

Write-Host "Übergabe vorbereitet: $projectDir" -ForegroundColor Green
Write-Host "Manifest kopiert: inventor-handoff.json"
Write-Host "Aktionsliste erzeugt: inventor-actions.csv"
Write-Warning "Dry-Run: Es wurden keine CAD-Dateien erzeugt oder überschrieben."

if ($OpenInventor) {
  try {
    $inventor = New-Object -ComObject Inventor.Application
    $inventor.Visible = $true
    Write-Host "Autodesk Inventor wurde erkannt und geöffnet." -ForegroundColor Green
    Write-Warning "Die eigentliche Dateierzeugung bleibt bis zur Vorlagen- und Versionsfreigabe deaktiviert."
  } catch {
    Write-Warning "Autodesk Inventor konnte nicht per COM geöffnet werden: $($_.Exception.Message)"
  }
}
