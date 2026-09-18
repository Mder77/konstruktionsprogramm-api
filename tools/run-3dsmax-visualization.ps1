[CmdletBinding(SupportsShouldProcess)]
param(
  [Parameter(Mandatory = $true)][string]$ManifestPath,
  [string]$WorkingDirectory = "$env:USERPROFILE\Documents\Konstruktionsprogramm-Visualisierungen",
  [string]$MaxScriptPath = "$PSScriptRoot\3dsmax-build-scene.ms",
  [switch]$Execute
)
$ErrorActionPreference = "Stop"
function Fail([string]$Message) { throw "3ds-Max-Runner: $Message" }
if (-not (Test-Path -LiteralPath $ManifestPath)) { Fail "Manifest nicht gefunden: $ManifestPath" }
$manifest = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
if ($manifest.format -ne "konstruktionsprogramm.3dsmax-scenario.v1") { Fail "Unbekanntes Manifestformat." }
if (-not $manifest.execution.humanReviewRequired) { Fail "Sicherheitsfeld humanReviewRequired fehlt oder ist false." }
New-Item -ItemType Directory -Force -Path $WorkingDirectory | Out-Null
$scenarioPath = Join-Path $WorkingDirectory "$($manifest.scenarioId)-scene.json"
$logPath = Join-Path $WorkingDirectory "$($manifest.scenarioId)-runner.log"
Copy-Item -LiteralPath $ManifestPath -Destination $scenarioPath -Force
$review = Read-Host "Manifest $($manifest.scenarioId) geprüft? Für die lokale Vorbereitung YES eingeben"
if ($review -ne "YES") { Add-Content $logPath "ABGEBROCHEN: menschliche Prüfung nicht bestätigt."; Fail "Ausführung abgebrochen." }
$record = [ordered]@{ timestamp = (Get-Date).ToString("o"); scenarioId = $manifest.scenarioId; manifest = $scenarioPath; maxScript = $MaxScriptPath; mode = if ($Execute) { "execute" } else { "dry_run" }; status = "approved_for_local_preparation" }
$record | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $WorkingDirectory "$($manifest.scenarioId)-execution.json") -Encoding UTF8
if (-not $Execute) { "DRY-RUN: Manifest geprüft. Keine 3ds-Max-Ausführung gestartet. Dateien: $WorkingDirectory"; exit 0 }
if (-not (Test-Path -LiteralPath $MaxScriptPath)) { Fail "MAXScript-Vorlage nicht gefunden: $MaxScriptPath" }
$maxExe = @("$env:ProgramFiles\Autodesk\3ds Max 2026\3dsmax.exe", "$env:ProgramFiles\Autodesk\3ds Max 2025\3dsmax.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $maxExe) { Fail "3ds Max wurde nicht in den erwarteten Pfaden gefunden. Bitte -MaxScriptPath und die Installation prüfen." }
$arguments = "-U MAXScript:$MaxScriptPath"
$env:KONSTRUKTIONSPROGRAMM_MANIFEST = $scenarioPath
$env:KONSTRUKTIONSPROGRAMM_OUTPUT = $WorkingDirectory
Add-Content $logPath "$(Get-Date -Format o) START $maxExe $arguments"
if ($PSCmdlet.ShouldProcess($maxExe, "3ds-Max-Szenario vorbereiten")) { Start-Process -FilePath $maxExe -ArgumentList $arguments -WorkingDirectory $WorkingDirectory -Wait }
Add-Content $logPath "$(Get-Date -Format o) ENDE Lokale Ausführung beendet; Renderstatus in 3ds Max prüfen."
"3ds-Max-Auftrag gestartet. Prüfen Sie die Szene und Renderausgabe in 3ds Max: $WorkingDirectory"
