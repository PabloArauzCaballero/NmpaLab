$ErrorActionPreference = 'Stop'
Write-Host 'Iniciando arquitectura INSEGURA SOLO PARA EL LABORATORIO LOCAL...' -ForegroundColor Yellow
docker compose -f compose.yaml -f compose.insecure.yaml down --remove-orphans
docker compose -f compose.yaml -f compose.insecure.yaml up -d --build
Write-Host 'Escaneo sugerido: nmap -sV -p 8080,8443,3000,5432,6379 localhost' -ForegroundColor Cyan
