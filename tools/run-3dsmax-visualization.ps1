[CmdletBinding(SupportsShouldProcess)]
param(
  [Parameter(Mandatory = $true)][string]$ManifestPath,
  [string]$WorkingDirectory = "$env:USERPROFILE\Documents\Konstruktionsprogramm-Visualisierungen",
  [string]$MaxScriptPath = "$PSScriptRoot\3dsmax-build-scene.ms",
  [switch]$Execute,
  [switch]$Render
)
$ErrorActionPreference = "Stop"
function Fail([string]$Message) { throw "3ds-Max-Runner: $Message" }
if (-not (Test-Path -LiteralPath $ManifestPath)) { Fail "Manifest nicht gefunden: $ManifestPath" }
$manifest = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
if ($manifest.format -notin @("konstruktionsprogramm.3dsmax-scenario.v1", "konstruktionsprogramm.3dsmax-scenario.v2")) { Fail "Unbekanntes Manifestformat." }
if (-not $manifest.execution.humanReviewRequired) { Fail "Sicherheitsfeld humanReviewRequired fehlt oder ist false." }
if ($Render -and -not $Execute) { Fail "-Render benötigt zusätzlich -Execute." }
New-Item -ItemType Directory -Force -Path $WorkingDirectory | Out-Null
$scenarioPath = Join-Path $WorkingDirectory "$($manifest.scenarioId)-scene.json"
$logPath = Join-Path $WorkingDirectory "$($manifest.scenarioId)-runner.log"
$statusPath = Join-Path $WorkingDirectory "$($manifest.scenarioId)-render-status.json"
Copy-Item -LiteralPath $ManifestPath -Destination $scenarioPath -Force
$missing = @()
foreach ($asset in @($manifest.source.cadAssets)) {
  if ($asset -and -not (Test-Path -LiteralPath ([string]$asset))) { $missing += [string]$asset }
}
$status = [ordered]@{ scenarioId = $manifest.scenarioId; status = "pending_review"; manifest = $scenarioPath; checkedAt = (Get-Date).ToString("o"); missingCadAssets = $missing; renderer = $manifest.render.renderer; outputFormat = $manifest.render.outputFormat; outputDirectory = $manifest.render.outputDirectory }
$status | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $statusPath -Encoding UTF8
if ($missing.Count -gt 0) { Add-Content $logPath "FEHLENDE CAD-DATEIEN: $($missing -join '; ')"; Fail "Mindestens eine CAD-Eingabedatei fehlt. Der Auftrag wurde nicht gestartet." }
$review = Read-Host "Manifest und Eingabedateien geprüft? Für die lokale Vorbereitung YES eingeben"
if ($review -ne "YES") { $status.status = "cancelled"; $status | ConvertTo-Json -Depth 8 | Set-Content $statusPath -Encoding UTF8; Add-Content $logPath "ABGEBROCHEN: menschliche Prüfung nicht bestätigt."; Fail "Ausführung abgebrochen." }
$status.status = if ($Execute) { "approved_for_local_execution" } else { "approved_dry_run" }
$status.renderRequested = [bool]$Render
$status.approvedAt = (Get-Date).ToString("o")
$status | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $statusPath -Encoding UTF8
if (-not $Execute) { "DRY-RUN: Manifest und CAD-Dateien geprüft. Keine 3ds-Max-Ausführung gestartet. Status: $statusPath"; exit 0 }
if (-not (Test-Path -LiteralPath $MaxScriptPath)) { Fail "MAXScript-Vorlage nicht gefunden: $MaxScriptPath" }
$maxExe = @("$env:ProgramFiles\Autodesk\3ds Max 2026\3dsmax.exe", "$env:ProgramFiles\Autodesk\3ds Max 2025\3dsmax.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $maxExe) { Fail "3ds Max wurde nicht in den erwarteten Pfaden gefunden." }
$env:KONSTRUKTIONSPROGRAMM_MANIFEST = $scenarioPath
$env:KONSTRUKTIONSPROGRAMM_OUTPUT = $WorkingDirectory
$env:KONSTRUKTIONSPROGRAMM_STATUS = $statusPath
$env:KONSTRUKTIONSPROGRAMM_RENDER = if ($Render) { "YES" } else { "NO" }
$arguments = "-U MAXScript:$MaxScriptPath"
Add-Content $logPath "$(Get-Date -Format o) START $maxExe $arguments"
if ($Render) {
  $renderReview = Read-Host "Renderausgabe wirklich lokal starten? Für jeden Shot wird YES benötigt"
  if ($renderReview -ne "YES") { Fail "Renderfreigabe abgebrochen." }
  $env:KONSTRUKTIONSPROGRAMM_RENDER_APPROVED = "YES"
}
if ($PSCmdlet.ShouldProcess($maxExe, "3ds-Max-Szenario importieren und Renderauftrag vorbereiten")) { Start-Process -FilePath $maxExe -ArgumentList $arguments -WorkingDirectory $WorkingDirectory -Wait }
$status.status = if ($Render) { "render_finished_check_output" } else { "scene_prepared_check_render_output" }
$status.finishedAt = (Get-Date).ToString("o")
$status | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $statusPath -Encoding UTF8
Add-Content $logPath "$(Get-Date -Format o) ENDE Auftrag beendet; Renderausgabe und Status in 3ds Max prüfen."
"3ds-Max-Auftrag beendet. Statusdatei: $statusPath"
