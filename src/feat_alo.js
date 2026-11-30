/* ================= Estimativa de dose extra-label (extrapolação alométrica) ================= */
// Referência humana: adulto 60 kg, 1,62 m² (FDA, Guidance for Industry 2005 — conversão por superfície corporal).
const ALO_HW=60,ALO_HB=1.62;
const ALO_PROD=["cattle","sr","pig"];
// [regex do nome, espécies (ou "*"), nível bloq|grave|alerta, texto]
const ALO_R=[
 [/talidomida|lenalidomida|pomalidomida/i,"*","bloq","Lista C3: prescrição vedada ao médico-veterinário."],
 [/paracetamol|acetaminofen/i,["cat"],"bloq","Gatos não glucuronidam o paracetamol: metemoglobinemia e necrose hepática mesmo em doses baixas. Contraindicado."],
 [/paracetamol|acetaminofen/i,["dog"],"grave","Cães toleram mal doses humanas (hepatotoxicidade). Usar apenas com dose veterinária publicada."],
 [/permetrin|cipermetrin|deltametrin|piretr|fenotrin|cifenotrin/i,["cat"],"bloq","Piretroides causam tremores, convulsões e morte em gatos."],
 [/benzocain/i,["cat"],"grave","Benzocaína provoca metemoglobinemia em gatos."],
 [/[aá]cido acetilsalic|salicil|diflunisal/i,["cat"],"grave","Salicilatos têm meia-vida muito longa no gato (deficiência de glucuronidação): risco de intoxicação."],
 [/ibuprofen|naproxen|diclofenac|indometacin|cetorolac|piroxicam|nimesulid|cetoprofen|aceclofenac|etoricoxib|celecoxib|tenoxicam|loxoprofen|lornoxicam|dexcetoprofen|flurbiprofen|meloxicam/i,["dog","cat"],"grave","AINE humano: alta incidência de úlcera gástrica e lesão renal em cães e gatos (ibuprofeno e naproxeno principalmente). Prefira um AINE veterinário."],
 [/diazepam|clonazepam|alprazolam|lorazepam|bromazepam/i,["cat"],"alerta","Benzodiazepínicos orais foram associados a necrose hepática idiossincrática em gatos."],
 [/[aá]cido alfa.?lipoico|tioctic/i,["cat"],"grave","Ácido alfa-lipoico é muito tóxico para gatos."],
 [/propiltiouracil/i,["cat"],"grave","Propiltiouracil causa anemia hemolítica e trombocitopenia imunomediada em gatos."],
 [/ivermectin|loperamid|moxidectin|vincristin|vimblastin|doxorrubicin|ondansetron|digoxin|ciclosporin/i,["dog"],"alerta","Substrato da glicoproteína-P: raças com mutação MDR1/ABCB1 (Collie, Pastor-australiano, Sheltie, Border collie, Whippet de pelo longo) podem ter toxicidade grave. Teste genético se possível."],
 [/xilitol/i,["dog"],"bloq","Xilitol causa hipoglicemia e necrose hepática em cães."],
 [/amoxicilin|ampicilin|penicilin|cefalex|cefadroxil|cefaclor|cefuroxim|clindamicin|lincomicin|eritromicin|azitromicin|claritromicin|amoxicilina/i,["rabbit","rodent"],"grave","Por via oral, betalactâmicos, lincosamidas e macrolídeos causam disbiose e enterotoxemia fatal em coelhos e roedores (hamster, cobaia, chinchila)."],
 [/clindamicin|lincomicin|tetraciclin|oxitetraciclin|eritromicin|amoxicilin|ampicilin/i,["horse"],"grave","Em equinos, esses antimicrobianos (especialmente orais) podem causar colite grave e fatal."],
 [/cloranfenicol|nitrofur|furazolidon|nitrofurazon|metronidazol|tinidazol|secnidazol|ornidazol|dimetridazol|clembuterol|dietilestilbestrol|verde malaquita/i,ALO_PROD,"bloq","Uso proibido em animais destinados à produção de alimentos (normas do MAPA)."],
 [/digoxin|digitox|varfarin|lítio|litio|fenitoin|teofilin|aminofilin|gentamicin|amicacin|tobramicin|metotrexat|ciclofosfamid|carboplatin|cisplatin|colchicin|quinidin|procainamid/i,"*","grave","Índice terapêutico estreito: a extrapolação pode errar o suficiente para causar intoxicação. Prefira não extrapolar; se usar, comece abaixo da faixa e monitore níveis séricos ou efeitos clínicos."]
];
const ALO_SP={cat:"Gatos têm deficiência de glucuronidação (UGT1A6): fármacos eliminados por essa via (fenóis, AINEs, salicilatos, opioides como morfina) se acumulam. Prefira o limite inferior e intervalos maiores.",
 dog:"Cães costumam acetilar mal (sulfonamidas) e são sensíveis a AINEs. Atenção às raças com mutação MDR1.",
 horse:"Fermentador de intestino grosso: fármacos orais podem alterar a microbiota. A absorção oral varia muito.",
 cattle:"Ruminante: a via oral é imprevisível (degradação no rúmen). Animal de produção — é preciso período de carência; sem carência estabelecida, use 28 dias (carne) e 7 dias (leite) como mínimo e confirme a norma vigente.",
 sr:"Ruminante: a via oral é imprevisível. Animal de produção — é preciso período de carência (mínimos de 28 dias para carne e 7 dias para leite sem dado específico).",
 pig:"Animal de produção — é preciso período de carência (mínimo de 28 dias para carne sem dado específico).",
 rabbit:"Fermentador cecal: muitos antimicrobianos orais são fatais. Taxa metabólica alta (intervalos mais curtos).",
 rodent:"Taxa metabólica muito alta: doses por kg bem maiores e intervalos curtos — a extrapolação é pouco confiável.",
 bird:"Metabolismo muito acelerado e anatomia peculiar (sistema porta-renal). Estimativa pouco confiável — busque literatura de aves (Carpenter's).",
 reptile:"Ectotérmico: o metabolismo depende da temperatura ambiente (mantenha na faixa ótima). Intervalos geralmente muito mais longos que a alometria sugere."};

function aloRisk(nome,sp){return ALO_R.filter(r=>r[0].test(nome)&&(r[1]==="*"||r[1].includes(sp)))}
function aloFarmSug(v){const q=norm(v||"");const el=document.getElementById("aloSug");if(!el)return;if(q.length<2){el.innerHTML="";return}
 const L=[];for(let i=0;i<FARM.length&&L.length<8;i++){const e=FARM[i];if((e._s||(e._s=norm(e[0]+" "+e[2]+" "+e[1]))).includes(q))L.push(i)}
 el.innerHTML=L.map(i=>'<a class="item" href="javascript:void(0)" onclick="S.aloF='+i+';S.aloN=\'\';rerender()"><div class="t">'+esc(farmTit(FARM[i][0]))+'</div><div class="s one">'+esc(FARM[i][2]||farmCls(FARM[i][1]))+'</div></a>').join("")}

CALC.extra=function(){
 const sp=S.calcSp;const fi=S.aloF!=null&&FARM[S.aloF]?S.aloF:null;const hd=fi!=null&&typeof hdFor==="function"?hdFor(fi):null;
 if(fi!==S.aloHdF){S.aloHdF=fi;if(hd){S.aloD=hd[0];S.aloI=hd[1]}else if(fi!=null){S.aloD="";S.aloI=12}}const nome=fi!=null?farmTit(FARM[fi][0]):(S.aloN||"");const m=fi!=null&&FARM[fi][7]?DRUGS.find(d=>d.n===FARM[fi][7]):null;
 calcRun=calcAlo;
 return '<h2>Estimativa de dose extra-label</h2><p class="muted sm" style="margin:4px 0 12px">Para fármacos de uso humano <b>sem dose veterinária</b>. Converte a dose humana adulta da bula para a espécie por superfície corporal e por alometria (peso<sup>0,75</sup>). É um ponto de partida, não uma dose validada.</p>'+
 '<div class="field"><label>Fármaco (farmácia humana)</label>'+(nome?'<div class="row between" style="gap:8px"><b>'+esc(nome)+'</b><button class="btn sm" onclick="S.aloF=null;S.aloN=\'\';rerender()">Trocar</button></div>':'<div class="search">'+ic("search")+'<input class="inp" placeholder="Buscar na lista CMED ou digitar o nome" oninput="S.aloN=this.value;aloFarmSug(this.value)" autocomplete="off" /></div><div id="aloSug" class="list" style="margin-top:6px"></div>')+'</div>'+
 (m?'<div class="note ok" style="margin-top:10px">🐾 Este fármaco <b>tem dose veterinária</b> no app — prefira a monografia. <a href="#/bulario/'+m.id+'">Abrir '+esc(m.n)+' →</a></div>':"")+
 '<div class="grid g2m" style="margin-top:12px"><div class="field"><label>Espécie</label>'+spSelect("aSp",sp,"S.calcSp=this.value;store.set('calcSp',S.calcSp);rerender()")+'</div>'+
 f("aW","Peso do animal (kg)",weightFor(sp))+
 '<div class="field"><label>Dose humana da bula</label><select class="inp" id="aU" onchange="calcRun()"><option value="mg">mg por tomada (adulto)</option><option value="mgkg">mg/kg por tomada</option></select></div>'+
 f("aD","Dose humana",S.aloD||"",'placeholder="ex.: 500"')+f("aI","Intervalo humano (horas)",S.aloI||12)+f("aT","Comprimido/cápsula disponível (mg)","",'placeholder="opcional"')+f("aC","Solução/suspensão (mg/mL)","",'placeholder="opcional"')+'</div>'+
 (hd?'<div class="note info" style="margin-top:10px">📋 Dose adulta de referência (bula): <b>'+fmt(hd[0])+' mg a cada '+hd[1]+' h</b>'+(hd[2]?' — '+esc(hd[2]):"")+'. Já preenchida acima — confira a bula do produto que o tutor vai comprar.</div>':(fi!=null?'<div class="note" style="margin-top:10px">Digite a dose adulta que consta na bula do produto.</div>':""))+
 '<div id="aOut" style="margin-top:14px"></div>'+
 '<div class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Registro do uso extra-label</h3><div class="field"><label for="aJ">Justificativa clínica</label><textarea class="inp" id="aJ" rows="2" placeholder="ex.: ausência de produto veterinário registrado para a indicação; literatura: ...">'+esc(S.aloJ||"")+'</textarea></div>'+
 '<label class="row" style="gap:8px;margin-top:8px;align-items:flex-start"><input type="checkbox" id="aK" '+(S.aloK?"checked":"")+' onchange="S.aloK=this.checked" style="margin-top:3px" /><span class="sm">O tutor foi informado sobre o uso extra-label, os riscos e as alternativas, e consentiu.</span></label>'+
 '<button class="btn pri block" style="margin-top:12px" onclick="aloRx()">'+ic("plus",18)+' Adicionar à receita</button></div>'+
 '<div class="note warn" style="margin-top:12px"><b>Limitações.</b> A extrapolação alométrica não considera diferenças de absorção, metabolismo, ligação a proteínas e excreção entre espécies — que podem mudar a dose em várias vezes. Busque sempre literatura específica da espécie, comece pelo limite inferior, monitore o paciente e registre tudo no prontuário.</div>'};

let aloLast=null;
function calcAlo(){const o=document.getElementById("aOut");if(!o)return;
 const sp=S.calcSp,W=gv("aW");if(W){S.calcW[sp]=W;store.set("calcW",S.calcW)}const u=document.getElementById("aU").value,Dh=gv("aD"),Ih=gv("aI")||12,T=gv("aT"),C=gv("aC");S.aloD=document.getElementById("aD").value;S.aloI=document.getElementById("aI").value;
 const fi=S.aloF!=null&&FARM[S.aloF]?S.aloF:null;const nome=fi!=null?FARM[fi][0]:(S.aloN||"");
 const risks=aloRisk(nome,sp);const bloq=risks.find(r=>r[2]==="bloq");
 const riskH=risks.map(r=>'<div class="note '+(r[2]==="alerta"?"warn":"bad")+'" style="margin-top:8px">'+(r[2]==="bloq"?"⛔ <b>Não usar.</b> ":r[2]==="grave"?"⚠️ <b>Alto risco.</b> ":"⚠️ ")+esc(r[3])+'</div>').join("")+
   '<div class="note info" style="margin-top:8px">'+SPM[sp].e+' <b>'+SPM[sp].n+':</b> '+esc(ALO_SP[sp]||"")+'</div>';
 if(bloq){aloLast=null;o.innerHTML=riskH;return}
 if(!W||!Dh){aloLast=null;o.innerHTML='<div class="empty">Informe o peso do animal e a dose humana da bula.</div>'+riskH;return}
 const dose=u==="mgkg"?Dh*ALO_HW:Dh;
 const bsaA=bsa(sp,W),dB=dose*bsaA/ALO_HB,dA=dose*Math.pow(W/ALO_HW,0.75),dL=dose*W/ALO_HW;
 const lo=Math.min(dB,dA),hi=Math.max(dB,dA);
 const Ia=Ih*Math.pow(W/ALO_HW,0.25);
 const r3=x=>+x.toPrecision(3);
 const vol=C?'<div class="sm" style="margin-top:4px">≈ <b>'+fmt(r3(lo/C))+'–'+fmt(r3(hi/C))+' mL</b> da solução de '+fmt(C)+' mg/mL</div>':"";
 const tab=T?'<div class="sm" style="margin-top:4px">≈ <b>'+(frac(lo/T)===frac(hi/T)?frac(lo/T):frac(lo/T)+' a '+frac(hi/T))+' comprimido(s)</b> de '+fmt(T)+' mg'+(lo/T<0.25?' — fração muito pequena: considere manipulação':"")+'</div>':"";
 aloLast={lo:r3(lo),hi:r3(hi),Ia,Ih,nome:nome?farmTit(nome):"",sp};
 const comb=/;/.test(nome)?'<div class="note warn" style="margin-bottom:8px">Associação de princípios ativos: informe a dose do componente principal e verifique a segurança de <b>cada</b> componente para a espécie.</div>':"";
 o.innerHTML=comb+risks.map(r=>'<div class="note '+(r[2]==="alerta"?"warn":"bad")+'" style="margin-bottom:8px">'+(r[2]==="grave"?"⚠️ <b>Alto risco.</b> ":"⚠️ ")+esc(r[3])+'</div>').join("")+'<div class="out"><div class="xs muted" style="font-weight:800;letter-spacing:.05em">FAIXA ESTIMADA POR ADMINISTRAÇÃO</div><div style="font-size:26px;font-weight:900;margin:2px 0">'+fmt(r3(lo))+' – '+fmt(r3(hi))+' mg</div><div class="sm muted">('+fmt(r3(lo/W))+' – '+fmt(r3(hi/W))+' mg/kg) · começar pelo limite inferior</div>'+vol+tab+'</div>'+
 '<div class="card kv" style="margin-top:10px">'+kv("Por superfície corporal ("+fmt(r3(bsaA))+" m²)",fmt(r3(dB))+" mg ("+fmt(r3(dB/W))+" mg/kg)")+kv("Alométrica (peso^0,75)",fmt(r3(dA))+" mg ("+fmt(r3(dA/W))+" mg/kg)")+kv("Linear mg/kg (só referência)",fmt(r3(dL))+" mg — tende a subdosar animais pequenos e superdosar grandes")+kv("Dose humana considerada",fmt(r3(dose))+" mg a cada "+fmt(Ih)+" h (adulto de "+ALO_HW+" kg)")+kv("Intervalo teórico (alométrico)","≈ "+fmt(Math.round(Ia*2)/2)+" h — estimativa pela meia-vida (peso^0,25). Na prática, mantenha o intervalo humano ou maior até ter dados; em gatos e répteis o intervalo costuma ser mais longo.")+'</div><div class="note info" style="margin-top:8px">'+SPM[sp].e+' <b>'+SPM[sp].n+':</b> '+esc(ALO_SP[sp]||"")+'</div>';
}
function aloRx(){if(!aloLast){toast("Calcule a dose primeiro (ou o fármaco é contraindicado para a espécie).");return}
 if(!S.aloK){toast("Confirme o consentimento do tutor para o uso extra-label.");return}
 const J=(document.getElementById("aJ")||{}).value||"";S.aloJ=J;const a=aloLast;
 const fi=S.aloF!=null&&FARM[S.aloF]?S.aloF:null;const e=fi!=null?FARM[fi]:null;
 const ctl=e?(farmAtb(e)?"ATB":(["P","R"].includes(e[4])?"CTL":"")):"";
 S.rx.items.push({n:a.nome||"Fármaco extra-label",pres:e?(e[6]||"").trim().toLowerCase():"",qty:"",pos:"Uso extra-label. Administrar "+fmt(a.lo)+" mg a cada "+fmt(a.Ih)+" horas, por ___ dias."+(J?" Justificativa: "+J+".":"")+" Tutor ciente e de acordo.",ctl});
 saveRx();toast("Adicionado à receita");location.hash="#/receita"}
TOOLS.push(["extra","Extra-label","swap"]);
