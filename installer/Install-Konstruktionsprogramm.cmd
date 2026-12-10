@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Konstruktionsprogramm – Installation
start "" powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File "%~dp0runtime\Start-Konstruktionsprogramm-Installer.ps1" -PackageRoot "%~dp0runtime" -InstallRoot "%LOCALAPPDATA%\Konstruktionsprogramm"
exit /b 0
