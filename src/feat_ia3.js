/* ================= Assistente de IA: vários servidores gratuitos com troca automática =================
   Servidor 1 = Gemini (Google AI Studio) · Servidor 2 = Groq · Servidor 3 = OpenRouter (modelos :free)
   Os nomes não aparecem para os usuários. */
function iaK(){return{g:store.get("iaKey",""),gq:store.get("iaKeyGq",""),or:store.get("iaKeyOr","")}}
iaKey=function(){const k=iaK();return k.g||k.gq||k.or};
const _iaHttpG=iaHttp;
iaHttp=async function(url,method,body,ms,hdr){if(!hdr)return _iaHttpG(url,method,body,ms);
 const H=Object.assign({"Content-Type":"application/json"},hdr);ms=ms||60000;const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);
 try{const r=await fetch(url,{method,headers:H,body:body?JSON.stringify(body):undefined,signal:ac.signal});const j=await r.json().catch(()=>({}));return{ok:r.ok,status:r.status,j}}finally{clearTimeout(t)}};
const iaRunG=iaRun;
function iaToOAI(body){const M=[];const sys=body.systemInstruction&&body.systemInstruction.parts.map(p=>p.text).join("\n");if(sys)M.push({role:"system",content:sys});let img=false;
 (body.contents||[]).forEach(c=>{const parts=c.parts||[];const hasImg=parts.some(p=>p.inline_data);if(hasImg)img=true;
  M.push({role:c.role==="model"?"assistant":"user",content:hasImg?parts.map(p=>p.inline_data?{type:"image_url",image_url:{url:"data:"+p.inline_data.mime_type+";base64,"+p.inline_data.data}}:{type:"text",text:p.text}):parts.map(p=>p.text||"").join("\n")})});
 return{M,img,max:(body.generationConfig&&body.generationConfig.maxOutputTokens)||2000}}
function iaClean(t){return String(t||"").replace(/<think>[\s\S]*?<\/think>/g,"").replace(/<think>[\s\S]*$/,"").trim()}
async function iaGqModels(key){const c=store.get("iaGqML",null);if(c&&Date.now()-c.t<864e5&&c.L.length)return c.L;
 const r=await iaHttp("https://api.groq.com/openai/v1/models","GET",null,20000,{"Authorization":"Bearer "+key});const L=((r.j&&r.j.data)||[]).map(m=>m.id).filter(id=>!/whisper|guard|tts|distil|prompt|orpheus|compound/i.test(id));if(L.length)store.set("iaGqML",{t:Date.now(),L});return L}
async function iaOrModels(){const c=store.get("iaOrML",null);if(c&&Date.now()-c.t<864e5&&c.L.length)return c.L;
 const r=await iaHttp("https://openrouter.ai/api/v1/models","GET",null,20000,{});const L=((r.j&&r.j.data)||[]).filter(m=>/:free$/.test(m.id)).map(m=>({id:m.id,ctx:m.context_length||0,img:((m.architecture&&m.architecture.input_modalities)||[]).includes("image")}));if(L.length)store.set("iaOrML",{t:Date.now(),L});return L}
async function iaOAI(url,key,models,o,extra){let last=null;for(const mdl of models.slice(0,3)){try{const r=await iaHttp(url,"POST",{model:mdl,messages:o.M,temperature:0.2,max_tokens:Math.min(o.max,4000)},70000,Object.assign({"Authorization":"Bearer "+key},extra||{}));
  if(!r.ok){const e=new Error((r.j.error&&(r.j.error.message||r.j.error))||("HTTP "+r.status));e.status=r.status;throw e}
  const t=iaClean(r.j.choices&&r.j.choices[0]&&r.j.choices[0].message&&r.j.choices[0].message.content);if(!t)throw new Error("Resposta vazia");S.iaUsed=mdl;return t}
 catch(e){last=e;if(e.status===401||e.status===403)break}}throw last||new Error("Sem modelo disponível")}
// modelos do Servidor 2 que enxergam imagem (os Llama 4 foram desligados em 2026; os Qwen 3.6 em diante leem imagem)
function iaGqVis(m){return /llama-4|vision|scout|maverick|[-\/]vl|qwen-?3\.[5-9]|qwen-?[4-9]/i.test(m)}
async function iaRunGq(body,key){const o=iaToOAI(body);const L=await iaGqModels(key);
 const pref=o.img?L.filter(iaGqVis).sort((a,b)=>b.localeCompare(a)):["llama-3.3-70b-versatile","openai/gpt-oss-120b","moonshotai/kimi-k2-instruct","qwen/qwen3-32b","llama-3.1-8b-instant"].filter(m=>L.includes(m)).concat(L.filter(m=>!iaGqVis(m)));
 if(!pref.length){const e=new Error(o.img?"noimg":"Sem modelo disponível");throw e}return iaOAI("https://api.groq.com/openai/v1/chat/completions",key,[...new Set(pref)],o)}
async function iaRunOr(body,key){const o=iaToOAI(body);const L=await iaOrModels();const rank=m=>(/llama-3\.3-70b|deepseek-chat|deepseek-v3|qwen.*(72|235)|gemma-3-27b|mistral-small/i.test(m.id)?0:1);
 const C=L.filter(m=>!o.img||m.img).sort((a,b)=>rank(a)-rank(b)||b.ctx-a.ctx).map(m=>m.id);if(!C.length)throw new Error(o.img?"noimg":"Sem modelo gratuito disponível");
 return iaOAI("https://openrouter.ai/api/v1/chat/completions",key,C,o,{"HTTP-Referer":"https://leolimauk.github.io/Leo-Lima-vet/","X-Title":"Clinica Vet Pro"})}
function iaHedge(tasks,stagger){return new Promise((res,rej)=>{let i=0,pending=0,done=false,timer=null;const errs=[];
 const fin=e=>{done=true;clearTimeout(timer);rej(e)};
 const launch=()=>{if(done||i>=tasks.length)return;const [nm,fn]=tasks[i++];pending++;clearTimeout(timer);if(i<tasks.length)timer=setTimeout(launch,stagger);
  fn().then(t=>{if(done)return;done=true;clearTimeout(timer);S.iaSrv=nm;res(t)}).catch(e=>{pending--;errs.push(e);if(done)return;if(/filtro de segurança/.test(e.message||""))return fin(e);if(i<tasks.length)launch();else if(pending===0)fin(iaAgg(errs))})};
 launch()})}
function iaAgg(errs){S.iaErrs=errs.map(e=>e.message==="noimg"?"sem-imagem":e.name==="AbortError"?"tempo":e.status?String(e.status):e instanceof TypeError?"rede":String(e.message||"erro").slice(0,40));const busy=errs.find(e=>e.message==="busy"||[429,500,502,503,504].includes(e.status));const net=errs.length&&errs.every(e=>e instanceof TypeError||e.name==="AbortError"||/fetch|network|Load failed/i.test(e.message||""));
 const e=new Error(net?"net":busy?"busy":((errs[errs.length-1]||{}).message||"Falha"));e.status=busy&&!net?503:(errs[errs.length-1]||{}).status;return e}
iaRun=async function(body){const k=iaK();const img=(body.contents||[]).some(c=>(c.parts||[]).some(p=>p.inline_data));
 const G=k.g?["Servidor 1",()=>iaRunG(body)]:null,Q=k.gq?["Servidor 2",()=>iaRunGq(body,k.gq)]:null,O=k.or?["Servidor 3",()=>iaRunOr(body,k.or)]:null;
 const P=(img?[G,Q,O]:[Q,G,O]).filter(Boolean);if(!P.length)throw new Error("Assistente não configurado");
 // respostas recentes (mesma pergunta) voltam na hora
 const key=img?"":nvHash(JSON.stringify(body.contents)+(body.systemInstruction?body.systemInstruction.parts[0].text.slice(-200):""));const C=store.get("iaCache",{});
 if(key&&C[key]&&Date.now()-C[key].t<7*864e5){S.iaSrv="memória";return C[key].a}
 const t=await iaHedge(P,img?14000:6000);
 if(key){C[key]={t:Date.now(),a:t};const ks=Object.keys(C).sort((x,y)=>C[y].t-C[x].t);ks.slice(40).forEach(x=>delete C[x]);store.set("iaCache",C)}return t};
// mensagens de erro mais claras
const _iaErrMsgO=typeof iaErrMsg==="function"?iaErrMsg:null;
iaErrMsg=function(e){const m=String(e&&e.message||e);if(m==="net")return "Não foi possível conectar a nenhum servidor do assistente. Verifique a internet (Wi-Fi/dados, VPN, DNS privado ou bloqueador de anúncios) e tente de novo.";return _iaErrMsgO?_iaErrMsgO(e):m};
// diagnóstico por servidor (sem revelar o provedor)
iaTeste=async function(){const o=document.getElementById("iaDiag");if(!o)return;const k=iaK();o.innerHTML="Testando…";const L=[];
 const t=async(nm,fn)=>{try{const r=await fn();L.push(nm+": "+(r.ok?"✅ ok":"❌ HTTP "+r.status+" "+esc(String((r.j.error&&(r.j.error.message||r.j.error))||"")).slice(0,120)))}catch(e){L.push(nm+": ❌ "+esc((e.name||"Erro")+" — "+(e.message||e)))}};
 if(k.g)await t("Servidor 1",()=>_iaHttpG("https://generativelanguage.googleapis.com/v1beta/models?pageSize=5","GET",null,20000));
 if(k.gq)await t("Servidor 2",()=>iaHttp("https://api.groq.com/openai/v1/models","GET",null,20000,{"Authorization":"Bearer "+k.gq}));
 if(k.or)await t("Servidor 3",()=>iaHttp("https://openrouter.ai/api/v1/key","GET",null,20000,{"Authorization":"Bearer "+k.or}));
 o.innerHTML=(L.length?L.join("<br/>"):"Nenhum servidor configurado.")+(S.iaSrv?"<br/>Último usado: "+S.iaSrv+(S.iaUsed?" ("+esc(S.iaUsed)+")":""):"")};
// chaves centrais (painel do administrador)
iaFetchKey=async function(){if(iaFetchKey._on)return;iaFetchKey._on=1;S.iaSt="load";let st="none";
 try{const j=await apxFS("GET","config/ia");const f=(j&&j.fields)||{};const g=n=>(f[n]&&f[n].stringValue)||"";if(g("k"))store.set("iaKey",g("k"));if(g("gq"))store.set("iaKeyGq",g("gq"));if(g("or"))store.set("iaKeyOr",g("or"));if(g("m"))store.set("iaModel",g("m"));if(iaKey())st="ok"}
 catch(e){st=e.status===403?"403":e.status===404?"none":(e instanceof TypeError?"net":"none")}finally{iaFetchKey._on=0;S.iaSt=st;if(location.hash.startsWith("#/ia"))rerender()}};
admIaSave=async function(){const v=i=>((document.getElementById(i)||{}).value||"").trim();const g=v("adIa"),gq=v("adIaGq"),or=v("adIaOr");
 if(!g&&!gq&&!or){toast("Cole pelo menos uma chave");return}store.set("iaKey",g);store.set("iaKeyGq",gq);store.set("iaKeyOr",or);store.set("iaModel","");
 try{await apxFS("PATCH","config/ia",{fields:{k:{stringValue:g},gq:{stringValue:gq},or:{stringValue:or},m:{stringValue:""}}});toast("Assistente salvo para todos os usuários")}
 catch(e){toast(e.status===403?"Salvo só neste aparelho — publique as regras do Firestore (config/ia).":"Salvo neste aparelho. Erro ao salvar para todos: "+e.message)}S.iaSt=null};
admIaCard=function(){const k=iaK();const fld=(id,lab,ph,val,link,how)=>'<div class="field" style="margin-top:8px"><label>'+lab+'</label><input class="inp" id="'+id+'" placeholder="'+ph+'" autocomplete="off" value="'+esc(val)+'" /><div class="xs muted" style="margin-top:3px">'+how+' <a href="javascript:void(0)" onclick="openExt(\''+link+'\')">abrir</a></div></div>';
 return '<div class="card"><h3>🤖 Assistente de IA</h3><p class="sm muted" style="margin:6px 0 4px">Cadastre uma ou mais chaves gratuitas. O app usa o Servidor 1 e, se ele falhar ou estiver lotado, passa sozinho para o 2 e o 3. Os usuários não veem as chaves nem os nomes dos serviços.</p>'+
 fld("adIa","Servidor 1 — Google AI Studio (Gemini)","AIza...",k.g,"https://aistudio.google.com/app/apikey","Entre com a conta Google → Create API key.")+
 fld("adIaGq","Servidor 2 — Groq","gsk_...",k.gq,"https://console.groq.com/keys","Crie a conta grátis → API Keys → Create API Key.")+
 fld("adIaOr","Servidor 3 — OpenRouter","sk-or-...",k.or,"https://openrouter.ai/settings/keys","Crie a conta grátis → Keys → Create Key (use modelos gratuitos).")+
 '<button class="btn pri block" style="margin-top:10px" onclick="admIaSave()">Salvar chaves</button><p class="xs muted" style="margin:8px 0 0">Depois de salvar, teste em Pergunte à IA → Diagnóstico.</p></div>'};
// painel: carrega as chaves salvas no servidor e mostra a situação
async function admIaLoad(){const st=document.getElementById("adIaSt");try{const j=await apxFS("GET","config/ia");const f=(j&&j.fields)||{};const g=n=>(f[n]&&f[n].stringValue)||"";
 [["adIa","k","iaKey"],["adIaGq","gq","iaKeyGq"],["adIaOr","or","iaKeyOr"]].forEach(([id,fk,sk])=>{const v=g(fk);const e=document.getElementById(id);if(v){store.set(sk,v);if(e&&!e.value)e.value=v}});
 if(st)st.innerHTML=(g("k")||g("gq")||g("or"))?"✅ Chaves salvas no servidor — valem para todos os usuários.":"⚠️ Nenhuma chave salva no servidor ainda.";}
 catch(e){if(st)st.innerHTML=e.status===403?"⚠️ O servidor não deixou ler/gravar as chaves: publique a regra <b>config/ia</b> no Firestore. Enquanto isso, as chaves ficam só neste aparelho.":e.status===404?"⚠️ Nenhuma chave salva no servidor ainda.":"Não foi possível verificar o servidor ("+esc(e.message)+")."}}
const _admIaCardS=admIaCard;admIaCard=function(){return _admIaCardS().replace('<button class="btn pri block" style="margin-top:10px" onclick="admIaSave()">','<div class="xs" id="adIaSt" style="margin-top:8px">Verificando o servidor…</div><button class="btn pri block" style="margin-top:10px" onclick="admIaSave().then(admIaLoad)">')};
const _vAdminI3=vAdmin;vAdmin=function(){const h=_vAdminI3();if(store.get("owner",false))AFTER.push(admIaLoad);return h};
