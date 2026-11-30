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
 [/[aá]cido alfa.?lipoico|ti[oó]ctic/i,["cat"],"grave","Ácido alfa-lipoico é muito tóxico para gatos."],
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
function aloFarmSug(v){const el=document.getElementById("aloSug");if(!el)return;const L=farmSearch(v,8,false);
 el.innerHTML=L.map(g=>'<a class="item" href="javascript:void(0)" onclick="S.aloF='+g.it[0]+';S.aloN=\'\';S.aloHdG=null;rerender()"><div class="t">'+esc(g.n)+(g.mono?' <span class="tag t-ok">🐾 dose vet</span>':"")+(HD[g.k]?' <span class="tag t-info">📋 dose da bula</span>':"")+'</div><div class="s one">'+esc(g.br.slice(0,3).join(", ")||farmCls(g.cls))+'</div></a>').join("")}

/* ---------- Apresentação (lista CMED): via, forma e concentração ---------- */
const APR_L={inj:"💉 Injetável",ors:"💊 Oral — comprimido/cápsula",orl:"🥄 Oral — líquido/granulado",top:"🧴 Tópico (pele)",oft:"👁️ Oftálmico",oto:"👂 Otológico",nas:"👃 Nasal",inal:"🌬️ Inalatório",vag:"Vaginal",ret:"Retal",transd:"Adesivo transdérmico","?":"Forma não identificada"};
const APR_LOCAL=["top","oft","oto","nas","inal","vag","ret","transd"];
function farmApr(t){t=String(t||"").trim().toUpperCase();const f=" "+t.replace(/[\/(),]/g," ")+" ";const r={t,via:"?",mg:null,mgml:null,rota:""};
 const head=t.split(/\s(COM|CAP|SOL|SUS|PO|PÓ|XPE|CREM|POM|GEL|DRG|EMU|ELX|GRAN|ADES|AER|LOC)\b/)[0];r.comb=/^\(|\+\s*[\d,]/.test(head);
 if(/ OFT | IVIT /.test(f))r.via="oft";else if(/ OTO /.test(f))r.via="oto";else if(/ INJ| INFUS/.test(f))r.via="inj";else if(/ INAL | AER /.test(f))r.via="inal";else if(/ NAS /.test(f))r.via="nas";
 else if(/ VAG | OVL /.test(f))r.via="vag";else if(/ RET | SUP /.test(f))r.via="ret";else if(/ TRANSD | ADES /.test(f))r.via="transd";
 else if(/ (CREM|POM|GEL|LOC|DERM|XAMP|ESM|TOP) /.test(f))r.via="top";
 else if(/ (SOL OR|SOL ORAL|SUS OR|XPE|ELX|GTS|PO SUS OR|PO OR|SOL GOT|EMU OR|GRAN|PO SOL OR) /.test(f))r.via="orl";
 else if(/ (COM|CAP|DRG|PAST|TABL) /.test(f))r.via="ors";
 if(r.via==="inj")r.rota=["IV","IM","SC"].filter(x=>new RegExp(" "+x+" ").test(f)).join("/");
 const m=t.match(/^([\d.]*\d(?:,\d+)?)\s*(MG|MCG|G|UI)\b\s*(\/\s*(ML|G|DOSE|GOTA))?/);
 if(m&&!r.comb&&m[2]!=="UI"){let v=parseFloat(m[1].replace(/\./g,"").replace(",","."));v*=m[2]==="G"?1000:m[2]==="MCG"?0.001:1;if(m[4]==="ML")r.mgml=v;else if(!m[4])r.mg=v}
 return r}
function aprTxt(r){return APR_L[r.via]+(r.rota?" ("+r.rota+")":"")+(r.mgml?" · "+fmt(+r.mgml.toPrecision(4))+" mg/mL":r.mg?(r.via==="inj"?" · frasco/ampola com "+fmt(r.mg)+" mg":" · "+fmt(r.mg)+(r.via==="orl"?" mg por dose/envelope":" mg por unidade")):"")}
/* ---------- Categorias em que a conversão por peso não se aplica ---------- */
const ALO_CAT=[
 [/MABE\b|CEPTE\b|INTERFERONA|IMUNOGLOBULINA|SORO ANTI|EPOETINA|ERITROPOIETINA|FOLITROPINA|CORIOGONADOTROPINA|CORIFOLITROPINA|TIROTROPINA|SOMATROPINA|SOMATROGONA|GLUTIDA\b|TIRZEPATIDA|PEGFILGRASTIM|NONACOG|OCTOCOG|EPTACOG|FATOR (VII|VIII|IX)|INIBIDOR DE C1|ALFA-?[A-ZÀ-Ú]*ASE\b|TOXINA BOTUL|ROMIPLOSTIM|PEGVISOMANTO|SIRANA\b|SORSENA\b|NERSENA\b|ABEPARVOVEQUE|BASILIXIMAB|PROTE[IÍ]NA C\b|FIBRINOG[EÊ]NIO|INOTERSENA/,"bio","Biológico (proteína ou ácido nucleico humano). É espécie-específico: pode não agir no animal e induz anticorpos contra o fármaco. A conversão por peso não se aplica — use apenas com protocolo veterinário publicado."],
 [/VACINA|V[IÍ]RUS|ANT[IÍ]GENO|CEPA |POLISSACAR[IÍ]DEO|TOXOIDE|OLIGOSSACAR|CORYNEBACTERIUM/,"vac","Vacina ou imunobiológico humano: não se aplica a animais."],
 [/^GADO|GADOT[EÉ]R|^IO(EXOL|PAMIDOL|PROMIDA|MEPROL|DIXANOL)|HEXAFLUORETO|R[AÁ]DIO|TECN[EÉ]CIO/,"diag","Contraste ou agente diagnóstico: siga o protocolo do exame de imagem, não a conversão por peso."],
 [/[AÁ]GUA PARA INJ|^SAL$|[OÓ]LEO DE SOJA|[OÓ]LEO DE PEIXE|ALANILGLUTAMINA|LEUCINA|AMINO[AÁ]CIDO|SUCCINILGELATINA|HIDROXIETILAMIDO|EMU LIP/,"sup","Solução de suporte/nutrição parenteral: calcule pela fluidoterapia ou pela necessidade energética do paciente."],
 [/INSULINA/,"ins","Insulinas têm dose veterinária própria em UI/kg — use a monografia de insulina do bulário veterinário."]
];
const ALO_ONC=/(TINIBE|PARIBE|CICLIBE|RAFENIBE|METINIBE|ZOMIBE|LISIBE|TOCLAX|DEGIBE|SIBE|TAXEL|PLATINA|RRUBICINA|TECANO|CITABINA|ARABINA|MUSTINA|FOSFAMIDA|TREXEDE|EPOSÍDEO|BULINA)$/;
function aloCat(k){k=String(k||"").toUpperCase();return ALO_CAT.find(c=>c[0].test(k))}
function hdIvl(h){return !h?"dose única":h%168===0?(h/168===1?"1 vez por semana":"a cada "+h/168+" semanas"):h%24===0&&h>=48?"a cada "+h/24+" dias":"a cada "+fmt(h)+" h"}

CALC.extra=function(){
 const sp=S.calcSp;let fi=S.aloF!=null&&FARM[S.aloF]?S.aloF:null;const g=fi!=null?farmGOf(fi):null;const hd=g&&HD[g.k]?HD[g.k]:null;
 if(g&&S.aloHdG!==g.k){S.aloHdG=g.k;S.aloT="";S.aloC="";
  const aprs=g.it.map(i=>[i,farmApr(FARM[i][6])]);const want=hd&&hd[3]==="inj"?"inj":null;
  const pick=(want&&aprs.find(x=>x[1].via==="inj"))||aprs.find(x=>x[1].via==="ors"&&x[1].mg)||aprs.find(x=>x[1].via==="orl")||aprs.find(x=>!APR_LOCAL.includes(x[1].via))||aprs[0];fi=S.aloF=pick[0];S.aloAprF=null;
  if(hd){S.aloD=hd[0];S.aloIv=hd[1];S.aloU=hd[4]==="kg"?"mgkg":"mg"}else{S.aloD="";S.aloIv=12;S.aloU="mg"}}
 if(!g&&fi==null&&S.aloHdG){S.aloHdG=null}
 const apr=fi!=null?farmApr(FARM[fi][6]):null;
 if(apr&&S.aloAprF!==fi){S.aloAprF=fi;S.aloT=apr.via==="ors"&&apr.mg?apr.mg:"";S.aloC=(apr.via==="orl"||apr.via==="inj")&&apr.mgml?apr.mgml:""}
 const nome=g?g.n:(S.aloN||"");const m=g&&g.mono?DRUGS.find(d=>d.n===g.mono):null;const cat=g?aloCat(g.k):null;
 const iv=S.aloIv==null?12:+S.aloIv,ivU=!iv?"u":iv%168===0?"s":iv%24===0&&iv>=48?"d":"h",ivV=ivU==="s"?iv/168:ivU==="d"?iv/24:ivU==="u"?"":iv;
 calcRun=calcAlo;
 const aprOpts=g&&g.it.length>1?'<div class="field" style="margin-top:10px"><label>Apresentação</label><select class="inp" id="aApr" onchange="S.aloF=+this.value;rerender()">'+g.it.map(i=>{const r=farmApr(FARM[i][6]);return '<option value="'+i+'" '+(i===fi?"selected":"")+'>'+esc(APR_L[r.via].replace(/^\S+ /,"")+(r.rota?" "+r.rota:"")+" — "+(FARM[i][6]||"").trim().slice(0,60))+'</option>'}).join("")+'</select></div>':"";
 const head='<h2>Estimativa de dose extra-label</h2><p class="muted sm" style="margin:4px 0 12px">Para fármacos de uso humano <b>sem dose veterinária</b>. Converte a dose humana adulta da bula para a espécie por superfície corporal e por alometria (peso<sup>0,75</sup>). É um ponto de partida, não uma dose validada.</p>'+
 '<div class="field"><label>Fármaco (farmácia humana)</label>'+(nome&&g?'<div class="row between" style="gap:8px"><b>'+esc(nome)+'</b><button class="btn sm" onclick="S.aloF=null;S.aloN=\'\';S.aloHdG=null;rerender()">Trocar</button></div>':'<div class="search">'+ic("search")+'<input class="inp" placeholder="Buscar na lista CMED" value="'+esc(S.aloN||"")+'" oninput="S.aloN=this.value;aloFarmSug(this.value)" autocomplete="off" /></div><div id="aloSug" class="list" style="margin-top:6px"></div>')+'</div>'+
 (apr?'<div class="note '+(APR_LOCAL.includes(apr.via)?"warn":"info")+'" style="margin-top:10px"><b>'+esc(aprTxt(apr))+'</b><div class="xs muted" style="margin-top:2px">'+esc(apr.t)+'</div></div>':"")+aprOpts+
 (m?'<div class="note ok" style="margin-top:10px">🐾 Este fármaco <b>tem dose veterinária</b> no app — prefira a monografia. <a href="#/bulario/'+m.id+'">Abrir '+esc(m.n)+' →</a></div>':"");
 const tail='<div class="note warn" style="margin-top:12px"><b>Limitações.</b> A extrapolação alométrica não considera diferenças de absorção, metabolismo, ligação a proteínas e excreção entre espécies — que podem mudar a dose em várias vezes. Busque sempre literatura específica da espécie, comece pelo limite inferior, monitore o paciente e registre tudo no prontuário.</div>';
 if(cat){calcRun=()=>{};aloLast=null;return head+'<div class="note bad" style="margin-top:12px">⛔ <b>Cálculo não se aplica.</b> '+esc(cat[2])+(cat[1]==="ins"?' <a href="#/bulario" onclick="S.q=\'insulina\'">Ver insulinas no bulário →</a>':"")+'</div>'+tail}
 if(apr&&APR_LOCAL.includes(apr.via)&&!(g&&g.it.some(i=>!APR_LOCAL.includes(farmApr(FARM[i][6]).via)))){calcRun=()=>{};aloLast=null;return head+'<div class="note warn" style="margin-top:12px"><b>Uso local ('+esc(APR_L[apr.via])+').</b> A dose de produtos de aplicação local não se converte pelo peso — siga a bula (quantidade, área, gotas e frequência) e avalie a segurança do princípio ativo na espécie.</div>'+tail}
 return head+
 '<div class="grid g2m" style="margin-top:12px"><div class="field"><label>Espécie</label>'+spSelect("aSp",sp,"S.calcSp=this.value;store.set('calcSp',S.calcSp);rerender()")+'</div>'+
 f("aW","Peso do animal (kg)",weightFor(sp))+
 '<div class="field"><label>Dose humana da bula</label><select class="inp" id="aU" onchange="S.aloU=this.value;calcRun()"><option value="mg" '+(S.aloU!=="mgkg"?"selected":"")+'>mg por aplicação (adulto)</option><option value="mgkg" '+(S.aloU==="mgkg"?"selected":"")+'>mg/kg por aplicação</option></select></div>'+
 f("aD","Dose humana",S.aloD||"",'placeholder="ex.: 500"')+
 '<div class="field"><label>Intervalo humano</label><div class="row" style="gap:6px"><input class="inp" type="number" inputmode="decimal" step="any" id="aI" value="'+ivV+'" oninput="calcRun()" style="flex:1'+(ivU==="u"?";display:none":"")+'" /><select class="inp" id="aIU" onchange="document.getElementById(\'aI\').style.display=this.value===\'u\'?\'none\':\'\';calcRun()" style="flex:1">'+[["h","horas"],["d","dias"],["s","semanas"],["u","dose única"]].map(([k,l])=>'<option value="'+k+'" '+(ivU===k?"selected":"")+'>'+l+'</option>').join("")+'</select></div></div>'+
 f("aT","Comprimido/cápsula (mg)",S.aloT||"",'placeholder="opcional"')+f("aC","Solução (mg/mL)",S.aloC||"",'placeholder="opcional"')+'</div>'+
 (hd?'<div class="note info" style="margin-top:10px">📋 Dose adulta de referência (bula): <b>'+fmt(hd[0])+(hd[4]==="kg"?" mg/kg":" mg")+(hd[3]==="inj"?" injetável":" oral")+', '+hdIvl(hd[1])+'</b>'+(hd[2]?' — '+esc(hd[2].replace(/\.$/,"")):"")+'. Já preenchida acima — confira a bula do produto.</div>':(g?'<div class="note" style="margin-top:10px">Dose ainda não cadastrada para este fármaco: digite a dose adulta da bula (seção “Posologia”).</div>':""))+
 (g&&ALO_ONC.test(g.k)?'<div class="note bad" style="margin-top:10px">⚠️ <b>Antineoplásico.</b> Quimioterápicos e terapias-alvo humanas têm margem de segurança mínima: use apenas protocolos oncológicos veterinários publicados (mg/m²) e hemograma prévio. A conversão abaixo serve só como ordem de grandeza.</div>':"")+
 '<div id="aOut" style="margin-top:14px"></div>'+
 '<div class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Registro do uso extra-label</h3><div class="field"><label for="aJ">Justificativa clínica</label><textarea class="inp" id="aJ" rows="2" placeholder="ex.: ausência de produto veterinário registrado para a indicação; literatura: ...">'+esc(S.aloJ||"")+'</textarea></div>'+
 '<label class="row" style="gap:8px;margin-top:8px;align-items:flex-start"><input type="checkbox" id="aK" '+(S.aloK?"checked":"")+' onchange="S.aloK=this.checked" style="margin-top:3px" /><span class="sm">O tutor foi informado sobre o uso extra-label, os riscos e as alternativas, e consentiu.</span></label>'+
 '<button class="btn pri block" style="margin-top:12px" onclick="aloRx()">'+ic("plus",18)+' Adicionar à receita</button></div>'+tail};

let aloLast=null;
function calcAlo(){const o=document.getElementById("aOut");if(!o)return;
 const sp=S.calcSp,W=gv("aW");if(W){S.calcW[sp]=W;store.set("calcW",S.calcW)}const u=document.getElementById("aU").value,Dh=gv("aD"),T=gv("aT"),C=gv("aC");
 const iu=document.getElementById("aIU").value,iv=gv("aI");const Ih=iu==="u"?0:(iv||12)*(iu==="d"?24:iu==="s"?168:1);
 S.aloD=document.getElementById("aD").value;S.aloIv=Ih;S.aloU=u;S.aloT=document.getElementById("aT").value;S.aloC=document.getElementById("aC").value;
 const fi=S.aloF!=null&&FARM[S.aloF]?S.aloF:null;const g=fi!=null?farmGOf(fi):null;const nome=g?g.k:(S.aloN||"");const hd=g&&HD[g.k]?HD[g.k]:null;const apr=fi!=null?farmApr(FARM[fi][6]):null;
 const risks=aloRisk(nome,sp);const bloq=risks.find(r=>r[2]==="bloq");
 const spH='<div class="note info" style="margin-top:8px">'+SPM[sp].e+' <b>'+SPM[sp].n+':</b> '+esc(ALO_SP[sp]||"")+'</div>';
 const riskH=risks.map(r=>'<div class="note '+(r[2]==="alerta"?"warn":"bad")+'" style="margin-bottom:8px">'+(r[2]==="bloq"?"⛔ <b>Não usar.</b> ":r[2]==="grave"?"⚠️ <b>Alto risco.</b> ":"⚠️ ")+esc(r[3])+'</div>').join("");
 if(bloq){aloLast=null;o.innerHTML=riskH+spH;return}
 if(!W||!Dh){aloLast=null;o.innerHTML='<div class="empty">Informe o peso do animal e a dose humana da bula.</div>'+riskH+spH;return}
 const dose=u==="mgkg"?Dh*ALO_HW:Dh;
 // conferências da dose digitada
 const chk=[];
 if(hd){const ref=hd[4]==="kg"?hd[0]*ALO_HW:hd[0];if(dose>ref*3)chk.push("A dose digitada ("+fmt(dose)+" mg) está mais de 3× acima da dose de referência da bula ("+fmt(ref)+" mg). Confira.");else if(dose<ref/4)chk.push("A dose digitada está bem abaixo da dose de referência da bula ("+fmt(ref)+" mg). Confira.");
  if(Ih&&hd[1]&&(Ih>hd[1]*4||Ih<hd[1]/4))chk.push("O intervalo digitado difere muito do da bula ("+hdIvl(hd[1])+").")}
 if(apr&&apr.via==="ors"&&apr.mg&&dose>apr.mg*20)chk.push("A dose digitada equivale a mais de 20 comprimidos de "+fmt(apr.mg)+" mg por tomada — provável erro de digitação.");
 if(apr&&apr.via==="inj"&&apr.mgml&&dose/apr.mgml>50)chk.push("A dose digitada corresponde a mais de 50 mL da solução de "+fmt(apr.mgml)+" mg/mL — confira a bula.");
 const bsaA=bsa(sp,W),dB=dose*bsaA/ALO_HB,dA=dose*Math.pow(W/ALO_HW,0.75),dL=dose*W/ALO_HW;
 const lo=Math.min(dB,dA),hi=Math.max(dB,dA);const r3=x=>+x.toPrecision(3);
 const vol=C?'<div class="sm" style="margin-top:4px">≈ <b>'+fmt(r3(lo/C))+'–'+fmt(r3(hi/C))+' mL</b> da solução de '+fmt(C)+' mg/mL'+(apr&&apr.via==="inj"?" ("+(apr.rota||"via da bula")+")":"")+'</div>':"";
 const tf=T?tabFit(lo/T,T):null;const tab=T?(tf.ok?'<div class="sm" style="margin-top:4px">≈ <b>'+tf.txt+'</b> do comprimido de '+fmt(T)+' mg'+(Math.abs(tf.err)>0.05?' ('+(tf.err>0?"+":"")+Math.round(tf.err*100)+'% da dose calculada)':"")+'</div>':'<div class="note warn" style="margin-top:8px">💊 Comprimido de '+fmt(T)+' mg: '+esc(tf.txt)+'</div>'):"";
 const via=apr&&apr.via==="inj"?" "+(apr.rota||"injetável"):apr&&(apr.via==="ors"||apr.via==="orl")?" VO":"";
 aloLast={lo:r3(lo),hi:r3(hi),Ih,nome:g?g.n:farmTit(nome),sp,via};
 const comb=/;/.test(nome)?'<div class="note warn" style="margin-bottom:8px">Associação de princípios ativos: informe a dose do componente principal e verifique a segurança de <b>cada</b> componente para a espécie.</div>':"";
 o.innerHTML=chk.map(c=>'<div class="note bad" style="margin-bottom:8px">🔎 '+esc(c)+'</div>').join("")+comb+riskH+
 '<div class="out"><div class="xs muted" style="font-weight:800;letter-spacing:.05em">'+SPM[sp].e+' '+SPM[sp].n.toUpperCase()+' DE '+fmt(W)+' KG — COMEÇAR COM</div><div style="font-size:26px;font-weight:900;margin:2px 0">≈ '+fmt(r3(lo))+' mg'+esc(via)+'</div><div class="sm">'+(Ih?hdIvl(Ih):"dose única")+' · faixa estimada '+fmt(r3(lo))+'–'+fmt(r3(hi))+' mg ('+fmt(r3(lo/W))+'–'+fmt(r3(hi/W))+' mg/kg)</div>'+vol+tab+'</div>'+
 (lo/W>dose/ALO_HW*1.05?'<p class="xs muted" style="margin:6px 2px 0">Por que a dose por kg é maior que a humana? Animais pequenos têm metabolismo mais rápido por kg de peso — a conversão por superfície corporal leva isso em conta.</p>':"")+
 '<details class="card" style="margin-top:10px"><summary class="sm" style="cursor:pointer;font-weight:700">Ver como foi calculado</summary><div class="kv" style="margin-top:8px">'+kv("Por superfície corporal ("+fmt(r3(bsaA))+" m²)",fmt(r3(dB))+" mg ("+fmt(r3(dB/W))+" mg/kg)")+kv("Alométrica (peso^0,75)",fmt(r3(dA))+" mg ("+fmt(r3(dA/W))+" mg/kg)")+kv("Linear mg/kg (só referência)",fmt(r3(dL))+" mg — tende a subdosar animais pequenos e superdosar grandes")+kv("Dose humana considerada",fmt(r3(dose))+" mg "+(Ih?hdIvl(Ih):"(dose única)")+" — adulto de "+ALO_HW+" kg")+kv("Intervalo","Mantenha o intervalo humano (ou maior) até ter dados da espécie; em gatos e répteis costuma ser mais longo.")+'</div></details>'+spH;
}
function aloRx(){if(!aloLast){toast("Calcule a dose primeiro (ou o cálculo não se aplica a este fármaco/espécie).");return}
 if(!S.aloK){toast("Confirme o consentimento do tutor para o uso extra-label.");return}
 const J=(document.getElementById("aJ")||{}).value||"";S.aloJ=J;const a=aloLast;
 const fi=S.aloF!=null&&FARM[S.aloF]?S.aloF:null;const e=fi!=null?FARM[fi]:null;
 const ctl=e?(farmAtb(e)?"ATB":(["P","R"].includes(e[4])?"CTL":"")):"";
 S.rx.items.push({n:a.nome||"Fármaco extra-label",pres:e?(e[6]||"").trim().toLowerCase():"",qty:"",pos:"Uso extra-label. Administrar "+fmt(a.lo)+" mg"+a.via+(a.Ih?" "+hdIvl(a.Ih):" (dose única)")+(a.Ih?", por ___ dias.":".")+(J?" Justificativa: "+J+".":"")+" Tutor ciente e de acordo.",ctl});
 saveRx();toast("Adicionado à receita");location.hash="#/receita"}
TOOLS.push(["extra","Extra-label","swap"]);
