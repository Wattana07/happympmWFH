# Happy MPM - Development Server
# Double-click or run: powershell -ExecutionPolicy Bypass -File start-dev.ps1

Write-Host ""
Write-Host "  =============================================" -ForegroundColor Cyan
Write-Host "    Happy MPM - Starting Development Servers" -ForegroundColor Cyan  
Write-Host "  =============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  [1] Frontend (Public)  : " -NoNewline
Write-Host "http://localhost:3000" -ForegroundColor Green
Write-Host "  [2] Backend  (Admin)   : " -NoNewline
Write-Host "http://localhost:3001" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Press Ctrl+C to stop all servers" -ForegroundColor DarkGray
Write-Host "  =============================================" -ForegroundColor Cyan
Write-Host ""

# Run both servers
npm run start:all

