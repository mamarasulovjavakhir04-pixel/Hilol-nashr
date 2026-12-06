@echo off
chcp 65001 >nul
title Pizza - O'rnatish
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\ornatish.ps1"
echo.
pause
