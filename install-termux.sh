#!/data/data/com.termux/files/usr/bin/bash
set -e
echo "🔥 Instalando requisitos do ASTA v1.0 no Termux..."
pkg update -y
pkg upgrade -y
pkg install -y nodejs-lts git
node --version
npm --version
echo "\n✅ Requisitos instalados."
echo "Agora execute: npm install"
