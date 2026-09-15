@echo off
setlocal
cd /d "%~dp0"
title Konstruktionsprogramm - lokaler Launcher

echo ================================================================
echo  Konstruktionsprogramm - lokale Oberflaeche
 echo ================================================================
echo.
where py >nul 2>&1
if "%ERRORLEVEL%"=="0" (
  set "PYTHON=py"
) else (
  where python >nul 2>&1
  if "%ERRORLEVEL%"=="0" (set "PYTHON=python") else (set "PYTHON=")
)
if "%PYTHON%"=="" (
  echo Python wurde nicht gefunden.
  echo Installieren Sie Python 3 von https://www.python.org/downloads/windows/
  pause
  exit /b 1
)

echo Starte lokale Oberflaeche unter:
echo http://127.0.0.1:8787/lokale-ki/verbinden
echo.
echo Dieses Fenster offen lassen. Beenden mit Strg+C.
echo.
%PYTHON% "%~dp0local-server.py"
pause
