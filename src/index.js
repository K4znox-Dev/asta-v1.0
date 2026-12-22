import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage } from '@whiskeysockets/baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import fs from 'node:fs';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { db, saveDB, groupData, userData } from './store.js';
import { execute, commandCount, isAdminOnly, isKnown } from './commands.js';

const PREFIX_DEFAULT=process.env.PREFIX||'!';
const BOT_NAME=process.env.BOT_NAME||'ASTA v1.0';
const OWNER=(process.env.OWNER_NUMBER||'').replace(/\D/g,'');
const logger=pino({level:'silent'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function chooseConnectionMethod() {
  let method=(process.env.CONNECTION_METHOD||'').trim().toLowerCase();
  let phone=(process.env.PHONE_NUMBER||'').replace(/\D/g,'');
  if (!['qr','code'].includes(method)) {
    const rl=readline.createInterface({input,output});
    console.log('\n🔥 ASTA v1.0 — MÉTODO DE CONEXÃO');
    console.log('1. QR Code');
    console.log('2. Código de pareamento (8 dígitos)');
    const answer=(await rl.question('Escolha [1/2]: ')).trim();
    method=answer==='2'?'code':'qr';
    if(method==='code'&&!phone) phone=(await rl.question('Digite seu número com DDI e DDD (somente números): ')).replace(/\D/g,'');
    rl.close();
  }
  if(method==='code' && (!/^\d{10,15}$/.test(phone))) {
    throw new Error('Número inválido. Use o formato internacional, somente números. Ex.: 5511999999999');
  }
  return {method,phone};
}

async function start(connectionChoice) {
  const {state,saveCreds}=await useMultiFileAuthState('session');
  const {version}=await fetchLatestBaileysVersion();
  const sock=makeWASocket({version,logger,printQRInTerminal:false,auth:state,browser:['ASTA v1.0','Chrome','1.0.0'],markOnlineOnConnect:false,syncFullHistory:false});
  sock.ev.on('creds.update',saveCreds);
  if(connectionChoice.method==='code' && !state.creds.registered) {
    try {
      await sleep(1200);
      const pairingCode=await sock.requestPairingCode(connectionChoice.phone);
      console.log(`\n🔐 CÓDIGO DE PAREAMENTO ASTA: ${pairingCode}\n`);
      console.log('No WhatsApp: Aparelhos conectados > Conectar aparelho > Conectar com número de telefone.');
    } catch(err) {
      console.error('Não foi possível gerar o código de pareamento:',err?.message||err);
      console.log('Tente novamente usando QR Code ou confira o número com DDI e DDD.');
    }
  }
  sock.ev.on('connection.update',({connection,lastDisconnect,qr})=>{
    if(qr){console.log('\n♣️ Escaneie o QR Code abaixo com o WhatsApp:\n');qrcode.generate(qr,{small:true});}
    if(connection==='open')console.log(`\n🔥 ${BOT_NAME} conectado! Catálogo: ${commandCount} comandos.\n`);
    if(connection==='close'){const code=lastDisconnect?.error?.output?.statusCode;if(code!==DisconnectReason.loggedOut){console.log('Conexão encerrada. Reconectando...');setTimeout(()=>start(connectionChoice),2500);}else console.log('Sessão encerrada. Apague a pasta session para conectar novamente.');}
  });
  sock.ev.on('messages.upsert',async ({messages,type})=>{
    if(type!=='notify')return;
    for(const msg of messages){
      try{
        if(!msg.message||msg.key.fromMe)continue;
        const jid=msg.key.remoteJid; if(!jid||jid==='status@broadcast')continue;
        const isGroup=jid.endsWith('@g.us');
        const sender=msg.key.participant||msg.key.remoteJid;
        const text=(msg.message.conversation||msg.message.extendedTextMessage?.text||msg.message.imageMessage?.caption||msg.message.videoMessage?.caption||'').trim();
        if(!text)return;
        const group=isGroup?groupData(jid):{};
        const prefix=group.prefix||PREFIX_DEFAULT;
        const u=userData(sender);u.messages++;u.xp+=1;
        if(!text.startsWith(prefix)){if(u.messages%20===0)saveDB();continue;}
        const parts=text.slice(prefix.length).trim().split(/\s+/);const name=(parts.shift()||'').toLowerCase();const args=parts;
        if(!name)continue;
        const metadata=isGroup?await sock.groupMetadata(jid):null;
        const admins=metadata?.participants?.filter(p=>p.admin).map(p=>p.id)||[];
        const isAdmin=admins.includes(sender);
        const isOwner=Boolean(OWNER)&&sender.split('@')[0].replace(/\D/g,'')===OWNER;
        if(isAdminOnly(name)&&(!isGroup||(!isAdmin&&!isOwner))){await sock.sendMessage(jid,{text:'⛔ Esse comando só pode ser usado por administradores do grupo.'},{quoted:msg});continue;}
        const mentioned=msg.message.extendedTextMessage?.contextInfo?.mentionedJid||[];
        const target=mentioned[0]||msg.message.extendedTextMessage?.contextInfo?.participant;
        if(name==='menu'){
          const image=fs.readFileSync('assets/asta-menu.webp');
          await sock.sendMessage(jid,{image,caption:`🔥 *ASTA v1.0*\n♣️ ${commandCount} comandos no catálogo\n\nPrefixo: *${prefix}*\nUse *${prefix}ajuda* para ver comandos principais.\nUse *${prefix}buscar anime* para pesquisar.`},{quoted:msg});continue;
        }
        if(name==='prefixo'){
          if(!isGroup||(!isAdmin&&!isOwner)){await sock.sendMessage(jid,{text:'Somente administradores podem alterar o prefixo.'});continue;}
          const next=args[0];if(!next||next.length>3){await sock.sendMessage(jid,{text:`Uso: ${prefix}prefixo ?`});continue;}
          group.prefix=next;saveDB();await sock.sendMessage(jid,{text:`✅ Prefixo deste grupo alterado para *${next}*`});continue;
        }
        const ok=await execute(name,{sock,jid,args,prefix,sender,mention:target?`@${target.split('@')[0]}`:null,target,metadata,isAdmin,isOwner});
        if(!ok)await sock.sendMessage(jid,{text:`Não conheço esse comando. Use *${prefix}menu* ou *${prefix}buscar ${name}*.`},{quoted:msg});
        saveDB();
      }catch(err){console.error('Erro ao processar mensagem:',err?.message||err);}
    }
  });
}
chooseConnectionMethod().then(start).catch(err=>{console.error('Falha ao iniciar ASTA:',err?.message||err);process.exit(1);});
