@echo off
setlocal
rem (ASCII only inside this file; its name may be Russian.)
rem As the plain start file, with DLSS frame generation on top of DLSS "balanced": two frames are shown
rem for each one rendered (RTX 40 or later; hardware-accelerated GPU scheduling on). Needs NVIDIA's files.
rem Frames are generated only while the game's window is the active one.
if not exist "%~dp0scripts\play.ps1" goto :lost
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\play.ps1" -FrameGen %*
goto :end
:lost
echo The folder "scripts" is missing beside this file: unpack the whole archive.
:end
echo.
pause
