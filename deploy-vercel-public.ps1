# Deploy Happy MPM - Public (Frontend)
# Project ID: prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deploy Happy MPM - Public (Frontend)" -ForegroundColor Cyan
Write-Host "  Project ID: prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Linking to Vercel project..." -ForegroundColor Green
vercel link --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7 --yes

Write-Host ""
Write-Host "Deploying to production..." -ForegroundColor Green
vercel --prod --local-config vercel-public.json --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deploy Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
