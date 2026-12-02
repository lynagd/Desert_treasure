BOTS.splice(0,BOTS.length,["Lapin","🐰"],["Loup","🐺"],["Mars","🪐"],["Fleur blanche","🌸"],["Renard","🦊"],["Lune","🌙"],["Faucon","🦅"],["Cactus","🌵"]);
const QP={fr:{
silence:["Si le silence avait une couleur, ce serait laquelle ?","Où habite le silence quand le monde fait du bruit ?","Quel son le silence aurait-il s’il pouvait parler ?","Le silence, est-ce une absence ou une présence ?","Si le silence était un animal du désert, lequel serait-il ?","Quel souvenir te vient quand tout se tait ?"],
ombre:["Si la nuit avait une odeur, ce serait laquelle ?","Que fait l’ombre quand le soleil se couche ?","Si ton ombre pouvait te parler, que dirait-elle ?","Quelle est la différence entre l’ombre et la nuit ?","Où va l’ombre quand il n’y a plus de lumière ?","Quelle forme aurait l’ombre d’un rêve ?"],
secret:["Où se cache un secret quand personne ne le cherche ?","Quel est le poids d’un secret ?","Un secret a-t-il un goût ?","Que ferais-tu si tu découvrais le secret du désert ?","Pourquoi un secret aime-t-il le silence ?","Un secret partagé est-il encore un secret ?"],
noir:["Que voit-on quand on ferme les yeux dans le désert ?","Quelle est la couleur du noir quand il rêve ?","Le noir fait-il peur ou rassure-t-il ?","Que cache une nuit sans lune ?","Si le noir était une matière, laquelle serait-ce ?","Quel instrument de musique ressemble au noir ?"]},
ar:{
silence:["لو كان للصمت لون، فأي لون سيكون؟","أين يسكن الصمت حين يضجّ العالم؟","أي صوت سيكون للصمت لو تكلّم؟","الصمت: غياب أم حضور؟","لو كان الصمت حيوانًا من الصحراء، فأيّ حيوان؟"],
ombre:["لو كان لليل رائحة، فما هي؟","ماذا يفعل الظل حين تغيب الشمس؟","لو تكلّم ظلّك، ماذا سيقول؟","ما الفرق بين الظل والليل؟","إلى أين يذهب الظل حين تنطفئ الأنوار؟"],
secret:["أين يختبئ السر حين لا يبحث عنه أحد؟","كم يزن السر؟","هل للسر طعم؟","ماذا ستفعل لو اكتشفت سرّ الصحراء؟","لماذا يحب السر الصمت؟"],
noir:["ماذا نرى حين نغمض أعيننا في الصحراء؟","ما لون السواد حين يحلم؟","هل السواد يخيف أم يطمئن؟","ماذا تخفي ليلة بلا قمر؟","لو كان السواد مادة، فأيّ مادة؟"]}};
const usedQ=new Set();
function nextQ(){const p=QP[LANG][room.word]||QP.fr.silence,f=p.filter(x=>!usedQ.has(x)),q=pick(f.length?f:p);usedQ.add(q);return q}
const BP={fr:{ans:{
silence:["Une ville endormie juste avant l’aube.","Le vent qui s’arrête d’un coup, et on entend son cœur.","Un sable lisse où personne n’a encore marché.","Une pièce sombre où même l’horloge retient son souffle."],
ombre:["Un bleu très foncé, juste avant que le soleil se lève.","Quelque chose qui nous suit sans jamais nous parler.","Le dessous frais d’un rocher à midi.","Une couverture légère posée sur le désert."],
secret:["Quelque chose qu’on garde au fond de la poche et qui pèse plus lourd que l’or.","Un murmure qu’on n’ose pas répéter, même au vent.","Une porte fermée dont seul quelqu’un connaît la clé.","Une lumière cachée sous un manteau."],
noir:["Les yeux fermés dans une nuit sans lune.","De l’encre qui n’a jamais fini de couler.","Le fond d’un puits quand on se penche trop.","Le moment où les étoiles n’ont pas encore osé apparaître."],
banane:["Hmm… quelque chose de doux, de jaune et de très sucré, comme un goûter.","Ça me fait penser à quelque chose de rond et de chaud, à la maison.","Je dirais une odeur sucrée qui rend heureux, un peu comme une fête.","Quelque chose de tendre qui fond dans la bouche."]},
rea:["{n}, ta réponse m’intrigue… elle est belle mais un peu étrange.","Je suis assez d’accord avec {n}, ça sonne juste.","{n}, tu peux préciser ce que tu veux dire ?","Moi je trouve que {n} cherche un peu ses mots.","Quelqu’un a une réponse très différente des autres, vous ne trouvez pas ?","Hmm, je me méfie un peu de {n}…","Je n’ai pas compris la réponse de {n}, elle est loin du sujet.","On devrait comparer nos réponses : elles se ressemblent presque toutes sauf une."],
det:["Faut-il croire le détective ? Il est le seul à connaître le chemin…","Un détective qui parle, ça m’inquiète. Il pourrait mentir pour des pièces.","Trois pas, cinq pas… je ne sais pas qui dit vrai.","Si on le suit et qu’il ment, on recule. Je préfère attendre."],
hum:["{n}, j’aime ta façon de le dire.","{n}, ta réponse me rappelle la mienne, mais pas tout à fait.","{n}, tu peux développer ? Je n’ai pas bien saisi.","Intéressant, {n}. Tu es sûr(e) de ne pas être le citoyen ?"]},
ar:{ans:{
silence:["مدينة نائمة قبل الفجر مباشرة.","ريح تتوقف فجأة فنسمع قلوبنا.","رمل أملس لم يمشِ عليه أحد بعد.","غرفة مظلمة تحبس فيها الساعة أنفاسها."],
ombre:["أزرق داكن جدًا قبل شروق الشمس.","شيء يتبعنا دون أن يكلّمنا.","تحت صخرة باردة عند الظهيرة.","غطاء خفيف فوق الصحراء."],
secret:["شيء نحمله في الجيب وأثقل من الذهب.","همسة لا نجرؤ على ترديدها حتى للريح.","باب مغلق لا يعرف مفتاحه إلا واحد.","ضوء مخبأ تحت معطف."],
noir:["عيون مغمضة في ليلة بلا قمر.","حبر لم ينتهِ من السيلان.","قاع بئر حين ننحني كثيرًا.","اللحظة التي لم تجرؤ فيها النجوم على الظهور."],
banane:["همم… شيء حلو وأصفر ولذيذ مثل وجبة خفيفة.","يذكّرني بشيء دافئ ومستدير في البيت.","رائحة حلوة تُسعد القلب كأنها عيد.","شيء طري يذوب في الفم."]},
rea:["{n}، جوابك أثار فضولي… جميل لكنه غريب قليلًا.","أنا موافق تقريبًا مع {n}، يبدو صادقًا.","{n}، هل توضّح قصدك؟","أظن أن {n} يبحث عن كلماته.","أحدهم أجابه مختلف تمامًا عن البقية، ألا تلاحظون؟","همم، لا أثق كثيرًا في {n}…","لم أفهم جواب {n}، بعيد عن الموضوع.","لنقارن أجوبتنا: تتشابه كلها إلا واحدًا."],
det:["هل نصدّق المحقق؟ هو الوحيد الذي يعرف الطريق…","محقق يتكلم؟ هذا يقلقني، قد يكذب من أجل العملات.","ثلاث خطوات أم خمس؟ لا أعرف من يصدق.","إن اتبعناه وكذب تراجعنا. أفضّل الانتظار."],
hum:["{n}، يعجبني أسلوبك.","{n}، جوابك يشبه جوابي لكن ليس تمامًا.","{n}، هل تفصّل؟ لم أفهم جيدًا.","مثير يا {n}. هل أنت متأكد أنك لست المواطن؟"]}};
const bu={};
function uq(a,k){bu[k]=bu[k]||new Set();let t,i=0;do{t=pick(a)}while(bu[k].has(t)&&++i<8);bu[k].add(t);return t}
function botTalk(b,r,k){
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
  push({uid:b,kind:"chat",text:t});
  if(role==="detective"&&!room.detUsed&&k>=1&&Math.random()<.5){const l=Math.random()<.5;
    db.doc("rooms/"+code).update({detUsed:true});push({uid:b,kind:"det",lie:l,text:`Le chemin sûr fait ${l?5:3} pas.`})}
}
function botsTick(){
  if(!room.roles)return;
  ids().filter(i=>players[i].bot).forEach(b=>{const r=room.round,t="t"+r+b,v="v"+r+b;
    if(room.phase==="talk"&&!done[t]){done[t]=1;let at=room.roles[b]==="poete"?800:3000+Math.random()*12000;
      for(let k=0;k<5;k++){const kk=k;setTimeout(()=>botTalk(b,r,kk),at);at+=14000+Math.random()*22000}}
    if(room.phase==="vote"&&!done[v]){done[v]=1;setTimeout(()=>botVote(b,r),1500+Math.random()*4500)}})
}
/* rôles différents à chaque tour */
async function nextR(){
  if(room.remaining===0||room.round>=5)return db.doc("rooms/"+code).update({phase:"end"});
  const a=ids().sort(()=>Math.random()-.5),r=["detective","poete","citoyen"];
  if(a.length>=4)r.push("stratege");while(r.length<a.length)r.push("joueur");
  const ro={};a.forEach((id,i)=>ro[id]=r[i]);
  for(const id of a)if(!players[id].bot)await db.doc(`rooms/${code}/players/${id}`).update({ready:false});
  resolving=-1;
  await db.doc("rooms/"+code).update({phase:"roles",round:room.round+1,roles:ro,word:pick(WORDS),detUsed:false,wasD:false,log:[]});
}
/* plusieurs questions pour le poète */
function ask(){const t=$("qq").value.trim();if(t){push({kind:"q",text:t});$("qq").value=nextQ()}}
const _talk=talk;
window.talk=function(){
  _talk();const o=$("qq");if(o)o.closest("div.rounded-xl")?.remove();
  if(myRole()==="poete"){const d=document.createElement("div");d.className="rounded-xl bg-amber-500/15 p-3 mb-3";
    d.innerHTML=`<b>🪶 Poète, pose ta question :</b><div class="flex gap-2 mt-2"><input id="qq" class="${I}" value="${esc(nextQ())}"><button class="${B2} !px-3" onclick="$('qq').value=nextQ()" title="🎲">🎲</button><button class="${B}" onclick="ask()">Poser</button></div>`;$("chat").before(d)}
};
const _roles=roles;
window.roles=function(){_roles();const h=document.querySelector("#app .text-sm.text-stone-400");if(h)h.insertAdjacentHTML("afterend",`<div class="text-amber-300 text-sm">Nouveau tour = nouveau rôle !</div>`)};
const X5={"Nouveau tour = nouveau rôle !":"جولة جديدة = دور جديد!","Ton pouvoir (une fois par tour)":"قدرتك (مرة في كل دور)"};
AR_S.push(...Object.entries(X5));AR_S.sort((a,b)=>b[0].length-a[0].length);
