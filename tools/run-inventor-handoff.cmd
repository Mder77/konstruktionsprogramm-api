@echo off
setlocal
cd /d "%~dp0"
title Konstruktionsprogramm - Inventor Uebergabe

echo ================================================================
echo  Konstruktionsprogramm - Inventor-Uebergabe
 echo ================================================================
echo.
set "MANIFEST=%~1"
if "%MANIFEST%"=="" (
  echo Ziehen Sie die heruntergeladene *_inventor-handoff.json auf diese CMD-Datei.
  echo Oder starten Sie:
  echo run-inventor-handoff.cmd "C:\Pfad\Projekt_inventor-handoff.json"
  echo.
  pause
  exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-inventor-handoff.ps1" -ManifestPath "%MANIFEST%" -OpenInventor

echo.
echo Der Dry-Run ist beendet. Dieses Fenster bleibt geoeffnet.
pause
