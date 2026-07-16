$Port = 8000
$EnvPath = Join-Path $PSScriptRoot "frontend\.env.local"

Write-Host "Buscando IP LAN activa..." -ForegroundColor Cyan

$candidates = Get-NetIPAddress -AddressFamily IPv4 |
    Where-Object {
        $_.IPAddress -notlike "127.*" -and
        $_.IPAddress -notlike "169.254.*" -and
        $_.InterfaceAlias -notmatch "Loopback|vEthernet|VirtualBox|VMware|Hyper-V"
    }

if (-not $candidates) {
    Write-Host "No se encontro una IP LAN valida. Usando localhost como respaldo." -ForegroundColor Yellow
    $ip = "localhost"
} else {
    $preferred = $candidates | Where-Object { $_.InterfaceAlias -match "Wi-Fi|Ethernet|WLAN" } | Select-Object -First 1
    if ($preferred) {
        $ip = $preferred.IPAddress
    } else {
        $ip = $candidates[0].IPAddress
    }
}

$apiUrl = "http://${ip}:${Port}"
$wsUrl  = "ws://${ip}:${Port}"

$content = "NEXT_PUBLIC_API_URL=$apiUrl`nNEXT_PUBLIC_WS_URL=$wsUrl`n"

Set-Content -Path $EnvPath -Value $content -Encoding UTF8

Write-Host "`n.env.local actualizado en: $EnvPath" -ForegroundColor Green
Write-Host "   NEXT_PUBLIC_API_URL=$apiUrl"
Write-Host "   NEXT_PUBLIC_WS_URL=$wsUrl`n"
