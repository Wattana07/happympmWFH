@echo off
echo ========================================
echo   Deploy Happy MPM - Admin (Backend)
echo   Project ID: prj_Fyf2krDGJixz32zLnTrnV9VRGKvv
echo ========================================
echo.

echo Linking to Vercel project...
vercel link --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv --yes

echo.
echo Deploying to production...
vercel --prod --local-config vercel-admin.json --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv

echo.
echo ========================================
echo   Deploy Complete!
echo ========================================
echo.
pause
