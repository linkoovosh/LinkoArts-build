@echo off
setlocal
rem (ASCII only inside this file; its name may be Russian.)
rem Starts scripts\get-dlss.ps1 of this folder: fetches NVIDIA's DLSS files (about 70 MB) from NVIDIA's
rem own GitHub into %LOCALAPPDATA%\VIctory\nvidia-sdk. Needed once per PC; the game runs without them too.
rem What follows the file's name is passed on, for example:  -Dry   (prints everything, fetches nothing)
if not exist "%~dp0scripts\get-dlss.ps1" goto :lost
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\get-dlss.ps1" %*
goto :end
:lost
echo The folder "scripts" is missing beside this file: unpack the whole archive.
:end
echo.
pause
