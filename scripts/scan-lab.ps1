$ErrorActionPreference = 'Stop'
$ports = '8080,8443,3000,5432,6379,3306'
Write-Host "Escaneando únicamente localhost en los puertos $ports" -ForegroundColor Cyan
nmap -sV -p $ports localhost
