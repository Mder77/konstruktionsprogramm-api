[CmdletBinding()]
param(
  [string]$ProjectFile,
  [string]$WorkspaceRoot,
  [switch]$InitializeWorkspace,
  [string]$OutputJson = ".\\inventor-runtime-check.json"
)

$ErrorActionPreference = "Stop"
$startedAt = Get-Date

function New-Check([string]$Name, [string]$Status, [string]$Detail, [string]$Value = "") {
  [pscustomobject]@{ name = $Name; status = $Status; detail = $Detail; value = $Value }
}

function Find-InventorExecutables {
  $candidates = New-Object System.Collections.Generic.List[string]
  $registryRoots = @(
    "HKLM:\SOFTWARE\Autodesk\Inventor",
    "HKLM:\SOFTWARE\WOW6432Node\Autodesk\Inventor"
  )
  foreach ($root in $registryRoots) {
    if (Test-Path $root) {
      Get-ChildItem $root -ErrorAction SilentlyContinue | ForEach-Object {
        foreach ($propertyName in @("InstallLocation", "Location", "ProductLocation")) {
          $value = (Get-ItemProperty $_.PSPath -Name $propertyName -ErrorAction SilentlyContinue).$propertyName
          if ($value) { $candidates.Add((Join-Path $value "Bin\Inventor.exe")) }
        }
      }
    }
  }
  foreach ($base in @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:ProgramW6432)) {
    if ($base) {
      $autodesk = Join-Path $base "Autodesk"
      if (Test-Path $autodesk) {
        Get-ChildItem $autodesk -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match "^Inventor" } | ForEach-Object { $candidates.Add((Join-Path $_.FullName "Bin\Inventor.exe")) }
      }
    }
  }
  return @($candidates | Where-Object { Test-Path $_ } | Select-Object -Unique)
}

$checks = New-Object System.Collections.Generic.List[object]
$inventorPaths = @(Find-InventorExecutables)
if ($inventorPaths.Count -gt 0) {
  $checks.Add((New-Check "Inventor-Erkennung" "passed" "Inventor.exe über Registry oder Program Files gefunden." ($inventorPaths -join "; ")))
} else {
  $checks.Add((New-Check "Inventor-Erkennung" "failed" "Keine Inventor-Installation gefunden. Inventor installieren oder Installationspfad prüfen."))
}

if ($ProjectFile) {
  $resolvedProject = [Environment]::ExpandEnvironmentVariables($ProjectFile)
  if (Test-Path $resolvedProject -PathType Leaf) {
    if ([IO.Path]::GetExtension($resolvedProject).ToLowerInvariant() -eq ".ipj") { $checks.Add((New-Check "Inventor-Projektdatei" "passed" ".ipj-Datei gefunden." $resolvedProject)) }
    else { $checks.Add((New-Check "Inventor-Projektdatei" "failed" "Der angegebene Pfad ist keine .ipj-Datei." $resolvedProject)) }
  } else { $checks.Add((New-Check "Inventor-Projektdatei" "failed" "Die .ipj-Datei wurde nicht gefunden." $resolvedProject)) }
}

if ($WorkspaceRoot) {
  $root = [Environment]::ExpandEnvironmentVariables($WorkspaceRoot)
  try {
    if ($InitializeWorkspace) {
      New-Item -ItemType Directory -Force -Path $root, (Join-Path $root "Automation"), (Join-Path $root "Visualization"), (Join-Path $root "ProjectData"), (Join-Path $root "Backup"), (Join-Path $root "Logs") | Out-Null
    }
    if (-not (Test-Path $root)) { throw "Arbeitsbereich existiert nicht. Nutze -InitializeWorkspace." }
    $testFile = Join-Path $root ".inventor-runtime-write-test-$([Guid]::NewGuid().ToString('N')).tmp"
    Set-Content -Path $testFile -Value "write-test" -Encoding UTF8
    Remove-Item $testFile -Force
    $checks.Add((New-Check "Arbeitsbereich-Schreibtest" "passed" "Der Arbeitsbereich ist vorhanden und beschreibbar." $root))
    $backup = Join-Path $root "Backup"
    if (Test-Path $backup) { $checks.Add((New-Check "Backup-Pfad" "passed" "Backup-Unterordner ist vorhanden." $backup)) }
    else { $checks.Add((New-Check "Backup-Pfad" "warning" "Backup-Unterordner fehlt. Mit -InitializeWorkspace anlegen." $backup)) }
  } catch { $checks.Add((New-Check "Arbeitsbereich-Schreibtest" "failed" $_.Exception.Message $root)) }
}

$failed = @($checks | Where-Object status -eq "failed").Count
$report = [pscustomobject]@{
  format = "konstruktionsprogramm.inventor-runtime-check.v1"
  computer = $env:COMPUTERNAME
  user = $env:USERNAME
  startedAt = $startedAt.ToUniversalTime().ToString("o")
  finishedAt = (Get-Date).ToUniversalTime().ToString("o")
  inventorExecutables = $inventorPaths
  checks = @($checks)
  status = if ($failed -eq 0 -and $inventorPaths.Count -gt 0) { "passed" } else { "attention_required" }
  note = "Der Bericht prüft Erkennung und Dateisystem. Er startet Inventor nicht und verändert keine CAD-Dateien."
}

$parent = Split-Path -Parent $OutputJson
if ($parent -and -not (Test-Path $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
$report | ConvertTo-Json -Depth 6 | Set-Content -Path $OutputJson -Encoding UTF8
$report | ConvertTo-Json -Depth 6
if ($report.status -ne "passed") { exit 2 }
exit 0
