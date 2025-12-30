@echo off
title Happy MPM - Development Server
color 0A

echo.
echo  =============================================
echo    Happy MPM - Starting Development Servers
echo  =============================================
echo.
echo  [1] Frontend (Public)  : http://localhost:3000
echo  [2] Backend  (Admin)   : http://localhost:3001
echo.
echo  Press Ctrl+C to stop all servers
echo  =============================================
echo.

npm run start:all

pause

