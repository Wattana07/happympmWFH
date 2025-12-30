@echo off
echo ========================================
echo   Deploying Happy MPM - Public Frontend
echo ========================================
echo.

REM Copy vercel config for public
copy vercel-public.json vercel.json

echo Building for production (PUBLIC)...
set REACT_APP_MODE=public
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
echo Public site should be live at:
echo https://happympm-web-main.vercel.app
echo.
pause

