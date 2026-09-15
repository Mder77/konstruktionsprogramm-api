@echo off
setlocal
cd /d "%~dp0"
title Konstruktionsprogramm - Ollama Browserzugriff
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0configure-ollama-browser-access.ps1"
echo.
echo Die Konfiguration ist beendet. Dieses Fenster bleibt zur Kontrolle geoeffnet.
pause
