#!/usr/bin/env sh
set -eu
nmap -sV -p 8080,8443,3000,5432,6379,3306 localhost
