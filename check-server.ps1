# Script to diagnose server issues
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Happy MPM - Server Diagnostic Tool" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if ports are in use
Write-Host "[1] Checking Port Status..." -ForegroundColor Yellow
$port3000 = netstat -ano | findstr ":3000" | findstr "LISTENING"
$port3001 = netstat -ano | findstr ":3001" | findstr "LISTENING"

if ($port3000) {
    Write-Host "  OK Port 3000 is LISTENING" -ForegroundColor Green
    $pid3000 = ($port3000 -split '\s+')[-1]
    Write-Host "    Process ID: $pid3000" -ForegroundColor Gray
} else {
    Write-Host "  X Port 3000 is NOT listening" -ForegroundColor Red
}

if ($port3001) {
    Write-Host "  OK Port 3001 is LISTENING" -ForegroundColor Green
    $pid3001 = ($port3001 -split '\s+')[-1]
    Write-Host "    Process ID: $pid3001" -ForegroundColor Gray
} else {
    Write-Host "  X Port 3001 is NOT listening" -ForegroundColor Red
}

Write-Host ""

# Check if node_modules exists
Write-Host "[2] Checking Dependencies..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "  OK node_modules exists" -ForegroundColor Green
} else {
    Write-Host "  X node_modules NOT FOUND" -ForegroundColor Red
    Write-Host "    Run: npm install" -ForegroundColor Yellow
}

Write-Host ""

# Check if package.json exists
Write-Host "[3] Checking Project Files..." -ForegroundColor Yellow
if (Test-Path "package.json") {
    Write-Host "  OK package.json exists" -ForegroundColor Green
} else {
    Write-Host "  X package.json NOT FOUND" -ForegroundColor Red
}

if (Test-Path "src\index.js") {
    Write-Host "  OK src/index.js exists" -ForegroundColor Green
} else {
    Write-Host "  X src/index.js NOT FOUND" -ForegroundColor Red
}

Write-Host ""

# Try to access localhost
Write-Host "[4] Testing Server Response..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    Write-Host "  OK Server responded with status: $($response.StatusCode)" -ForegroundColor Green
} catch {
    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "  WARNING Server responded with error: $statusCode" -ForegroundColor Yellow
    } else {
        Write-Host "  X Server is NOT responding (timeout or connection refused)" -ForegroundColor Red
        Write-Host "    This means the server is listening but not serving content" -ForegroundColor Yellow
        Write-Host "    Possible causes:" -ForegroundColor Yellow
        Write-Host "      - Server is stuck compiling" -ForegroundColor Gray
        Write-Host "      - There's a JavaScript error preventing startup" -ForegroundColor Gray
        Write-Host "      - React app failed to build" -ForegroundColor Gray
    }
}

Write-Host ""

# Check for common issues
Write-Host "[5] Recommendations..." -ForegroundColor Yellow
Write-Host "  1. Stop all servers (Ctrl+C in terminal or kill processes)" -ForegroundColor Cyan
Write-Host "  2. Clear cache: npm cache clean --force" -ForegroundColor Cyan
Write-Host "  3. Delete node_modules and reinstall: npm install" -ForegroundColor Cyan
Write-Host "  4. Restart servers: npm run start:all" -ForegroundColor Cyan
Write-Host "  5. Check browser console for JavaScript errors" -ForegroundColor Cyan
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
