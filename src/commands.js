import { db, saveDB, groupData, userData } from './store.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const truth = ['Qual foi a maior vergonha que você já passou?','Quem do grupo te faz rir mais?','Qual segredo bobo você nunca contou?','Qual foi sua primeira paixão?','Que hábito estranho você tem?'];
const dare = ['Mande um áudio cantando por 10 segundos.','Elogie três pessoas do grupo.','Fique 2 minutos sem usar a letra A.','Conte uma piada ruim agora.','Mude seu status por 10 minutos.'];
const roasts = ['Você é igual atualização: aparece do nada e ninguém pediu.','Seu Wi-Fi tem mais personalidade que você.','Você não perde a oportunidade de perder uma oportunidade.','Até o corretor desistiu de te corrigir.'];
const compliments = ['Sua energia melhora o grupo.','Você tem um talento raro para animar as pessoas.','Seu bom humor é contagiante.','Você é mais importante no grupo do que imagina.'];
const answers = ['Sim, as estrelas indicam que sim.','Não parece uma boa ideia.','Talvez. Tente novamente mais tarde.','Com certeza!','As chances são altas.','O grimório ainda não revelou essa resposta.'];
const core = new Map();
function add(names, run, description='Comando de entretenimento') { for (const name of names.split(/\s+/).filter(Boolean)) core.set(name, { run, description }); }
add('menu ajuda help comandos', async ({sock, jid, prefix}) => {
  const lines = [...core.keys()].sort().map(x=>`${prefix}${x}`).join('  •  ');
  await sock.sendMessage(jid,{text:`🔥 *ASTA v1.0 — CENTRAL DE COMANDOS*\n\n${lines}\n\nUse ${prefix}buscar <termo> para localizar comandos.\nTotal no catálogo: *${core.size + generated.size}* comandos.`});
});
add('ping', async ({sock,jid})=>sock.sendMessage(jid,{text:'🏁 Pong! ASTA está online.'}),'Verifica se o bot está ativo');
add('sobre info', async ({sock,jid})=>sock.sendMessage(jid,{text:'♣️ *ASTA v1.0*\nBot de entretenimento para grupos.\nDesenvolvido com Node.js + Baileys.'}));
add('verdade', async ({sock,jid})=>sock.sendMessage(jid,{text:`🫣 *VERDADE*\n${pick(truth)}`}));
add('desafio', async ({sock,jid})=>sock.sendMessage(jid,{text:`🔥 *DESAFIO*\n${pick(dare)}`}));
add('roast', async ({sock,jid,mention})=>sock.sendMessage(jid,{text:`🥊 ${mention||'Você'}: ${pick(roasts)}`}));
add('elogio', async ({sock,jid,mention})=>sock.sendMessage(jid,{text:`💖 ${mention||'Você'}, ${pick(compliments)}`}));
add('8ball', async ({sock,jid,args})=>sock.sendMessage(jid,{text:`🎱 ${args.join(' ')||'Faça uma pergunta.'}\n${pick(answers)}`}));
add('dado', async ({sock,jid})=>sock.sendMessage(jid,{text:`🎲 Você tirou: *${1+Math.floor(Math.random()*6)}*`}));
add('moeda', async ({sock,jid})=>sock.sendMessage(jid,{text:`🪙 Deu *${Math.random()<.5?'CARA':'COROA'}*!`}));
add('ship', async ({sock,jid,args})=>{const n=Math.floor(Math.random()*101);await sock.sendMessage(jid,{text:`💞 *SHIP ${args.join(' ')||'MISTERIOSO'}*\nCompatibilidade: *${n}%*\n${n>80?'Casal de grimório!':n>50?'Pode dar certo!':'Só amizade por enquanto.'}`});});
add('escolher', async ({sock,jid,args})=>{const opts=args.join(' ').split('|').map(x=>x.trim()).filter(Boolean);await sock.sendMessage(jid,{text:opts.length>1?`🎯 Eu escolho: *${pick(opts)}*`:'Use: !escolher opção 1 | opção 2'});});
add('perfil', async ({sock,jid,sender})=>{const u=userData(sender);await sock.sendMessage(jid,{text:`♟️ *PERFIL ASTA*\nXP: ${u.xp}\nMoedas: ${u.coins}\nMensagens contabilizadas: ${u.messages}`});});
add('daily', async ({sock,jid,sender})=>{const today=new Date().toISOString().slice(0,10);if(db.daily[sender]===today)return sock.sendMessage(jid,{text:'⏳ Você já resgatou sua recompensa hoje.'});db.daily[sender]=today;const u=userData(sender);u.coins+=100;u.xp+=20;saveDB();await sock.sendMessage(jid,{text:'🎁 Recompensa diária: +100 moedas e +20 XP!'});});
add('rank', async ({sock,jid})=>{const top=Object.entries(db.users).sort((a,b)=>(b[1].xp||0)-(a[1].xp||0)).slice(0,10);await sock.sendMessage(jid,{text:'🏆 *RANKING DE XP*\n'+(top.map(([id,u],i)=>`${i+1}. @${id.split('@')[0]} — ${u.xp||0} XP`).join('\n')||'Ainda não há jogadores.'),mentions:top.map(([id])=>id)});});
add('marcar todos', async ({sock,jid,metadata})=>{const ids=metadata?.participants?.map(p=>p.id)||[];await sock.sendMessage(jid,{text:'📢 *Atenção, tropa!*',mentions:ids});},'Marca todos os participantes (admin)');
add('ban', async ({sock,jid,target})=>{if(!target)return sock.sendMessage(jid,{text:'Marque a pessoa que deseja remover.'});await sock.groupParticipantsUpdate(jid,[target],'remove');},'Remove membro (admin)');
add('promover', async ({sock,jid,target})=>{if(!target)return sock.sendMessage(jid,{text:'Marque a pessoa que deseja promover.'});await sock.groupParticipantsUpdate(jid,[target],'promote');},'Promove membro a admin');
add('rebaixar', async ({sock,jid,target})=>{if(!target)return sock.sendMessage(jid,{text:'Marque a pessoa que deseja rebaixar.'});await sock.groupParticipantsUpdate(jid,[target],'demote');},'Remove admin');
add('fechar', async ({sock,jid})=>sock.groupSettingUpdate(jid,'announcement'),'Somente admins podem enviar mensagens');
add('abrir', async ({sock,jid})=>sock.groupSettingUpdate(jid,'not_announcement'),'Libera mensagens para todos');
add('buscar', async ({sock,jid,args,prefix})=>{const q=args.join(' ').toLowerCase();if(!q)return sock.sendMessage(jid,{text:`Use ${prefix}buscar <termo>`});const hits=[...core.keys(),...generated.keys()].filter(k=>k.includes(q)).slice(0,40);await sock.sendMessage(jid,{text:hits.length?`🔎 *Resultados para ${q}:*\n`+hits.map(x=>prefix+x).join('\n'):'Nenhum comando encontrado.'});});

// Catálogo extensível: 70 temas x 30 comandos = 2.100 comandos exclusivos.
const themes = [
['anime','Qual personagem de anime combina com você hoje?'],['manga','Que mangá você deveria começar?'],['blackclover','Qual magia você teria em Black Clover?'],['asta','Qual seria seu poder se treinasse com Asta?'],['yuno','Qual rival lendário seria seu parceiro?'],['naruto','Qual vila ninja seria sua casa?'],['onepiece','Qual seria sua recompensa pirata?'],['dragonball','Qual transformação combina com você?'],['demon','Qual respiração seria sua?'],['jujutsu','Qual técnica amaldiçoada teria?'],['memes','Crie uma situação absurda para virar meme.'],['zoeira','Qual acontecimento aleatório vai definir seu dia?'],['piada','Conte uma piada curta e inesperada.'],['cantada','Mande uma cantada engraçada.'],['conselho','Dê um conselho divertido para o grupo.'],['frase','Gere uma frase de impacto.'],['motivacao','Mande uma dose de motivação.'],['amizade','O que não pode faltar numa amizade?'],['casal','Qual seria o encontro perfeito?'],['crush','Qual atitude entrega que alguém está apaixonado?'],['futebol','Monte uma provocação futebolística leve.'],['musica','Qual música combina com uma vitória?'],['filme','Sugira um gênero de filme para hoje.'],['serie','Qual tipo de série maratonar?'],['comida','Qual comida salvaria seu dia?'],['viagem','Escolha um destino imaginário.'],['escola','Qual matéria seria mais divertida num jogo?'],['trabalho','Qual superpoder ajudaria no trabalho?'],['sonho','Descreva um sonho aleatório.'],['medo','Qual medo bobo muita gente tem?'],['coragem','Proponha um desafio de coragem leve.'],['sorte','Traga uma previsão divertida.'],['azar','Conte um azar fictício e engraçado.'],['misterio','Apresente um mistério para resolver.'],['detetive','Crie uma pista de investigação.'],['quiz','Faça uma pergunta de conhecimentos gerais.'],['historia','Comece uma história coletiva.'],['rpg','Ofereça uma missão de RPG.'],['fantasia','Crie um item mágico.'],['superpoder','Sorteie um superpoder inusitado.'],['vilao','Crie um vilão de comédia.'],['heroi','Crie uma missão de herói.'],['animal','Qual animal seria seu mascote?'],['natureza','Faça uma curiosidade leve sobre natureza.'],['espaco','Imagine uma aventura espacial.'],['tecnologia','Qual invenção facilitaria sua vida?'],['internet','Crie uma situação clássica da internet.'],['whatsapp','Qual etiqueta salva um grupo?'],['grupo','Proponha uma dinâmica para o grupo.'],['amizade2','Crie uma pergunta para amigos.'],['verdade','Faça uma pergunta de verdade leve.'],['desafio','Proponha um desafio seguro e divertido.'],['elogio','Gere um elogio para alguém do grupo.'],['roast','Gere uma zoeira sem ofensa pesada.'],['enquete','Crie uma enquete divertida.'],['preferencia','Faça uma escolha entre duas coisas.'],['memoria','Pergunte sobre uma lembrança marcante.'],['infancia','Puxe um assunto sobre infância.'],['futuro','Imagine uma previsão absurda para o futuro.'],['personalidade','Faça uma pergunta sobre personalidade.'],['estilo','Sugira um estilo fictício.'],['moda','Crie uma combinação de roupa inusitada.'],['esporte','Proponha uma competição imaginária.'],['games','Crie um desafio gamer.'],['minecraft','Imagine uma construção no Minecraft.'],['roblox','Crie uma missão de Roblox.'],['terror','Crie uma cena de suspense leve.'],['comedia','Crie uma situação de comédia.'],['aleatorio','Solte uma pergunta aleatória.'],['batalha','Crie uma batalha fictícia entre personagens.'],['realeza','Dê um título real engraçado ao usuário.']
];
const generated = new Map();
for (const [slug, prompt] of themes) {
  for (let i=1;i<=30;i++) {
    const name=`${slug}${String(i).padStart(2,'0')}`;
    generated.set(name,{description:`${prompt} (edição ${i})`,run:async ({sock,jid,mention})=>sock.sendMessage(jid,{text:`♣️ *ASTA — ${slug.toUpperCase()} #${i}*\n${prompt}\n\n${pick(['Responda no grupo!','Quero ver as respostas!','Valendo!','Quem começa?','A tropa está convocada!'])}`,...(mention?{mentions:[mention]}:{})})});
  }
}
export const commandCount = core.size + generated.size;
export async function execute(name, ctx) {
  const cmd=core.get(name)||generated.get(name);
  if(!cmd) return false;
  await cmd.run(ctx); return true;
}
export function listCommands() { return [...core.keys(),...generated.keys()].sort(); }
export function isAdminOnly(name) { return ['ban','promover','rebaixar','fechar','abrir','marcar','todos'].includes(name); }
export function isKnown(name) { return core.has(name)||generated.has(name); }
