@echo off
echo ========================================
echo   Deploy Happy MPM - Public (Frontend)
echo   Project ID: prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7
echo ========================================
echo.

echo Linking to Vercel project...
vercel link --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7 --yes

echo.
echo Deploying to production...
vercel --prod --local-config vercel-public.json --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7

echo.
echo ========================================
echo   Deploy Complete!
echo ========================================
echo.
pause
