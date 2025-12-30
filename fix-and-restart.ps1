# Script to fix and restart the development servers
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Happy MPM - Fix and Restart Servers" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Kill existing processes on ports 3000 and 3001
Write-Host "[1] Stopping existing servers..." -ForegroundColor Yellow
$ports = @(3000, 3001)
foreach ($port in $ports) {
    $connections = netstat -ano | findstr ":$port" | findstr "LISTENING"
    if ($connections) {
        foreach ($line in $connections) {
            $parts = $line -split '\s+'
            $pid = $parts[-1]
            if ($pid -and $pid -match '^\d+$') {
                Write-Host "  Killing process $pid on port $port..." -ForegroundColor Gray
                try {
                    Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                    Write-Host "    OK Process $pid stopped" -ForegroundColor Green
                } catch {
                    Write-Host "    WARNING Could not stop process $pid" -ForegroundColor Yellow
                }
            }
        }
    }
}
Start-Sleep -Seconds 2

Write-Host ""

# Step 2: Check if node_modules exists
Write-Host "[2] Checking dependencies..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    Write-Host "  X node_modules not found. Installing dependencies..." -ForegroundColor Red
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  X npm install failed!" -ForegroundColor Red
        exit 1
    }
    Write-Host "  OK Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "  OK node_modules exists" -ForegroundColor Green
}

Write-Host ""

# Step 3: Clear npm cache (optional but recommended)
Write-Host "[3] Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force | Out-Null
Write-Host "  OK Cache cleared" -ForegroundColor Green

Write-Host ""

# Step 4: Start servers
Write-Host "[4] Starting development servers..." -ForegroundColor Yellow
Write-Host "  Frontend (Public): http://localhost:3000" -ForegroundColor Green
Write-Host "  Backend  (Admin):  http://localhost:3001" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Press Ctrl+C to stop all servers" -ForegroundColor DarkGray
Write-Host ""

# Start servers using npm script
npm run start:all
