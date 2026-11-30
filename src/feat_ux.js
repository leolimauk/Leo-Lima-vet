/* ================= Usabilidade: paciente em atendimento, botão de emergência, dicas, letra, busca recente, desfazer ================= */

/* ---------- Paciente em atendimento ---------- */
function curG(){return store.get("cur",null)}
function curSet(o){store.set("cur",o||null);
 if(o){const sp=o.sp;S.calcSp=sp;store.set("calcSp",sp);S.psp=sp;store.set("psp",sp);
  if(o.w>0){S.calcW[sp]=o.w;store.set("calcW",S.calcW);S.pw=String(o.w);store.set("pw",S.pw)}
  const p=o.pid&&typeof pcP==="function"?pcP(o.pid):null;
  if(p){S.rx.pat={nome:p.nome,sp:pcSp(p).n,raca:p.raca||"",idade:pcIdade(p),sexo:p.sexo||"",peso:o.w?String(o.w):""};S.rx.tut={nome:p.tutor||"",cpf:p.cpf||"",end:p.end||"",tel:p.tel||""};S.rx.pac=o.pid}
  else{S.rx.pat=Object.assign({},S.rx.pat||{},{nome:o.nome||"",sp:SPM[sp].n,peso:o.w?String(o.w):""})}
  saveRx()}
 const ov=document.getElementById("curOv");if(ov)ov.remove();route._keep=true;rerender()}
function curFromPac(id){const p=pcP(id);if(!p)return;curSet({pid:id,nome:p.nome,sp:SPM[p.sp]?p.sp:"dog",w:pcPeso(p)||0});toast("Atendendo "+p.nome+" — peso e espécie em todas as calculadoras")}
function curBar(page,arg){const c=curG();
 if(c){const s=SPM[c.sp]||SPM.dog;return '<div class="curbar"><span class="cb-e">'+s.e+'</span><span class="cb-t"><b>'+esc(c.nome||"Paciente")+'</b> · '+s.n+(c.w?' · '+fmt(c.w)+' kg':'')+'</span>'+(c.pid?'<a class="btn sm ghost" href="#/pacientes/'+c.pid+'">Ficha</a>':'')+'<button class="btn sm ghost" onclick="curPick()">Trocar</button><button class="btn sm ghost" aria-label="Encerrar" onclick="curSet(null);toast(\'Atendimento encerrado\')">✕</button></div>'}
 if(["calc","plantao","receita"].includes(page)||(page==="bulario"&&arg))return '<button class="curbar empty" onclick="curPick()">＋ Paciente em atendimento <span class="muted">— preenche peso e espécie em tudo</span></button>';
 return ""}
function curPick(){if(document.getElementById("curOv"))return;const c=curG()||{};const L=(typeof pcL==="function"?pcL():[]).slice().sort((a,b)=>(b.up||0)-(a.up||0)).slice(0,6);
 const ov=document.createElement("div");ov.id="curOv";ov.className="ov show";ov.onclick=e=>{if(e.target===ov)ov.remove()};
 ov.innerHTML='<div class="box"><div class="row between"><h2 style="margin:0">Paciente em atendimento</h2><button class="btn ghost" onclick="document.getElementById(\'curOv\').remove()">Fechar</button></div>'+
 (L.length?'<div class="sec-l" style="margin-top:10px">Pacientes cadastrados</div><div class="list">'+L.map(p=>'<a class="item" href="javascript:void(0)" onclick="curFromPac(\''+p.id+'\')"><div class="t">'+pcSp(p).e+' '+esc(p.nome)+'</div><div class="s">'+esc([pcSp(p).n,p.raca,pcPeso(p)?fmt(pcPeso(p))+" kg":"",p.tutor].filter(Boolean).join(" · "))+'</div></a>').join("")+'</div>':"")+
 '<div class="sec-l" style="margin-top:12px">Atendimento rápido (sem cadastro)</div><div class="grid g2m"><div class="field"><label>Espécie</label>'+spSelect("cuS",c.sp||S.calcSp,"")+'</div><div class="field"><label>Peso (kg)</label><input class="inp" id="cuW" type="number" inputmode="decimal" step="any" value="'+(c.w||"")+'" /></div><div class="field"><label>Nome (opcional)</label><input class="inp" id="cuN" value="'+esc(c.pid?"":(c.nome||""))+'" /></div></div>'+
 '<button class="btn pri block" style="margin-top:12px" onclick="const w=num(document.getElementById(\'cuW\').value);if(!w){toast(\'Informe o peso\');return}curSet({nome:document.getElementById(\'cuN\').value.trim(),sp:document.getElementById(\'cuS\').value,w})">Usar em todas as calculadoras</button>'+
 '<a class="btn block" style="margin-top:8px" href="#/pacientes" onclick="document.getElementById(\'curOv\').remove()">Cadastrar novo paciente</a></div>';
 document.body.appendChild(ov)}
const _vPacUx=vPac;vPac=function(id,sub){const h=_vPacUx(id,sub);if(!id||!pcP(id))return h;const c=curG(),on=c&&c.pid===id;
 return '<button class="btn '+(on?"":"pri")+' block" style="margin-bottom:12px" onclick="'+(on?"curSet(null)":"curFromPac(\'"+id+"\')")+'">'+(on?"⏹ Encerrar atendimento":"▶ Atender agora — usar peso e espécie nas calculadoras")+'</button>'+h};

/* ---------- Botão de emergência ---------- */
function fabSync(page){let b=document.getElementById("fab");if(!b){b=document.createElement("a");b.id="fab";b.href="#/plantao";b.setAttribute("aria-label","Modo Plantão — emergência");b.innerHTML="🚨";document.body.appendChild(b)}
 b.style.display=page==="plantao"||document.getElementById("login")?.classList.contains("show")?"none":"flex"}

/* ---------- Dicas de primeiro uso ---------- */
const TIPS={bulario:["🔎","Busque pelo nome, marca ou indicação — ou toque numa classe. Em <b>Filtros</b> você encontra controlados, manipuláveis e os de evidência limitada."],
 droga:["💡","As espécies do seu perfil aparecem primeiro. Toque em <b>Calcular</b> ao lado da dose para ir direto à calculadora com o peso do paciente."],
 calcdose:["🧮","Escolha o fármaco, ajuste a dose no controle deslizante e toque numa <b>apresentação</b> para preencher a concentração. Depois, <b>Receita</b> leva tudo para a prescrição."],
 receita:["📝","Os itens chegam aqui pelos botões <b>Receita</b> do bulário e das calculadoras. Gere o PDF com seu papel timbrado ou envie pelo WhatsApp."],
 pacientes:["🐾","Abra um paciente e toque em <b>▶ Atender agora</b>: o peso e a espécie passam a valer em todas as calculadoras, no plantão e na receita."],
 extra:["💉","Para fármacos humanos sem dose veterinária. A via, a concentração e a dose da bula vêm preenchidas quando disponíveis — confira sempre."]};
function tipHtml(k){const t=TIPS[k];const seen=store.get("tips",{});if(!t||seen[k])return"";return '<div class="tipc" id="tip_'+k+'"><span class="tip-e">'+t[0]+'</span><span class="sm">'+t[1]+'</span><button class="btn sm" onclick="tipOk(\''+k+'\')">Entendi</button></div>'}
function tipOk(k){const s=store.get("tips",{});s[k]=1;store.set("tips",s);const e=document.getElementById("tip_"+k);if(e)e.remove()}
function tipKey(page,arg){return page==="bulario"?(arg?"droga":"bulario"):page==="calc"?(arg==="dose"?"calcdose":arg==="extra"?"extra":""):page==="receita"?"receita":page==="pacientes"&&!arg?"pacientes":""}

/* ---------- Tamanho da letra ---------- */
const FS_OPT=[[1,"Normal"],[1.1,"Grande"],[1.22,"Extra grande"]];
function fsApply(){const z=+store.get("fs",1)||1;document.body.style.zoom=z===1?"":String(z)}
function vFonteCard(){const z=+store.get("fs",1)||1;return '<div class="card"><h3>Tamanho da letra</h3><p class="sm muted" style="margin:4px 0 10px">Aumenta textos e botões em todo o app — útil para ler o celular à distância no plantão.</p><div class="row wrapf" style="gap:8px">'+FS_OPT.map(([v,l])=>'<button class="btn '+(z===v?"pri":"")+'" onclick="store.set(\'fs\','+v+');fsApply();rerender()" style="font-size:'+(14*v)+'px">'+l+'</button>').join("")+'</div></div>'}
fsApply();

/* ---------- Busca: recentes e voz ---------- */
function srchSave(){const v=(document.getElementById("gq")||{}).value||"";const q=v.trim();if(q.length<2)return;let L=store.get("srch",[]).filter(x=>norm(x)!==norm(q));L.unshift(q);store.set("srch",L.slice(0,8))}
function srchRecent(){const L=store.get("srch",[]);return L.length?'<div class="xs muted" style="font-weight:800;margin:10px 2px 6px">BUSCAS RECENTES</div><div class="wrapc">'+L.map(x=>'<button class="chip" onclick="const i=document.getElementById(\'gq\');i.value=this.textContent;renderSearch(i.value)">'+esc(x)+'</button>').join("")+'<button class="chip" onclick="store.set(\'srch\',[]);renderSearch(\'\')">Limpar</button></div>':""}

/* ---------- Desfazer ---------- */
function undoToast(msg,undo,commit){const old=document.getElementById("undoT");if(old){clearTimeout(old._t);if(old._commit)old._commit();old.remove()}
 const t=document.createElement("div");t.id="undoT";t.className="undo";t.innerHTML='<span>'+esc(msg)+'</span><button>Desfazer</button>';t._commit=commit;
 t.querySelector("button").onclick=()=>{clearTimeout(t._t);t._commit=null;t.remove();undo()};document.body.appendChild(t);
 t._t=setTimeout(()=>{if(t._commit)t._commit();t.remove()},6000)}
function rxDelItem(i){const it=S.rx.items.splice(i,1)[0];saveRx();route._keep=true;rerender();undoToast("Item removido da receita",()=>{S.rx.items.splice(i,0,it);saveRx();route._keep=true;rerender()})}
function pcDel(id){const L=pcL(),i=L.findIndex(x=>x.id===id);if(i<0)return;const p=L[i];S.pac=L.filter(x=>x.id!==id);pcSave();const c=curG();if(c&&c.pid===id)store.set("cur",null);location.hash="#/pacientes";
 undoToast("Paciente "+p.nome+" excluído",()=>{pcL().splice(i,0,p);pcSave();rerender()},()=>{(p.fotos||[]).forEach(f=>FOTODB.del(f.id).catch(()=>{}))})}

/* ---------- Calculadora: apresentações em botões, favoritos e recentes no topo ---------- */
function presChips(d){const u=d.u||"mg";if(!["mg","mcg","UI","m2"].includes(u))return"";const ut=u==="m2"?"mg":u,conc=[],tab=[];
 const cv=(v,un)=>{v=parseFloat(String(v).replace(",","."));if(!isFinite(v))return null;un=un.toLowerCase();if(un==="g")v*=1000;if(un==="mcg"&&ut==="mg")v/=1000;if(un==="mg"&&ut==="mcg")v*=1000;if((un==="ui")!==(ut==="UI"))return null;return +v.toPrecision(4)};
 String(d.p||"").split(/;/).forEach(seg=>{let m;const re1=/((?:[\d.,]+\s*(?:e|\/|,)\s*)*[\d.,]+)\s*(mg|mcg|g|UI)\s*\/\s*mL/gi;
  while((m=re1.exec(seg))){m[1].split(/\s*(?:e|\/|,(?=\s))\s*/).forEach(x=>{const v=cv(x,m[2]);if(v&&!conc.includes(v))conc.push(v)})}
  if(/comp|cáps|caps|tab|drg|drá/i.test(seg)){const re2=/((?:[\d.,]+\s*\/\s*)*[\d.,]+)\s*(mg|mcg|g|UI)\b(?!\s*\/\s*m?L)/gi;while((m=re2.exec(seg))){m[1].split(/\s*\/\s*/).forEach(x=>{const v=cv(x,m[2]);if(v&&!tab.includes(v))tab.push(v)})}}});
 if(!conc.length&&!tab.length)return"";
 return '<div class="field" style="margin-top:10px"><label>Apresentações comuns — toque para preencher</label><div class="wrapc">'+conc.slice(0,6).map(v=>'<button class="chip" onclick="const e=document.getElementById(\'cConc\');if(e){e.value='+v+';calcRun()}">💧 '+fmt(v)+' '+ut+'/mL</button>').join("")+tab.slice(0,6).map(v=>'<button class="chip" onclick="const e=document.getElementById(\'cTab\');if(e){e.value='+v+';calcRun()}">💊 '+fmt(v)+' '+ut+'</button>').join("")+'</div></div>'}
function doseOptsTop(sp){const ok=d=>d&&d.d[sp];const fav=[...S.favs].map(id=>DM[id]).filter(ok),rec=(S.recent||[]).map(id=>DM[id]).filter(ok).filter(d=>!S.favs.has(d.id)).slice(0,8);
 const o=x=>'<option value="'+x.id+'">'+esc(x.n)+'</option>';return (fav.length?'<optgroup label="⭐ Favoritos">'+fav.map(o).join("")+'</optgroup>':"")+(rec.length?'<optgroup label="🕘 Vistos recentemente">'+rec.map(o).join("")+'</optgroup>':"")}
