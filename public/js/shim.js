/* Couche réseau : fournit db / user / sample au jeu via le serveur Node (WebSocket) */
(()=>{
  if(location.protocol==="file:"){
    document.addEventListener("DOMContentLoaded",()=>{document.getElementById("app").innerHTML=
      '<div class="rounded-2xl bg-stone-900/80 border border-amber-900/40 p-5 text-amber-50">Ouvre le jeu via le serveur : lance <b>npm start</b> puis va sur <b>http://localhost:3000</b> (voir README).</div>'});
    window.claude={use:async()=>null};return;
  }
  let uid=null;try{uid=localStorage.getItem("uid")}catch(e){}
  if(!uid){uid=Math.random().toString(36).slice(2)+Date.now().toString(36);try{localStorage.setItem("uid",uid)}catch(e){}}
  let ws,rid=0,sid=0;const pend={},subs={},queue=[];
  function connect(){
    ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host);
    ws.onopen=()=>{Object.values(subs).forEach(s=>ws.send(JSON.stringify(s.msg)));queue.splice(0).forEach(f=>f())};
    ws.onmessage=e=>{const m=JSON.parse(e.data);
      if(m.t==="snap")subs[m.sid]?.cb(m);else if(m.t==="res"){pend[m.rid]?.(m);delete pend[m.rid]}};
    ws.onclose=()=>setTimeout(connect,1500);
  }
  connect();
  const send=o=>new Promise(r=>{const go=()=>{o.rid=++rid;pend[o.rid]=r;ws.send(JSON.stringify(o))};ws.readyState===1?go():queue.push(go)});
  const sub=(msg,cb)=>{const id=++sid;msg.sid=id;subs[id]={msg,cb};if(ws.readyState===1)ws.send(JSON.stringify(msg));return()=>{delete subs[id]}};
  const dSnap=(p,m)=>({exists:m.exists,id:p.split("/").pop(),data:()=>m.data});
  const docs=a=>({docs:a.map(x=>({id:x.id,data:()=>x.data}))});
  const mkDoc=p=>({
    get:async()=>dSnap(p,await send({t:"get",path:p})),
    set:d=>send({t:"set",path:p,data:d}),update:d=>send({t:"update",path:p,data:d}),
    onSnapshot:cb=>sub({t:"subDoc",path:p},m=>cb(dSnap(p,m)))});
  const mkColl=(p,ob,wh)=>({
    doc:id=>mkDoc(p+"/"+id),add:d=>send({t:"add",path:p,data:d}),
    orderBy:f=>mkColl(p,f,wh),where:(f,o,v)=>mkColl(p,ob,[f,o,v]),
    onSnapshot:cb=>sub({t:"subColl",path:p,ob},m=>cb(docs(m.docs))),
    get:async()=>docs((await send({t:"query",path:p,ob,where:wh})).docs)});
  const db={doc:mkDoc,collection:p=>mkColl(p)};
  const user={id:async()=>uid};
  const sample=async(prompt)=>{
    const r=await fetch("/api/ai",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({prompt})});
    if(r.status===429)throw{code:"rate_limited"};if(!r.ok)throw{code:"not_granted"};return{text:(await r.json()).text||""};
  };
  window.claude={use:async n=>({db,user,sample}[n]||null)};
})();
