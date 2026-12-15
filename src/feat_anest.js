/* ================= Ficha anestésica completa (cão e gato) ================= */
// [nome, conc mg/mL, rótulo da concentração]
const FA_C={ace:["Acepromazina",2,"0,2%"],met:["Metadona",10,"10 mg/mL"],but:["Butorfanol",10,"10 mg/mL"],mid:["Midazolam",5,"5 mg/mL"],dex:["Dexmedetomidina",0.5,"0,5 mg/mL"],pro:["Propofol",10,"1%"],alf:["Alfaxalona",10,"10 mg/mL"],
 mel:["Meloxicam",2,"0,2%"],dip:["Dipirona",500,"50%"],atr:["Atropina",0.25,"0,25 mg/mL"],adr:["Adrenalina",1,"1 mg/mL"],lid:["Lidocaína",20,"2%"]};
function faProto(sp,asa,dor,C){const cat=sp==="cat",grave=asa>=3,renal=C.includes("renal"),card=C.includes("card"),mdr=C.includes("mdr1"),hep=C.includes("hep");
 const L=[],obs=[];const add=(fase,k,lo,hi,via,nota)=>L.push({fase,k,lo,hi,via,nota:nota||""});
 const opi=dor==="leve"?["but",cat?0.3:0.2,cat?0.4:0.4]:["met",cat?0.2:0.2,cat?0.3:0.4];
 if(!grave&&!card){add("Medicação pré-anestésica","ace",cat?0.02:0.01,cat?0.05:0.03,"IM ou IV","Evitar em hipovolemia, choque ou cardiopatia.")}
 else{add("Medicação pré-anestésica","mid",0.1,0.3,"IM ou IV","Benzodiazepínico: estável hemodinamicamente; sedação melhor em pacientes debilitados.")}
 add("Medicação pré-anestésica",opi[0],opi[1],opi[2],"IM ou IV",opi[0]==="met"?"Opioide µ-agonista (dor moderada a intensa).":"Opioide para dor leve.");
 if(mdr){L.forEach(x=>{if(x.k==="ace"||x.k==="but"){x.lo/=2;x.hi/=2;x.nota+=" MDR1: dose reduzida em 50%."}})}
 if(!grave&&!card&&cat)obs.push("Alternativa em gatos ASA I–II: dexmedetomidina 3–5 mcg/kg IM associada ao opioide, no lugar da acepromazina (cuidado: bradicardia e vasoconstrição).");
 add("Indução","pro",grave?1:2,grave?2:(cat?6:4),"IV lento, em titulação","Aplicar 1/4 da dose a cada 15–20 s até efeito; dose menor após MPA.");
 if(cat)add("Indução (alternativa)","alf",grave?1:2,grave?2:3,"IV lento, em titulação","Alternativa ao propofol.");
 if(grave)obs.push("ASA III–V: estabilizar antes (fluidos, correção de eletrólitos, oxigenação). Usar coindução com midazolam 0,2 mg/kg IV para reduzir a dose de propofol.");
 add("Analgesia","dip",cat?12.5:25,cat?25:25,"IV lento ou IM",cat?"Gatos: intervalo de 24 h se repetir.":"Pode repetir a cada 8 h.");
 if(!grave&&!renal&&!hep)add("Analgesia","mel",cat?0.1:0.1,0.2,"SC ou IV","AINE: só em paciente normovolêmico, normotenso e sem doença renal; dose única no trans/pós.");
 else obs.push("AINE não incluído (ASA ≥ III, doença renal ou hepática).");
 add("Emergência","atr",0.02,0.04,"IV","Bradicardia com hipotensão.");add("Emergência","adr",0.01,0.01,"IV","Parada cardiorrespiratória (dose baixa, a cada 3–5 min).");
 if(!cat)add("Emergência","lid",2,2,"IV","Taquicardia ventricular (cães). Evitar bolus em gatos.");
 const fl=cat?(grave?"2–3":"3"):(grave||card?"3":"5");
 return{L,obs,fl}}
CALC.fichaan=function(){calcRun=faRun;const sp=["dog","cat"].includes(S.calcSp)?S.calcSp:"dog";
 return '<h2>Ficha anestésica</h2><p class="muted sm" style="margin:4px 0 12px">Monta o protocolo sugerido (pré-medicação, indução, manutenção, analgesia, fluidos e emergência) com doses em mg e mL, pronto para imprimir. Ajuste ao paciente — é apoio, não prescrição automática.</p>'+
 '<div class="grid g2m"><div class="field"><label>Espécie</label><select class="inp" id="faS" onchange="S.calcSp=this.value;store.set(\'calcSp\',S.calcSp);rerender()"><option value="dog" '+(sp==="dog"?"selected":"")+'>🐕 Cão</option><option value="cat" '+(sp==="cat"?"selected":"")+'>🐈 Gato</option></select></div>'+f("faW","Peso (kg)",weightFor(sp))+
 '<div class="field"><label>Classificação ASA</label><select class="inp" id="faA" onchange="calcRun()">'+[[1,"ASA I — saudável"],[2,"ASA II — doença sistêmica leve"],[3,"ASA III — doença sistêmica grave"],[4,"ASA IV — risco de vida"],[5,"ASA V — moribundo"]].map(([v,l])=>'<option value="'+v+'" '+(+S.faA===v?"selected":"")+'>'+l+'</option>').join("")+'</select></div>'+
 '<div class="field"><label>Dor esperada</label><select class="inp" id="faD" onchange="calcRun()"><option value="leve">Leve (ex.: castração de gato, sutura simples)</option><option value="mod" selected>Moderada a intensa (ex.: OSH, ortopedia)</option></select></div>'+
 '<div class="field"><label>Procedimento</label><input class="inp" id="faP" placeholder="ex.: OSH eletiva" oninput="calcRun()" /></div></div>'+
 (curConds().length?'<div class="note warn" style="margin-top:10px">Condições do paciente em atendimento consideradas: '+curConds().map(k=>Object.fromEntries(CONDS)[k]).join(", ")+'</div>':"")+
 '<div id="faOut" style="margin-top:14px"></div>'}
function faRows(sp,w,asa,dor){const P=faProto(sp,asa,dor,curConds());const r3=x=>+x.toPrecision(3);
 return{P,rows:P.L.map(x=>{const c=FA_C[x.k];const mg1=x.lo*w,mg2=x.hi*w;const d=DRUGS.find(d=>d.n.startsWith(c[0]));
  return{fase:x.fase,nome:c[0],id:d?d.id:"",dose:(x.lo===x.hi?fmt(x.lo):fmt(x.lo)+"–"+fmt(x.hi))+" mg/kg",mg:(x.lo===x.hi?fmt(r3(mg1)):fmt(r3(mg1))+"–"+fmt(r3(mg2)))+" mg",ml:(x.lo===x.hi?fmt(r3(mg1/c[1])):fmt(r3(mg1/c[1]))+"–"+fmt(r3(mg2/c[1])))+" mL",conc:c[2],via:x.via,nota:x.nota}})}}
function faRun(){const o=document.getElementById("faOut");if(!o)return;const sp=document.getElementById("faS").value,w=gv("faW"),asa=+document.getElementById("faA").value,dor=document.getElementById("faD").value;S.faA=asa;
 if(!(w>0)){o.innerHTML='<div class="empty">Informe o peso.</div>';return}if(w){S.calcW[sp]=w;store.set("calcW",S.calcW)}
 const {P,rows}=faRows(sp,w,asa,dor);let fase="";
 o.innerHTML='<div class="card scroll-x" style="padding:10px"><table class="tbl"><thead><tr><th>Fármaco</th><th>Dose</th><th>Total</th><th>Volume</th><th>Via</th></tr></thead><tbody>'+rows.map(r=>{const h=r.fase!==fase?'<tr><td colspan="5" style="background:var(--surface-2);font-weight:800;font-size:12px;text-transform:uppercase;letter-spacing:.04em">'+esc(r.fase)+'</td></tr>':"";fase=r.fase;
  return h+'<tr><td>'+(r.id?'<a href="#/bulario/'+r.id+'">'+esc(r.nome)+'</a>':esc(r.nome))+'<div class="xs muted">'+esc(r.conc)+(r.nota?' · '+esc(r.nota):'')+'</div></td><td>'+r.dose+'</td><td><b>'+r.mg+'</b></td><td><b>'+r.ml+'</b></td><td class="xs">'+esc(r.via)+'</td></tr>'}).join("")+
  '<tr><td colspan="5" style="background:var(--surface-2);font-weight:800;font-size:12px;text-transform:uppercase">Manutenção e suporte</td></tr><tr><td colspan="5">Isoflurano ou sevoflurano ao efeito em O₂ 100% · Fluidoterapia (Ringer lactato) <b>'+P.fl+' mL/kg/h</b> = <b>'+fmt(+(parseFloat(P.fl.split("–").pop())*w).toPrecision(3))+' mL/h</b> · Manter temperatura (manta térmica) · Monitorar FC, FR, SpO₂, EtCO₂, PA e T a cada 5 min.</td></tr></tbody></table></div>'+
  (P.obs.length?'<div class="note info" style="margin-top:10px">'+P.obs.map(esc).join("<br/>")+'</div>':"")+'<p class="xs muted" style="margin:8px 2px">Volumes calculados com as concentrações indicadas — confira o frasco que você tem. Jejum usual: sólidos 6–8 h (filhotes e pacientes debilitados: 2–4 h); água até 1–2 h antes.</p>'+
  '<div class="actions"><button class="btn pri" onclick="faPrint()">'+ic("print",18)+' Imprimir ficha</button></div>'}
function faPrint(){const sp=document.getElementById("faS").value,w=gv("faW"),asa=+document.getElementById("faA").value,dor=document.getElementById("faD").value,proc=document.getElementById("faP").value;const {P,rows}=faRows(sp,w,asa,dor);const c=curG();
 const tb=rows.map(r=>'<tr><td style="padding:4px 6px;border-bottom:1px solid #e5e7eb"><b>'+esc(r.nome)+'</b> <span style="color:#64748b;font-size:10px">('+esc(r.conc)+')</span><br/><span style="color:#64748b;font-size:10px">'+esc(r.fase)+'</span></td><td style="padding:4px 6px;border-bottom:1px solid #e5e7eb">'+r.dose+'</td><td style="padding:4px 6px;border-bottom:1px solid #e5e7eb"><b>'+r.mg+'</b></td><td style="padding:4px 6px;border-bottom:1px solid #e5e7eb"><b>'+r.ml+'</b></td><td style="padding:4px 6px;border-bottom:1px solid #e5e7eb">'+esc(r.via)+'</td><td style="padding:4px 6px;border-bottom:1px solid #e5e7eb;width:18mm">______</td></tr>').join("");
 const mon='<table style="width:100%;border-collapse:collapse;font-size:10px;margin-top:6px"><tr>'+["Hora","FC","FR","SpO₂","EtCO₂","PA","T °C","Plano","Obs."].map(x=>'<th style="border:1px solid #cbd5e1;padding:3px">'+x+'</th>').join("")+'</tr>'+Array.from({length:10}).map(()=>'<tr>'+Array.from({length:9}).map(()=>'<td style="border:1px solid #cbd5e1;height:6mm"></td>').join("")+'</tr>').join("")+'</table>';
 const body=lhSec("Paciente",lhKV([["Animal",c&&c.nome||""],["Espécie",SPM[sp].n],["Peso",w+" kg"],["ASA",["","I","II","III","IV","V"][asa]],["Procedimento",proc],["Data",new Date().toLocaleDateString("pt-BR")]]))+
  lhSec("Protocolo","<table style='width:100%;border-collapse:collapse;font-size:11px'><tr style='text-align:left;color:#475569'><th>Fármaco</th><th>Dose</th><th>Total</th><th>Volume</th><th>Via</th><th>Hora</th></tr>"+tb+"</table><div style='font-size:11px;margin-top:6px'>Manutenção: isoflurano/sevoflurano em O₂ 100%. Fluidoterapia: "+P.fl+" mL/kg/h. "+P.obs.map(esc).join(" ")+"</div>")+lhSec("Monitoração trans-anestésica",mon);
 lhPrint(lhPage(body,{tag:"Ficha anestésica",flow:true}),"Ficha anestesica")}
TOOLS.push(["fichaan","Ficha anestésica","syringe"]);
if(typeof CALC_G!=="undefined")CALC_G.forEach(g=>{if(g[0]==="Emergência e anestesia")g[1].unshift(["fichaan","Ficha anestésica","Protocolo completo para imprimir"])});
