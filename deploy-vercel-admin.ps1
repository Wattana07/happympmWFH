# Deploy Happy MPM - Admin (Backend)
# Project ID: prj_Fyf2krDGJixz32zLnTrnV9VRGKvv

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deploy Happy MPM - Admin (Backend)" -ForegroundColor Cyan
Write-Host "  Project ID: prj_Fyf2krDGJixz32zLnTrnV9VRGKvv" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Linking to Vercel project..." -ForegroundColor Green
vercel link --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv --yes

Write-Host ""
Write-Host "Deploying to production..." -ForegroundColor Green
vercel --prod --local-config vercel-admin.json --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deploy Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
