@echo off
title Happy MPM - Stop Servers
color 0C

echo.
echo  Stopping all Node.js servers...
echo.

taskkill /F /IM node.exe >nul 2>&1

echo  All servers stopped!
echo.

timeout /t 2 >nul

