@echo off
echo ========================================
echo   Deploying Happy MPM - Admin Backend
echo ========================================
echo.

REM Copy vercel config for admin
copy vercel-admin.json vercel.json

echo Building for production (ADMIN)...
set REACT_APP_MODE=admin
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Build failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Deploying to Vercel...
echo ========================================
echo.

vercel --prod

echo.
echo ========================================
echo   Deployment Complete!
echo ========================================
echo.
echo Admin site should be live at:
echo https://happympm-admin.vercel.app
echo.
pause

