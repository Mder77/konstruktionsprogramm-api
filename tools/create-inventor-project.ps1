[CmdletBinding(SupportsShouldProcess)]
param(
  [Parameter(Mandatory = $true)] [string]$ProjectDir,
  [switch]$Execute,
  [switch]$OpenInventor,
  [string]$CadProfilePath = (Join-Path $ProjectDir "cad-profile.json"),
  [string]$TemplatePartPath,
  [string]$TemplateAssemblyPath
)
$ErrorActionPreference = "Stop"
$manifestPath = Join-Path $ProjectDir "inventor-handoff.json"
if (-not (Test-Path -LiteralPath $manifestPath)) { throw "Manifest nicht gefunden: $manifestPath" }
$manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($manifest.format -ne "konstruktionsprogramm.inventor-handoff.v1") { throw "Unbekanntes Manifestformat: $($manifest.format)" }
$spatialPath = Join-Path $ProjectDir "inventor-spatial-plan.json"
if (-not (Test-Path -LiteralPath $spatialPath)) { throw "Räumlicher Plan nicht gefunden: $spatialPath" }
$spatial = Get-Content -LiteralPath $spatialPath -Raw -Encoding UTF8 | ConvertFrom-Json
$cadProfile = $null
if (Test-Path -LiteralPath $CadProfilePath) { $cadProfile = Get-Content -LiteralPath $CadProfilePath -Raw -Encoding UTF8 | ConvertFrom-Json }

$reportPath = Join-Path $ProjectDir "inventor-generation-report.json"
$report = [ordered]@{
  projectName = [string]$manifest.projectName
  mode = if ($Execute) { "execute" } else { "dry_run" }
  startedAt = (Get-Date).ToUniversalTime().ToString("o")
  files = @()
  placements = @($spatial.Placements).Count
  warnings = @()
  cadProfile = $CadProfilePath
  templatePart = $TemplatePartPath
  templateAssembly = $TemplateAssemblyPath
}

if (-not $Execute) {
  foreach ($module in @($manifest.modules)) {
    $report.files += [ordered]@{ path = [string]$module.suggestedFileName; action = [string]$module.inventorAction; status = "would_create"; coordinateSystem = [string]$module.placement.coordinateSystem; x = $module.placement.x; y = $module.placement.y; z = $module.placement.z }
  }
  $report.files += [ordered]@{ path = [string]$manifest.mainSkeleton; action = "create_skeleton"; status = "would_create" }
  $report.files += [ordered]@{ path = "$($manifest.projectName).iam"; action = "create_assembly"; status = "would_create" }
  $report | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $reportPath -Encoding UTF8
  Write-Host "Dry-Run abgeschlossen. Keine Inventor-Datei erzeugt." -ForegroundColor Yellow
  Write-Host "Bericht: $reportPath"
  Write-Host "Für echte Erzeugung erneut mit -Execute starten."
  exit 0
}

if ($cadProfile -and (-not $cadProfile.inventor.installed -or -not $cadProfile.inventor.comAvailable)) {
  throw "CAD-Profil blockiert die Erzeugung: Inventor-COM ist nicht als verfügbar bestätigt."
}
if ($TemplatePartPath -and -not (Test-Path -LiteralPath $TemplatePartPath)) { throw "Teilvorlage nicht gefunden: $TemplatePartPath" }
if ($TemplateAssemblyPath -and -not (Test-Path -LiteralPath $TemplateAssemblyPath)) { throw "Baugruppenvorlage nicht gefunden: $TemplateAssemblyPath" }

$backupDir = Join-Path $ProjectDir ("backup-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
Get-ChildItem -LiteralPath $ProjectDir -File -Include *.ipt,*.iam,*.idw,*.dwg,*.xlsx | Copy-Item -Destination $backupDir -Force
$inventor = $null
try {
  $inventor = New-Object -ComObject Inventor.Application
  $inventor.Visible = [bool]$OpenInventor
  $kPart = 12290
  $kAssembly = 12291
  $mainPath = Join-Path $ProjectDir ([string]$manifest.mainSkeleton)
  if (Test-Path $mainPath) { throw "Zieldatei existiert bereits: $mainPath. Abbruch zum Schutz vor Überschreiben." }
  $mainDoc = if ($TemplatePartPath) { $inventor.Documents.Open($TemplatePartPath, $false) } else { $inventor.Documents.Add($kPart, $null, $false) }
  $mainDoc.SaveAs($mainPath, $false)
  $report.files += [ordered]@{ path = $mainPath; action = "create_skeleton"; status = "created" }

  $assemblyPath = Join-Path $ProjectDir "$($manifest.projectName).iam"
  if (Test-Path $assemblyPath) { throw "Zielbaugruppe existiert bereits: $assemblyPath. Abbruch." }
  $assemblyDoc = if ($TemplateAssemblyPath) { $inventor.Documents.Open($TemplateAssemblyPath, $false) } else { $inventor.Documents.Add($kAssembly, $null, $false) }
  $assemblyDoc.SaveAs($assemblyPath, $false)
  $report.files += [ordered]@{ path = $assemblyPath; action = "create_assembly"; status = "created" }

  foreach ($module in @($manifest.modules)) {
    $target = Join-Path $ProjectDir ([string]$module.suggestedFileName)
    if ($module.inventorAction -eq "create_skeleton") {
      if (Test-Path $target) { throw "Zieldatei existiert bereits: $target. Abbruch." }
      $doc = if ($TemplatePartPath) { $inventor.Documents.Open($TemplatePartPath, $false) } else { $inventor.Documents.Add($kPart, $null, $false) }
      $doc.SaveAs($target, $false)
      $doc.Close($true)
    }
    if (-not (Test-Path $target)) {
      $report.files += [ordered]@{ path = $target; action = [string]$module.inventorAction; status = "pending_source_file"; coordinateSystem = [string]$module.placement.coordinateSystem }
      $report.warnings += "Fertigteilquelle fehlt: $target. Kein Vorkommen angelegt."
      continue
    }
    $matrix = $inventor.TransientGeometry.CreateMatrix()
    # Inventor-COM erwartet interne Längeneinheiten in cm; Manifestwerte sind mm.
    $matrix.SetTranslation($inventor.TransientGeometry.CreateVector([double]$module.placement.x / 10, [double]$module.placement.y / 10, [double]$module.placement.z / 10))
    $origin = $inventor.TransientGeometry.CreatePoint(0, 0, 0)
    foreach ($rotation in @(@([double]$module.placement.rotationX, 1, 0, 0), @([double]$module.placement.rotationY, 0, 1, 0), @([double]$module.placement.rotationZ, 0, 0, 1))) {
      if ($rotation[0] -ne 0) {
        $rotationMatrix = $inventor.TransientGeometry.CreateMatrix()
        $rotationMatrix.SetToRotation(($rotation[0] * [Math]::PI / 180), $inventor.TransientGeometry.CreateVector($rotation[1], $rotation[2], $rotation[3]), $origin)
        $matrix.TransformBy($rotationMatrix)
      }
    }
    $assemblyDoc.ComponentDefinition.Occurrences.Add($target, $matrix) | Out-Null
    $report.files += [ordered]@{ path = $target; action = [string]$module.inventorAction; status = "created_and_placed"; coordinateSystem = [string]$module.placement.coordinateSystem; x_mm = $module.placement.x; y_mm = $module.placement.y; z_mm = $module.placement.z; rotationX_deg = $module.placement.rotationX; rotationY_deg = $module.placement.rotationY; rotationZ_deg = $module.placement.rotationZ }
  }
  $assemblyDoc.Save()
  $assemblyDoc.Close($true)
  $mainDoc.Close($true)
  $report.status = "completed"
  Write-Host "Inventor-Projekt erzeugt: $ProjectDir" -ForegroundColor Green
} catch {
  $report.status = "failed"
  $report.warnings += $_.Exception.Message
  throw
} finally {
  $report.finishedAt = (Get-Date).ToUniversalTime().ToString("o")
  $report.backupDir = $backupDir
  $report | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $reportPath -Encoding UTF8
  if ($inventor -and -not $OpenInventor) { try { $inventor.Quit() } catch {} }
}
