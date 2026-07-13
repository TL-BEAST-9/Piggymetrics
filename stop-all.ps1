Write-Host "Stopping all PiggyMetrics background Java processes..." -ForegroundColor Red

# Find all Java processes that have piggymetrics in their launch path/command-line and stop them
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*piggymetrics*" -and $_.Name -eq "java.exe" } | ForEach-Object {
    Write-Host "Killing process ID: $($_.ProcessId) ($($_.CommandLine))" -ForegroundColor DarkRed
    Stop-Process -Id $_.ProcessId -Force
}

# Stop Docker container
Write-Host "Shutting down database..." -ForegroundColor Yellow
docker-compose down

Write-Host "All services stopped!" -ForegroundColor Green
