$ErrorActionPreference = 'Stop'
docker compose -f compose.yaml -f compose.insecure.yaml down --remove-orphans
Write-Host 'Laboratorio detenido.' -ForegroundColor Green
