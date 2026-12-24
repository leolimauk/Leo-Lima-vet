/* ================= Pergunte à IA (Google Gemini — plano gratuito) com respostas baseadas no conteúdo do app ================= */
const IA_MODEL_DEF="gemini-2.5-flash";
const IA_LIM_DIA=40;
function iaIlim(){const a=store.get("auth",null);return !!(a&&emHash(String(a.email||"").trim().toLowerCase())==="p94u9h2g2u")}
function emHash(s){s+="|lmv";let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
function iaLimOk(){return iaIlim()||iaUsoHoje()<IA_LIM_DIA}
const IA_LIM_FOTO=10;
function iaFotoHoje(){const d=new Date().toISOString().slice(0,10),u=store.get("iaUsoF",{});return u.d===d?u.n:0}
function iaContaFoto(){const d=new Date().toISOString().slice(0,10),u=store.get("iaUsoF",{});store.set("iaUsoF",{d,n:(u.d===d?u.n:0)+1})}
function iaFotoOk(){return iaIlim()||iaFotoHoje()<IA_LIM_FOTO}
const IA_STOP=new Set("a o os as um uma uns umas de do da dos das no na nos nas em para por com sem que qual quais como quando onde porque por que e ou se ser ter tem ha há meu minha seu sua isso esse essa este esta pode posso devo deve fazer usar dar é são está estao estão foi muito mais menos sobre entre ao aos à às pelo pela pelos pelas animal paciente caso dose doses".split(" "));
function iaKey(){return store.get("iaKey","")}
function iaModel(){return store.get("iaModel","")||IA_MODEL_DEF}
const IA_SPW=new Set("cao caes cachorro cachorros gato gatos felino felina canino canina filhote adulto idoso grande pequeno conduta tratamento tratar usar qual indicado indicada recomendado melhor".split(" "));
const IA_SIN={antiemet:["vomito","nausea","emese"],analges:["dor","analgesia"],antibiot:["infeccao","bacterian"],antimicrob:["infeccao","bacterian"],anticonvuls:["convuls","epilep"],antiepilept:["convuls","epilep"],pulga:["pulga","ectoparasit"],vermif:["helmint","verme"],sedac:["sedacao","sedativ"],antiinflamat:["inflamac"],antifung:["fung","dermatofit"],diuret:["diuret","edema"],antihipertens:["hipertens"]};
function iaTerms(q){const T=iaTermsB(q);T.slice().forEach(t=>{for(const k in IA_SIN)if(t.startsWith(k))IA_SIN[k].forEach(x=>{if(!T.includes(x))T.push(x)})});return T}
function iaTermsB(q){return [...new Set(norm(q).replace(/[^a-z0-9à-ú ]/g," ").split(/\s+/).filter(w=>w.length>2&&!IA_STOP.has(w)&&!IA_SPW.has(w)).map(w=>w.length>7?w.slice(0,w.length-2):w))]}
function iaScore(s,T,W){let n=0;for(const t of T)if(s.includes(t))n+=W[t]||1;return n}
function iaDrugTxt(d){const sp=spOrd().filter(s=>d.d[s.id]).map(s=>{const e=d.d[s.id];return s.n+": "+doseText(d,s.id)+(e[2]?" "+e[2]:"")+(e[3]?" "+e[3]:"")+(e[4]&&e[0]!=null?" ("+e[4]+")":"")}).join("; ");
 const x=Object.keys(d.x).filter(k=>SPM[k]).map(k=>SPM[k].n+": "+d.x[k]).join("; ");
 return ("Fármaco: "+d.n+" ("+d.b+"). Indicações: "+d.i+". Doses: "+sp+(x?". Contraindicado: "+x:"")+". Contraindicações: "+d.ci+". Efeitos adversos: "+d.ae+(d.ctl&&CTL[d.ctl]?". Receita: "+CTL[d.ctl].s:"")).slice(0,1400)}
function iaContext(q){const T=iaTerms(q);if(!T.length)return{txt:"",refs:[]};const D=[];
 DRUGS.forEach(d=>D.push(["M",d,norm(d.n+" "+d.b),d._s+" "+norm(d.i+" "+d.ci)]));
 TOX.forEach(t=>D.push(["T",t,norm(t.n),t._s]));
 CASES.forEach(c=>D.push(["C",c,norm(c.title),c._s]));
 if(typeof QXS!=="undefined")QXS.forEach(x=>D.push(["Q",x,norm(x.n),x._s]));
 if(typeof PROT!=="undefined")PROT.forEach(p=>D.push(["P",p,norm(p.n),norm(p.n+" "+p.s+" "+p.p.join(" "))]));
 const W={};T.forEach(t=>{const df=D.filter(x=>x[3].includes(t)).length;W[t]=df?Math.log(D.length/df):0});
 const R=[];D.forEach(([k,o,ti,body])=>{const s=iaScore(body,T,W)+2*iaScore(ti,T,W);if(s>0)R.push([s,k,o])});
 R.sort((a,b)=>b[0]-a[0]);const mx=R.length?R[0][0]:0;for(let i=R.length-1;i>=0;i--)if(R[i][0]<mx*0.3)R.splice(i,1);
const top=[],cnt={M:0,T:0,C:0,Q:0,P:0},lim={M:7,T:3,C:2,Q:2,P:2};
 for(const r of R){if(cnt[r[1]]<lim[r[1]]){cnt[r[1]]++;top.push(r)}if(top.length>=14)break}
 const refs=[],parts=top.map(([,k,o],i)=>{const tag="F"+(i+1);let t="",h="",n="";
  if(k==="M"){t=iaDrugTxt(o);h="#/bulario/"+o.id;n="Monografia: "+o.n}
  else if(k==="T"){t=("Toxicologia: "+o.n+" ("+o.sp+"). Dose tóxica: "+(o.dose||"")+". Mecanismo: "+o.mech+". Sinais: "+o.sx+". Tratamento: "+(o.tx||"")+(o.ant?". Antídoto: "+o.ant:"")).slice(0,1200);h="#/tox/"+o.id;n="Toxicologia: "+o.n}
  else if(k==="C"){t=("Caso clínico: "+o.title+" ("+o.sp+"). "+o.ctx+" Conduta: "+(o.pts||[]).join(" ")).slice(0,1100);h="#/casos/"+o.id;n="Caso: "+o.title}
  else if(k==="Q"){t=("Diagnóstico por queixa: "+o.n+". "+o.def+" Diferenciais: "+o.ddx.map(x=>x.join(": ")).join("; ")).replace(/\[\[[^\]]*\]\]/g,"").slice(0,1200);h="#/diag/"+o.id;n="Diagnóstico: "+o.n}
  else if(k==="P"){t=("Protocolo de emergência: "+o.n+" ("+(o.sp||"")+"). "+o.s+" Passos: "+o.p.join(" ")).replace(/\[\[([\d.,–-]+)\|[^\]]*\]\]/g,"$1 mL/kg").slice(0,1300);h="#/protocolos/"+o.id;n="Protocolo: "+o.n}
  refs.push({tag,h,n});return "["+tag+"] "+t});
 return{txt:parts.join("\n\n"),refs}}
function iaSystem(){const c=typeof curG==="function"?curG():null;
 return "Você é um assistente de apoio clínico para médicos-veterinários no Brasil, dentro do app Clínica Vet Pro. Responda em português do Brasil, de forma objetiva e organizada (tópicos curtos). "+
 "Use PRIORITARIAMENTE as FONTES DO APP fornecidas na mensagem; cite-as no texto pelo marcador entre colchetes, ex.: [F1]. Nunca invente doses: se a dose não estiver nas fontes, diga que não está no conteúdo do app e recomende conferir em literatura (Plumb's, BSAVA). "+
 "Se usar conhecimento geral que não está nas fontes, sinalize com a frase \"(fora do conteúdo do app — confirme na literatura)\". Considere diferenças entre espécies (ex.: toxicidade em gatos). Não substitui avaliação clínica; não dê orientação diretamente a tutores leigos."+
 (c?" Paciente em atendimento: "+(SPM[c.sp]||{}).n+(c.w?", "+c.w+" kg":"")+(c.nome?" ("+c.nome+")":"")+". Considere-o se a pergunta não indicar outro.":"")}
function iaUsoHoje(){const d=new Date().toISOString().slice(0,10),u=store.get("iaUso",{});return u.d===d?u.n:0}
function iaConta(){const d=new Date().toISOString().slice(0,10),u=store.get("iaUso",{});store.set("iaUso",{d,n:(u.d===d?u.n:0)+1})}
async function iaHttp(url,method,body,ms){const key=iaKey();const H={"Content-Type":"application/json","x-goog-api-key":key};ms=ms||60000;
 const CH=window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&Capacitor.Plugins&&Capacitor.Plugins.CapacitorHttp;
 if(CH&&!iaHttp._nativeBad){try{const r=await Promise.race([CH.request({url,method,headers:H,data:body||undefined,connectTimeout:25000,readTimeout:45000,responseType:"json"}),new Promise((_,rej)=>setTimeout(()=>rej(new Error("native-timeout")),50000))]);let j=r.data;if(typeof j==="string"){try{j=JSON.parse(j)}catch(e){j={}}}return{ok:r.status>=200&&r.status<300,status:r.status,j:j||{}}}catch(e){iaHttp._nativeBad=1}}
 const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);try{const r=await fetch(url,{method,headers:H,body:body?JSON.stringify(body):undefined,signal:ac.signal});const j=await r.json().catch(()=>({}));return{ok:r.ok,status:r.status,j}}finally{clearTimeout(t)}}
async function iaModelList(){const c=store.get("iaML",null);if(c&&Date.now()-c.t<864e5&&c.L.length)return c.L;
 try{const r=await iaHttp("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200","GET",null,20000);const L=(r.j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes("generateContent")).map(m=>m.name.replace(/^models\//,"")).filter(n=>/^gemini/.test(n)&&/flash/.test(n)&&!/tts|image|live|audio|embed|exp|thinking/.test(n));
  if(L.length)store.set("iaML",{t:Date.now(),L});return L}catch(e){return[]}}
function iaVer(n){const m=n.match(/gemini-(\d+(?:\.\d+)?)/);return m?parseFloat(m[1]):0}
function iaBusy(e){return [429,500,502,503,504].includes(e.status)||/high demand|overload|unavailable|exhaust|quota|rate|try again/i.test(e.message||"")}
async function iaCall(msgs,ctx){const body={systemInstruction:{parts:[{text:iaSystem()}]},contents:msgs.map((m,i)=>({role:m.r==="u"?"user":"model",parts:[{text:(i===msgs.length-1&&m.r==="u"&&ctx?"FONTES DO APP:\n"+ctx+"\n\nPERGUNTA: ":"")+m.t}]})),generationConfig:{temperature:0.2,maxOutputTokens:3000}};
 return iaRun(body)}
async function iaRun(body){const B="https://generativelanguage.googleapis.com/v1beta/models";body=JSON.parse(JSON.stringify(body));body.generationConfig=Object.assign({},body.generationConfig,{maxOutputTokens:Math.max(8192,(body.generationConfig||{}).maxOutputTokens||0)});
 const go=async(mdl,think)=>{const bd=JSON.parse(JSON.stringify(body));if(think)bd.generationConfig.thinkingConfig={thinkingBudget:0};
  const r=await iaHttp(B+"/"+encodeURIComponent(mdl)+":generateContent","POST",bd,60000);if(!r.ok){const e=new Error((r.j.error&&r.j.error.message)||("HTTP "+r.status));e.status=r.status;throw e}return r.j};
 const run=async mdl=>{const th=/^gemini-2\.5-flash/.test(mdl);try{return await go(mdl,th)}catch(e){if(th&&e.status===400&&/think/i.test(e.message))return await go(mdl,false);throw e}};
 const pref=iaModel(),tried=new Set();let last=null;
 const tryM=async mdl=>{if(!mdl||tried.has(mdl))return null;tried.add(mdl);for(let k=0;k<2;k++){try{const j=await run(mdl);S.iaUsed=mdl;return j}catch(e){last=e;if(e.status===404||e.status===400&&/not found|not supported/i.test(e.message))return null;if(!iaBusy(e))throw e;if(e.status===429)return null;await new Promise(r=>setTimeout(r,1500))}}return null};
 let j=await tryM(pref);
 if(!j){const L=(await iaModelList()).slice().sort((a,b)=>(/lite/.test(a)-/lite/.test(b))||iaVer(b)-iaVer(a));for(const m of L){j=await tryM(m);if(j)break;if(tried.size>=5)break}}
 if(!j){const e=new Error(last&&iaBusy(last)?"busy":(last?last.message:"Nenhum modelo disponível"));e.status=last&&iaBusy(last)?503:(last&&last.status);throw e}
 const c=(j.candidates||[])[0];const t=c&&c.content&&(c.content.parts||[]).map(p=>p.thought?"":(p.text||"")).join("");
 if(c&&c.finishReason==="MAX_TOKENS"&&t&&!/^Continue exatamente/.test(((body.contents.slice(-1)[0]||{}).parts||[{}])[0].text||"")){const b2=JSON.parse(JSON.stringify(body));b2.contents=b2.contents.concat([{role:"model",parts:[{text:t}]},{role:"user",parts:[{text:"Continue exatamente de onde parou, sem repetir."}]}]);try{const t2=await iaRun(b2);return t+t2}catch(e){return t+"\n\n(resposta incompleta — pergunte novamente para continuar)"}}
 if(!t)throw new Error(c&&c.finishReason==="SAFETY"?"A resposta foi bloqueada pelo filtro de segurança. Reformule a pergunta.":"Resposta vazia (motivo: "+((c&&c.finishReason)||"desconhecido")+"). Tente de novo.");return t}
async function iaTeste(){const o=document.getElementById("iaDiag");if(o)o.textContent="Testando…";try{const r=await iaHttp("https://generativelanguage.googleapis.com/v1beta/models?pageSize=50","GET",null,20000);
 const ms=(r.j.models||[]).map(m=>m.name.replace(/^models\//,"")).filter(n=>/flash/.test(n)).slice(0,4);if(o)o.textContent=r.ok?"✅ Conexão OK ("+(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&!iaHttp._nativeBad?"nativa":"navegador")+"). Último modelo usado: "+(S.iaUsed||iaModel())+". Disponíveis: "+ms.join(", "):"❌ HTTP "+r.status+": "+((r.j.error&&r.j.error.message)||"")}catch(e){if(o)o.textContent="❌ "+(e.name||"Erro")+": "+(e.message||e)}}
function iaMd(t,refs){let h=esc(t);h=h.replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/^#{1,4}\s*(.+)$/gm,"<b>$1</b>").replace(/^\s*[-*•]\s+/gm,"• ");
 h=h.replace(/\[(F\d+(?:\s*[,;]\s*F\d+)*)\]/g,(m,g)=>g.split(/\s*[,;]\s*/).map(f=>{const r=(refs||[]).find(x=>x.tag===f);return r?'<a class="iaref" href="'+r.h+'">'+f+'</a>':f}).join(" "));
 return h.replace(/\n/g,"<br/>")}
function vIa(){const C=S.iaChat||(S.iaChat=store.get("iaChat",[]));
 if(!iaKey()){if(!S.iaSt)iaFetchKey();const st=S.iaSt||"load",own=store.get("owner",false);if(!own&&!S.iaOwnChk&&typeof ownerCheck==="function"){S.iaOwnChk=1;ownerCheck()}
  const head='<div class="stack"><h1 style="margin:0;display:flex;align-items:center;gap:10px">'+vsym("","width:26px;height:32px;color:var(--accent)")+'Pergunte à IA</h1>';
  if(st==="load")return head+'<div class="empty">Carregando o assistente…</div></div>';
  if(own)return head+'<div class="card"><h3>Ativar o assistente (gratuito)</h3>'+(st==="403"?'<div class="note bad" style="margin:8px 0">O servidor ainda não permite ler a configuração do assistente: publique as regras novas do Firestore (config/ia) e tente de novo.</div>':'')+
   '<ol class="sm" style="margin:8px 0 10px 18px;padding:0"><li>Abra <a href="javascript:void(0)" onclick="openExt(\'https://aistudio.google.com/app/apikey\')">aistudio.google.com/app/apikey</a> e entre com sua conta Google.</li><li>Toque em <b>Create API key</b> (Criar chave de API) e copie a chave (começa com AIza).</li><li>Cole abaixo e toque em <b>Ativar</b>. Vale para todos os usuários, e eles não veem a chave.</li></ol>'+
   '<div class="row" style="gap:8px"><input class="inp" id="adIa" placeholder="AIza..." autocomplete="off" style="flex:1" /><button class="btn pri" onclick="admIaSave().then(()=>{S.iaSt=null;rerender()})">Ativar</button></div>'+
   '<p class="xs muted" style="margin:10px 0 0">Sem cartão e sem custo. Visível só para o administrador.</p></div></div>';
  return head+'<div class="empty">'+(st==="net"?"Sem conexão com a internet. Tente de novo quando estiver on-line.":"O assistente ainda não foi ativado pelo administrador. Tente novamente mais tarde.")+'<br/><button class="btn sm" style="margin-top:10px" onclick="S.iaSt=null;rerender()">Tentar de novo</button></div></div>'}
 const usados=iaUsoHoje();
 return '<div class="stack"><div class="row between" style="gap:8px"><h1 style="margin:0;display:flex;align-items:center;gap:10px">'+vsym("","width:26px;height:32px;color:var(--accent)")+'Pergunte à IA</h1>'+(C.length?'<button class="btn sm" onclick="S.iaChat=[];store.set(\'iaChat\',[]);rerender()">Nova conversa</button>':"")+'</div>'+
 '<div class="note info sm" style="margin:0">Respostas baseadas no conteúdo do app (monografias, toxicologia, protocolos, diagnósticos e casos), com as fontes em links. Apoio clínico — confira sempre. '+(iaIlim()?'Perguntas e fotos ilimitadas.':usados+'/'+IA_LIM_DIA+' perguntas e '+iaFotoHoje()+'/'+IA_LIM_FOTO+' exames por foto hoje.')+'</div>'+
 (C.length?"":'<div class="wrapc">'+["Gato com DRC e vômito: qual antiemético usar?","Cão intoxicado por chocolate: conduta","Dose de meloxicam em gato e cuidados","Diferenciais de poliúria e polidipsia em cão idoso"].map(x=>'<button class="chip" onclick="document.getElementById(\'iaQ\').value=this.textContent;iaSend()">'+x+'</button>').join("")+'</div>')+
 '<div id="iaLog" class="stack" style="gap:10px">'+C.map(m=>m.r==="u"?'<div class="iab iau">'+esc(m.t)+'</div>':'<div class="iab iaa">'+iaMd(m.t,m.refs)+(m.refs&&m.refs.length?'<div class="iasrc"><b>Fontes do app:</b> '+m.refs.map(r=>'<a href="'+r.h+'">'+r.tag+' · '+esc(r.n)+'</a>').join(" · ")+'</div>':"")+'</div>').join("")+'</div>'+
 '<div class="iabar"><textarea class="inp" id="iaQ" rows="2" placeholder="Pergunte sobre doenças, doses, condutas..." onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();iaSend()}"></textarea><div class="row" style="gap:6px"><button class="btn" aria-label="Ditar" onclick="ditar(\'iaQ\',this)">🎤</button><button class="btn pri" id="iaBtn" onclick="iaSend()">Enviar</button></div></div>'+
 '<p class="xs muted">Assistente de IA para apoio clínico. Não inclua nomes ou dados de tutores nas perguntas. <a href="javascript:void(0)" onclick="iaTeste()">Diagnóstico</a></p><p class="xs muted" id="iaDiag"></p></div>'}
async function iaSend(){const el=document.getElementById("iaQ"),q=(el.value||"").trim();if(!q)return;
 if(!iaLimOk()){toast("Limite de "+IA_LIM_DIA+" perguntas por dia atingido");return}
 const C=S.iaChat||(S.iaChat=[]);const ctx=iaContext(q);C.push({r:"u",t:q});const b=document.getElementById("iaBtn");
 route._keep=true;rerender();const log=document.getElementById("iaLog");log.insertAdjacentHTML("beforeend",'<div class="iab iaa" id="iaWait">Pensando…</div>');const t0=Date.now();clearInterval(iaSend._iv);iaSend._iv=setInterval(()=>{const w=document.getElementById("iaWait");if(!w){clearInterval(iaSend._iv);return}w.textContent="Pensando… "+Math.round((Date.now()-t0)/1000)+" s"},1000);document.getElementById("iaWait").scrollIntoView({block:"center"});
 try{const hist=C.slice(-7);const t=await iaCall(hist,ctx.txt);clearInterval(iaSend._iv);iaConta();C.push({r:"a",t,refs:ctx.refs.filter(r=>t.includes(r.tag))});store.set("iaChat",C.slice(-30));route._keep=true;rerender();const L=document.querySelectorAll(".iab");if(L.length)L[L.length-1].scrollIntoView({block:"start"})}
 catch(e){clearInterval(iaSend._iv);C.pop();const w=document.getElementById("iaWait");const m=String(e.message||"");const msg=m==="net"&&typeof iaErrMsg==="function"?iaErrMsg(e):m==="busy"||e.status===503?"O assistente está com muita demanda agora (servidores ocupados). Aguarde 1 ou 2 minutos e toque em Enviar de novo.":e.status===429||/quota|exhausted/i.test(m)?"O assistente atingiu o limite de uso no momento. Aguarde um minuto (ou tente amanhã) e pergunte de novo.":e.status===400&&/API key/i.test(m)||e.status===403?(store.set("iaKey",""),store.get("owner",false)?"Chave do assistente inválida — atualize em Menu → Usuários (admin) → Assistente de IA.":"O assistente está temporariamente indisponível. Tente mais tarde."):e.name==="AbortError"||/timeout|timed out/i.test(m)?"A IA demorou demais para responder. Tente de novo ou faça uma pergunta mais curta.":e instanceof TypeError||/network|connect|resolve host|Unable/i.test(m)?"Falha de conexão com o assistente ("+m+"). Verifique a internet; se persistir, toque em Diagnóstico.":"Não foi possível responder: "+m;
  if(w)w.outerHTML='<div class="note bad">'+esc(msg)+'</div>';const i=document.getElementById("iaQ");if(i)i.value=q}}

async function iaFetchKey(){if(iaFetchKey._on)return;iaFetchKey._on=1;S.iaSt="load";let st="none";try{const j=await apxFS("GET","config/ia");const k=j&&j.fields&&j.fields.k&&j.fields.k.stringValue;if(k){store.set("iaKey",k);if(j.fields.m&&j.fields.m.stringValue)store.set("iaModel",j.fields.m.stringValue);st="ok"}}catch(e){st=e.status===403?"403":e.status===404?"none":(e instanceof TypeError?"net":"none")}finally{iaFetchKey._on=0;S.iaSt=st;if(location.hash.startsWith("#/ia"))rerender()}}
async function admIaSave(){const k=(document.getElementById("adIa").value||"").trim();if(k&&k.length<20){toast("Chave inválida");return}
 try{if(!k){toast("Cole a chave");return}await apxFS("PATCH","config/ia",{fields:{k:{stringValue:k},m:{stringValue:""}}});store.set("iaKey",k);store.set("iaModel","");toast(k?"Assistente de IA ativado para todos os usuários":"Assistente desativado")}catch(e){if(k){store.set("iaKey",k);store.set("iaModel","")}toast(e.status===403?"Ativado só neste aparelho — publique as regras do Firestore (config/ia) para liberar para todos.":"Ativado neste aparelho. Erro ao salvar para todos: "+e.message)}}
function admIaCard(){return '<div class="card"><h3>🤖 Assistente de IA</h3><p class="sm muted" style="margin:6px 0 10px">Cole aqui a chave da API gratuita do Google AI Studio (aistudio.google.com → Get API key). Ela vale para todos os usuários e não aparece para eles.</p><div class="row" style="gap:8px"><input class="inp" id="adIa" placeholder="AIza..." autocomplete="off" value="'+esc(iaKey())+'" style="flex:1" /><button class="btn pri" onclick="admIaSave()">Salvar</button></div></div>'}
