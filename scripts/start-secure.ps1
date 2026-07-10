$ErrorActionPreference = 'Stop'
Write-Host 'Iniciando arquitectura SEGURA...' -ForegroundColor Green
docker compose down --remove-orphans
docker compose up -d --build
Write-Host 'Listo: http://localhost:8080 y https://localhost:8443' -ForegroundColor Cyan
Write-Host 'Escaneo sugerido: nmap -sV -p 8080,8443,3000,5432,6379 localhost'
