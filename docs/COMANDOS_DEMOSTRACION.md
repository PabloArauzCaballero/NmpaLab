# Comandos de demostración

Todos los comandos de Nmap de este documento apuntan exclusivamente a `localhost`.

## Verificar herramientas

```powershell
docker --version
docker compose version
nmap --version
```

## Modo seguro

```powershell
.\scripts\start-secure.ps1
docker compose ps
curl.exe -k https://localhost:8443/api/health
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost
```

## Cabeceras HTTP

```powershell
curl.exe -k -I https://localhost:8443/api/health
```

## Estado interno

```powershell
curl.exe -k https://localhost:8443/api/infrastructure/status
```

## DTO válido

```powershell
curl.exe -k -X POST https://localhost:8443/api/demo/echo `
  -H "Content-Type: application/json" `
  -d '{"message":"Hola desde el laboratorio"}'
```

## DTO inválido

```powershell
curl.exe -k -X POST https://localhost:8443/api/demo/echo `
  -H "Content-Type: application/json" `
  -d '{"message":"Hola","admin":true}'
```

## Modo inseguro didáctico

```powershell
.\scripts\start-insecure.ps1
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost
```

## Guardar resultados

```powershell
New-Item -ItemType Directory -Force resultados
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost -oA resultados\escaneo-local
```

## Ver logs

```powershell
docker compose logs -f nginx
docker compose logs -f api
docker compose logs postgres
docker compose logs redis
```

## Detener

```powershell
.\scripts\stop-lab.ps1
```
