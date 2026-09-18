@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm - integrierter CAD-Laufzeitdienst
if "%KONSTRUKTIONSPROGRAMM_RUNTIME_SECRET%"=="" (
  echo Fehler: Die installierte Anwendung muss KONSTRUKTIONSPROGRAMM_RUNTIME_SECRET setzen.
  pause
  exit /b 1
)
echo Starte integrierten lokalen CAD-Laufzeitdienst...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0local-cad-runtime.ps1"
