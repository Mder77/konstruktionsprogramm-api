[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$ApprovalPath,
  [string]$OutputPath
)
$ErrorActionPreference = "Stop"
if (-not (Test-Path -LiteralPath $ApprovalPath)) { throw "Freigabedatei nicht gefunden: $ApprovalPath" }
$approval = Get-Content -LiteralPath $ApprovalPath -Raw -Encoding UTF8 | ConvertFrom-Json
if ($approval.format -ne "konstruktionsprogramm.inventor-dependency-approval.v1") { throw "Unbekanntes Freigabeformat: $($approval.format)" }
if ([string]::IsNullOrWhiteSpace([string]$approval.projectName)) { throw "Projektname fehlt in der Freigabe." }
if ([string]$approval.constraintStatus -ne "NOT_ACTIVATED") { throw "Freigabe muss constraintStatus=NOT_ACTIVATED enthalten." }
$modules = @($approval.modules)
if ($modules.Count -eq 0) { throw "Die Freigabe enthält keine Module." }
$invalid = @($modules | Where-Object { [string]$_.reviewStatus -ne "APPROVED" -or [string]::IsNullOrWhiteSpace([string]$_.name) -or [string]::IsNullOrWhiteSpace([string]$_.parentSkeleton) -or [string]::IsNullOrWhiteSpace([string]$_.coordinateSystem) })
if ($invalid.Count -gt 0) { throw "Mindestens ein Modul ist nicht vollständig freigegeben." }
if ([string]::IsNullOrWhiteSpace($OutputPath)) { $OutputPath = Join-Path (Split-Path -Parent $ApprovalPath) "inventor-approved-dependencies.csv" }
$rows = foreach ($module in $modules) {
  [pscustomobject]@{
    ChildModule = [string]$module.name
    ParentSkeleton = [string]$module.parentSkeleton
    CoordinateSystem = [string]$module.coordinateSystem
    X_mm = [double]$module.x
    Y_mm = [double]$module.y
    Z_mm = [double]$module.z
    RotationX_deg = [double]$module.rotationX
    RotationY_deg = [double]$module.rotationY
    RotationZ_deg = [double]$module.rotationZ
    Dependencies = (@($module.dependencies) -join ";")
    ReviewStatus = "APPROVED"
    ConstraintStatus = "PENDING_EXECUTION"
  }
}
$rows | Export-Csv -Path $OutputPath -NoTypeInformation -Encoding UTF8
$summary = [pscustomobject]@{ format = "konstruktionsprogramm.inventor-approved-dependencies.v1"; projectName = [string]$approval.projectName; sourceApproval = (Split-Path -Leaf $ApprovalPath); moduleCount = $rows.Count; constraintStatus = "PENDING_EXECUTION"; output = (Split-Path -Leaf $OutputPath); generatedAt = (Get-Date).ToString("o") }
$summary | ConvertTo-Json -Depth 5 | Set-Content -Path (Join-Path (Split-Path -Parent $OutputPath) "inventor-approved-dependencies-summary.json") -Encoding UTF8
Write-Host "Freigabe validiert: $($rows.Count) Module" -ForegroundColor Green
Write-Host "Ausgabe: $OutputPath"
Write-Warning "Noch keine Inventor-Zwangsbedingungen ausgeführt. Die iLogic-Regel benötigt eine manuelle Bestätigung."
exit 0
