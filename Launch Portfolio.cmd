@echo off
setlocal
cd /d "%~dp0"
node scripts\start-audio-preview.mjs
if errorlevel 1 pause
endlocal
