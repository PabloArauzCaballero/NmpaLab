#!/usr/bin/env sh
set -eu
echo "Iniciando arquitectura SEGURA..."
docker compose down --remove-orphans
docker compose up -d --build
echo "Escaneo: nmap -sV -p 8080,8443,3000,5432,6379 localhost"
