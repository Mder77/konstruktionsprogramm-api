[CmdletBinding()]
param([string]$OutputPath = "$env:USERPROFILE\Documents\Konstruktionsprogramm-Projekte\cad-profile.json")
$ErrorActionPreference = "Continue"
$profile = [ordered]@{
  createdAt = (Get-Date).ToUniversalTime().ToString("o")
  computer = $env:COMPUTERNAME
  user = $env:USERNAME
  inventor = [ordered]@{ installed = $false; version = $null; comAvailable = $false; error = $null }
  excel = [ordered]@{ installed = $false; version = $null; comAvailable = $false; error = $null }
  execution = "blocked_until_profile_review"
}
try {
  $inventor = New-Object -ComObject Inventor.Application
  $profile.inventor.installed = $true
  $profile.inventor.comAvailable = $true
  $profile.inventor.version = [string]$inventor.SoftwareVersion
  $inventor.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($inventor) | Out-Null
} catch { $profile.inventor.error = $_.Exception.Message }
try {
  $excel = New-Object -ComObject Excel.Application
  $profile.excel.installed = $true
  $profile.excel.comAvailable = $true
  $profile.excel.version = [string]$excel.Version
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
} catch { $profile.excel.error = $_.Exception.Message }
$folder = Split-Path -Parent $OutputPath
New-Item -ItemType Directory -Force -Path $folder | Out-Null
$profile | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $OutputPath -Encoding UTF8
Write-Host "CAD-Profil gespeichert: $OutputPath" -ForegroundColor Green
Write-Host "Inventor: installiert=$($profile.inventor.installed), COM=$($profile.inventor.comAvailable), Version=$($profile.inventor.version)"
Write-Host "Excel: installiert=$($profile.excel.installed), COM=$($profile.excel.comAvailable), Version=$($profile.excel.version)"
Write-Warning "Ausführung bleibt bis zur manuellen Profilprüfung blockiert."
