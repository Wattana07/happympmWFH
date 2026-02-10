@echo off
echo ========================================
echo   Reset & Deploy Happy MPM - Admin
echo ========================================
echo.

echo 1. Cleaning up previous Vercel configuration...
if exist .vercel (
    rmdir /s /q .vercel
    echo    - Deleted .vercel folder
) else (
    echo    - .vercel folder not found (Clean)
)

echo.
echo 2. Login to Vercel...
echo    Please login if prompted.
vercel login

echo.
echo 3. Linking Project...
echo    Connecting to project: prj_Fyf2krDGJixz32zLnTrnV9VRGKvv
vercel link --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv --yes

echo.
echo 4. Deploying to production...
vercel --prod --local-config vercel-admin.json

echo.
echo ========================================
echo   Deploy Complete!
echo ========================================
echo.
pause
