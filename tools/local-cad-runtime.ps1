[CmdletBinding()]
param(
  [int]$Port = 47931,
  [string]$Secret = $env:KONSTRUKTIONSPROGRAMM_RUNTIME_SECRET
)
$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($Secret)) { throw "KONSTRUKTIONSPROGRAMM_RUNTIME_SECRET muss durch die Installation gesetzt werden." }

function Find-CadApplication {
  param([string]$Name, [string[]]$Patterns, [string[]]$RegistryRoots)
  $found = @()
  foreach ($pattern in $Patterns) {
    $found += Get-ChildItem -Path $pattern -ErrorAction SilentlyContinue | ForEach-Object { Get-ChildItem -Path $_.FullName -Filter "*.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 4 FullName }
  }
  foreach ($root in $RegistryRoots) {
    $key = Get-ItemProperty -Path $root -ErrorAction SilentlyContinue
    if ($key) { $found += [pscustomobject]@{ FullName = $key.InstallLocation } }
  }
  $first = $found | Where-Object { $_.FullName -and (Test-Path $_.FullName) } | Select-Object -First 1
  if ($first) { return [pscustomobject]@{ name = $Name; status = "detected"; executable = $first.FullName; version = (Get-Item $first.FullName).VersionInfo.ProductVersion } }
  return [pscustomobject]@{ name = $Name; status = "not_detected"; executable = $null; version = $null }
}
function Get-CadStatus {
  return [pscustomobject]@{
    runtime = "local-cad-runtime-v1"; host = "127.0.0.1"; port = $Port; inventor = Find-CadApplication "Autodesk Inventor" @("$env:ProgramFiles\Autodesk\Inventor*") @("HKLM:\SOFTWARE\Autodesk\Inventor") ; threeDsMax = Find-CadApplication "Autodesk 3ds Max" @("$env:ProgramFiles\Autodesk\3ds Max*") @("HKLM:\SOFTWARE\Autodesk\3ds Max")
  }
}
function Send-Json { param($Context, $StatusCode, $Value); $bytes = [Text.Encoding]::UTF8.GetBytes(($Value | ConvertTo-Json -Depth 10)); $Context.Response.StatusCode = $StatusCode; $Context.Response.ContentType = "application/json; charset=utf-8"; $Context.Response.OutputStream.Write($bytes, 0, $bytes.Length); $Context.Response.Close() }
function Start-Application { param([string]$Executable, [string]$Argument); if (-not $Executable -or -not (Test-Path $Executable)) { throw "Anwendung nicht gefunden." }; Start-Process -FilePath $Executable -ArgumentList $Argument }

$listener = [Net.HttpListener]::new(); $listener.Prefixes.Add("http://127.0.0.1:$Port/"); $listener.Start(); Write-Host "Konstruktionsprogramm local-cad-runtime-v1 läuft nur auf 127.0.0.1:$Port"
try { while ($listener.IsListening) { $context = $listener.GetContext(); try { if ($context.Request.Headers["X-Konstruktionsprogramm-Secret"] -ne $Secret) { Send-Json $context 401 @{ error = "unauthorized" }; continue }; $path = $context.Request.Url.AbsolutePath; if ($context.Request.HttpMethod -eq "GET" -and $path -eq "/status") { Send-Json $context 200 (Get-CadStatus); continue }; if ($context.Request.HttpMethod -eq "POST" -and $path -eq "/workspace/bootstrap") { $body = New-Object IO.StreamReader($context.Request.InputStream); $payload = $body.ReadToEnd() | ConvertFrom-Json; foreach ($folder in @($payload.folders)) { New-Item -ItemType Directory -Force -Path $folder | Out-Null }; Send-Json $context 200 @{ status = "workspace_ready"; folders = @($payload.folders) }; continue }; if ($context.Request.HttpMethod -eq "POST" -and $path -eq "/application/open") { $body = New-Object IO.StreamReader($context.Request.InputStream); $payload = $body.ReadToEnd() | ConvertFrom-Json; $status = Get-CadStatus; $app = if ($payload.application -eq "inventor") { $status.inventor } else { $status.threeDsMax }; Start-Application $app.executable ([string]$payload.argument); Send-Json $context 200 @{ status = "launch_requested"; application = $payload.application; version = $app.version }; continue }; Send-Json $context 404 @{ error = "not_found" } } catch { Send-Json $context 500 @{ error = $_.Exception.Message } } } } finally { $listener.Stop(); $listener.Close() }
