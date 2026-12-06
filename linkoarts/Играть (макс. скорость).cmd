@echo off
setlocal
rem (ASCII only inside this file; its name may be Russian.)
rem As the plain start file, without the second and third square (cascade) of the sun shadow map:
rem 1.5 to 2 frames a second more; near shadows stay, shadows at middle distance go.
if not exist "%~dp0scripts\play.ps1" goto :lost
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\play.ps1" -LessShadows %*
goto :end
:lost
echo The folder "scripts" is missing beside this file: unpack the whole archive.
:end
echo.
pause
