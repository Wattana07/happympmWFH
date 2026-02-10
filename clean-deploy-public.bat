@echo off
echo ========================================
echo   Reset & Deploy Happy MPM - Public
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
echo    Connecting to project: prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7
vercel link --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7 --yes

echo.
echo 4. Deploying to production...
vercel --prod --local-config vercel-public.json

echo.
echo ========================================
echo   Deploy Complete!
echo ========================================
echo.
pause
