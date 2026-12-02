try{require("fs").readFileSync(require("path").join(__dirname,".env"),"utf8").split(/\r?\n/).forEach(l=>{const m=l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].replace(/^["']|["']$/g,"")})}catch(e){}
const http=require("http"),fs=require("fs"),path=require("path"),{WebSocketServer}=require("ws");
const PORT=process.env.PORT||3000,PUB=path.join(__dirname,"public"),DBF=path.join(__dirname,"data.json");
let docs={};try{docs=JSON.parse(fs.readFileSync(DBF,"utf8"))}catch(e){}
let dirty=false;setInterval(()=>{if(dirty){dirty=false;fs.writeFile(DBF,JSON.stringify(docs),()=>{})}},3000);
const MIME={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8"};

const server=http.createServer((req,res)=>{
  if(req.method==="POST"&&req.url==="/api/ai"){
    let b="";req.on("data",c=>{b+=c;if(b.length>20000)req.destroy()});
    req.on("end",async()=>{
      const E=process.env,P={groq:["https://api.groq.com/openai/v1","llama-3.3-70b-versatile"],openrouter:["https://openrouter.ai/api/v1","meta-llama/llama-3.3-70b-instruct:free"],ollama:["http://localhost:11434/v1","llama3.2"]}[E.AI_PROVIDER]||[];
      const base=E.AI_BASE_URL||P[0],key=E.AI_API_KEY,model=E.AI_MODEL||P[1];
      if(!key&&!(base&&/localhost|127\.0\.0\.1/.test(base))){res.writeHead(501);return res.end("{}")}
      try{
        const prompt=String(JSON.parse(b).prompt).slice(0,4000);let r,text="";
        if(base){
          r=await fetch(base.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"content-type":"application/json",...(key?{authorization:"Bearer "+key}:{})},
            body:JSON.stringify({model,max_tokens:200,messages:[{role:"user",content:prompt}]})});
          if(r.ok)text=((await r.json()).choices?.[0]?.message?.content)||"";
        }else{
          r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",
            headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01"},
            body:JSON.stringify({model:model||"claude-haiku-5-5",max_tokens:200,messages:[{role:"user",content:prompt}]})});
          if(r.ok)text=((await r.json()).content||[]).map(c=>c.text||"").join("");
        }
        if(!r.ok){res.writeHead(r.status===429?429:502);return res.end("{}")}
        res.writeHead(200,{"content-type":"application/json"});res.end(JSON.stringify({text}));
      }catch(e){res.writeHead(500);res.end("{}")}
    });return;
  }
  let f=decodeURIComponent(req.url.split("?")[0]);if(f==="/")f="/index.html";
  const p=path.join(PUB,path.normalize(f));
  if(!p.startsWith(PUB)){res.writeHead(403);return res.end()}
  fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);return res.end("404")}
    res.writeHead(200,{"content-type":MIME[path.extname(p)]||"application/octet-stream"});res.end(d)});
});

const wss=new WebSocketServer({server});
const subs=new Set();
const parent=p=>p.split("/").slice(0,-1).join("/");
const list=(c,ob,wh)=>{
  let a=Object.keys(docs).filter(k=>parent(k)===c).map(k=>({id:k.split("/").pop(),data:docs[k]}));
  if(wh)a=a.filter(x=>x.data[wh[0]]===wh[2]);
  if(ob)a.sort((x,y)=>(x.data[ob]>y.data[ob])-(x.data[ob]<y.data[ob]));
  return a;
};
const snap=s=>{
  if(s.ws.readyState!==1)return;
  s.ws.send(JSON.stringify(s.kind==="doc"?{t:"snap",sid:s.sid,exists:s.path in docs,data:docs[s.path]||null}:{t:"snap",sid:s.sid,docs:list(s.path,s.ob)}));
};
const changed=p=>{dirty=true;subs.forEach(s=>{if(s.kind==="doc"?s.path===p:s.path===parent(p))snap(s)})};

wss.on("connection",ws=>{
  const reply=o=>ws.readyState===1&&ws.send(JSON.stringify({t:"res",...o}));
  ws.on("message",raw=>{
    let q;try{q=JSON.parse(raw)}catch(e){return}
    if(q.t==="subDoc"||q.t==="subColl"){const s={ws,sid:q.sid,kind:q.t==="subDoc"?"doc":"coll",path:q.path,ob:q.ob};subs.add(s);snap(s)}
    else if(q.t==="set"){docs[q.path]=q.data;changed(q.path);reply({rid:q.rid})}
    else if(q.t==="update"){docs[q.path]={...(docs[q.path]||{}),...q.data};changed(q.path);reply({rid:q.rid})}
    else if(q.t==="add"){const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),p=q.path+"/"+id;docs[p]=q.data;changed(p);reply({rid:q.rid,id})}
    else if(q.t==="get")reply({rid:q.rid,exists:q.path in docs,data:docs[q.path]||null});
    else if(q.t==="query")reply({rid:q.rid,docs:list(q.path,q.ob,q.where)});
  });
  ws.on("close",()=>{subs.forEach(s=>{if(s.ws===ws)subs.delete(s)})});
});
server.listen(PORT,()=>console.log("Le Trésor du Désert : http://localhost:"+PORT));
