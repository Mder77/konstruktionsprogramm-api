@echo off
setlocal
cd /d "%~dp0"
title Konstruktionsprogramm - CAD Profilpruefung
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0detect-cad-profile.ps1"
echo.
echo Das CAD-Profil wurde gespeichert. Dieses Fenster bleibt geoeffnet.
pause
