@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm – Installation
echo Konstruktionsprogramm wird gestartet. Bitte warten...
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Normal -File "%~dp0runtime\Install-Konstruktionsprogramm.ps1" -PackageRoot "%~dp0runtime" -InstallRoot "%LOCALAPPDATA%\Konstruktionsprogramm"
if errorlevel 1 (
  echo.
  echo Die Installation wurde mit einem Fehler beendet. Dieses Fenster bleibt zur Kontrolle geoeffnet.
  echo Bitte den angezeigten Fehlertext oder einen Screenshot weitergeben.
  pause
)
exit /b 0
