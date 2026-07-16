Write-Host "=== Iniciando Batalla Naval ===" -ForegroundColor Cyan

# 1. Actualizar la IP en .env.local
& "$PSScriptRoot\update-ip.ps1"

# 2. Levantar el backend en una ventana nueva
Start-Process powershell -ArgumentList "-NoExit", "-Command", `
    "cd `"$PSScriptRoot\backend`"; python -m uvicorn main:app --host 0.0.0.0 --port 8000"

# 3. Esperar a que el backend arranque
Start-Sleep -Seconds 3

# 4. Levantar el frontend en otra ventana nueva
Start-Process powershell -ArgumentList "-NoExit", "-Command", `
    "cd `"$PSScriptRoot\frontend`"; npm run dev"

Write-Host "Backend y frontend iniciados en ventanas separadas." -ForegroundColor Green
