/* IA des joueurs virtuels */
let SMP=null,AIOK=null,aiOff=0,aiP=null;
function aiInit(){return aiP=aiP||(async()=>{try{SMP=await RT.use("sample");if(!SMP){AIOK=false;return}await SMP("Réponds uniquement : ok",{modelTier:"quick"});AIOK=true}catch(e){AIOK=false}})()}
async function aiLine(b,r,k,w,role){
  const me=players[b].name,others=ids().filter(i=>i!==b).map(i=>players[i].name).join(", ");
  const hist=msgs.filter(m=>m.r===r).slice(-10).map(m=>`${m.kind==="q"?"[Question du poète] ":m.kind==="det"?"[Le détective annonce] ":""}${players[m.uid]?.name||"?"} : ${m.text}`).join("\n")||"(personne n’a encore parlé)";
  const p=`Tu joues ${me}, un joueur d’un jeu de déduction dans le désert, avec ${others}. Chaque joueur a un mot secret commun, sauf un seul (le citoyen) qui a un mot sans rapport. Ton mot secret est « ${w} ». ${role==="citoyen"?"Tu ne sais pas que ton mot est différent : réponds avec assurance.":"Tu évoques ton mot sans jamais l’écrire et tu cherches qui a un mot différent."}\nDiscussion en cours :\n${hist}\n\nÉcris UN seul message de chat naturel, comme un vrai jeune joueur, en ${LANG==="ar"?"arabe":"français"}, de 8 à 25 mots, ${k===0?"qui répond de façon imagée à la dernière question du poète":"qui réagit à ce que d’autres ont dit (cite un prénom), pose une question ou exprime un soupçon"}. N’écris jamais ton mot secret et ne révèle pas ton rôle. Réponds uniquement par le message, sans guillemets.`;
  const x=await SMP(p,{modelTier:"quick",cache:false});
  return x.text.trim().replace(/^["«“]+|["»”]+$/g,"").slice(0,220);
}
async function botTalk(b,r,k){
  if(!room||room.phase!=="talk"||room.round!==r)return;
  const role=room.roles[b],w=role==="citoyen"?"banane":room.word,L=BP[LANG]||BP.fr,o=ids().filter(i=>i!==b),key=b+r;
  if(role==="poete"&&(k===0||k===3))push({uid:b,kind:"q",text:nextQ()});
  const last=msgs.filter(m=>m.r===r&&m.kind==="chat").slice(-1)[0],hasDet=msgs.some(m=>m.kind==="det"&&m.r===r);
  let t;
  if(k===0)t=uq(L.ans[w],key);
  else if(hasDet&&Math.random()<.35)t=uq(L.det,key);
  else if(last&&last.uid!==b&&!players[last.uid]?.bot&&Math.random()<.6)t=uq(L.hum,key).replace("{n}",players[last.uid]?.name||"");
  else if(Math.random()<.65)t=uq(L.rea,key).replace("{n}",players[pick(o)]?.name||"");
  else t=uq(L.ans[w],key);
  if(AIOK&&Date.now()>aiOff){
    try{const a=await aiLine(b,r,k,w,role);if(a&&a.length>3&&!a.toLowerCase().includes(w.toLowerCase()))t=a}
    catch(e){if(e&&e.code==="rate_limited")aiOff=Date.now()+60000;else if(e&&e.code==="not_granted")AIOK=false}
    if(!room||room.phase!=="talk"||room.round!==r)return;
  }
  push({uid:b,kind:"chat",text:t});
  if(role==="detective"&&!room.detUsed&&k>=1&&Math.random()<.5){const l=Math.random()<.5;
    db.doc("rooms/"+code).update({detUsed:true});push({uid:b,kind:"det",lie:l,text:`Le chemin sûr fait ${l?5:3} pas.`})}
}
const _start=start;window.start=async function(){await aiInit();return _start()};
const _quick=quick;window.quick=function(){aiInit();return _quick()};
