# Nmap + NestJS Security Lab

Laboratorio **local, educativo y autorizado** para explicar desde cero:

- qué son una IP, un puerto y un servicio;
- cómo Nmap descubre puertos y trata de identificar servicios;
- qué significan `open`, `closed` y `filtered`;
- cómo funciona una arquitectura web con Nginx, NestJS, PostgreSQL y Redis;
- por qué publicar menos servicios reduce la superficie de ataque;
- cómo comparar una arquitectura segura con una configuración deliberadamente insegura.

> Este proyecto no contiene exploits ni una aplicación vulnerable. El modo “inseguro” únicamente publica más puertos en `localhost` para que puedas observarlos con Nmap. Úsalo solo en tu propia computadora o en un entorno donde tengas autorización explícita.

## Inicio rápido en Windows

Requisitos:

1. Docker Desktop con Docker Compose.
2. Nmap instalado.
3. PowerShell.

### 1. Arquitectura segura

```powershell
cd nmap-nest-lab
.\scripts\start-secure.ps1
```

Abre:

- `http://localhost:8080`
- `https://localhost:8443/api/health`
- `https://localhost:8443/docs`

El certificado HTTPS es autofirmado y exclusivo para el laboratorio, por lo que el navegador mostrará una advertencia.

Escanea únicamente el laboratorio local:

```powershell
.\scripts\scan-lab.ps1
```

Resultado conceptual esperado:

- `8080/tcp`: abierto, Nginx HTTP.
- `8443/tcp`: abierto, Nginx HTTPS.
- `3000/tcp`: cerrado desde el host.
- `5432/tcp`: cerrado desde el host.
- `6379/tcp`: cerrado desde el host.
- `3306/tcp`: cerrado; no hay MySQL en el laboratorio.

### 2. Arquitectura insegura de demostración

```powershell
.\scripts\start-insecure.ps1
.\scripts\scan-lab.ps1
```

Ahora Nmap también debería observar los puertos `3000`, `5432` y `6379` como accesibles desde el host.

### 3. Detener el laboratorio

```powershell
.\scripts\stop-lab.ps1
```

## Ejecutar NestJS sin Docker

```bash
npm install
copy .env.example .env
npm run start:dev
```

La API arrancará aunque PostgreSQL y Redis no estén disponibles. En ese caso, `/api/infrastructure/status` informará que esos servicios están `down`.

## Verificación realizada

El proyecto incluye:

```bash
npm run verify
```

Ese comando ejecuta:

- compilación TypeScript/NestJS;
- pruebas unitarias;
- pruebas end-to-end de las rutas principales.

## Documentos incluidos

- [`docs/GUIA_COMPLETA_NMAP_Y_SEGURIDAD_WEB.md`](docs/GUIA_COMPLETA_NMAP_Y_SEGURIDAD_WEB.md)
- [`docs/GUION_VIDEO_NMAP.md`](docs/GUION_VIDEO_NMAP.md)
- [`docs/COMANDOS_DEMOSTRACION.md`](docs/COMANDOS_DEMOSTRACION.md)
