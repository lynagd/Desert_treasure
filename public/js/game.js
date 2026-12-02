const RT=window.claude;const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const B="px-4 py-2.5 rounded-xl font-semibold bg-amber-500 hover:bg-amber-400 active:scale-95 transition text-stone-950 shadow-lg shadow-amber-900/30 disabled:opacity-40 disabled:pointer-events-none";
const B2="px-4 py-2.5 rounded-xl font-semibold bg-stone-800 hover:bg-stone-700 active:scale-95 transition border border-stone-600";
const C="pop rounded-2xl bg-stone-900/80 border border-amber-900/40 p-5 shadow-xl mb-4";
const I="w-full rounded-xl bg-stone-800 border border-stone-700 focus:border-amber-500 outline-none px-4 py-2.5 placeholder-stone-500";
const AVS=["🐪","🦊","🦅","🐍","🦂","🌵","🔮","🗡️","🪶","👑","🦉","🐺"];
const WORDS=["silence","ombre","secret","noir"];
const QS={silence:"Si le silence avait une couleur, ce serait laquelle ?",ombre:"Si la nuit avait une odeur, ce serait laquelle ?",secret:"Où se cache un secret quand personne ne le cherche ?",noir:"Que voit-on quand on ferme les yeux dans le désert ?"};
const ROLES={
detective:["🕵️","Détective","Tu connais le <b>chemin sûr : 3 pas</b> (info secrète). <b>Une fois par tour</b>, tu annonces un nombre de pas : vrai (3) ou faux (5). Faveurs : suivi, tu gagnes +2 pièces (vérité) ou +4 (mensonge) ; ignoré en mentant : −1. Le groupe est libre de te croire ou non."],
poete:["🪶","Poète","Tu ouvres la discussion en posant <b>la question du tour</b>, choisie selon ton mot secret. Faveur : tu parles en premier et tu guides les réponses sans te trahir."],
citoyen:["👤","Citoyen","Ton mot <b>n’a aucun rapport</b> avec celui des autres, mais tu ne le sais pas. Imite leur style pour ne pas être repéré. Tu gagnes +3 pièces si le groupe se trompe de cible."],
stratege:["♟️","Stratège","Ton vote compte <b>double</b>. Tu connais le mot secret. Aide le groupe à démasquer le citoyen… ou manipule-le."],
joueur:["🐪","Voyageur","Tu connais le mot secret. Parle sans l’écrire, démasque le citoyen et décide si tu crois le détective."]};
const CONC={
roles:["Jeu, joueurs, stratégie, gain, information incomplète","Un <b>jeu</b> = des règles. Les <b>joueurs</b> décident. Une <b>stratégie</b> est ton plan (parler, voter, croire ou non). Le <b>gain</b> = pièces et pas. L’<b>information est incomplète</b> : tu ne vois pas les rôles des autres."],
talk:["Dominance","Imiter le style du groupe <b>domine</b> « rester vague » ou « hors sujet » pour le citoyen : c’est meilleur <b>dans tous les cas</b> (dominance stricte). Si c’est seulement égal parfois, la dominance est <b>faible</b>. On élimine les stratégies dominées."],
vote:["Équilibre de Nash pur","Le vote est <b>simultané</b>. Si tous votent la même personne, personne n’a intérêt à changer seul : c’est un <b>équilibre de Nash pur</b>. Un <b>point focal</b> (la réponse la plus bizarre) aide à choisir le même."],
det:["Meilleure réponse, somme non nulle, Nash mixte","Le groupe suit si le détective dit vrai, ignore s’il ment ; le détective ment si on le suit, dit vrai si on l’ignore. On tourne en rond : <b>aucun Nash pur</b>. Solution : le <b>Nash mixte</b> (vrai 1 fois sur 2, suivre 1 fois sur 3)."]};
const learn=k=>`<div class="mt-4 rounded-xl border-l-4 border-amber-500 bg-amber-500/10 p-3 text-sm"><b class="block text-amber-300">📖 Tu viens de découvrir : ${CONC[k][0]}</b>${CONC[k][1]}</div>`;

let db,uid,me=null,P={},F={},INV=null,tab="play",code=null,room=null,players={},msgs=[],acts=[],lastKey="",busy=false,resolving=-1,sel={t:null,f:null},opened=false,saved=false,hide=0;
const isHost=()=>room&&room.host===uid;
const myRole=()=>room?.roles?.[uid];
const ids=()=>Object.keys(players);
const av=i=>players[i]?.av||P[i]?.av||"🐪";
const nm=i=>esc(players[i]?.name||P[i]?.name||"?");
const chip=i=>`<span class="inline-flex items-center gap-1.5 bg-stone-800 border border-stone-700 rounded-full pl-1 pr-3 py-1"><span class="text-xl">${av(i)}</span>${nm(i)}</span>`;
function toast(t,btn){const e=$("toast");e.innerHTML=`<div class="pop pointer-events-auto bg-amber-500 text-stone-950 rounded-2xl px-5 py-3 shadow-2xl font-semibold flex gap-3 items-center">${t}${btn||""}</div>`;if(!btn)setTimeout(()=>e.innerHTML="",3000)}

function topbar(){
  let h=`<div class="max-w-3xl mx-auto px-4 py-2.5 flex items-center gap-3"><span class="text-2xl">🏜️</span><b class="text-amber-300 tracking-wide">Le Trésor du Désert</b><span class="flex-1"></span>`;
  if(room&&code){h+=`<span class="text-xs bg-stone-800 rounded-full px-3 py-1">Chambre <b>${code}</b></span>`;
    if(room.phase!=="lobby")h+=`<span class="text-xs bg-stone-800 rounded-full px-3 py-1">Tour ${room.round}/5 · 👣 ${room.remaining} · 🪙 ${room.coins?.[uid]||0}</span>`}
  if(me)h+=`<span class="text-2xl bg-stone-800 rounded-full w-10 h-10 grid place-items-center">${me.av}</span>`;
  h+=`<button class="text-sm underline text-amber-300" onclick="lex()">Lexique</button></div>`;$("top").innerHTML=h;
}
function lex(){toast("<span>Stratégie : plan de choix · Dominance : meilleure dans tous les cas · Nash : personne ne change seul · Mixte : hasard calculé · Pareto : on n’améliore pas l’un sans nuire à l’autre</span>",`<button class="underline" onclick="$('toast').innerHTML=''">OK</button>`)}

async function boot(){
  topbar();const user=await RT.use("user");db=await RT.use("db");
  if(!db||!user){$("app").innerHTML=`<div class="${C}">Connecte-toi et ouvre le lien d’invitation pour jouer.</div>`;return}
  uid=await user.id();
  db.collection("profiles").onSnapshot(s=>{P={};s.docs.forEach(d=>P[d.id]=d.data());me=P[uid]||null;route()});
  db.collection("friends").onSnapshot(s=>{F={};s.docs.forEach(d=>F[d.id]=d.data().ids||[]);route()});
  db.doc("invites/"+uid).onSnapshot(s=>{INV=s.exists?s.data():null;if(INV&&Date.now()-INV.t<120000&&!code)toast(`${esc(INV.name)} t’invite !`,`<button class="${B2} !py-1 !text-stone-100" onclick="joinCode('${esc(INV.code)}')">Rejoindre</button>`)});
  setTimeout(route,1500);
}
function route(){topbar();if(code&&room)return render();if(!me&&Object.keys(P).length>=0&&!hide){profileForm();return}home()}
let draft={av:"🐪"};
function profileForm(edit){
  const k="pf"+edit+JSON.stringify(draft);if(lastKey===k)return;lastKey=k;
  const m=edit?me:{};draft.av=draft.av2||m.av||"🐪";
  $("app").innerHTML=`<div class="${C}"><h1 class="text-2xl font-bold text-amber-300 mb-1">${edit?"Ton profil":"Crée ton profil de voyageur"}</h1><p class="text-stone-400 text-sm mb-4">Tes amis te retrouveront grâce à ton code ami.</p>
  <input id="pn" class="${I} mb-3" maxlength="14" placeholder="Ton prénom" value="${esc(m.name||"")}">
  <input id="pb" class="${I} mb-3" maxlength="60" placeholder="Ta devise (ex : Le silence est d’or)" value="${esc(m.bio||"")}">
  <div class="text-sm text-stone-400 mb-1">Choisis ton avatar</div><div class="grid grid-cols-6 gap-2 mb-4">${AVS.map(a=>`<button onclick="draft.av2='${a}';profileForm(${!!edit})" class="text-3xl rounded-xl py-2 transition ${a===draft.av?"bg-amber-500 scale-110 shadow-lg":"bg-stone-800 hover:bg-stone-700"}">${a}</button>`).join("")}</div>
  <button class="${B} w-full" onclick="saveProfile(${!!edit})">${edit?"Enregistrer":"Entrer dans le désert"}</button></div>`;
}
async function saveProfile(edit){
  const name=$("pn").value.trim();if(!name)return toast("Entre un prénom");
  const fc=me?.fc||Math.random().toString(36).slice(2,7).toUpperCase();
  await db.doc("profiles/"+uid).set({name,bio:$("pb").value.trim(),av:draft.av2||draft.av,fc,games:me?.games||0,wins:me?.wins||0});
  draft={av:"🐪"};lastKey="";tab="play";toast("Profil enregistré ✓");
}
function home(){
  const my=F[uid]||[],by=Object.keys(F).filter(i=>F[i].includes(uid));
  const k="h"+tab+my.join()+by.join()+Object.keys(P).length+JSON.stringify(me);if(k===lastKey&&document.activeElement?.tagName==="INPUT")return;if(k===lastKey)return;lastKey=k;
  const tabs=[["play","🎮 Jouer"],["friends","👥 Amis"],["me","🪪 Profil"]].map(t=>`<button onclick="tab='${t[0]}';lastKey='';home()" class="flex-1 py-2.5 rounded-xl font-semibold transition ${tab===t[0]?"bg-amber-500 text-stone-950":"bg-stone-800 hover:bg-stone-700"}">${t[1]}</button>`).join("");
  let body="";
  if(tab==="play")body=`<div class="${C} text-center bg-gradient-to-b from-orange-700/40 to-stone-900/80"><div class="text-6xl sun">☀️</div><h2 class="text-2xl font-bold mt-2">Bonjour ${esc(me.name)} !</h2><p class="text-stone-300 text-sm">Cache ton mot, démasque le citoyen, trouve le trésor.</p></div>
    <button onclick="create()" class="${C} w-full text-left hover:border-amber-500 transition block"><b class="text-xl text-amber-300">➕ Créer une chambre</b><div class="text-sm text-stone-400">Tu es le chef : invite tes amis ou donne-leur le code.</div></button>
    <div class="${C}"><b class="text-xl text-amber-300">🔑 Rejoindre une chambre</b><div class="flex gap-2 mt-3"><input id="jc" class="${I} uppercase tracking-widest text-center" maxlength="4" placeholder="CODE"><button class="${B}" onclick="joinCode($('jc').value)">Rejoindre</button></div></div>`;
  if(tab==="friends")body=`<div class="${C}"><div class="text-sm text-stone-400">Ton code ami</div><div class="text-4xl font-bold tracking-[.3em] text-amber-300">${me.fc}</div></div>
    <div class="${C}"><b class="text-amber-300">Ajouter un ami</b><div class="flex gap-2 mt-3"><input id="fc" class="${I} uppercase tracking-widest text-center" maxlength="5" placeholder="CODE AMI"><button class="${B}" onclick="addF()">Ajouter</button></div></div>
    <div class="${C}"><b class="text-amber-300">Mes amis (${my.length})</b>${my.length?my.map(i=>P[i]?`<div class="flex items-center gap-3 mt-3 bg-stone-800/70 rounded-xl p-3"><span class="text-3xl">${P[i].av}</span><div class="flex-1"><b>${esc(P[i].name)}</b> ${F[i]?.includes(uid)?'<span class="text-xs text-green-400">✓ mutuel</span>':""}<div class="text-xs text-stone-400">${esc(P[i].bio)} · ${P[i].games} parties, ${P[i].wins} victoires</div></div><button class="text-red-400 text-sm" onclick="delF('${i}')">Retirer</button></div>`:"").join(""):`<p class="text-stone-400 text-sm mt-2">Aucun ami pour l’instant.</p>`}</div>
    ${by.filter(i=>!my.includes(i)&&P[i]).length?`<div class="${C}"><b class="text-amber-300">Ils t’ont ajouté</b>${by.filter(i=>!my.includes(i)&&P[i]).map(i=>`<div class="flex items-center gap-3 mt-3"><span class="text-3xl">${P[i].av}</span><b class="flex-1">${esc(P[i].name)}</b><button class="${B} !py-1.5" onclick="addId('${i}')">Ajouter aussi</button></div>`).join("")}</div>`:""}`;
  if(tab==="me")body=`<div class="${C} text-center"><div class="text-7xl">${me.av}</div><h2 class="text-2xl font-bold">${esc(me.name)}</h2><p class="text-stone-400 italic">${esc(me.bio)}</p><div class="flex justify-center gap-6 mt-3"><div><b class="text-2xl text-amber-300">${me.games}</b><div class="text-xs">parties</div></div><div><b class="text-2xl text-amber-300">${me.wins}</b><div class="text-xs">victoires</div></div></div><button class="${B2} mt-4" onclick="lastKey='';profileForm(true)">Modifier mon profil</button></div>`;
  $("app").innerHTML=`<div class="flex gap-2 mb-4">${tabs}</div>${body}`;
}
async function addId(i){if(i===uid)return;const a=F[uid]||[];if(!a.includes(i))await db.doc("friends/"+uid).set({ids:[...a,i]});toast("Ami ajouté ✓")}
function addF(){const c=$("fc").value.trim().toUpperCase(),i=Object.keys(P).find(x=>P[x].fc===c);if(!i)return toast("Code introuvable");if(i===uid)return toast("C’est ton propre code !");addId(i)}
async function delF(i){await db.doc("friends/"+uid).set({ids:(F[uid]||[]).filter(x=>x!==i)})}

async function create(){
  let c="";for(let i=0;i<4;i++)c+="ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random()*24)];
  await db.doc("rooms/"+c).set({host:uid,phase:"lobby",round:0,remaining:12,coins:{},hist:[],detUsed:false});
  await db.doc(`rooms/${c}/players/${uid}`).set({name:me.name,av:me.av,ready:false});enter(c);
}
async function joinCode(c){
  c=String(c).trim().toUpperCase();const s=await db.doc("rooms/"+c).get();
  if(!s.exists)return toast("Chambre introuvable");
  const mine=(await db.doc(`rooms/${c}/players/${uid}`).get()).exists;
  if(s.data().phase!=="lobby"&&!mine)return toast("La partie a déjà commencé");
  await db.doc(`rooms/${c}/players/${uid}`).set({name:me.name,av:me.av,ready:false});$("toast").innerHTML="";enter(c);
}
function enter(c){
  code=c;lastKey="";const b="rooms/"+c;
  db.doc(b).onSnapshot(s=>{room=s.data();render()});
  db.collection(b+"/players").onSnapshot(s=>{players={};s.docs.forEach(d=>players[d.id]=d.data());render()});
  db.collection(b+"/msgs").orderBy("t").onSnapshot(s=>{msgs=s.docs.map(d=>d.data());chat()});
  db.collection(b+"/acts").onSnapshot(s=>{acts=s.docs.map(d=>d.data());render()});
}
const myAct=()=>acts.find(a=>a.r===room.round&&a.uid===uid);
const detMsg=()=>msgs.find(m=>m.kind==="det"&&m.r===room.round);
function render(){
  if(!room)return;topbar();
  const key=[room.phase,room.round,ids().map(i=>i+players[i].ready).join(),!!myAct(),room.detUsed,acts.filter(a=>a.r===room.round).length].join("|");
  hostTick();if(key===lastKey)return;lastKey=key;
  ({lobby,roles,talk,vote,result,end})[room.phase]();chat();
}
const V=h=>$("app").innerHTML=h;
function lobby(){
  const n=ids().length,fr=(F[uid]||[]).filter(i=>P[i]&&!players[i]);
  V(`<div class="${C} text-center"><div class="text-sm text-stone-400">Code de la chambre</div><div class="text-6xl font-bold tracking-[.3em] text-amber-300">${code}</div></div>
  <div class="${C}"><b class="text-amber-300">Joueurs (${n}/6)</b><div class="flex flex-wrap gap-2 mt-3">${ids().map(i=>chip(i)+(i===room.host?"👑":"")).join("")}</div></div>
  ${isHost()&&fr.length?`<div class="${C}"><b class="text-amber-300">Inviter un ami</b>${fr.map(i=>`<div class="flex items-center gap-3 mt-3"><span class="text-2xl">${P[i].av}</span><b class="flex-1">${esc(P[i].name)}</b><button class="${B} !py-1.5" onclick="inv('${i}',this)">Inviter</button></div>`).join("")}</div>`:""}
  ${isHost()?`<button class="${B} w-full text-lg" ${n<3?"disabled":""} onclick="start()">🚀 Lancer la partie ${n<3?"(min. 3 joueurs)":""}</button>`:`<p class="text-center text-stone-400">En attente du chef de la chambre…</p>`}`);
}
async function inv(i,b){await db.doc("invites/"+i).set({code,name:me.name,t:Date.now()});b.textContent="Envoyée ✓";b.disabled=true}
async function start(){
  const a=ids().sort(()=>Math.random()-.5),r=["detective","poete","citoyen"];
  if(a.length>=4)r.push("stratege");while(r.length<a.length)r.push("joueur");
  const ro={},co={};a.forEach((id,i)=>{ro[id]=r[i];co[id]=0});
  for(const id of a)await db.doc(`rooms/${code}/players/${id}`).update({ready:false});
  await db.doc("rooms/"+code).update({phase:"roles",round:1,remaining:12,roles:ro,coins:co,hist:[],detUsed:false,word:WORDS[Math.floor(Math.random()*4)]});
}
function roles(){
  const r=myRole(),R=ROLES[r],rd=players[uid]?.ready,word=r==="citoyen"?"banane":room.word,n=ids().filter(i=>players[i].ready).length;
  V(`<div class="${C} text-center"><div class="text-sm text-stone-400">Une lettre t’est envoyée</div>
  <button id="env" onclick="openL()" class="text-8xl my-6 animate-bounce" aria-label="Ouvrir">✉️</button><p id="hint" class="text-stone-400 text-sm">Touche l’enveloppe. Ne montre ta lettre à personne.</p>
  <div id="let" class="hidden text-left"><div class="rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 text-stone-900 p-5 shadow-2xl pop"><div class="text-5xl">${R[0]}</div><h2 class="text-2xl font-bold">${R[1]}</h2><p class="mt-2">${R[2]}</p><p class="mt-3 font-bold">🔑 Ton mot secret : ${word}</p><p class="text-xs">Ne l’écris jamais dans le chat.</p></div>
  <button class="${B} w-full mt-4" ${rd?"disabled":""} onclick="rdy()">${rd?"Prêt ✓":"J’ai compris mon rôle"}</button></div>
  <p class="text-xs text-stone-500 mt-3">Prêts : ${n}/${ids().length}</p></div>${learn("roles")}`);
  if(opened===room.round||rd)openL();
}
function openL(){opened=room.round;$("env").classList.add("hidden");$("hint").classList.add("hidden");$("let").classList.remove("hidden")}
const rdy=()=>db.doc(`rooms/${code}/players/${uid}`).update({ready:true});
function talk(){
  const r=myRole(),q=msgs.find(m=>m.kind==="q"&&m.r===room.round),word=r==="citoyen"?"banane":room.word;
  V(`<div class="${C}"><div class="flex items-center justify-between"><h2 class="text-xl font-bold text-amber-300">💬 Le chat du désert</h2><span class="text-xs bg-stone-800 rounded-full px-3 py-1">${ROLES[r][0]} ${ROLES[r][1]} · 🔑 ${word}</span></div>
  <div class="flex flex-wrap gap-1 my-3">${ids().map(chip).join("")}</div>
  ${r==="poete"&&!q?`<div class="rounded-xl bg-amber-500/15 p-3 mb-3"><b>🪶 Poète, pose ta question :</b><div class="flex gap-2 mt-2"><input id="qq" class="${I}" value="${esc(QS[room.word])}"><button class="${B}" onclick="ask()">Poser</button></div></div>`:""}
  <div id="chat" class="h-72 overflow-auto rounded-xl bg-stone-950/60 p-3 space-y-2"></div>
  <div class="flex gap-2 mt-3"><input id="t" class="${I}" maxlength="160" placeholder="Évoque ton mot sans l’écrire…" onkeydown="if(event.key==='Enter')say()"><button class="${B}" onclick="say()">➤</button></div>
  ${!room.detUsed&&r==="detective"?`<div class="rounded-xl bg-red-900/30 p-3 mt-3"><b>🕵️ Ton pouvoir (une fois par tour)</b><div class="flex gap-2 mt-2"><button class="${B} flex-1" onclick="detSay(false)">Dire la vérité : 3 pas</button><button class="${B2} flex-1" onclick="detSay(true)">Mentir : 5 pas</button></div></div>`:""}
  ${isHost()?`<button class="${B2} w-full mt-3" onclick="db.doc('rooms/'+code).update({phase:'vote'})">🔒 Fermer le chat et passer au vote</button>`:""}</div>${learn("talk")}`);
}
const push=o=>db.collection(`rooms/${code}/msgs`).add({r:room.round,uid,t:Date.now(),...o});
function say(){const t=$("t").value.trim();if(!t)return;$("t").value="";push({kind:"chat",text:t})}
function ask(){const t=$("qq").value.trim();if(t)push({kind:"q",text:t})}
async function detSay(l){await db.doc("rooms/"+code).update({detUsed:true});push({kind:"det",lie:l,text:`Le chemin sûr fait ${l?5:3} pas.`})}
function chat(){
  const c=$("chat");if(!c||!room)return;
  c.innerHTML=msgs.filter(m=>m.r===room.round).map(m=>m.kind==="q"?`<div class="pop rounded-xl bg-amber-500/20 border border-amber-500/40 p-2 text-center">🪶 <b>${nm(m.uid)}</b> demande : ${esc(m.text)}</div>`:m.kind==="det"?`<div class="pop rounded-xl bg-red-800/40 border border-red-500/40 p-2 text-center">🕵️ <b>Un détective annonce :</b> ${esc(m.text)}</div>`:`<div class="pop flex ${m.uid===uid?"justify-end":""}"><div class="max-w-[80%] rounded-2xl px-3 py-2 ${m.uid===uid?"bg-amber-500 text-stone-950":"bg-stone-800"}"><div class="text-xs opacity-70">${av(m.uid)} ${nm(m.uid)}</div>${esc(m.text)}</div></div>`).join("")||`<p class="text-stone-500 text-sm text-center">Silence dans le désert…</p>`;
  c.scrollTop=c.scrollHeight;
}
function vote(){
  const d=detMsg();
  if(myAct()){V(`<div class="${C} text-center"><div class="text-5xl">✅</div><h2 class="text-xl font-bold">Vote enregistré</h2><p class="text-stone-400">En attente… (${acts.filter(a=>a.r===room.round).length}/${ids().length})</p></div>${learn("vote")}`);return}
  sel={t:null,f:null};
  V(`<div class="${C}"><h2 class="text-xl font-bold text-amber-300 mb-3">🗳️ Qui est le Citoyen ?</h2><div class="grid grid-cols-2 gap-3">${ids().filter(i=>i!==uid).map(i=>`<button data-t="${i}" class="vt rounded-2xl bg-stone-800 hover:bg-stone-700 p-4 text-center transition ring-2 ring-transparent"><div class="text-5xl">${av(i)}</div><b>${nm(i)}</b></button>`).join("")}</div>
  ${d?`<h3 class="mt-4 font-bold">Crois-tu le détective ? <span class="text-sm font-normal text-stone-400">« ${esc(d.text)} »</span></h3><div class="grid grid-cols-2 gap-3 mt-2"><button data-f="1" class="vt rounded-2xl bg-stone-800 hover:bg-stone-700 p-3 ring-2 ring-transparent">✔ On le suit</button><button data-f="0" class="vt rounded-2xl bg-stone-800 hover:bg-stone-700 p-3 ring-2 ring-transparent">✘ On l’ignore</button></div>`:""}
  <button class="${B} w-full mt-4" onclick="sendVote(${d?1:0})">Valider mon vote</button></div>${learn("vote")}`);
  document.querySelectorAll(".vt").forEach(b=>b.onclick=()=>{const k=b.dataset.t?"t":"f";document.querySelectorAll(`.vt[data-${k}]`).forEach(x=>x.classList.replace("ring-amber-400","ring-transparent"));b.classList.replace("ring-transparent","ring-amber-400");sel[k]=b.dataset[k]});
}
function sendVote(f){if(!sel.t||(f&&sel.f===null))return toast("Fais tous tes choix");db.doc(`rooms/${code}/acts/${room.round}_${uid}`).set({r:room.round,uid,vote:sel.t,follow:sel.f==="1"})}
async function hostTick(){
  if(!isHost()||busy)return;
  if(room.phase==="roles"&&ids().every(i=>players[i].ready)){busy=true;await db.doc("rooms/"+code).update({phase:"talk"});busy=false}
  if(room.phase==="vote"&&resolving!==room.round&&acts.filter(a=>a.r===room.round).length>=ids().length){resolving=room.round;resolve()}
}
async function resolve(){
  const A=acts.filter(a=>a.r===room.round),tally={};
  A.forEach(a=>tally[a.vote]=(tally[a.vote]||0)+(room.roles[a.uid]==="stratege"?2:1));
  const R=room.roles,cit=Object.keys(R).find(i=>R[i]==="citoyen"),det=Object.keys(R).find(i=>R[i]==="detective");
  const top=Object.entries(tally).sort((a,b)=>b[1]-a[1]),tie=top.length>1&&top[0][1]===top[1][1],found=!tie&&top[0][0]===cit;
  let rem=room.remaining;const co={...room.coins},log=[];
  if(found){rem-=2;Object.keys(co).forEach(i=>co[i]+=i===cit?-1:2);log.push(`🎯 Le citoyen <b>${nm(cit)}</b> est démasqué ! L’équipe avance de 2 pas (+2 pièces chacun, −1 pour le citoyen).`)}
  else{rem+=1;co[cit]+=3;log.push(`😈 Le groupe ${tie?"s’est divisé":"s’est trompé"}. Le citoyen (<b>${nm(cit)}</b>) gagne +3 pièces, l’équipe recule d’un pas.`)}
  const d=detMsg(),h={r:room.round,found,tally,lie:d?d.lie:null,follow:null};
  if(d){const y=A.filter(a=>a.follow).length,n=A.length-y,f=y>n;h.follow=f;
    const g=f?(d.lie?3:-3):0,b=d.lie?(f?4:-1):(f?2:0);rem+=g;co[det]+=b;
    log.push(`🕵️ ${nm(det)} a <b>${d.lie?"menti":"dit vrai"}</b>. Le groupe l’a ${f?"suivi":"ignoré"} (${y} oui, ${n} non) : ${g<0?"l’équipe avance de 3 pas":g>0?"l’équipe recule de 3 pas":"rien ne bouge"}. Bonus du détective : ${b>0?"+":""}${b}.`)}
  await db.doc("rooms/"+code).update({phase:"result",remaining:Math.max(0,rem),coins:co,hist:[...room.hist,h],log,wasD:!!d});
}
function result(){
  const h=room.hist[room.hist.length-1]||{},uni=Object.keys(h.tally||{}).length===1;
  V(`<div class="${C}"><h2 class="text-xl font-bold text-amber-300 mb-2">Résultat du tour ${room.round}</h2>${(room.log||[]).map(l=>`<p class="mb-2">${l}</p>`).join("")}
  <p class="rounded-xl bg-stone-800 p-3 text-sm">${uni?"Tous ont voté la même personne : c’est un <b>équilibre de Nash pur</b>.":"Votes dispersés : pas d’équilibre, pas de <b>point focal</b>."}</p>${room.wasD?learn("det"):""}
  ${isHost()?`<button class="${B} w-full mt-4" onclick="nextR()">${room.remaining===0||room.round>=5?"Voir la fin 🏁":"Tour suivant ➜"}</button>`:`<p class="text-center text-stone-500 text-sm mt-3">Le chef lance la suite…</p>`}</div>`);
}
function nextR(){
  if(room.remaining===0||room.round>=5)return db.doc("rooms/"+code).update({phase:"end"});
  resolving=-1;db.doc("rooms/"+code).update({phase:"talk",round:room.round+1,wasD:false,log:[]});
}
function end(){
  const win=room.remaining===0,R=room.roles,cit=Object.keys(R).find(i=>R[i]==="citoyen");
  if(!saved){saved=true;const won=R[uid]==="citoyen"?!win:win;db.doc("profiles/"+uid).update({games:(me.games||0)+1,wins:(me.wins||0)+(won?1:0)})}
  const D=room.hist.find(h=>h.lie!=null);
  V(`<div class="${C} text-center bg-gradient-to-b ${win?"from-amber-500/30":"from-red-900/40"} to-stone-900/80"><div class="text-6xl">${win?"🏆":"🏜️"}</div><h2 class="text-2xl font-bold">${win?"L’équipe a trouvé le trésor !":"Le citoyen gagne : le désert garde son trésor !"}</h2></div>
  <div class="${C}">${ids().sort((a,b)=>(room.coins[b]||0)-(room.coins[a]||0)).map(i=>`<div class="flex items-center gap-3 py-2 border-b border-stone-800"><span class="text-3xl">${av(i)}</span><div class="flex-1"><b>${nm(i)}</b><div class="text-xs text-stone-400">${ROLES[R[i]][0]} ${ROLES[R[i]][1]}</div></div><b class="text-amber-300">🪙 ${room.coins[i]||0}</b></div>`).join("")}</div>
  <div class="${C} text-sm space-y-2"><b class="text-amber-300 text-base">Bilan théorie des jeux</b>
  <p><b>Nash mixte</b> : ${D?`le détective a ${D.lie?"menti":"dit vrai"} et le groupe l’a ${D.follow?"suivi":"ignoré"}. `:"le détective n’a pas parlé. "}À l’équilibre mixte, il dit vrai 1 fois sur 2 et le groupe le suit 1 fois sur 3. Sur peu de manches on ne le voit pas : il faut <b>rejouer</b> (<b>jeu répété</b>, la réputation compte).</p>
  <p><b>Pareto</b> : « vérité + confiance » (+3 ; +2) est le meilleur résultat pour tous mais <b>pas un équilibre</b> : le détective est tenté de mentir.</p>
  <p><b>Dominance</b> : imiter le groupe domine les autres réponses du citoyen. <b>Jeu séquentiel</b> : le détective parle avant le vote.</p></div>
  <button class="${B} w-full" onclick="location.reload()">Retour au menu</button>`);
}
boot();
