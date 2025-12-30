@echo off
echo ========================================
echo   Building Happy MPM - Public Frontend
echo ========================================
echo.

set REACT_APP_MODE=public

echo Building for production...
call npm run build

echo.
echo ========================================
echo   Build Complete!
echo ========================================
echo.
echo Output folder: build/
echo.
echo Next steps:
echo 1. Upload 'build' folder to your hosting
echo 2. Or use: vercel --prod (with vercel-public.json)
echo 3. Or use: netlify deploy --prod
echo.
pause

