@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm - 3ds Max Visualisierung
set "MANIFEST=%~1"
if "%MANIFEST%"=="" (
  echo Ziehen Sie die *_3dsmax-szenario.json auf diese Datei oder geben Sie den Pfad an.
  pause
  exit /b 2
)
echo Lokale 3ds-Max-Visualisierung
 echo Manifest: %MANIFEST%
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-3dsmax-visualization.ps1" -ManifestPath "%MANIFEST%"
echo.
pause
