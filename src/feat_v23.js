/* ================= Versão 2.3 "Consulta rápida": pacientes na barra, atendimento em 4 passos, ficha em 4 abas,
   fotos com IA e antes/depois, encerramento da consulta, início com o dia e menu curto ================= */

/* ---------- 1. Pacientes na barra de baixo ---------- */
window.addEventListener("hashchange",()=>document.body.classList.remove("at-on"),true);
NAV.splice(1,0,["#/pacientes","Pacientes","paw"]);

/* ---------- 2. Rascunho do atendimento (salva sozinho) ---------- */
const AT_IDS=["atDit","atM","atP","atT","atF","atA","atD","atC"].concat(EXF.map(x=>"ex_"+x[0]));
const AT_PASSOS=["Queixa","Exame","Suspeita","Conduta"];
function drAll(){return store.get("atDraft",{})}
function drG(id){return drAll()[id]||null}
function drSet(id,o){const D=drAll();if(o)D[id]=o;else delete D[id];store.set("atDraft",D)}
function drTem(d){return !!d&&AT_IDS.some(k=>k!=="atP"&&d.v&&d.v[k])}
// só grava com os 4 passos montados: ao redesenhar a tela, o campo ativo ainda dispara "change" e apagaria o rascunho
function drSave(id){const w=document.querySelector(".at-w");if(!w||w.dataset.id!==id||!w.contains(document.getElementById("atM")))return;const d=drG(id)||{step:0,ini:Date.now()};d.v={};AT_IDS.forEach(k=>{const e=document.getElementById(k);if(e&&e.value.trim())d.v[k]=e.value});d.ts=Date.now();if(!drTem(d))d.ini=d.ts;drSet(id,d);
 const s=document.getElementById("atSalvo");if(s)s.textContent=drTem(d)?"✓ rascunho salvo":""}
function drL(){return Object.entries(drAll()).filter(([id,d])=>pcP(id)&&drTem(d)).sort((a,b)=>b[1].ts-a[1].ts)}

/* ---------- 3. Atendimento em 4 passos ---------- */
function atPasso(id,n){drSave(id);const d=drG(id);d.step=Math.max(0,Math.min(3,n));drSet(id,d);
 document.querySelectorAll(".at-p").forEach((e,i)=>e.hidden=i!==d.step);document.querySelectorAll(".at-s").forEach((e,i)=>{e.classList.toggle("on",i===d.step);if(i===d.step)e.setAttribute("aria-current","step");else e.removeAttribute("aria-current")});
 const b=document.getElementById("atVolta"),x=document.getElementById("atProx");b.style.visibility=d.step?"visible":"hidden";x.textContent=d.step<3?"Próximo: "+AT_PASSOS[d.step+1]:"✓ Concluir consulta";window.scrollTo(0,0)}
function atDescarta(id){if(!confirm("Descartar o rascunho deste atendimento?"))return;drSet(id,null);location.hash="#/pacientes/"+id}
function atMot(id,b){const e=document.getElementById("atM");e.value=b.textContent;drSave(id)}
function atRet(id,n){const d=drG(id)||{step:3,v:{},ini:Date.now()};d.ret=d.ret===n?0:n;drSet(id,d);document.querySelectorAll("[data-ret]").forEach(b=>{const on=+b.dataset.ret===d.ret;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})}
function diaMais(n){const d=new Date();d.setDate(d.getDate()+n);return hojeL(d)}
function retAgenda(id,n){const dt=diaMais(n);if(agL().some(a=>a.pac===id&&a.d===dt&&a.tipo==="Retorno"&&!a.ok))return;agL().push({id:"g"+Date.now(),d:dt,h:"09:00",tipo:"Retorno",pac:id,nome:"",tel:"",obs:""});agSave()}
function atConclui(id){const g=k=>document.getElementById(k).value.trim();if(!g("atM")&&!g("atA")&&!g("atC")){toast("Preencha o motivo ou a anamnese");atPasso(id,0);document.getElementById("atM").focus();return}
 const n=(pcP(id).at||[]).length,d=drG(id)||{};drSet(id,null);pcAt(id);const p=pcP(id);if((p.at||[]).length<=n){drSet(id,d);return}
 const e=p.at[p.at.length-1];e.ini=d.ini||e.ts;pcSave();drSet(id,null);if(d.ret)retAgenda(id,d.ret);location.hash="#/pacientes/"+id+"/fim"}
function atMonta(id){const app=document.getElementById("app"),$=k=>document.getElementById(k),p=pcP(id);if(!$("atM")||!p)return;const F=k=>$(k).closest(".field"),dit=$("atDit")&&$("atDit").closest(".card"),ex=$("ex_cons").closest(".grid"),d=drG(id)||{step:0,v:{}},W=pcPesos(p),u=W[W.length-1];
 const w=document.createElement("div");w.className="stack at-w";
 w.innerHTML='<div class="row between" style="gap:8px"><div style="min-width:0"><h1 style="margin:0;font-size:22px;overflow-wrap:anywhere">'+pcSp(p).e+' '+esc(p.nome)+'</h1><span class="xs muted" id="atSalvo" role="status">'+(drTem(d)?"✓ rascunho salvo":"salva sozinho enquanto você preenche")+'</span></div><button class="btn sm ghost" onclick="atDescarta(\''+id+'\')">Descartar</button></div>'+
  (p.alerg?'<div class="note bad sm"><b>⚠ Alergias:</b> '+esc(p.alerg)+'</div>':"")+
  '<div class="at-nav">'+AT_PASSOS.map((t,i)=>'<button class="at-s" onclick="atPasso(\''+id+'\','+i+')"><b>'+(i+1)+'</b><span>'+t+'</span></button>').join("")+'</div>'+
  AT_PASSOS.map(()=>'<div class="at-p stack" hidden></div>').join("")+
  '<div class="at-bar"><button class="btn" id="atVolta">Voltar</button><button class="btn pri" id="atProx"></button></div>';
 app.appendChild(w); // já na página: os campos continuam localizáveis enquanto mudam de lugar
 const P=w.querySelectorAll(".at-p"),card=(i,html)=>{const c=document.createElement("div");c.className="card";c.innerHTML=html||"";P[i].appendChild(c);return c};
 // 1 queixa
 if(dit&&iaOn()){dit.style.marginTop="0";const t=dit.querySelector("b");if(t)t.textContent="🎙️ Fale tudo e a IA preenche os 4 passos";P[0].appendChild(dit)}
 let c=card(0);c.append(F("atM"));F("atM").insertAdjacentHTML("beforeend",'<div class="wrapc" style="margin-top:8px">'+["Consulta clínica","Retorno","Vacinação","Emergência","Dermatologia","Check-up geriátrico"].map(x=>'<button type="button" class="chip" onclick="atMot(\''+id+'\',this)">'+x+'</button>').join("")+'</div>');
 const org=$("iaAtB");if(org&&dit&&iaOn())org.parentElement.remove();
 c.append(F("atP"),F("atA"));if(u)F("atP").insertAdjacentHTML("beforeend",'<div class="xs muted" style="margin-top:3px">Último: '+fmt(u[1])+' kg em '+dLong(u[0])+' — confirme o peso de hoje.</div>');
 // 2 exame
 c=card(1,'<div class="grid g2m"></div>');c.firstElementChild.append(F("atT"),F("atF"),...ex.children);
 c=card(1,'<b class="sm">Lesão, ferida ou exame em mãos?</b><p class="xs muted" style="margin:4px 0 8px">A foto fica na ficha e a IA já interpreta.</p><div class="row" style="gap:8px"><button class="btn" style="flex:1" onclick="pfNova(\''+id+'\',1)">📷 Tirar foto</button><button class="btn" style="flex:1" onclick="pfNova(\''+id+'\',0)">🖼 Da galeria</button></div>');
 // 3 suspeita
 c=card(2);c.append(F("atD"));c.insertAdjacentHTML("beforeend",'<div class="row wrapf" style="gap:8px;margin-top:10px">'+(iaOn()?'<button class="btn" id="atDifB" onclick="atDif(\''+id+'\')">✨ Ideias de diferenciais (IA)</button>':"")+'<a class="btn" href="#/diag">🔎 Diagnósticos por queixa</a></div><div id="atDifO"></div>');
 // 4 conduta
 c=card(3);c.append(F("atC"));
 card(3,'<b class="sm">Agendar retorno</b><div class="wrapc" style="margin-top:8px">'+[[7,"7 dias"],[15,"15 dias"],[30,"30 dias"]].map(([n,l])=>'<button type="button" class="chip '+(d.ret===n?"on":"")+'" aria-pressed="'+(d.ret===n)+'" data-ret="'+n+'" onclick="atRet(\''+id+'\','+n+')">'+l+'</button>').join("")+'</div><p class="xs muted" style="margin:8px 0 0">Entra na agenda às 9h; dá para mudar depois. A receita vem logo após concluir.</p>');
 app.replaceChildren(w);document.body.classList.add("at-on");
 Object.entries(d.v||{}).forEach(([k,v])=>{const e=$(k);if(e)e.value=v});w.dataset.id=id;
 const sv=()=>{if(w.isConnected)drSave(id)};w.addEventListener("input",sv);w.addEventListener("change",sv);
 $("atVolta").onclick=()=>atPasso(id,drG(id).step-1);$("atProx").onclick=()=>{const s=drG(id).step;s<3?atPasso(id,s+1):atConclui(id)};
 const y=route._y;atPasso(id,d.step||0);if(y)window.scrollTo(0,y)}
const _ditOrg23=ditOrganizar;ditOrganizar=async function(){await _ditOrg23();const m=location.hash.match(/pacientes\/([^/]+)\/novo/);if(m&&document.getElementById("atM"))drSave(m[1])};
async function atDif(id){const g=k=>((document.getElementById(k)||{}).value||"").trim(),p=pcP(id),b=document.getElementById("atDifB"),ex=exfRead();if(g("atA").length<10&&!ex){toast("Preencha a queixa ou o exame antes");return}if(!iaLimOk()){toast("Limite de "+IA_LIM_DIA+" usos do assistente por dia atingido");return}
 b.disabled=true;b.textContent="Pensando…";const out=h=>{const o=document.getElementById("atDifO");if(o)o.innerHTML=h};
 try{const t=await iaAsk("Liste até 6 diagnósticos diferenciais em ordem de probabilidade para "+pcSp(p).n+" "+[p.raca,p.sexo,pcIdade(p),g("atP")?g("atP")+" kg":""].filter(Boolean).join(", ")+". Para cada um: o que apoia e o exame que confirma ou descarta, em uma linha. No fim, sinais de urgência a checar agora.\nMotivo: "+g("atM")+"\nAnamnese: "+g("atA")+"\nT "+(g("atT")||"?")+" °C; "+g("atF")+(ex?"\nExame físico: "+exfTxt(ex):"")+(p.cron?"\nCrônico: "+p.cron:""),null,"Você é um assistente de raciocínio clínico para médicos-veterinários no Brasil. Não invente achados. Seja breve.",1500);iaConta();out('<div class="iab iaa" style="max-width:100%;margin-top:10px">'+iaMd(t,[])+'</div><p class="xs muted" style="margin:6px 0 0">Apoio ao raciocínio. Escreva acima só o que você considerar.</p>')}
 catch(e){out('<div class="note bad" style="margin-top:10px">'+esc(iaErrMsg(e))+'</div>')}finally{b.disabled=false;b.textContent="✨ Ideias de diferenciais (IA)"}}

/* ---------- 4. Fim da consulta: receita, orientações, retorno e WhatsApp ---------- */
function fimE(p){return (p.at||[])[(p.at||[]).length-1]}
function fimRx(p){const e=fimE(p);return (p.rxs||[]).filter(r=>e&&r.ts>=(e.ini||e.ts)-6e4).slice(-1)[0]}
function fimAg(p){const h=hojeL();return agL().filter(a=>a.pac===p.id&&!a.ok&&a.d>=h).sort((a,b)=>agDT(a)-agDT(b))[0]}
function fimReceita(id){const p=pcP(id),e=fimE(p);if(S.rx.items.length&&S.rx.fim!==e.ts){if(confirm("A receita aberta já tem "+S.rx.items.length+" item(ns) de antes. Começar uma receita nova para "+p.nome+"?\n\nOK = nova · Cancelar = manter os itens"))
  {S.rx.items=[];S.rx.obs=""}}S.rx.fim=e.ts;S.fimP=id;pcRx(id)}
function fimVolta(){const id=S.fimP;if(S.rx.pac===id)rxSalvaPac();S.fimP=null;location.hash="#/pacientes/"+id+"/fim"}
const _vRx23=vRx;vRx=function(){const h=_vRx23(),p=S.fimP&&S.rx.pac===S.fimP&&pcP(S.fimP);return (p?'<button class="btn pri block" style="margin-bottom:12px" onclick="fimVolta()">✓ Salvar receita e voltar à consulta de '+esc(p.nome)+'</button>':"")+h};
async function fimTutor(id){const p=pcP(id),i=p.at.length-1;S.atTu="";await atTutor(id,i);if(S.atTu){S.fimT={k:p.at[i].ts,t:S.atTu};S.fimM=null;if(location.hash.endsWith("/fim"))rerender()}}
function fimTxt(p){const e=fimE(p),D=S.doc,r=fimRx(p),a=fimAg(p),ia=S.fimT&&S.fimT.k===e.ts?S.fimT.t:"";
 return (ia||"Olá"+(p.tutor?", "+p.tutor.split(" ")[0]:"")+"! 🐾\nResumo da consulta do(a) "+p.nome+" em "+dLong(e.ts)+"."+(e.c?"\n\n*Cuidados:*\n"+e.c:""))+
 (r?"\n\n*Medicações:*\n"+r.items.map((x,i)=>(i+1)+". "+x.n+(x.pres?" — "+x.pres:"")+(x.pos?"\n"+x.pos:"")).join("\n")+(r.obs?"\n"+r.obs:""):"")+
 (a?"\n\n*"+a.tipo+":* "+agDT(a).toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"2-digit"})+(a.h?" às "+a.h:""):"")+
 (D.clinica||D.nome?"\n\n"+[D.clinica,D.nome,D.tel].filter(Boolean).join("\n"):"")}
function fimRet(id,n){retAgenda(id,n);S.fimM=null;toast("Retorno agendado");rerender()}
function vFim(p,id){const e=fimE(p);if(!e)return '<div class="empty">Nenhuma consulta registrada ainda.</div>';const r=fimRx(p),a=fimAg(p),ia=S.fimT&&S.fimT.k===e.ts,ln=(ok,t,s,b)=>'<div class="fim-l"><span class="fim-c '+(ok?"ok":"")+'">'+(ok?"✓":"")+'</span><div style="flex:1;min-width:0"><b>'+t+'</b><div class="xs muted">'+s+'</div></div>'+b+'</div>';
 const m=S.fimM&&S.fimM.k===e.ts?S.fimM.t:fimTxt(p);
 return '<div class="card"><h3>✓ Consulta registrada</h3><p class="xs muted" style="margin:2px 0 8px">'+esc(e.m||"Atendimento")+' · '+new Date(e.ts).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+'</p>'+
 ln(!!r,"Receita",r?esc(r.items.map(x=>x.n).join(", ")):"PDF assinado, com doses pelo peso",'<button class="btn sm" onclick="fimReceita(\''+id+'\')">'+(r?"Abrir":"Fazer")+'</button>')+
 ln(ia,"Orientações ao tutor",ia?"Escritas pela IA — revise abaixo":"A IA explica a consulta em linguagem simples",iaOn()?'<button class="btn sm" onclick="fimTutor(\''+id+'\')">'+(ia?"Refazer":"Escrever")+'</button>':"")+
 ln(!!a,"Retorno",a?esc(agFmt(a)):"Escolha o prazo",a?'<a class="btn sm" href="#/agenda">Agenda</a>':'<span class="row" style="gap:4px">'+[7,15,30].map(n=>'<button class="btn sm" aria-label="Retorno em '+n+' dias" onclick="fimRet(\''+id+'\','+n+')">'+n+'d</button>').join("")+'</span>')+'</div>'+
 '<div class="card"><h3>Mensagem para o tutor</h3><p class="xs muted" style="margin:2px 0 8px">Já reúne orientações, medicações e retorno. Edite à vontade. A receita assinada vai em PDF, à parte.</p><textarea class="inp" id="fimMsg" rows="10" aria-label="Mensagem para o tutor" oninput="S.fimM={k:'+e.ts+',t:this.value}">'+esc(m)+'</textarea><div class="row" style="gap:8px;margin-top:10px"><button class="btn" onclick="copy(document.getElementById(\'fimMsg\').value)">Copiar</button><button class="btn pri" style="flex:1" onclick="openExt(waLink('+esc(JSON.stringify(p.tel||""))+',document.getElementById(\'fimMsg\').value))">Enviar no WhatsApp</button></div></div>'+
 '<button class="btn block" onclick="curSet(null);location.hash=\'#/\'">Encerrar e voltar ao início</button>'}

/* ---------- 5. Ficha em 4 abas ---------- */
const FI_G=[["res","Resumo",[]],["his","Histórico",[["tl","Tudo"],["at","Consultas"],["rx","Receitas"],["peso","Peso"],["vac","Vacinas"]]],["fot","Exames e fotos",[["fotos","Fotos"],["exames","Exames"],["corpo","Mapa corporal"],["odv","Odontograma"]]],["dados","Dados",[]]];
function fiGrupo(sub){const g=FI_G.find(g=>g[0]===sub||g[2].some(x=>x[0]===sub));return g?g[0]:"res"}
function vRes(p,id){const at=(p.at||[]).slice(-1)[0],vx=pcVacProx(p).slice(0,3),ag=fimAg(p),W=pcPesos(p),ft=(p.fotos||[]).slice(-3).reverse(),r=(p.rxs||[]).slice(-1)[0],B="#/pacientes/"+id,T=(t,l,h)=>'<div class="row between"><h3 style="margin:0">'+t+'</h3><a class="btn sm ghost" href="'+B+'/'+h+'">'+l+'</a></div>';
 if(ft.length)AFTER.push(pcThumbs);const cut=(s,n)=>{s=String(s||"");return esc(s.length>n?s.slice(0,n)+"…":s)};
 return (at?'<div class="card">'+T("Última consulta","Ver todas","at")+'<div class="xs muted">'+dLong(at.ts)+(at.m?" · "+esc(at.m):"")+'</div>'+(at.d?'<div class="sm" style="margin-top:6px"><b>Suspeita:</b> '+cut(at.d,160)+'</div>':"")+(at.c?'<div class="sm" style="margin-top:4px;white-space:pre-wrap"><b>Conduta:</b> '+cut(at.c,240)+'</div>':"")+'</div>':'<div class="card"><h3>Primeira consulta</h3><p class="sm muted" style="margin:4px 0 0">Toque em <b>Atender</b>: são 4 passos curtos e o rascunho salva sozinho.</p></div>')+
 (vx.length||ag?'<div class="card">'+T("Próximos","Vacinas","vac")+(ag?'<div class="row between" style="margin-top:8px"><span>📅 '+esc(ag.tipo)+'</span><b class="sm">'+esc(agFmt(ag))+'</b></div>':"")+vx.map(v=>'<div class="row between" style="margin-top:8px;gap:8px"><span>💉 '+esc(v.nome)+'</span><b class="sm">'+dBR(parseDate(v.prox))+'</b></div>').join("")+'</div>':"")+
 (r?'<div class="card">'+T("Última receita","Ver","rx")+'<div class="sm">'+esc((r.items||[]).map(x=>x.n).join(", "))+' <span class="xs muted">· '+dLong(r.ts)+'</span></div></div>':"")+
 (ft.length?'<div class="card">'+T("Fotos","Ver todas","fotos")+'<div class="fi-f">'+ft.map(f=>'<img data-fid="'+f.id+'" alt="'+esc(f.leg||"Foto do paciente")+'" onclick="pcFotoVer(\''+f.id+'\')" />').join("")+'</div></div>':"")+
 (W.length>1?'<div class="card">'+T("Peso","Detalhes","peso")+pcChart(W)+'</div>':"")}
function fiMais(id){const b=(f,l)=>'<button class="item" style="text-align:left" onclick="document.getElementById(\'iaPop\').remove();'+f+'"><div class="t">'+l+'</div></button>',c=curG();
 iaPop("Mais opções",'<div class="list" style="margin-top:8px">'+(iaOn()?b("rsAbrir('"+id+"')","📄 Resumo do caso (IA)"):"")+b("pcPrev('"+id+"')","👁 Ver prontuário")+b("pcPrint('"+id+"')","🖨 Prontuário em PDF")+b("S.agPre={pac:'"+id+"',tipo:'Retorno'};location.hash='#/agenda'","📅 Agendar")+(fimE(pcP(id))?b("location.hash='#/pacientes/"+id+"/fim'","📲 Mensagem da última consulta"):"")+(c&&c.pid===id?b("curSet(null)","⏹ Encerrar atendimento"):b("curFromPac('"+id+"')","⚖ Só usar peso e espécie nas calculadoras"))+'</div>')}
function fiAtender(id){S.goNovo=0;const c=curG();if(!c||c.pid!==id)curFromPac(id);location.hash="#/pacientes/"+id+"/novo"}
function fiMonta(id,sub){const app=document.getElementById("app"),p=pcP(id),tl=app.querySelector('.chips a[href$="/'+id+'/tl"]');if(!tl||!p)return;const ch=tl.closest(".chips"),st=ch.parentElement,hero=st.firstElementChild,g=fiGrupo(sub),B="#/pacientes/"+id+"/";
 // topo: um botão principal e "mais"
 [...app.children].forEach(e=>{if(e.matches('button[onclick^="curFromPac"],button[onclick="curSet(null)"]')||e.querySelector('[onclick^="rsAbrir"]')&&!e.contains(st))e.remove();else if(e.querySelector('[onclick^="pcCondTog"]')&&!e.contains(st)){if(sub==="res"||sub==="dados")st.appendChild(e);else e.remove()}});
 [...st.querySelectorAll(":scope > .actions")].forEach(a=>{if(a.querySelector('[onclick^="pcPrev"]'))a.remove()});
 if(sub!=="res"&&hero.lastElementChild!==hero.firstElementChild){hero.lastElementChild.remove();hero.classList.add("fi-mini")}
 if(sub==="res"&&hero.lastElementChild!==hero.firstElementChild)hero.lastElementChild.classList.add("fi-st");
 const dr=drTem(drG(id));
 if(sub!=="fim")hero.insertAdjacentHTML("afterend",'<div class="row" style="gap:8px"><button class="btn pri" style="flex:1.4" onclick="fiAtender(\''+id+'\')">'+(dr?"▶ Continuar consulta":"▶ Atender")+'</button><button class="btn" style="flex:1" onclick="pcRx(\''+id+'\')">Receita</button><button class="btn" onclick="fiMais(\''+id+'\')">Mais</button></div>');
 const G=FI_G.find(x=>x[0]===g),n={rx:(p.rxs||[]).length,fotos:(p.fotos||[]).length,exames:(p.exames||[]).length,at:(p.at||[]).length};
 ch.className="fi-tabs";ch.innerHTML=FI_G.map(x=>'<a href="'+B+(x[2].length?x[2][0][0]:x[0])+'" class="'+(x[0]===g&&sub!=="fim"?"on":"")+'">'+x[1]+'</a>').join("");
 if(G[2].length)ch.insertAdjacentHTML("afterend",'<div class="chips">'+G[2].map(x=>'<a class="chip '+(sub===x[0]?"on":"")+'" style="text-decoration:none" href="'+B+x[0]+'">'+x[1]+(n[x[0]]?" ("+n[x[0]]+")":"")+'</a>').join("")+'</div>');
 // "Consultas" mostra só a lista; o formulário virou o atendimento em passos
 if(sub==="at"){const m=document.getElementById("atM"),c=m&&m.closest(".card");if(c)c.remove()}
 if(sub==="fotos"&&(p.fotos||[]).length>1){const d=st.querySelector(".dgrid");if(d)d.insertAdjacentHTML("beforebegin",'<button class="btn block" onclick="adAbre(\''+id+'\')">🔁 Antes e depois</button>')}
 if(sub==="fotos")fotoCards(p,id)}
function pacLista(){const app=document.getElementById("app"),n=document.getElementById("pcN"),q=app.querySelector(".search");if(!n||!q)return;const st=q.parentElement,novo=n.closest(".card"),lista=st.querySelector(":scope > .list");
 const intro=st.querySelector(":scope > p.muted");if(intro)intro.remove();const h=st.querySelector("h1");if(h){const r=document.createElement("div");r.className="row between";h.style.margin="0";h.replaceWith(r);r.append(h);r.insertAdjacentHTML("beforeend",'<button class="btn pri" onclick="pacNovo()">＋ Novo</button>')}
 novo.id="pcNovo";novo.hidden=!(S.pcNew||!pcL().length);q.before(novo);
 const outros=[...app.querySelectorAll(".card")].filter(c=>c!==novo&&!c.parentElement.closest(".card")&&!lista.contains(c));
 if(outros.length){const d=document.createElement("details");d.className="card";d.innerHTML='<summary class="sm" style="cursor:pointer;font-weight:800">💾 Backup e equipe da clínica</summary><div class="stack" style="margin-top:12px"></div>';const last=store.get("bkLast",0);if(pcL().length&&!last&&!store.get("nvOn",false))d.firstElementChild.insertAdjacentHTML("beforeend",' <span class="xs" style="color:var(--bad)">— faça o primeiro backup</span>');lista.after(d);d.lastElementChild.append(...outros)}
 drL().forEach(([id])=>{const a=lista.querySelector('a[href="#/pacientes/'+id+'"] .t');if(a)a.insertAdjacentHTML("beforeend",' <span class="tag t-warn">consulta em andamento</span>')})}
function pacNovo(){const e=document.getElementById("pcNovo");e.hidden=!e.hidden;S.pcNew=!e.hidden;if(!e.hidden){window.scrollTo(0,0);document.getElementById("pcN").focus()}}
const _pcAdd23=pcAdd;pcAdd=function(){S.pcNew=0;_pcAdd23()};
const _vPac23=vPac;vPac=function(id,sub){if(!id){AFTER.push(pacLista);return _vPac23(id,sub)}const p=pcP(id);if(!p)return _vPac23(id,sub);
 sub=sub||"res";if(sub==="novo"){AFTER.push(()=>atMonta(id));return _vPac23(id,"at")}
 AFTER.push(()=>fiMonta(id,sub));let h=_vPac23(id,sub);
 if(sub==="res"||sub==="fim"){const b=sub==="res"?vRes(p,id):vFim(p,id),k=h.lastIndexOf('<div class="actions"><button class="btn" onclick="S.agPre=');h=k>0?h.slice(0,k)+b+h.slice(k):h+b}return h};
const _curBar23=curBar;curBar=function(page,arg){const c=curG();return page==="pacientes"&&c&&c.pid===arg?"":_curBar23(page,arg)};
// escolher o paciente pelo Início leva direto ao atendimento
const _curPick23=curPick;curPick=function(){S.goNovo=0;_curPick23()};
function curIni(){_curPick23();S.goNovo=1}
const _curFromPac23=curFromPac;curFromPac=function(id){const go=S.goNovo;S.goNovo=0;_curFromPac23(id);if(go)location.hash="#/pacientes/"+id+"/novo"};

/* ---------- 6. Fotos da ficha: análise com IA e antes/depois ---------- */
function fotoCards(p,id){document.querySelectorAll("#app .dcard").forEach(c=>{const im=c.querySelector("img[data-fid]"),f=im&&(p.fotos||[]).find(x=>x.id===im.dataset.fid);if(!f)return;im.alt=f.leg||"Foto do paciente";
 c.insertAdjacentHTML("beforeend",(iaOn()?'<button class="btn sm block" style="margin-top:8px" onclick="pfIa(\''+id+'\',\''+f.id+'\')">✨ '+(f.ia?"Analisar de novo":"Analisar com IA")+'</button>':"")+(f.ia?'<details style="margin-top:8px"><summary class="sm" style="cursor:pointer;font-weight:700">Análise salva</summary><div class="sm" style="margin-top:6px">'+iaMd(f.ia,[])+'</div></details>':""))})}
function pfSalva(id,fid,t,add){const p=pcP(id),f=p&&(p.fotos||[]).find(x=>x.id===fid);if(!f)return;f.ia=add&&f.ia?f.ia+"\n\n"+t:t;f.iaTs=Date.now();p.up=Date.now();pcSave();if(location.hash.includes(id))rerender()}
function pfIa(id,fid){FOTODB.get(fid).then(o=>{if(!o){toast("A foto não está neste aparelho");return}const p=pcP(id),f=(p.fotos||[]).find(x=>x.id===fid)||{},sp=SPM[p.sp]?p.sp:"dog";iaExame(o.data,sp,t=>pfSalva(id,fid,t),iaFotoOpt("auto",sp,f.leg||"","",pcPeso(p)))}).catch(()=>toast("Não foi possível abrir a foto"))}
function pfNova(id,cam){exPick(async data=>{const p=pcP(id),fid="f"+Date.now()+Math.random().toString(36).slice(2,6);try{await FOTODB.put({id:fid,pid:id,ts:Date.now(),data})}catch(e){toast("Não foi possível salvar a foto");return}
 (p.fotos||(p.fotos=[])).push({id:fid,ts:Date.now(),leg:((document.getElementById("atM")||{}).value||"").trim()});p.up=Date.now();pcSave();toast("Foto salva na ficha");if(iaOn()&&iaFotoOk())pfIa(id,fid)},cam)}
function adOpt(p,sel){return p.fotos.slice().sort((a,b)=>a.ts-b.ts).map(f=>'<option value="'+f.id+'" '+(f.id===sel?"selected":"")+'>'+dLong(f.ts)+' — '+esc(f.leg||"sem legenda")+'</option>').join("")}
function adAbre(id){const p=pcP(id),F=p.fotos.slice().sort((a,b)=>a.ts-b.ts),z=F[F.length-1],a=F.find(f=>f!==z&&f.leg&&f.leg===z.leg)||F[0];
 iaPop("Antes e depois",'<div class="ad-g">'+[["adA","Antes",a],["adB","Depois",z]].map(([k,l,f])=>'<div><label class="xs muted" for="'+k+'">'+l+'</label><select class="inp" id="'+k+'" onchange="adMostra()">'+adOpt(p,f.id)+'</select><img id="'+k+'I" alt="'+l+'" /></div>').join("")+'</div>'+(iaOn()?'<button class="btn pri block" id="adBt" style="margin-top:12px" onclick="adIa(\''+id+'\')">✨ Comparar evolução com IA</button>':"")+'<div id="adO"></div>');adMostra()}
function adMostra(){["adA","adB"].forEach(k=>{const s=document.getElementById(k);FOTODB.get(s.value).then(o=>{const i=document.getElementById(k+"I");if(i&&o&&s.value===o.id)i.src=o.data}).catch(()=>{})});const o=document.getElementById("adO");if(o)o.innerHTML=""}
function adJunta(a,b){const L=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=s});return Promise.all([L(a),L(b)]).then(I=>{const H=760,w=I.map(i=>Math.min(900,Math.round(i.width*H/i.height))),c=document.createElement("canvas"),x=c.getContext("2d");c.width=w[0]+w[1]+12;c.height=H+44;x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.fillStyle="#000";x.font="bold 30px sans-serif";let q=0;I.forEach((i,k)=>{x.fillText(k?"DEPOIS":"ANTES",q+8,33);const h=Math.round(i.height*w[k]/i.width);x.drawImage(i,q,44+(H-h)/2,w[k],h);q+=w[k]+12});return c.toDataURL("image/jpeg",.85)})}
async function adIa(id){const p=pcP(id),va=document.getElementById("adA").value,vb=document.getElementById("adB").value,f=k=>p.fotos.find(x=>x.id===k);if(va===vb){toast("Escolha duas fotos diferentes");return}if(!iaFotoOk()){toast("Limite de "+IA_LIM_FOTO+" fotos por dia atingido");return}
 const bt=document.getElementById("adBt"),out=h=>{const o=document.getElementById("adO");if(o&&(document.getElementById("adA")||{}).value===va&&document.getElementById("adB").value===vb)o.innerHTML=h};bt.disabled=true;bt.textContent="Comparando…";S.iaErrs=[];
 try{const A=await FOTODB.get(va),B=await FOTODB.get(vb);if(!A||!B)throw new Error("uma das fotos não está neste aparelho");const dias=Math.round((f(vb).ts-f(va).ts)/864e5);
  const t=await iaAsk("A imagem tem duas fotos lado a lado do mesmo paciente ("+pcSp(p).n+"): à esquerda ANTES ("+dLong(f(va).ts)+", "+(f(va).leg||"sem legenda")+") e à direita DEPOIS ("+dLong(f(vb).ts)+", "+(f(vb).leg||"sem legenda")+"), "+dias+" dia(s) entre elas. Compare a evolução em tópicos curtos: tamanho, cor, bordas, secreção, tecido de granulação ou crosta, inchaço e pelos. Diga se melhorou, piorou ou ficou igual, com o grau de certeza, e o que verificar no exame. Se as fotos não forem da mesma região ou o ângulo e a luz impedirem comparar, diga isso. Não invente medidas. Termine lembrando que é apoio.",await adJunta(A.data,B.data),"Você é um assistente clínico veterinário que acompanha a evolução de lesões para médicos-veterinários no Brasil.",2500);
  pfSalva(id,vb,"**Comparação com "+dLong(f(va).ts)+":**\n"+t,true);out('<div class="iab iaa" style="max-width:100%;margin-top:12px">'+iaMd(t,[])+'</div><p class="xs muted" style="margin:6px 0 0">Salvo na foto “Depois”, na ficha.</p>')}
 catch(e){out('<div class="note bad" style="margin-top:12px">'+esc(iaErrMsg(e))+iaErrDet()+'</div>')}finally{if(bt){bt.disabled=false;bt.textContent="✨ Comparar evolução com IA"}}}
const _pcDados23=pcDadosTxt;pcDadosTxt=function(p){const F=(p.fotos||[]).filter(f=>f.ia).slice(-3);return _pcDados23(p)+(F.length?"\n\nAnálises de fotos (IA): "+F.map(f=>dLong(f.ts)+(f.leg?" ("+f.leg+")":"")+": "+String(f.ia).slice(0,700)).join("\n"):"")};

/* ---------- 7. Início com o seu dia ---------- */
dsHoje=function(){const h=hojeL(),nome=a=>a.pac&&pcP(a.pac)?pcP(a.pac).nome:(a.nome||""),A=agL().filter(a=>!a.ok&&a.d<=h).sort((a,b)=>agDT(a)-agDT(b)),V=agVacs().filter(x=>x.d.getTime()<=Date.now()+7*864e5),I=intL(),late=I.reduce((n,p)=>n+(p.meds||[]).filter(m=>medSt(m)[0]==="bad").length,0);
 const ln=(href,i,t,s,bad)=>'<a class="ds-ag dia-l" href="'+href+'"><b'+(bad?' style="color:var(--bad)"':"")+'>'+i+'</b><div><div class="t">'+t+'</div>'+(s?'<div class="xs '+(bad?"":"muted")+'"'+(bad?' style="color:var(--bad)"':"")+'>'+s+'</div>':"")+'</div></a>';
 const R=drL().slice(0,2).map(([id,d])=>ln("#/pacientes/"+id+"/novo","▶","Continuar consulta · "+esc(pcP(id).nome),"parou em "+AT_PASSOS[d.step||0].toLowerCase())).concat(
  I.length?[ln("#/internacao","🏥",I.length+(I.length>1?" internados":" internado"),late?late+" medicação(ões) atrasada(s)":esc(I.slice(0,3).map(x=>x.nome).join(", ")),late)]:[],
  A.slice(0,5).map(a=>ln(a.pac&&pcP(a.pac)?"#/pacientes/"+a.pac:"#/agenda",a.d<h?"!":esc(a.h||"—"),esc((a.tipo||"Compromisso")+(nome(a)?" · "+nome(a):"")),a.d<h?"atrasado — era "+dBR(parseDate(a.d)):esc(a.obs||""),a.d<h)),
  V.length?[ln("#/agenda","💉",V.length+(V.length>1?" vacinas":" vacina")+" em 7 dias",esc(V.slice(0,3).map(x=>x.p.nome).join(", ")))]:[]);
 const P=pcL().slice().sort((a,b)=>(b.up||0)-(a.up||0)).slice(0,6);
 return '<div class="sec-title"><h2>Seu dia</h2><a class="btn sm ghost" href="#/agenda">Agenda</a></div><div class="card ds-today">'+(R.join("")||'<div class="sm muted" style="padding:6px 0">Nada pendente hoje. <a href="#/agenda">Agendar</a></div>')+'</div>'+
 (P.length?'<div class="sec-title"><h2>Últimos pacientes</h2><a class="btn sm ghost" href="#/pacientes">Todos</a></div><div class="dia-p">'+P.map(p=>'<a class="card" href="#/pacientes/'+p.id+'"><span style="font-size:24px">'+pcSp(p).e+'</span><b>'+esc(p.nome)+'</b><span class="xs muted">'+esc(pcPeso(p)?fmt(pcPeso(p))+" kg":pcSp(p).n)+'</span></a>').join("")+'</div>':"")+contCard(false)};
const _vHome23=vHome;vHome=function(){return _vHome23().replace('<button class="card ds-pac" onclick="curPick()">','<button class="card ds-pac" onclick="curIni()">').replace("Escolha o paciente: peso e espécie valem em todo o app","4 passos, salva sozinho e já calcula as doses")};

/* ---------- 8. Dicas na hora certa (o tour não abre mais sozinho) ---------- */
Object.assign(TIPS,{pacientes:["🐾","Abra um paciente e toque em <b>Atender</b>: são 4 passos curtos e o rascunho salva sozinho."],inicio:["👋","Comece em <b>Iniciar atendimento</b>. Peso e espécie passam a valer nas doses, no plantão e na receita."],fotos:["📷","Toque em <b>Analisar com IA</b> em qualquer foto. Com duas ou mais, use <b>Antes e depois</b> para ver a evolução."]});
const _tipKey23=tipKey;tipKey=function(page,arg){if(page===""&&!pcL().length&&!(S.recent||[]).length)return"inicio";if(page==="pacientes"&&arg&&/\/fotos$/.test(location.hash))return"fotos";return _tipKey23(page,arg)};
const _tipHtml23=tipHtml;tipHtml=function(k){return k==="inicio"?"":_tipHtml23(k)};
const _vHomeT=vHome;vHome=function(){const h=_vHomeT();return tipKey("","")==="inicio"?h.replace('<div class="ds-big">','<div style="margin-top:12px">'+_tipHtml23("inicio")+'</div><div class="ds-big">'):h};
const _vSet23=vSettings;vSettings=function(){return _vSet23()+'<div class="card" style="margin-top:12px"><h3>Como usar</h3><p class="sm muted" style="margin:4px 0 10px">Reveja o básico em 3 telas.</p><button class="btn" onclick="tourShow(0)">Abrir guia rápido</button></div>'};

/* ---------- 9. Menu em 4 grupos, com busca e os mais usados ---------- */
(function(){const T={},all=[];MENU_G.forEach(g=>g[1].forEach(x=>{T[x[0]]=x;all.push(x[0])}));
 const G=[["Atender",["#/pacientes","#/agenda","#/receita","#/ia","#/internacao","#/plantao","#/emergencia","#/protocolos","#/procedimentos","#/anestesia","#/vacinas"]],["Consultar",["#/bulario","#/farmacia","#/calc","#/calc/extra","#/calc/inter","#/tox","#/diag","#/lab","#/radio","#/ecg","#/derm","#/escalas","#/fisio","#/odontovet","#/repro","#/exoticos","#/producao","#/materiais","#/favoritos"]],["Gerir",["#/docs","#/orcamento","#/estoque","#/relatorio","#/ajustes"]],["Estudar",["#/aulas","#/apostila","#/flash","#/casos","#/quiz","#/legislacao"]]];
 const usados=new Set(G.flatMap(g=>g[1]));all.forEach(h=>{if(!usados.has(h))G[1][1].push(h)});MENU_G.splice(0,MENU_G.length,...G.map(([n,L])=>[n,L.map(h=>T[h]).filter(Boolean)]))})();
function usoConta(){const m=location.hash.match(/^#\/([a-z]+)(?:\/([a-z]+))?/);if(!m)return;const h2="#/"+m[1]+"/"+(m[2]||""),h=menuAll().some(x=>x[0]===h2)?h2:"#/"+m[1];if(["#/menu","#/atalhos","#/ajustes"].includes(h))return;const U=store.get("uso",{});U[h]=(U[h]||0)+1;store.set("uso",U)}
window.addEventListener("hashchange",()=>{try{usoConta()}catch(e){}});
function menuTop(){const U=store.get("uso",{}),A=menuAll(),L=Object.keys(U).sort((a,b)=>U[b]-U[a]).concat("#/pacientes","#/bulario","#/ia","#/receita","#/plantao","#/tox");return [...new Set(L)].map(h=>A.find(x=>x[0]===h)).filter(Boolean).slice(0,6)}
function menuRow(x){return '<a class="mrow" href="'+x[0]+'"><span class="ic '+x[3]+'">'+ic(x[2],18)+'</span><span><b>'+x[1]+'</b><small>'+x[4]+'</small></span></a>'}
function menuBusca(v){const q=norm(v.trim()),r=document.getElementById("mnR"),n=document.getElementById("mnN");n.hidden=!!q;r.hidden=!q;if(!q)return;const L=menuAll().filter(x=>norm(x[1]+" "+x[4]).includes(q));r.innerHTML=L.length?'<div class="mgrid">'+L.map(menuRow).join("")+'</div>':'<div class="empty">Nenhuma ferramenta com esse nome.</div><button class="btn block" style="margin-top:8px" onclick="openSearch(document.getElementById(\'mnQ\').value)">Buscar em fármacos e doenças</button>'}
vMenu=function(){const g=MENU_G.find(x=>x[0]===S.mg)||MENU_G[0];return '<div class="stack"><h1 style="margin:0">Menu</h1><div class="search">'+ic("search")+'<input class="inp" id="mnQ" aria-label="Buscar ferramenta" placeholder="Buscar ferramenta…" oninput="menuBusca(this.value)" /></div><div id="mnR" hidden></div><div id="mnN" class="stack"><div class="sec-l">Mais usados</div><div class="mn-t">'+menuTop().map(menuRow).join("")+'</div>'+
 '<div class="fi-tabs">'+MENU_G.map(x=>'<button class="'+(x===g?"on":"")+'" onclick="S.mg=\''+x[0]+'\';rerender()">'+x[0]+'</button>').join("")+'</div><div class="mgrid">'+g[1].map(menuRow).join("")+'</div>'+(store.get("owner",false)?menuRow(["#/admin","Usuários (admin)","gear","c8","Acessos e testes"]):"")+'</div></div>'};

/* ---------- novidades e estilo ---------- */
NEWS.length=0;NEWS.push(["▶","Consulta em 4 passos","Queixa, exame, suspeita e conduta, uma tela por vez. O rascunho salva sozinho e você continua de onde parou."],["🐾","Pacientes na barra de baixo","A ficha agora tem 4 abas: Resumo, Histórico, Exames e fotos, e Dados."],["📷","Fotos da ficha com IA","Analise qualquer foto e compare antes e depois. O resultado fica no prontuário."],["📲","Fim da consulta","Receita, orientações e retorno em uma só mensagem para o tutor."],["☀️","Seu dia no Início","Retornos, internados, vacinas da semana e últimos pacientes."],["🔎","Menu mais curto","Seus mais usados no topo, busca e 4 grupos."]);
(function(){const st=document.createElement("style");st.textContent=`[hidden]{display:none!important}
.dock a{padding:10px 9px}@media(max-width:379px){.dock a{padding:10px 7px;font-size:12px;gap:5px}}
.fi-tabs{display:flex;gap:4px;background:var(--surface-2);border:1px solid var(--line);border-radius:14px;padding:4px}
.fi-tabs a,.fi-tabs button{flex:1 1 auto;text-align:center;padding:10px 4px;border:0;border-radius:10px;background:none;color:var(--muted);font:inherit;font-weight:700;font-size:13px;text-decoration:none;cursor:pointer;white-space:nowrap}
.fi-tabs .on{background:var(--surface);color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.14)}
.fi-mini{padding:12px!important}.fi-f{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.fi-f img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;background:var(--surface-2);cursor:zoom-in}
.at-nav{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.at-s{border:0;border-top:4px solid var(--line-2,var(--line));background:none;color:var(--muted);font:inherit;font-size:12.5px;padding:8px 0;cursor:pointer;text-align:left;display:flex;gap:5px}.at-s.on{border-color:var(--accent);color:var(--ink)}.at-s.on span{font-weight:800}
.at-p .field+.field{margin-top:12px}.at-p .grid .field{margin-top:0}.at-p .grid.g2m{grid-template-columns:1fr 1fr;gap:12px 10px}.at-p .grid .field{min-width:0}.fi-st{display:grid!important;grid-template-columns:1fr 1fr}.at-p textarea{min-height:120px}
.at-bar{position:sticky;bottom:calc(var(--nav-h) + var(--safe-b) + 16px);display:flex;gap:8px;padding:8px 66px 8px 0;background:var(--bg);z-index:5}.at-bar .pri{flex:1}
.at-on .toast{bottom:calc(var(--nav-h) + var(--safe-b) + 84px)}.mn-t{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mn-t .mrow{min-width:0;padding:10px}.mn-t small{display:none}
.fim-l{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid var(--line)}.fim-c{flex:none;width:24px;height:24px;border-radius:12px;border:2px solid var(--line-2,var(--line));display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px}.fim-c.ok{background:#4d7c0f;border-color:#4d7c0f;color:#fff}
.ad-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.ad-g>div{min-width:0}.ad-g img{width:100%;aspect-ratio:3/4;object-fit:contain;background:#000;border-radius:10px;margin-top:6px}
.dia-l{color:inherit;text-decoration:none}.dia-p{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}.dia-p .card{flex:0 0 104px;padding:12px;text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:2px}.dia-p b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;document.head.appendChild(st)})();
