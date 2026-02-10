# Reset & Deploy Happy MPM - Public

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Reset & Deploy Happy MPM - Public" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Cleaning up previous Vercel configuration..." -ForegroundColor Yellow
if (Test-Path .vercel) {
    Remove-Item -Path .vercel -Recurse -Force
    Write-Host "   - Deleted .vercel folder" -ForegroundColor Gray
} else {
    Write-Host "   - .vercel folder not found (Clean)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "2. Login to Vercel..." -ForegroundColor Yellow
Write-Host "   Please login if prompted." -ForegroundColor Gray
vercel login

Write-Host ""
Write-Host "3. Linking Project..." -ForegroundColor Yellow
Write-Host "   Connecting to project: prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7" -ForegroundColor Gray
vercel link --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7 --yes

Write-Host ""
Write-Host "4. Deploying to production..." -ForegroundColor Yellow
vercel --prod --local-config vercel-public.json

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deploy Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
