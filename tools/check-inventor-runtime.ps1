[CmdletBinding()]
param(
  [string]$ProjectFile = "",
  [string]$WorkspaceRoot = "",
  [switch]$InitializeWorkspace,
  [string]$OutputJson = ".\inventor-runtime-check.json"
)

$ErrorActionPreference = "Stop"
$startedAt = Get-Date

function New-Check {
  param([string]$Name, [string]$Status, [string]$Detail, [string]$Value = "")
  return New-Object PSObject -Property @{ name = $Name; status = $Status; detail = $Detail; value = $Value }
}

function Find-InventorExecutables {
  $found = @()
  $roots = @("HKLM:\SOFTWARE\Autodesk\Inventor", "HKLM:\SOFTWARE\WOW6432Node\Autodesk\Inventor")
  foreach ($root in $roots) {
    if (Test-Path $root) {
      $children = @(Get-ChildItem -Path $root -ErrorAction SilentlyContinue)
      foreach ($child in $children) {
        foreach ($propertyName in @("InstallLocation", "Location", "ProductLocation")) {
          $property = Get-ItemProperty -Path $child.PSPath -Name $propertyName -ErrorAction SilentlyContinue
          if ($null -ne $property) {
            $location = $property.$propertyName
            if ($location) { $found += (Join-Path $location "Bin\Inventor.exe") }
          }
        }
      }
    }
  }
  $programFolders = @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:ProgramW6432)
  foreach ($base in $programFolders) {
    if ($base) {
      $autodesk = Join-Path $base "Autodesk"
      if (Test-Path $autodesk) {
        $folders = @(Get-ChildItem -Path $autodesk -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match "^Inventor" })
        foreach ($folder in $folders) { $found += (Join-Path $folder.FullName "Bin\Inventor.exe") }
      }
    }
  }
  return @($found | Where-Object { Test-Path $_ } | Select-Object -Unique)
}

$checks = @()
$inventorPaths = @(Find-InventorExecutables)
if ($inventorPaths.Count -gt 0) { $checks += New-Check "Inventor-Erkennung" "passed" "Inventor.exe über Registry oder Program Files gefunden." ($inventorPaths -join "; ") }
else { $checks += New-Check "Inventor-Erkennung" "failed" "Keine Inventor-Installation gefunden. Inventor installieren oder Installationspfad prüfen." "" }

if ($ProjectFile -ne "") {
  $resolvedProject = [Environment]::ExpandEnvironmentVariables($ProjectFile)
  if (Test-Path $resolvedProject -PathType Leaf) {
    if ([IO.Path]::GetExtension($resolvedProject).ToLowerInvariant() -eq ".ipj") { $checks += New-Check "Inventor-Projektdatei" "passed" ".ipj-Datei gefunden." $resolvedProject }
    else { $checks += New-Check "Inventor-Projektdatei" "failed" "Der angegebene Pfad ist keine .ipj-Datei." $resolvedProject }
  } else { $checks += New-Check "Inventor-Projektdatei" "failed" "Die .ipj-Datei wurde nicht gefunden." $resolvedProject }
}

if ($WorkspaceRoot -ne "") {
  $root = [Environment]::ExpandEnvironmentVariables($WorkspaceRoot)
  try {
    if ($InitializeWorkspace) {
      foreach ($folder in @($root, (Join-Path $root "Automation"), (Join-Path $root "Visualization"), (Join-Path $root "ProjectData"), (Join-Path $root "Backup"), (Join-Path $root "Logs"))) { New-Item -ItemType Directory -Force -Path $folder | Out-Null }
    }
    if (-not (Test-Path $root)) { throw "Arbeitsbereich existiert nicht. Nutze -InitializeWorkspace." }
    $testFile = Join-Path $root (".inventor-runtime-write-test-" + [Guid]::NewGuid().ToString("N") + ".tmp")
    Set-Content -Path $testFile -Value "write-test" -Encoding UTF8
    Remove-Item $testFile -Force
    $checks += New-Check "Arbeitsbereich-Schreibtest" "passed" "Der Arbeitsbereich ist vorhanden und beschreibbar." $root
    $backup = Join-Path $root "Backup"
    if (Test-Path $backup) { $checks += New-Check "Backup-Pfad" "passed" "Backup-Unterordner ist vorhanden." $backup }
    else { $checks += New-Check "Backup-Pfad" "warning" "Backup-Unterordner fehlt. Mit -InitializeWorkspace anlegen." $backup }
  } catch { $checks += New-Check "Arbeitsbereich-Schreibtest" "failed" $_.Exception.Message $root }
}

$failed = @($checks | Where-Object { $_.status -eq "failed" }).Count
if ($failed -eq 0 -and $inventorPaths.Count -gt 0) { $overall = "passed" } else { $overall = "attention_required" }
$report = New-Object PSObject -Property @{ format = "konstruktionsprogramm.inventor-runtime-check.v1"; computer = $env:COMPUTERNAME; user = $env:USERNAME; startedAt = $startedAt.ToUniversalTime().ToString("o"); finishedAt = (Get-Date).ToUniversalTime().ToString("o"); inventorExecutables = $inventorPaths; checks = $checks; status = $overall; note = "Der Bericht prüft Erkennung und Dateisystem. Er startet Inventor nicht und verändert keine CAD-Dateien." }

$parent = Split-Path -Parent $OutputJson
if ($parent -and -not (Test-Path $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
$report | ConvertTo-Json -Depth 6 | Set-Content -Path $OutputJson -Encoding UTF8
$report | ConvertTo-Json -Depth 6
if ($overall -ne "passed") { exit 2 }
exit 0
