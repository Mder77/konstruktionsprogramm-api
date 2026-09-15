[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$MappingPath
)
$ErrorActionPreference = "Stop"
if (-not (Test-Path -LiteralPath $MappingPath)) { throw "Mappingdatei nicht gefunden: $MappingPath" }
$rows = @(Import-Csv -LiteralPath $MappingPath)
if ($rows.Count -eq 0) { throw "Mappingdatei ist leer." }
$pending = @($rows | Where-Object { $_.Review -ne "freigegeben" })
$invalid = @($rows | Where-Object { [string]::IsNullOrWhiteSpace($_.ExcelName) -or [string]::IsNullOrWhiteSpace($_.InventorParameter) })
Write-Host "Mapping-Zeilen: $($rows.Count)"
Write-Host "Freigegeben: $($rows.Count - $pending.Count)"
Write-Host "Noch zu prüfen: $($pending.Count)"
if ($invalid.Count -gt 0) { throw "Ungültige Mapping-Zeile(n): $($invalid.Count)" }
if ($pending.Count -gt 0) {
  Write-Warning "Noch nicht alle Mapping-Zeilen tragen Review=freigegeben. Es werden keine iLogic-Zuweisungen aktiviert."
  exit 2
}
Write-Host "Mapping vollständig freigegeben. Die Zuweisungsvorlage darf manuell geprüft aktiviert werden." -ForegroundColor Green
