@echo off
setlocal
rem (ASCII only inside this file; its name may be Russian.)
rem Starts scripts\play.ps1 of this folder: the game on the runner in the folder "runner".
rem What follows the file's name is passed on, for example:  -Dry   (prints everything, starts nothing)
if not exist "%~dp0scripts\play.ps1" goto :lost
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\play.ps1" %*
goto :end
:lost
echo The folder "scripts" is missing beside this file: unpack the whole archive.
:end
echo.
pause
