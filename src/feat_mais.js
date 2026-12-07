/* ================= Segurança clínica, nuvem, lembretes e painel de assinantes ================= */

/* ---------- 1. Condições do paciente → alertas automáticos ---------- */
const CONDS=[["renal","🫘 Doença renal"],["hep","🟤 Hepatopata"],["card","❤️ Cardiopata"],["gest","🤰 Gestante/lactante"],["filhote","🍼 Filhote"],["idoso","👴 Idoso"],["mdr1","🧬 MDR1 (sensível)"],["diab","🩸 Diabético"],["epil","⚡ Epiléptico"]];
const COND_R={
 renal:[[/gentamic|amicac|tobramic|neomic|anfoteric|cisplat|polimix|colistin|zoledr|pamidron/i,"Nefrotóxico: evitar em doença renal; se indispensável, hidratação, menor dose eficaz e creatinina/urinálise a cada 48–72 h."]],
 hep:[[/cetoconaz|itraconaz|paracetamol|acetamin|fenobarb|carprofen|lomustin|azatiopr|metotrex|estanozol|nandrolon|tetraciclin|halotan|mebendaz/i,"Hepatotóxico ou de metabolização hepática importante: evitar ou reduzir a dose e monitorar ALT/FA/bilirrubina."]],
 card:[[/cetamin|xilazin|dexmedetomid|medetomid|detomid|romifid|acepromaz|propofol|isoflur|sevoflur|doxorrub|teofilin|aminofilin|levotirox|cisaprid|hidroxietilam|salina hipert|dobutamin|adrenalin|epinefr|atropin|glicopirr/i,"Cardiopata: pode causar bradi/taquicardia, hipotensão, arritmia ou sobrecarga de volume — menor dose eficaz, monitorar ECG e pressão arterial."]],
 gest:[[/griseofulv|misoprost|cabergolin|aglepriston|dinoprost|cloprosten|prostagland|dexametason|enrofloxac|marbofloxac|ciprofloxac|pradofloxac|orbifloxac|doxiciclin|tetraciclin|oxitetraciclin|minociclin|metronidazol|enalapril|benazepril|ramipril|lisinopril|metimazol|carbimazol|mitotan|estradiol|estrog|tamoxif|albendaz|varfarin|warfarin|isotretin|acitretin|trilostan|ciclofosf|clorambuc|lomustin|vincrist|doxorrub|ribavir|misoprost|finasterid|testoster|nandrolon|estanozol/i,"Gestação/lactação: risco teratogênico, abortivo ou de passagem para o leite — evitar ou avaliar risco-benefício."]],
 filhote:[[/enrofloxac|marbofloxac|ciprofloxac|pradofloxac|orbifloxac|levofloxac/i,"Filhote: fluoroquinolonas podem lesar a cartilagem em crescimento (evitar em cães de raças grandes < 12–18 meses)."],[/doxiciclin|tetraciclin|oxitetraciclin|minociclin/i,"Filhote: tetraciclinas podem manchar os dentes em formação."]],
 mdr1:[[/ivermect|moxidect|milbemic|selamect|doramect|emodeps|loperam|acepromaz|butorfan|vincrist|vimblast|doxorrub|ondansetr|digox|ciclospor/i,"MDR1/ABCB1: risco de neurotoxicidade grave — evitar ou reduzir a dose (ex.: acepromazina e butorfanol 25–50% da dose; lactonas macrocíclicas só em dose preventiva)."]],
 diab:[[/predniso|dexametas|metilpred|triancin|betamet|hidrocort|fludrocort|budeson|megestrol|medroxiprog|hidroclorotiaz|clortalid/i,"Diabético: pode causar hiperglicemia ou resistência à insulina — monitorar glicemia e ajustar a insulina."]],
 epil:[[/tramadol|enrofloxac|ciprofloxac|marbofloxac|metronidazol|acepromaz|teofilin|aminofilin|bupropion|clomipram|amitriptil|fluoxet|imipenem|metoclopram|cefepim/i,"Epiléptico: pode reduzir o limiar convulsivo — usar com cautela e monitorar."]]};
function curConds(){const c=typeof curG==="function"?curG():null;return c&&Array.isArray(c.cond)?c.cond:[]}
function condAlertsFor(name,cls){const C=curConds();if(!C.length)return[];const n=String(name||""),out=[];
 C.forEach(k=>{(COND_R[k]||[]).forEach(([re,t])=>{if(re.test(n))out.push([k,t])});
  if(k==="renal"||k==="hep"){const first=norm(n).split(/[\s(\/+-]/)[0];const a=first.length>4&&typeof AJ!=="undefined"?AJ.find(x=>x[1].includes(k==="renal"?"r":"h")&&norm(x[0]).includes(first)):null;if(a&&!out.some(o=>o[0]===k))out.push([k,a[2]])}
  if(k==="renal"&&cls==="aine"&&!out.some(o=>o[0]==="renal"))out.push([k,"AINE em paciente renal: risco de lesão renal aguda — evitar ou usar a menor dose pelo menor tempo, com hidratação e creatinina."]);
  if(k==="hep"&&cls==="aine"&&!out.some(o=>o[0]==="hep"))out.push([k,"AINE em hepatopata: risco de hepatotoxicidade (ex.: carprofeno em cães) — monitorar enzimas."]);
  if(k==="filhote"&&cls==="aine")out.push([k,"Filhote: evitar AINE antes de 6 semanas de idade; função renal e hepática imaturas."]);
  if(k==="idoso"&&["anest","analg","aine","neuro","cardio"].includes(cls))out.push([k,"Idoso: começar pela menor dose da faixa e checar função renal e hepática."]);
  if(k==="card"&&cls==="aine"&&!out.some(o=>o[0]==="card"))out.push([k,"Cardiopata com IECA/diurético: AINE aumenta o risco renal (\"triple whammy\") — evitar a associação."])});
 return out}
function condBox(name,cls){const A=condAlertsFor(name,cls);if(!A.length)return"";const L=Object.fromEntries(CONDS);
 return '<div class="note bad" style="margin:10px 0">⚠️ <b>Atenção para o paciente em atendimento</b>'+A.map(([k,t])=>'<div style="margin-top:6px"><b>'+L[k]+':</b> '+esc(t)+'</div>').join("")+'</div>'}
function condChips(sel,onclick){return '<div class="wrapc">'+CONDS.map(([k,l])=>'<button class="chip '+(sel.includes(k)?"on":"")+'" onclick="'+onclick.replace("$K",k)+'">'+l+'</button>').join("")+'</div>'}
function pcCondTog(id,k){const p=pcP(id);if(!p)return;p.cond=p.cond||[];const i=p.cond.indexOf(k);if(i>=0)p.cond.splice(i,1);else p.cond.push(k);pcSave();const c=curG();if(c&&c.pid===id){c.cond=p.cond.slice();store.set("cur",c)}route._keep=true;rerender()}
function curCondTog(k){const c=curG();if(!c)return;c.cond=c.cond||[];const i=c.cond.indexOf(k);if(i>=0)c.cond.splice(i,1);else c.cond.push(k);store.set("cur",c);if(c.pid){const p=pcP(c.pid);if(p){p.cond=c.cond.slice();pcSave()}}route._keep=true;rerender()}
// paciente: chips de condições
const _vPacM=vPac;vPac=function(id,sub){const h=_vPacM(id,sub);const p=id?pcP(id):null;if(!p)return h;const box='<div class="card" style="margin-bottom:12px"><h3 style="margin:0 0 6px">Condições clínicas</h3><p class="xs muted" style="margin:0 0 8px">Ao atender este paciente, o bulário, as calculadoras e a receita avisam sobre fármacos de risco.</p>'+condChips(p.cond||[],"pcCondTog(\'"+id+"\',\'$K\')")+'</div>';
 const i=h.indexOf("</button>");return i>0&&h.startsWith("<button")?h.slice(0,i+9)+box+h.slice(i+9):box+h};
// leva as condições junto ao atender
const _curFromPacM=curFromPac;curFromPac=function(id){_curFromPacM(id);const p=pcP(id),c=curG();if(p&&c){c.cond=(p.cond||[]).slice();store.set("cur",c);route._keep=true;rerender()}};
// faixa do paciente mostra as condições
const _curBarM=curBar;curBar=function(page,arg){const h=_curBarM(page,arg),c=curG();if(!c||!h)return h;const C=curConds(),L=Object.fromEntries(CONDS);
 return h+'<div class="curcond">'+(C.length?C.map(k=>'<span class="tag t-warn">'+L[k]+'</span>').join(""):'<span class="xs muted">Sem condições marcadas</span>')+'<button class="btn sm ghost" onclick="S.curCondOpen=!S.curCondOpen;route._keep=true;rerender()">'+(S.curCondOpen?"Fechar":"Condições")+'</button></div>'+(S.curCondOpen?'<div class="card" style="margin:-4px 0 12px">'+condChips(C,"curCondTog(\'$K\')")+'</div>':"")};
// monografia, calculadora e extra-label
const _vDrugM=vDrug;vDrug=function(id){const d=DM[id];const h=_vDrugM(id);return d?condBox(d.n,d.c)+h:h};
const _cDoseM=CALC.dose;CALC.dose=function(){const h=_cDoseM();const d=DM[S.calcDrug];return d?h.replace('<div class="out" id="cOut"',condBox(d.n,d.c)+'<div class="out" id="cOut"'):h};
const _calcAloM=calcAlo;calcAlo=function(){_calcAloM();const o=document.getElementById("aOut");const fi=S.aloF!=null&&FARM[S.aloF]?S.aloF:null;const n=fi!=null?FARM[fi][0]:(S.aloN||"");if(o&&n){const b=condBox(n,/^M01A|AINE|anti-inflamat/i.test(fi!=null?FARM[fi][1]:"")?"aine":"");if(b)o.insertAdjacentHTML("afterbegin",b)}};

/* ---------- 2. Receita: interações e alertas na hora + repetir última receita ---------- */
function rxChecks(){const R=S.rx,items=R.items||[];let h="";
 const nm=items.map(i=>{const d=i.id&&DM[i.id]?DM[i.id]:DRUGS.find(x=>x.n===i.n);return d?d.n:i.n});
 if(items.length>1&&typeof interPairs==="function"){const P=interPairs(nm);if(P.length)h+='<div class="note bad"><b>⚠️ '+P.length+' interação(ões) entre os itens da receita</b>'+(P.some(p=>p.r.sev==="Grave")?" — inclui interação grave":"")+'</div><div class="stack" style="margin:8px 0 12px">'+P.map(interCard).join("")+'</div>'}
 items.forEach((it,i)=>{const d=it.id&&DM[it.id]?DM[it.id]:DRUGS.find(x=>x.n===it.n);const A=condAlertsFor(it.n,d?d.c:"");if(A.length){const L=Object.fromEntries(CONDS);h+='<div class="note bad" style="margin-bottom:8px"><b>'+(i+1)+'. '+esc(it.n)+'</b>'+A.map(([k,t])=>'<div style="margin-top:4px"><b>'+L[k]+':</b> '+esc(t)+'</div>').join("")+'</div>'}});
 const p=R.pac&&typeof pcP==="function"?pcP(R.pac):null;
 if(p&&(p.rxs||[]).length&&!items.length)h+='<button class="btn block" style="margin-bottom:12px" onclick="pcRxRep(\''+R.pac+'\','+(p.rxs.length-1)+')">🔁 Repetir a última receita de '+esc(p.nome)+' ('+new Date(p.rxs[p.rxs.length-1].ts).toLocaleDateString("pt-BR")+')</button>';
 return h}
const _vRxM=vRx;vRx=function(){const h=_vRxM();const c=rxChecks();return c?h.replace("<h1>Receituário</h1>","<h1>Receituário</h1>"+c):h};

/* ---------- 3. Backup automático na nuvem (sem fotos) ---------- */
const NV_SKIP=BK_SKIP.concat(["lmv_iaKey","lmv_iaModel","lmv_iaChat","lmv_iaUso","lmv_cur","lmv_tips","lmv_nvLast","lmv_nvHash","lmv_nvOn","lmv_srch"]);
function nvEmail(){const a=store.get("auth",null);return a&&a.email?a.email:""}
function nvData(){const ls={};Object.keys(localStorage).filter(k=>k.startsWith("lmv_")&&!NV_SKIP.includes(k)).forEach(k=>ls[k]=localStorage.getItem(k));return JSON.stringify({app:"ClinicaVetPro",tipo:"nuvem",v:1,ts:Date.now(),ls})}
function nvHash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)}
async function nvUp(manual){const em=nvEmail();if(!em){if(manual)toast("Entre na sua conta para usar o backup na nuvem");return}
 const raw=nvData(),body=raw.replace(/"ts":\d+,/,"");const hs=nvHash(body);if(!manual&&hs===store.get("nvHash",""))return;
 if(raw.length>900000){if(manual)toast("Dados grandes demais para a nuvem — use o backup em arquivo");return}
 try{await apxFS("PATCH","backups/"+encodeURIComponent(em),{fields:{d:{stringValue:raw},ts:{timestampValue:new Date().toISOString()},n:{integerValue:String((pcL()||[]).length)}}});store.set("nvHash",hs);store.set("nvLast",Date.now());if(manual){toast("Backup salvo na nuvem");rerender()}}
 catch(e){if(manual)toast(e.status===403?"Backup na nuvem ainda não liberado no servidor (regras do Firestore).":"Erro no backup: "+e.message)}}
async function nvDown(){const em=nvEmail();if(!em){toast("Entre na sua conta");return}
 try{const j=await apxFS("GET","backups/"+encodeURIComponent(em));const raw=j.fields&&j.fields.d&&j.fields.d.stringValue;if(!raw){toast("Nenhum backup na nuvem ainda");return}
  const o=JSON.parse(raw);const pac=JSON.parse(o.ls.lmv_pac||"[]");if(!confirm("Restaurar o backup da nuvem de "+new Date(o.ts).toLocaleString("pt-BR")+"?\n\n• "+pac.length+" paciente(s) (as fotos ficam só no aparelho original)\n• Pacientes com o mesmo cadastro serão substituídos; os demais são mantidos.\n• Receita, agenda, favoritos e ajustes serão substituídos."))return;
  const m=new Map((pcL()||[]).map(p=>[p.id,p]));pac.forEach(p=>{const old=m.get(p.id);if(old&&old.fotos&&!(p.fotos||[]).length)p.fotos=old.fotos;m.set(p.id,p)});
  Object.entries(o.ls).forEach(([k,v])=>{if(k!=="lmv_pac"&&!NV_SKIP.includes(k))try{localStorage.setItem(k,v)}catch(e){}});S.pac=[...m.values()];pcSave();toast("Backup da nuvem restaurado");setTimeout(()=>location.reload(),700)}
 catch(e){toast(e.status===404?"Nenhum backup na nuvem ainda":e.status===403?"Backup na nuvem ainda não liberado no servidor.":"Erro: "+e.message)}}
function nvAuto(){if(!store.get("nvOn",false)||!nvEmail())return;if(Date.now()-store.get("nvLast",0)<3*3600e3)return;clearTimeout(nvAuto._t);nvAuto._t=setTimeout(()=>nvUp(false),4000)}
const _vBackupM=vBackup;vBackup=function(){const on=store.get("nvOn",false),last=store.get("nvLast",0);
 return '<div class="card"><h3>☁️ Backup automático na nuvem</h3><p class="sm muted" style="margin:4px 0 10px">Guarda pacientes, receitas, agenda e ajustes na sua conta, protegido pelo seu login — se trocar ou perder o celular, é só entrar e restaurar. As fotos não vão para a nuvem (use também o backup em arquivo).</p>'+
 '<label class="row" style="gap:8px;cursor:pointer"><input type="checkbox" '+(on?"checked":"")+' style="width:20px;height:20px" onchange="store.set(\'nvOn\',this.checked);if(this.checked)nvUp(true);else rerender()" /><span class="sm"><b>Fazer backup automático</b> (a cada poucas horas, quando houver mudanças)</span></label>'+
 '<p class="xs" style="margin:8px 0">Último envio: <b>'+(last?new Date(last).toLocaleString("pt-BR"):"nunca")+'</b></p><div class="row wrapf" style="gap:8px"><button class="btn" onclick="nvUp(true)">Enviar agora</button><button class="btn" onclick="nvDown()">Restaurar da nuvem</button></div>'+
 '<p class="xs muted" style="margin:8px 0 0">Ao ativar, você autoriza guardar os dados de pacientes e tutores na sua conta do app (LGPD). Só você tem acesso.</p></div>'+_vBackupM()};

/* ---------- 5. Lembretes no celular (agenda) ---------- */
function lnPlug(){return window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.LocalNotifications}
async function lnSync(ask){const LN=lnPlug();if(!LN||!store.get("lnOn",false))return;
 try{let p=await LN.checkPermissions();if(p.display!=="granted"){if(!ask)return;p=await LN.requestPermissions();if(p.display!=="granted"){toast("Permita as notificações do app nas configurações do celular");return}}
  const pend=await LN.getPending();if(pend.notifications&&pend.notifications.length)await LN.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
  const now=Date.now(),N=[];let id=1;
  agL().filter(a=>!a.ok).forEach(a=>{const t=agDT(a).getTime();const tit=(a.tipo||"Agenda")+(a.pac?" — "+a.pac:"");
   if(t-3600e3>now)N.push({id:id++,title:"⏰ Em 1 hora: "+tit,body:(a.h||"")+(a.obs?" · "+a.obs:""),schedule:{at:new Date(t-3600e3),allowWhileIdle:true}});
   const v=new Date(t);v.setDate(v.getDate()-1);v.setHours(18,0,0,0);if(v.getTime()>now)N.push({id:id++,title:"📅 Amanhã: "+tit,body:agFmt(a)+(a.obs?" · "+a.obs:""),schedule:{at:v,allowWhileIdle:true}})});
  (typeof agVacs==="function"?agVacs():[]).forEach(x=>{const v=new Date(x.d);v.setHours(9,0,0,0);if(v.getTime()>now)N.push({id:id++,title:"💉 Vacina hoje: "+x.p.nome,body:x.v.n||"",schedule:{at:v,allowWhileIdle:true}})});
  if(N.length)await LN.schedule({notifications:N.slice(0,60)});if(ask)toast(N.length?N.length+" lembrete(s) programado(s)":"Nenhum compromisso futuro na agenda")}
 catch(e){if(ask)toast("Não foi possível programar lembretes: "+e.message)}}
function lnCard(){if(!lnPlug())return"";const on=store.get("lnOn",false);
 return '<div class="card" style="margin-bottom:12px"><label class="row" style="gap:8px;cursor:pointer"><input type="checkbox" '+(on?"checked":"")+' style="width:20px;height:20px" onchange="store.set(\'lnOn\',this.checked);if(this.checked)lnSync(true);else{const L=lnPlug();L&&L.getPending().then(p=>p.notifications.length&&L.cancel({notifications:p.notifications}))}" /><span class="sm"><b>🔔 Lembretes no celular</b> — aviso na véspera (18h) e 1 hora antes de cada compromisso, e no dia das vacinas.</span></label></div>'}
const _vAgendaM=vAgenda;vAgenda=function(arg){setTimeout(()=>lnSync(false),500);const h=_vAgendaM(arg);return lnCard()+h};
const _agSaveM=agSave;agSave=function(){_agSaveM();setTimeout(()=>lnSync(false),300)};

/* ---------- 7. Painel de assinantes ---------- */
const _admListM=admList;admList=async function(){await _admListM();const el=document.getElementById("adList"),L=S.admL;if(!el||!L)return;const now=Date.now(),sem=7*864e5;
 const at=L.filter(u=>u.on&&!u.trial&&(!u.exp||u.exp>now)),te=L.filter(u=>u.on&&u.trial&&u.exp>now),ve=L.filter(u=>u.on&&u.exp&&u.exp>now&&u.exp-now<sem),ex=L.filter(u=>u.on&&u.exp&&u.exp<=now),bl=L.filter(u=>!u.on);
 const box='<div class="stats" style="margin-bottom:10px"><div class="stat"><b>'+at.length+'</b><span>assinantes ativos</span></div><div class="stat"><b>'+te.length+'</b><span>em teste</span></div><div class="stat"><b style="color:var(--warn)">'+ve.length+'</b><span>vencem em 7 dias</span></div><div class="stat"><b style="color:var(--bad)">'+ex.length+'</b><span>vencidos'+(bl.length?' · '+bl.length+' bloqueado(s)':'')+'</span></div></div>'+
 (ve.length+ex.length?'<div class="sec-l">Cobrar renovação</div><div class="list" style="margin-bottom:10px">'+ve.concat(ex).map(u=>{const msg="Olá"+(u.nome?", "+u.nome.split(" ")[0]:"")+"! Seu acesso ao Clínica Vet Pro "+(u.exp<now?"venceu em ":"vence em ")+dLong(u.exp)+". Quer renovar? É só responder esta mensagem que eu te envio as opções.";return '<div class="item"><div class="row between wrapf" style="gap:6px"><div><b class="sm">'+esc(u.nome||u.em)+'</b><div class="xs muted">'+(u.trial?"Teste":"Assinante")+' · '+(u.exp<now?"venceu ":"vence ")+dLong(u.exp)+'</div></div><div class="row" style="gap:6px"><button class="btn sm" onclick="copy('+esc(JSON.stringify(msg)).replace(/'/g,"&#39;")+')">Copiar</button><button class="btn sm pri" onclick="openExt(waLink(\'\','+esc(JSON.stringify(msg)).replace(/'/g,"&#39;")+'))">WhatsApp</button></div></div></div>'}).join("")+'</div>':"");
 el.insertAdjacentHTML("afterbegin",box)};
