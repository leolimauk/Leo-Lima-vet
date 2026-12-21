/* ================= Evolução: linha do tempo, comparação de exames, resumo ao tutor, lembretes em sequência, tour e atalhos ================= */
// ---------- 1. Linha do tempo do paciente ----------
function pcTlEv(p){const E=[],d=s=>{const x=parseDate(s);return x?x.getTime():0};
 (p.at||[]).forEach((e,i)=>E.push({ts:e.ts,k:"at",ic:"🩺",t:e.m||"Atendimento",s:[e.peso?e.peso+" kg":"",e.d?"Dx: "+e.d:""].filter(Boolean).join(" · "),h:"at"}));
 (p.pesos||[]).forEach(x=>E.push({ts:x[0],k:"peso",ic:"⚖️",t:"Pesagem: "+fmt(num(x[1]))+" kg",s:"",h:"peso"}));
 (p.vac||[]).forEach(v=>{if(v.apl&&d(v.apl))E.push({ts:d(v.apl),k:"vac",ic:"💉",t:v.nome||"Vacina",s:[v.lote?"Lote "+v.lote:"",v.prox?"próxima "+dBR(parseDate(v.prox)):""].filter(Boolean).join(" · "),h:"vac"})});
 (p.rxs||[]).forEach(r=>E.push({ts:r.ts,k:"rx",ic:"📝",t:"Receita",s:(r.items||[]).map(i=>i.n).join(", "),h:"rx"}));
 (p.exames||[]).forEach(x=>E.push({ts:(x.data&&d(x.data))||x.ts,k:"ex",ic:"🧪",t:x.tipo||"Exame",s:(x.obs||"")+(x.ia?(x.obs?" · ":"")+"interpretado":""),h:"exames"}));
 (p.fotos||[]).forEach(f=>E.push({ts:f.ts,k:"foto",ic:"📷",t:"Foto",s:f.leg||"",h:"fotos"}));
 return E.filter(e=>e.ts).sort((a,b)=>b.ts-a.ts)}
function vPcTl(p,id){const F=S.tlF||"";const all=pcTlEv(p),E=all.filter(e=>!F||e.k===F);const prox=pcVacProx(p).slice(0,3);
 const cats=[["","Tudo"],["at","Atendimentos"],["vac","Vacinas"],["rx","Receitas"],["ex","Exames"],["peso","Peso"],["foto","Fotos"]].filter(([k])=>!k||all.some(e=>e.k===k));
 let mes="",h="";E.forEach(e=>{const dt=new Date(e.ts),m=dt.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});if(m!==mes){mes=m;h+='<div class="sec-l" style="margin-top:14px">'+esc(m.charAt(0).toUpperCase()+m.slice(1))+'</div>'}
  h+='<a class="item tl-i" href="#/pacientes/'+id+'/'+e.h+'"><div class="row" style="gap:12px;align-items:flex-start"><div class="tl-d"><b>'+dt.getDate()+'</b><span>'+dt.toLocaleDateString("pt-BR",{month:"short"}).replace(".","")+'</span></div><div style="min-width:0;flex:1"><div class="t">'+e.ic+' '+esc(e.t)+'</div>'+(e.s?'<div class="s" style="overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">'+esc(e.s)+'</div>':'')+'</div></div></a>'});
 return (prox.length?'<div class="card"><h3>Próximos</h3>'+prox.map(v=>'<div class="row between" style="margin-top:8px"><span>💉 '+esc(v.nome)+'</span><b class="sm">'+dBR(parseDate(v.prox))+'</b></div>').join("")+(p.tel?'<button class="btn sm" style="margin-top:10px" onclick="pcWa(\''+id+'\')">📲 Lembrar o tutor</button>':'')+'</div>':'')+
 '<div class="chips" style="margin-top:10px">'+cats.map(([k,l])=>'<button class="chip '+(F===k?"on":"")+'" onclick="S.tlF=\''+k+'\';route._keep=true;rerender()">'+l+'</button>').join("")+'</div>'+
 (E.length?'<div class="list tl">'+h+'</div>':'<div class="empty" style="margin-top:10px">Nada registrado ainda. Atendimentos, pesagens, vacinas, receitas, exames e fotos aparecem aqui em ordem.</div>')}
// ---------- 2. Comparar exames (atual × anterior do mesmo tipo) ----------
function exPrev(p,x){const dd=e=>e.data||new Date(e.ts).toISOString().slice(0,10);return (p.exames||[]).filter(y=>y.id!==x.id&&y.tipo===x.tipo&&y.ia&&dd(y)<=dd(x)&&y.ts!==x.ts).sort((a,b)=>dd(b).localeCompare(dd(a)))[0]}
const _vPcExEvo=vPcEx;vPcEx=function(p,id){let h=_vPcExEvo(p,id);if(!iaOn())return h;
 (p.exames||[]).forEach(x=>{if(!x.ia||!exPrev(p,x))return;h=h.replace('onclick="exOpen(\''+x.id+'\')">Abrir</button>','onclick="exOpen(\''+x.id+'\')">Abrir</button><button class="btn sm" onclick="exCmp(\''+id+'\',\''+x.id+'\')">📊 Comparar com o anterior</button>')});
 const n=(p.exames||[]).filter(x=>x.ia).length;if(n<2)h=h.replace('<div class="sec-l" style="margin-top:12px">Linha do tempo</div>','<div class="sec-l" style="margin-top:12px">Linha do tempo</div><p class="xs muted" style="margin:0 0 8px">Interprete dois exames do mesmo tipo para poder compará-los.</p>');return h};
async function exCmp(id,xid){const p=pcP(id),x=(p.exames||[]).find(e=>e.id===xid),y=x&&exPrev(p,x);if(!y)return;if(!iaLimOk()){toast("Limite de "+IA_LIM_DIA+" usos do assistente por dia atingido");return}
 const dt=e=>e.data?e.data.split("-").reverse().join("/"):new Date(e.ts).toLocaleDateString("pt-BR");
 iaPop("Comparação — "+x.tipo,'<div class="iab iaa" id="exCmpW" style="max-width:100%">Comparando '+esc(dt(y))+' × '+esc(dt(x))+'…</div>');
 const prompt="Compare dois exames do tipo "+x.tipo+" do mesmo paciente ("+pcSp(p).n+(pcPeso(p)?", "+pcPeso(p)+" kg":"")+"). Monte uma tabela simples em texto com: parâmetro | "+dt(y)+" | "+dt(x)+" | tendência (↑ subiu, ↓ caiu, = estável), usando só os parâmetros que aparecem nos dois. Depois, em até 5 tópicos curtos, diga o que melhorou, o que piorou e o que merece atenção clínica. Não invente valores.\n\nEXAME ANTERIOR ("+dt(y)+"):\n"+y.ia+"\n\nEXAME ATUAL ("+dt(x)+"):\n"+x.ia;
 try{const t=await iaAsk(prompt,null,"Você é um assistente de patologia clínica veterinária. Seja objetivo e fiel aos dados.",2500);S.exCmpT=t;const w=document.getElementById("exCmpW");if(w)w.innerHTML=iaMd(t,[]);
  const box=document.querySelector("#iaPop .box");if(box)box.insertAdjacentHTML("beforeend",'<div class="actions" style="margin-top:12px"><button class="btn" onclick="copy(S.exCmpT)">'+ic("copy",16)+' Copiar</button><button class="btn pri" onclick="exCmpSave(\''+id+'\',\''+xid+'\')">Salvar no exame</button></div><p class="xs muted">Revise antes de usar.</p>')}
 catch(e){const w=document.getElementById("exCmpW");if(w)w.outerHTML='<div class="note bad">'+esc(iaErrMsg(e))+'</div>'}}
function exCmpSave(id,xid){const p=pcP(id),x=(p.exames||[]).find(e=>e.id===xid);if(!x)return;x.ia=x.ia+"\n\n— Comparação com o exame anterior —\n"+S.exCmpT;p.up=Date.now();pcSave();const o=document.getElementById("iaPop");if(o)o.remove();route._keep=true;rerender();toast("Comparação salva no exame")}
// ---------- 3. Resumo da consulta para o tutor ----------
async function atTutor(id,i){const p=pcP(id),e=p&&(p.at||[])[i];if(!e)return;if(!iaOn()){toast("Ative o assistente em Pergunte à IA");return}if(!iaLimOk()){toast("Limite de "+IA_LIM_DIA+" usos do assistente por dia atingido");return}
 iaPop("Resumo para o tutor",'<div class="iab iaa" id="atTuW" style="max-width:100%">Escrevendo…</div>');
 const reg=["Motivo: "+(e.m||""),e.peso?"Peso: "+e.peso+" kg":"",e.t?"Temperatura: "+e.t+" °C":"",e.a?"Anamnese/exame: "+e.a:"",e.d?"Diagnóstico/suspeitas: "+e.d:"",e.c?"Conduta: "+e.c:""].filter(Boolean).join("\n");
 const prompt="Escreva um resumo desta consulta para o TUTOR (leigo) do(a) "+pcSp(p).n.toLowerCase()+" "+(p.nome||"")+", para enviar por WhatsApp. Português simples e acolhedor, frases curtas, poucos emojis. Estrutura: 1) o que vimos hoje; 2) o que suspeitamos ou diagnosticamos, explicado sem termos técnicos; 3) o que fazer em casa; 4) quando voltar; 5) SINAIS DE ALERTA para procurar o veterinário na hora. Não acrescente remédios, doses ou exames que não estejam no registro. Termine com: \"Qualquer dúvida, fale com a gente.\"\n\nREGISTRO DO ATENDIMENTO:\n"+reg;
 try{const t=await iaAsk(prompt,null,"Você ajuda médicos-veterinários a explicar consultas aos tutores com clareza.",2000);S.atTu=t.replace(/\*\*/g,"*");const w=document.getElementById("atTuW");if(w){w.style.whiteSpace="pre-wrap";w.textContent=S.atTu}
  const box=document.querySelector("#iaPop .box");if(box)box.insertAdjacentHTML("beforeend",'<div class="actions" style="margin-top:12px"><button class="btn" onclick="copy(S.atTu)">'+ic("copy",16)+' Copiar</button><button class="btn pri" onclick="openExt(waLink('+esc(JSON.stringify(p.tel||""))+',S.atTu))">WhatsApp</button></div><p class="xs muted">Revise antes de enviar.</p>')}
 catch(err){const w=document.getElementById("atTuW");if(w)w.outerHTML='<div class="note bad">'+esc(iaErrMsg(err))+'</div>'}}
// ---------- 4. Lembretes de vacina em sequência ----------
const _pcWaEvo=pcWa;pcWa=function(id){const p=pcP(id);if(p){p.avisoVac=Date.now();p.up=Date.now();pcSave()}_pcWaEvo(id);if(location.hash.startsWith("#/agenda")){route._keep=true;setTimeout(rerender,400)}};
function vacAvisado(p){return p.avisoVac&&Date.now()-p.avisoVac<25*864e5}
function vacFila(){const seen=new Set();return agVacs().filter(x=>{if(!x.p.tel||vacAvisado(x.p)||seen.has(x.p.id))return false;seen.add(x.p.id);return true})}
function vacProx(){const F=vacFila();if(!F.length){toast("Todos os tutores com telefone já foram lembrados");return}toast("Lembrando "+F[0].p.nome+(F.length>1?" · faltam "+(F.length-1):""));pcWa(F[0].p.id)}
// ---------- 5. Tour de boas-vindas (3 passos) ----------
const TOUR=[["🐾","Paciente em atendimento","Toque em “Iniciar atendimento” e escolha o animal. Peso e espécie passam a valer no app todo: doses, plantão e receita já saem calculados."],
 ["🧮","Dose em segundos","“Calcular dose” dá mg, mL e comprimidos pelo peso. O botão 🚨 abre o modo Plantão com as doses de emergência prontas."],
 ["✨","IA e receita","Em “Pergunte à IA” você tira dúvidas e lê exames por foto. A receita sai em PDF ou vai direto pelo WhatsApp, com orientações ao tutor."]];
function tourShow(i){i=i||0;let o=document.getElementById("tourOv");if(!o){o=document.createElement("div");o.id="tourOv";o.className="ov show";document.body.appendChild(o)}
 const t=TOUR[i];o.innerHTML='<div class="box tour"><div class="tour-e">'+t[0]+'</div><div class="xs" style="letter-spacing:.14em;font-weight:800;color:var(--muted)">PASSO '+(i+1)+' DE '+TOUR.length+'</div><h2 style="margin:6px 0 8px">'+t[1]+'</h2><p class="muted" style="margin:0 0 16px">'+t[2]+'</p><div class="tour-dots">'+TOUR.map((x,k)=>'<span class="'+(k===i?"on":"")+'"></span>').join("")+'</div><div class="row between" style="margin-top:16px"><button class="btn ghost" onclick="tourEnd()">Pular</button><button class="btn pri" onclick="'+(i<TOUR.length-1?"tourShow("+(i+1)+")":"tourEnd()")+'">'+(i<TOUR.length-1?"Próximo":"Começar")+'</button></div></div>'}
function tourEnd(){store.set("tourV",1);const o=document.getElementById("tourOv");if(o)o.remove()}
const _vHomeEvo=vHome;vHome=function(){const h=_vHomeEvo();AFTER.push(()=>{if(!store.get("tourV",0)&&store.get("perfil",null)&&!document.getElementById("perfOv")&&!(typeof pcL==="function"&&pcL().length)&&(S.recent||[]).length<3&&!document.querySelector(".ov.show"))setTimeout(()=>{if(location.hash.replace("#/","")===""||location.hash==="")tourShow(0)},500)});return h};
// ---------- 6. Atalhos do ícone do app (Android) ----------
(function(){const C=window.Capacitor,A=C&&C.Plugins&&C.Plugins.App;if(!A)return;
 const go=u=>{const m=String(u||"").match(/^clinicavetpro:\/\/(.*)$/);if(m)location.hash="#/"+m[1].replace(/^\/+/,"")};
 try{A.addListener("appUrlOpen",d=>go(d&&d.url));A.getLaunchUrl&&A.getLaunchUrl().then(d=>go(d&&d.url)).catch(()=>{})}catch(e){}})();
