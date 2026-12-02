const FR0=JSON.parse(JSON.stringify({ROLES,CONC,QS}));
let LANG="fr",MUTE=false,AC=null,AS=0,lastW=0,sp="",sm=0;
const AR_R={detective:["🕵️","المحقق","تعرف <b>الطريق الآمن: 3 خطوات</b> (سرّ). <b>مرة في كل دور</b> تعلن عدد الخطوات: صحيحًا (3) أو كاذبًا (5). إذا اتبعوك تربح +2 (صدق) أو +4 (كذب)، وإذا تجاهلوك وأنت تكذب: −1. المجموعة حرة في تصديقك."],
poete:["🪶","الشاعر","تفتح النقاش بطرح <b>سؤال الدور</b> حسب كلمتك السرية. ميزتك: تتكلم أولًا وتوجّه الأجوبة دون أن تكشف نفسك."],
citoyen:["👤","المواطن","كلمتك <b>لا علاقة لها</b> بكلمة الآخرين لكنك لا تعلم ذلك. قلّد أسلوبهم كي لا تُكشف. تربح +3 عملات إذا أخطأت المجموعة الهدف."],
stratege:["♟️","الاستراتيجي","صوتك <b>يُحتسب مرتين</b>. تعرف الكلمة السرية. ساعد المجموعة على كشف المواطن… أو تلاعب بها."],
joueur:["🐪","مسافر","تعرف الكلمة السرية. تحدّث دون أن تكتبها، اكشف المواطن وقرّر هل تصدّق المحقق."]};
const AR_C={roles:["اللعبة، اللاعبون، الاستراتيجية، الربح، المعلومات الناقصة","<b>اللعبة</b> = قواعد. <b>اللاعبون</b> يقرّرون. <b>الاستراتيجية</b> هي خطتك (التحدث، التصويت، التصديق أو لا). <b>الربح</b> = عملات وخطوات. <b>المعلومات ناقصة</b>: لا ترى أدوار الآخرين."],
talk:["الهيمنة","تقليد أسلوب المجموعة <b>يهيمن</b> على «البقاء غامضًا» أو «الخروج عن الموضوع» عند المواطن: هو أفضل <b>في كل الحالات</b> (هيمنة صارمة). وإن كان مساويًا أحيانًا فالهيمنة <b>ضعيفة</b>. نحذف الاستراتيجيات المهيمَن عليها."],
vote:["توازن ناش النقي","التصويت <b>متزامن</b>. إذا صوّت الجميع للشخص نفسه فلا مصلحة لأحد في التغيير وحده: هذا <b>توازن ناش نقي</b>. و<b>النقطة المحورية</b> (أغرب جواب) تساعد على الاتفاق."],
det:["أفضل رد، مجموع غير صفري، ناش المختلط","يتبع الفريق المحقق إذا صدق ويتجاهله إذا كذب؛ والمحقق يكذب إذا اتُّبع ويصدق إذا تُجوهل. ندور في حلقة: <b>لا ناش نقي</b>. الحل: <b>ناش المختلط</b> (صدق مرة من اثنتين، واتباع مرة من ثلاث)."]};
const AR_Q={silence:"لو كان للصمت لون، فأي لون سيكون؟",ombre:"لو كان لليل رائحة، فما هي؟",secret:"أين يختبئ السر حين لا يبحث عنه أحد؟",noir:"ماذا نرى حين نغمض أعيننا في الصحراء؟"};
const AR={"Le Trésor du Désert":"كنز الصحراء","Chambre":"الغرفة","Tour ":"الدور ","Lexique":"المعجم",
"Stratégie : plan de choix · Dominance : meilleure dans tous les cas · Nash : personne ne change seul · Mixte : hasard calculé · Pareto : on n’améliore pas l’un sans nuire à l’autre":"الاستراتيجية: خطة اختيار · الهيمنة: الأفضل في كل الحالات · ناش: لا أحد يغيّر وحده · المختلط: صدفة محسوبة · باريتو: لا نحسّن حال أحد دون الإضرار بآخر",
"Crée ton profil de voyageur":"أنشئ ملفك كمسافر","Ton profil":"ملفك الشخصي","Tes amis te retrouveront grâce à ton code ami.":"سيجدك أصدقاؤك برمز الصداقة.","Ton prénom":"اسمك","Ta devise (ex : Le silence est d’or)":"شعارك (مثال: الصمت من ذهب)","Choisis ton avatar":"اختر صورتك الرمزية","Entrer dans le désert":"ادخل الصحراء","Enregistrer":"حفظ","Entre un prénom":"أدخل اسمًا","Profil enregistré ✓":"تم حفظ الملف ✓",
"🎮 Jouer":"🎮 العب","👥 Amis":"👥 الأصدقاء","🪪 Profil":"🪪 الملف","Bonjour":"مرحبًا","Cache ton mot, démasque le citoyen, trouve le trésor.":"أخفِ كلمتك، اكشف المواطن، واعثر على الكنز.",
"➕ Créer une chambre":"➕ إنشاء غرفة","Tu es le chef : invite tes amis ou donne-leur le code.":"أنت الزعيم: ادعُ أصدقاءك أو أعطهم الرمز.","🔑 Rejoindre une chambre":"🔑 الانضمام إلى غرفة","Rejoindre":"انضم","Partie rapide":"لعبة سريعة","Rejoint une partie ouverte, sinon joue avec des joueurs virtuels.":"ينضم إلى لعبة مفتوحة وإلا تلعب مع لاعبين افتراضيين.",
"Recherche de joueurs… des joueurs virtuels rejoindront dans 10 s":"البحث عن لاعبين… سينضم لاعبون افتراضيون خلال 10 ثوانٍ","Ton code ami":"رمز صداقتك","Ajouter un ami":"إضافة صديق","CODE AMI":"رمز الصديق","Ajouter aussi":"أضِفه أيضًا","Ajouter":"إضافة","Mes amis":"أصدقائي","Aucun ami pour l’instant.":"لا أصدقاء بعد.","mutuel":"متبادل","parties":"مباريات","victoires":"انتصارات","Retirer":"إزالة","Ils t’ont ajouté":"أضافوك","Modifier mon profil":"تعديل ملفي","Ami ajouté ✓":"تمت الإضافة ✓","Code introuvable":"الرمز غير موجود","C’est ton propre code !":"هذا رمزك أنت!","Chambre introuvable":"الغرفة غير موجودة","La partie a déjà commencé":"بدأت اللعبة بالفعل","t’invite !":"يدعوك!",
"Code de la chambre":"رمز الغرفة","Joueurs (":"اللاعبون (","Inviter un ami":"دعوة صديق","Inviter":"دعوة","Envoyée ✓":"أُرسلت ✓","Lancer la partie":"ابدأ اللعبة","En attente du chef de la chambre…":"في انتظار زعيم الغرفة…","Joueur virtuel":"لاعب افتراضي","complétée par des joueurs virtuels":"تُكمَّل بلاعبين افتراضيين","La partie démarrera automatiquement avec des joueurs virtuels si personne ne rejoint.":"ستبدأ اللعبة تلقائيًا بلاعبين افتراضيين إن لم ينضم أحد.",
"Une lettre t’est envoyée":"أُرسلت إليك رسالة","Touche l’enveloppe. Ne montre ta lettre à personne.":"المس المغلف. لا تُري رسالتك لأحد.","🔑 Ton mot secret :":"🔑 كلمتك السرية:","Ne l’écris jamais dans le chat.":"لا تكتبها أبدًا في الدردشة.","J’ai compris mon rôle":"فهمت دوري","Prêt ✓":"جاهز ✓","Prêts :":"الجاهزون:",
"Le chat du désert":"دردشة الصحراء","Poète, pose ta question :":"أيها الشاعر، اطرح سؤالك:","Poser":"اطرح","Évoque ton mot sans l’écrire…":"لمّح لكلمتك دون كتابتها…","Ton pouvoir (une seule fois)":"قدرتك (مرة واحدة)","Dire la vérité : 3 pas":"قل الحقيقة: 3 خطوات","Mentir : 5 pas":"اكذب: 5 خطوات","Fermer le chat et passer au vote":"أغلق الدردشة وانتقل للتصويت","Silence dans le désert…":"صمت في الصحراء…","demande :":"يسأل:","Un détective annonce :":"محقق يعلن:","Le chemin sûr fait":"الطريق الآمن هو","pas.":"خطوات.",
"Qui est le Citoyen ?":"من هو المواطن؟","Crois-tu le détective ?":"هل تصدّق المحقق؟","✔ On le suit":"✔ نتبعه","✘ On l’ignore":"✘ نتجاهله","Valider mon vote":"تأكيد صوتي","Vote enregistré":"تم تسجيل صوتك","En attente…":"في الانتظار…","Fais tous tes choix":"أكمل اختياراتك",
"Résultat du tour":"نتيجة الدور","Tour suivant ➜":"الدور التالي ➜","Voir la fin 🏁":"عرض النهاية 🏁","Le chef lance la suite…":"الزعيم سيتابع…","Tous ont voté la même personne : c’est un ":"صوّت الجميع للشخص نفسه: هذا ","équilibre de Nash pur":"توازن ناش النقي","Votes dispersés : pas d’équilibre, pas de ":"أصوات مشتتة: لا توازن ولا ","point focal":"نقطة محورية",
"est démasqué ! L’équipe avance de 2 pas (+2 pièces chacun, −1 pour le citoyen).":"انكشف! يتقدم الفريق خطوتين (+2 عملة للجميع، −1 للمواطن).","🎯 Le citoyen":"🎯 المواطن","😈 Le groupe s’est trompé. Le citoyen (":"😈 أخطأت المجموعة. المواطن (","😈 Le groupe s’est divisé. Le citoyen (":"😈 انقسمت المجموعة. المواطن (",") gagne +3 pièces, l’équipe recule d’un pas.":") يربح +3 عملات ويتراجع الفريق خطوة.","Le groupe l’a suivi":"تبعه الفريق","Le groupe l’a ignoré":"تجاهله الفريق"," oui, ":" نعم، "," non)":" لا)","l’équipe avance de 3 pas":"يتقدم الفريق 3 خطوات","l’équipe recule de 3 pas":"يتراجع الفريق 3 خطوات","rien ne bouge":"لا شيء يتغير","Bonus du détective :":"مكافأة المحقق:",
"L’équipe a trouvé le trésor !":"وجد الفريق الكنز!","Le citoyen gagne : le désert garde son trésor !":"المواطن يفوز: الصحراء تحتفظ بكنزها!","Bilan théorie des jeux":"حصيلة نظرية الألعاب","Retour au menu":"العودة إلى القائمة","Nash mixte":"ناش المختلط","Pareto":"باريتو","Dominance":"الهيمنة","À l’équilibre mixte, il dit vrai 1 fois sur 2 et le groupe le suit 1 fois sur 3.":"في التوازن المختلط يصدق مرة من اثنتين ويتبعه الفريق مرة من ثلاث.","pas un équilibre":"ليس توازنًا",
"Défi Nash mixte":"تحدي ناش المختلط","Règle le dé de chacun. Trouve où l’autre ne peut plus profiter de toi.":"اضبط نرد كل طرف. اعثر على النقطة التي لا يستطيع فيها الآخر استغلالك.","Le détective dit vrai":"المحقق يصدق","Le groupe suit":"المجموعة تتبع","Valider":"تأكيد","Bravo ! Équilibre mixte trouvé : p = 1/2 et q = 1/3":"أحسنت! وجدت التوازن المختلط: p = 1/2 و q = 1/3","Pas encore : cherche où les gains espérés deviennent égaux":"ليس بعد: ابحث أين تتساوى الأرباح المتوقعة"};
const AR_X={" a ":" ","menti":"كذب","dit vrai":"قال الحقيقة"};
const AR_S=Object.entries(AR).sort((a,b)=>b[0].length-a[0].length);
function xl(){
  if(LANG!=="ar")return;
  ["app","top","toast"].forEach(id=>{const root=$(id),w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
    while(n=w.nextNode()){let t=n.nodeValue,o=t;if(AR_X[t])t=AR_X[t];else AR_S.forEach(([a,b])=>{if(t.includes(a))t=t.split(a).join(b)});if(t!==o)n.nodeValue=t}
    root.querySelectorAll("[placeholder]").forEach(e=>{let p=e.placeholder;AR_S.forEach(([a,b])=>{if(p.includes(a))p=p.split(a).join(b)});e.placeholder=p})});
}
new MutationObserver(()=>requestAnimationFrame(xl)).observe(document.body,{childList:true,subtree:true});
function setLang(l){
  LANG=l;const R=l==="ar"?AR_R:FR0.ROLES,K=l==="ar"?AR_C:FR0.CONC,Q=l==="ar"?AR_Q:FR0.QS;
  for(const k in R)ROLES[k]=R[k];for(const k in K)CONC[k]=K[k];for(const k in Q)QS[k]=Q[k];
  document.documentElement.dir=l==="ar"?"rtl":"ltr";lastKey="";
  if(room&&code)render();else route();topbar();xl();
}
/* sons */
function sfx(f,d=.12){if(MUTE)return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}}
const ctl=document.createElement("div");ctl.className="fixed bottom-4 left-4 z-30 flex gap-2";
ctl.innerHTML=`<button id="bl" class="${B2} !py-2 !px-3 text-sm">ع / FR</button><button id="bm" class="${B2} !py-2 !px-3 text-sm">🔊</button>`;
document.body.appendChild(ctl);
$("bl").onclick=()=>setLang(LANG==="fr"?"ar":"fr");$("bm").onclick=()=>{MUTE=!MUTE;$("bm").textContent=MUTE?"🔇":"🔊"};
const tmr=document.createElement("div");tmr.className="fixed top-16 inset-x-0 z-20 flex justify-center pointer-events-none";document.body.appendChild(tmr);
/* joueurs virtuels */
const BOTS=[["Yasmine","🦊"],["Lina","🦉"],["Farah","🐍"],["Sara","🦂"],["Amel","🌵"],["Nour","🔮"]];
const BS={fr:{silence:["Une ville calme à l’aube…","Le vent qui s’arrête d’un coup."],ombre:["Un bleu foncé juste avant le soleil.","Ce qui suit les voyageurs à midi."],secret:["Quelque chose qu’on garde au fond de la poche.","Un murmure qu’on n’ose pas répéter."],noir:["Les yeux fermés dans la nuit sans lune.","Une encre sans fin."],banane:["Quelque chose de doux et de jaune…","Ça me fait penser à un goûter sucré."]},
ar:{silence:["مدينة هادئة عند الفجر…","الريح حين تتوقف فجأة."],ombre:["أزرق داكن قبل الشروق.","ما يتبع المسافرين عند الظهيرة."],secret:["شيء نخبئه في أعماق الجيب.","همسة لا نجرؤ على تكرارها."],noir:["عيون مغمضة في ليل بلا قمر.","حبر لا ينتهي."],banane:["شيء حلو وأصفر…","يذكّرني بوجبة خفيفة حلوة."]}};
const pick=a=>a[Math.floor(Math.random()*a.length)],done={};
const mk=()=>{let c="";for(let i=0;i<4;i++)c+="ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random()*24)];return c};
async function addBot(){
  const p=BOTS.find(b=>!ids().some(i=>players[i].name.startsWith(b[0])));if(!p||ids().length>=6)return;
  await db.doc(`rooms/${code}/players/bot_${Math.random().toString(36).slice(2,6)}`).set({name:p[0],av:p[1],ready:true,bot:true});
}
function lobby(){
  const n=ids().length,fr=(F[uid]||[]).filter(i=>P[i]&&!players[i]);
  V(`<div class="${C} text-center"><div class="text-sm text-stone-400">Code de la chambre</div><div class="text-6xl font-bold tracking-[.3em] text-amber-300">${code}</div></div>
  <div class="${C}"><b class="text-amber-300">Joueurs (${n}/6)</b><div class="flex flex-wrap gap-2 mt-3">${ids().map(i=>chip(i)+(i===room.host?"👑":"")).join("")}</div></div>
  ${isHost()&&fr.length?`<div class="${C}"><b class="text-amber-300">Inviter un ami</b>${fr.map(i=>`<div class="flex items-center gap-3 mt-3"><span class="text-2xl">${P[i].av}</span><b class="flex-1">${esc(P[i].name)}</b><button class="${B} !py-1.5" onclick="inv('${i}',this)">Inviter</button></div>`).join("")}</div>`:""}
  ${room.autoBots?`<p class="text-center text-stone-400 text-sm mb-3">La partie démarrera automatiquement avec des joueurs virtuels si personne ne rejoint.</p>`:""}
  ${isHost()?`<div class="flex gap-2"><button class="${B2}" onclick="addBot()">🤖 Joueur virtuel</button><button class="${B} flex-1 text-lg" onclick="start()">🚀 Lancer la partie ${n<4?"(complétée par des joueurs virtuels)":""}</button></div>`:`<p class="text-center text-stone-400">En attente du chef de la chambre…</p>`}`);
}
async function start(){
  let a=ids();
  while(a.length<4){const p=BOTS.find(b=>!a.some(i=>players[i]?.name?.startsWith(b[0]))&&!a.includes("n"+b[0]));const id="bot_"+Math.random().toString(36).slice(2,6);
    await db.doc(`rooms/${code}/players/${id}`).set({name:p[0],av:p[1],ready:true,bot:true});a.push(id);players[id]={name:p[0]}}
  a=a.sort(()=>Math.random()-.5);const r=["detective","poete","citoyen"];
  if(a.length>=4)r.push("stratege");while(r.length<a.length)r.push("joueur");
  const ro={},co={};a.forEach((id,i)=>{ro[id]=r[i];co[id]=0});
  for(const id of a)if(!id.startsWith("bot_"))await db.doc(`rooms/${code}/players/${id}`).update({ready:false});
  await db.doc("rooms/"+code).update({phase:"roles",round:1,remaining:12,roles:ro,coins:co,hist:[],detUsed:false,word:pick(WORDS)});
}
async function quick(){
  try{const s=await db.collection("rooms").where("phase","==","lobby").get();
    const d=s.docs.find(x=>{const r=x.data();return r.pub&&r.host!==uid&&Date.now()-r.lobbyT<60000});if(d)return joinCode(d.id)}catch(e){}
  const c=mk();await db.doc("rooms/"+c).set({host:uid,phase:"lobby",round:0,remaining:12,coins:{},hist:[],detUsed:false,pub:true,autoBots:true,lobbyT:Date.now()});
  await db.doc(`rooms/${c}/players/${uid}`).set({name:me.name,av:me.av,ready:false});enter(c);toast("Recherche de joueurs… des joueurs virtuels rejoindront dans 10 s");
}
const _home=home;
window.home=function(){_home();if(tab==="play"&&!$("qp")){const d=document.createElement("button");d.id="qp";d.className=C+" w-full text-left hover:border-amber-500 transition block";
  d.innerHTML=`<b class="text-xl text-amber-300">⚡ Partie rapide</b><div class="text-sm text-stone-400">Rejoint une partie ouverte, sinon joue avec des joueurs virtuels.</div>`;d.onclick=quick;$("app").insertBefore(d,$("app").children[2])}};
function botTalk(b,r){
  if(!room||room.phase!=="talk"||room.round!==r)return;
  const role=room.roles[b],w=role==="citoyen"?"banane":room.word;
  if(role==="poete"&&!msgs.some(m=>m.kind==="q"&&m.r===r))push({uid:b,kind:"q",text:QS[room.word]});
  push({uid:b,kind:"chat",text:pick(BS[LANG][w])});
  if(role==="detective"&&!room.detUsed&&Math.random()<.5){const l=Math.random()<.5;
    db.doc("rooms/"+code).update({detUsed:true});push({uid:b,kind:"det",lie:l,text:`Le chemin sûr fait ${l?5:3} pas.`})}
}
function botVote(b,r){
  if(!room||room.phase!=="vote"||room.round!==r||acts.some(a=>a.r===r&&a.uid===b))return;
  const cit=Object.keys(room.roles).find(i=>room.roles[i]==="citoyen"),o=ids().filter(i=>i!==b);
  const t=room.roles[b]!=="citoyen"&&Math.random()<.65?cit:pick(o.filter(i=>i!==cit).concat(o));
  db.doc(`rooms/${code}/acts/${r}_${b}`).set({r,uid:b,vote:t===b?pick(o):t,follow:Math.random()<1/3});
}
function botsTick(){
  const bots=ids().filter(i=>players[i].bot);if(!room.roles)return;
  bots.forEach(b=>{const t="t"+room.round+b,v="v"+room.round+b,r=room.round;
    if(room.phase==="talk"&&!done[t]){done[t]=1;setTimeout(()=>botTalk(b,r),room.roles[b]==="poete"?800:3000+Math.random()*9000)}
    if(room.phase==="vote"&&!done[v]){done[v]=1;setTimeout(()=>botVote(b,r),1500+Math.random()*4500)}})
}
setInterval(()=>{
  if(!room||!code)return;
  const now=Date.now(),te=room.te,ve=room.ve,ph=room.phase,ref=db.doc("rooms/"+code);
  const dl=ph==="talk"&&te?.r===room.round?te.t:ph==="vote"&&ve?.r===room.round?ve.t:0;
  tmr.innerHTML=dl?`<div class="bg-stone-950/80 border border-amber-500/50 rounded-full px-4 py-1 text-amber-300 font-bold">⏳ ${Math.max(0,Math.ceil((dl-now)/1000))} s</div>`:"";
  if(!isHost())return;
  if(ph==="lobby"&&room.autoBots&&now-room.lobbyT>10000&&!AS){AS=1;start();return}
  if(now-lastW>1500){
    if(ph==="talk"){if(te?.r!==room.round){lastW=now;ref.update({te:{r:room.round,t:now+180000}})}else if(now>te.t){lastW=now;ref.update({phase:"vote",ve:{r:room.round,t:now+45000}})}}
    if(ph==="vote"){if(ve?.r!==room.round){lastW=now;ref.update({ve:{r:room.round,t:now+45000}})}else if(now>ve.t&&resolving!==room.round&&acts.some(a=>a.r===room.round)){resolving=room.round;resolve()}}
  }
  botsTick();
},1000);
setInterval(()=>{
  if(!room)return;const k=room.phase+room.round;
  if(sp&&k!==sp)({roles:()=>sfx(520,.3),talk:()=>sfx(440,.2),vote:()=>sfx(330,.25),result:()=>{sfx(660,.15);setTimeout(()=>sfx(880,.25),150)},end:()=>{sfx(880,.2);setTimeout(()=>sfx(1100,.4),200)}})[room.phase]?.();
  sp=k;if(msgs.length>sm)sfx(700,.06);sm=msgs.length;
},500);
/* défi Nash mixte */
const _end=end;
window.end=function(){
  _end();const d=document.createElement("div");d.className=C;
  d.innerHTML=`<b class="text-amber-300 text-lg">🎲 Défi Nash mixte</b><p class="text-sm text-stone-300 my-2">Règle le dé de chacun. Trouve où l’autre ne peut plus profiter de toi.</p>
  <label class="text-sm">Le détective dit vrai : <b id="pv">50</b> %</label><input id="pr" type="range" min="0" max="100" value="50" class="w-full accent-amber-500">
  <label class="text-sm">Le groupe suit : <b id="qv">50</b> %</label><input id="qr" type="range" min="0" max="100" value="50" class="w-full accent-amber-500">
  <div id="ev" class="text-sm bg-stone-800 rounded-xl p-3 my-3"></div><button class="${B}" onclick="nashChk()">Valider</button><p id="nm" class="mt-2 font-bold"></p>`;
  $("app").insertBefore(d,$("app").lastElementChild);$("pr").oninput=$("qr").oninput=nashUp;nashUp();
};
function nashUp(){const p=$("pr").value/100,q=$("qr").value/100;$("pv").textContent=Math.round(p*100);$("qv").textContent=Math.round(q*100);
  const a=[6*p-3,0,2*q,5*q-1].map(x=>x.toFixed(2));
  $("ev").innerHTML=`<div>Groupe : suivre <b class="${a[0]>0?"text-amber-300":""}">${a[0]}</b> · ignorer <b class="${a[0]<0?"text-amber-300":""}">0</b></div><div>Détective : vrai <b class="${+a[2]>+a[3]?"text-amber-300":""}">${a[2]}</b> · mentir <b class="${+a[3]>+a[2]?"text-amber-300":""}">${a[3]}</b></div>`}
function nashChk(){const p=$("pr").value/100,q=$("qr").value/100,ok=Math.abs(p-.5)<=.05&&Math.abs(q-1/3)<=.05;
  $("nm").className="mt-2 font-bold "+(ok?"text-green-400":"text-red-400");$("nm").textContent=ok?"Bravo ! Équilibre mixte trouvé : p = 1/2 et q = 1/3":"Pas encore : cherche où les gains espérés deviennent égaux";if(ok)sfx(880,.4)}
