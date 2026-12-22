#!/data/data/com.termux/files/usr/bin/bash
set -e
cd "$(dirname "$0")"
if [ ! -f .env ]; then cp .env.example .env; echo "Arquivo .env criado. Edite-o com: nano .env"; fi
if [ ! -d node_modules ]; then echo "Dependências ausentes. Execute: npm install"; exit 1; fi
npm start
