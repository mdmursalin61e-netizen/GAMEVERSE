@echo off
title GAMEVERSE GitHub Publisher
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0PUBLISH-GAMEVERSE.ps1"
echo.
pause
