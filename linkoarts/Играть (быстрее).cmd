@echo off
setlocal
rem (ASCII only inside this file; its name may be Russian.)
rem As the plain start file, with DLSS in its "performance" mode: the scene is rendered at 960x540
rem and built up to 1920x1080 (faster, softer). Needs NVIDIA's files (the DLSS start file fetches them).
if not exist "%~dp0scripts\play.ps1" goto :lost
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\play.ps1" -Dlss performance %*
goto :end
:lost
echo The folder "scripts" is missing beside this file: unpack the whole archive.
:end
echo.
pause
