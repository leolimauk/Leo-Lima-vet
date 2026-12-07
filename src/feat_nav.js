/* ================= Navegação: menu agrupado, atalhos, perfil de espécies, calculadoras em grupos ================= */
const MENU_G=[
 ["Atendimento",[["#/ia","Pergunte à IA","quiz","c5","Doenças, doses e condutas"],["#/pacientes","Pacientes","paw","c6","Prontuário · peso · fotos"],["#/agenda","Agenda","clock","c2","Retornos · lembretes"],["#/receita","Receituário","file","c2","Receita pronta em PDF"],["#/docs","Documentos","clip","c2","Termos · atestados · laudos"],["#/internacao","Internação","clock","c5","Medicações · SBAR"]]],
 ["Medicamentos e cálculos",[["#/bulario","Bulário veterinário","pill","c1","Doses por espécie"],["#/farmacia","Farmácia humana","pill","c8","Lista CMED/Anvisa"],["#/calc","Calculadoras","calc","c1","Doses · fluidos · infusão"],["#/calc/extra","Dose extra-label","swap","c1","Estimativa pela bula"],["#/calc/inter","Interações","alert","c3","Pares perigosos"],["#/tox","Toxicologia","alert","c3","Antídotos e condutas"],["#/favoritos","Favoritos","star","c2","Seus fármacos salvos"]]],
 ["Emergência",[["#/plantao","Modo Plantão","bolt","c3","Doses de emergência · RCP"],["#/emergencia","Emergência","cross","c3","Triagem · choque · FAST"],["#/protocolos","Protocolos","heart","c3","DVG · obstrução · convulsão"],["#/procedimentos","Procedimentos","syringe","c5","Passo a passo"],["#/anestesia","Anestesia","syringe","c5","ASA · jejum · checklist"]]],
 ["Diagnóstico",[["#/diag","Diagnósticos","search","c5","Queixas · IRIS · ACVIM"],["#/lab","Laboratório","flask","c1","Hemograma · bioquímica"],["#/radio","Radiologia","xray","c8","Atlas · VHS"],["#/derm","Dermatologia","paw","c7","Atlas e diferencial"],["#/escalas","Escalas clínicas","gauge","c6","Dor · ECC · coma"],["#/fisio","Valores fisiológicos","gauge","c6","FC · FR · T"],["#/odontovet","Odontograma","tooth","c4","Triadan · AVDC"]]],
 ["Espécies e áreas",[["#/vacinas","Vacinação","drop","c6","Protocolos e calendário"],["#/repro","Reprodução","venus","c7","Parto · progesterona"],["#/exoticos","Exóticos","paw","c4","Aves · répteis · roedores"],["#/producao","Produção animal","barn","c8","Lote · ECC · carência"],["#/materiais","Materiais","syringe","c2","Instrumental com fotos"]]],
 ["Estudo",[["#/apostila","Apostila","bookopen","c8","Farmacologia · 174 páginas"],["#/casos","Casos clínicos","book","c4","Modo estudo"],["#/quiz","Quiz","quiz","c4","Concursos · residência"],["#/legislacao","Legislação","scale","c8","MAPA · ANVISA · CFMV"]]],
 ["Conta",[["#/ajustes","Ajustes","gear","c8","Prescritor · timbre · backup"]]]
];
const PIN_DEF=["#/ia","#/diag","#/tox","#/plantao","#/receita","#/agenda","#/calc/fluido"];
function menuAll(){const L=[];MENU_G.forEach(g=>g[1].forEach(x=>L.push(x)));TOOLS.forEach(t=>{const h="#/calc/"+t[0];if(!L.find(x=>x[0]===h))L.push([h,t[1],t[2],"c1","Calculadora"])});return L}
function pins(){const p=store.get("pins",null);return Array.isArray(p)?p:PIN_DEF}
function menuTile(x){return tile(x[0],x[2],x[3],x[1],x[4])}

function vMenu(){return '<div class="stack"><h1 style="margin:0;display:flex;align-items:center;gap:10px">'+vsym("","width:26px;height:32px;color:var(--accent)")+'Menu</h1>'+MENU_G.map(g=>'<div class="sec-l" style="margin-top:8px">'+g[0]+'</div><div class="mgrid">'+g[1].map(x=>'<a class="mrow" href="'+x[0]+'"><span class="ic '+x[3]+'">'+ic(x[2],18)+'</span><span><b>'+x[1]+'</b><small>'+x[4]+'</small></span></a>').join("")+'</div>').join("")+
 (store.get("owner",false)?'<a class="mrow" href="#/admin"><span class="ic c8">'+ic("gear",18)+'</span><span><b>Usuários (admin)</b><small>Acessos e testes</small></span></a>':"")+'</div>'}

function vAtalhos(){const p=pins();return '<div class="stack"><h1 style="margin:0">Meus atalhos</h1><p class="muted sm" style="margin:0">Escolha até 8 atalhos para a tela inicial. Toque para marcar ou desmarcar.</p>'+
 '<div class="row wrapf" style="gap:8px"><button class="btn sm" onclick="store.set(\'pins\',null);rerender()">Restaurar padrão</button><a class="btn sm pri" href="#/">Pronto</a></div>'+
 MENU_G.map(g=>'<div class="sec-l" style="margin-top:8px">'+g[0]+'</div><div class="wrapc">'+g[1].map(x=>'<button class="chip '+(p.includes(x[0])?"on":"")+'" onclick="pinTog(\''+x[0]+'\')">'+(p.includes(x[0])?"✓ ":"")+x[1]+'</button>').join("")+'</div>').join("")+
 '<div class="sec-l" style="margin-top:8px">Calculadoras</div><div class="wrapc">'+TOOLS.map(t=>{const h="#/calc/"+t[0];return '<button class="chip '+(p.includes(h)?"on":"")+'" onclick="pinTog(\''+h+'\')">'+(p.includes(h)?"✓ ":"")+t[1]+'</button>'}).join("")+'</div></div>'}
function pinTog(h){const p=pins().slice();const i=p.indexOf(h);if(i>=0)p.splice(i,1);else{if(p.length>=8){toast("Máximo de 8 atalhos");return}p.push(h)}store.set("pins",p);route._keep=true;rerender()}
function homePins(){const A=menuAll();const P=pins().map(h=>A.find(x=>x[0]===h)).filter(Boolean);
 return '<div class="sec-title"><h2>Meus atalhos</h2><a class="btn sm ghost" href="#/atalhos">Editar</a></div><div class="tiles">'+P.map(menuTile).join("")+'</div>'+
 '<a class="btn block" style="margin-top:10px" href="#/menu">'+ic("grid",18)+' Todas as ferramentas</a>'}

/* ---------- Perfil de atendimento (espécies) ---------- */
const PERF={peq:{n:"Pequenos animais",e:"🐕🐈",sp:["dog","cat","rabbit","rodent","bird","reptile"]},gra:{n:"Grandes animais",e:"🐎🐄",sp:["horse","cattle","sr","pig"]},amb:{n:"Todos",e:"🐾",sp:null}};
function perfSp(){const p=PERF[store.get("perfil","amb")]||PERF.amb;return p.sp||SP.map(s=>s.id)}
function spOrd(){const m=perfSp();return SP.filter(s=>m.includes(s.id)).concat(SP.filter(s=>!m.includes(s.id)))}
function setPerfil(k){store.set("perfil",k);const m=perfSp();if(!m.includes(S.calcSp)){S.calcSp=m[0];store.set("calcSp",S.calcSp)}if(S.sp&&!m.includes(S.sp)){S.sp="";store.set("medSp","")}
 const o=document.getElementById("perfOv");if(o)o.remove();toast("Perfil: "+PERF[k].n);rerender();if(typeof newsShow==="function")setTimeout(()=>newsShow(),300)}
function perfBtns(){const cur=store.get("perfil","");return Object.keys(PERF).map(k=>'<button class="btn block '+(cur===k?"pri":"")+'" style="justify-content:flex-start;gap:12px;min-height:56px" onclick="setPerfil(\''+k+'\')"><span style="font-size:22px">'+PERF[k].e+'</span><span style="text-align:left"><b>'+PERF[k].n+'</b><br/><small class="muted">'+(PERF[k].sp?PERF[k].sp.map(x=>SPM[x].n).join(", "):"Todas as 10 espécies")+'</small></span></button>').join("")}
function perfAsk(){if(store.get("perfil",null)||document.getElementById("perfOv"))return false;if(typeof AUTH_ON!=="undefined"&&AUTH_ON&&!store.get("auth",null))return false;
 const ov=document.createElement("div");ov.id="perfOv";ov.className="lg show";ov.style.zIndex=160;
 ov.innerHTML='<div class="box">'+vsym("","display:block;width:44px;height:54px;margin:0 auto 8px;color:var(--accent)")+'<div class="xs" style="letter-spacing:.2em;font-weight:800;color:var(--accent);text-align:center">BEM-VINDO(A)</div><h2 style="margin:4px 0 6px">Quais animais você atende?</h2><p class="sm muted" style="margin:0 0 14px">O bulário, as calculadoras e o plantão vão abrir com essas espécies primeiro. Dá para mudar depois em Ajustes.</p><div class="stack" style="gap:8px">'+perfBtns()+'</div></div>';
 document.body.appendChild(ov);return true}
function vPerfCard(){return '<div class="card"><h3>Perfil de atendimento</h3><p class="sm muted" style="margin:4px 0 10px">Define as espécies que aparecem primeiro no bulário e nas calculadoras.</p><div class="stack" style="gap:8px">'+perfBtns()+'</div></div>'}

/* ---------- Calculadoras em grupos ---------- */
const CALC_G=[["Doses",[["dose","Doses por peso","mg · mL · comprimidos · gotas"],["extra","Dose extra-label","Fármacos humanos sem dose vet"],["ajuste","Ajuste renal/hepático","Redução de dose e intervalo"],["bsa","Superfície corporal","Quimioterápicos em mg/m²"]]],
 ["Fluidos e infusões",[["fluido","Fluidoterapia","Déficit · manutenção · gotas"],["cri","Infusão contínua","mcg/kg/min → mL/h"],["kcl","Potássio (KCl)","Suplementação no fluido"],["bic","Bicarbonato","Correção de acidose"],["transf","Transfusão","Volume de sangue/plasma"]]],
 ["Emergência e anestesia",[["rcp","RCP e emergência","Doses pelo peso"],["anestv","Anestésico local","Dose máxima por peso"]]],
 ["Outras",[["inter","Interações","Verificar pares perigosos"],["corticv","Corticoides","Equivalência de doses"],["energia","Energia e dieta","NER · NEM · alimentação"],["conv","Diluições","Concentrações e conversões"]]]];
function vCalcMenu(){calcRun=()=>{};const T=Object.fromEntries(TOOLS.map(t=>[t[0],t]));const used=new Set();
 const grp=CALC_G.map(([g,L])=>{const it=L.filter(x=>T[x[0]]);it.forEach(x=>used.add(x[0]));return it.length?'<div class="sec-l" style="margin-top:8px">'+g+'</div><div class="mgrid">'+it.map(x=>'<a class="mrow" href="#/calc/'+x[0]+'"><span class="ic c1">'+ic(T[x[0]][2],18)+'</span><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></a>').join("")+'</div>':""}).join("");
 const rest=TOOLS.filter(t=>!used.has(t[0]));
 return '<div class="stack"><h1 style="margin:0">Calculadoras</h1>'+grp+(rest.length?'<div class="sec-l" style="margin-top:8px">Mais</div><div class="mgrid">'+rest.map(t=>'<a class="mrow" href="#/calc/'+t[0]+'"><span class="ic c1">'+ic(t[2],18)+'</span><span><b>'+t[1]+'</b></span></a>').join("")+'</div>':"")+'</div>'+disclaimer()}
