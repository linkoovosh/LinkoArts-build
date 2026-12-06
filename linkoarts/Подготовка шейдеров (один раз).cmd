@echo off
setlocal
rem (ASCII only inside this file; its name may be Russian.)
rem Starts scripts\shaders.ps1 of this folder: the runner translates all of the game's shaders into
rem its cache before any run needs them (2 to 5 minutes, every core of the processor). Needed once
rem per PC, and again after runner\victory.exe is replaced. It refuses while the game is running.
rem What follows the file's name is passed on, for example:  -Dry   (prints everything, starts nothing)
if not exist "%~dp0scripts\shaders.ps1" goto :lost
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\shaders.ps1" %*
goto :end
:lost
echo The folder "scripts" is missing beside this file: unpack the whole archive.
:end
echo.
pause
