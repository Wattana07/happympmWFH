# Reset & Deploy Happy MPM - Admin

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Reset & Deploy Happy MPM - Admin" -ForegroundColor Cyan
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
Write-Host "   Connecting to project: prj_Fyf2krDGJixz32zLnTrnV9VRGKvv" -ForegroundColor Gray
vercel link --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv --yes

Write-Host ""
Write-Host "4. Deploying to production..." -ForegroundColor Yellow
vercel --prod --local-config vercel-admin.json

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Deploy Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
