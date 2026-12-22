# ASTA v1.0 — Bot de entretenimento para WhatsApp

Bot em Node.js com Baileys, preparado para Termux (Android), Linux/VPS e Windows.

## Instalação no Termux (Android)

```bash
pkg update -y && pkg upgrade -y
pkg install nodejs-lts git -y
git clone https://github.com/K4znox-Dev/asta-v1.0.git
cd asta-v1.0
npm install
cp .env.example .env
nano .env
npm start
```

Na primeira inicialização, escolha o método de conexão:
- `1` — QR Code: escaneie em WhatsApp > Aparelhos conectados.
- `2` — Código de pareamento: informe o telefone com DDI e DDD, somente números (ex.: `5511999999999`), e digite o código de 8 dígitos exibido em WhatsApp > Aparelhos conectados > Conectar aparelho > Conectar com número de telefone.

Para não escolher a cada início, configure `CONNECTION_METHOD=qr` ou `CONNECTION_METHOD=code` no `.env`. Se usar `code`, preencha `PHONE_NUMBER`.

## Instalação rápida no Termux

Se já estiver dentro da pasta do projeto, execute `bash install-termux.sh`, depois `npm install`, configure `.env` e execute `npm start`.

## Windows / Linux

Requer Node.js 20 ou superior. Na pasta do projeto: `npm install`, copie `.env.example` para `.env`, configure `OWNER_NUMBER` e execute `npm start`.

## Recursos incluídos

- Conexão por QR Code ou código de pareamento.
- Sessão persistente na pasta `session`.
- Menu ilustrado e catálogo de mais de 2.100 entradas de comandos.
- Jogos, perguntas, desafios, perfil, XP, moedas, recompensa diária e ranking.
- Comandos de administração de grupo e prefixo configurável.
- Banco de dados JSON local.

**Sobre os 2.100 comandos:** são entradas temáticas executáveis que disparam dinâmicas/perguntas por categoria; não são 2.100 módulos complexos independentes.

## Verificação

```bash
npm run check
```

## Segurança

Não compartilhe a pasta `session`: ela contém credenciais da sua conta. Use somente em grupos onde tenha autorização. Baileys é uma integração não oficial e pode exigir atualizações quando o WhatsApp mudar.
