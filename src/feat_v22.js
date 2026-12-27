/* ================= Versão 2.2: IA em tempo real, Termos de Uso, plano anual e Atlas de ECG (cão e gato) ================= */

/* ---------- 1. Resposta da IA aparecendo em tempo real ---------- */
function iaLiveClean(t){return String(t||"").replace(/<think>[\s\S]*?<\/think>/g,"").replace(/<think>[\s\S]*$/,"").replace(/^\s+/,"")}
iaOAI=async function(url,key,models,o,extra){let last=null;const live=typeof window._iaOnChunk==="function"&&!o.img;
 for(const mdl of models.slice(0,3)){try{
  if(live&&!window._iaOwn){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),70000);
   try{const r=await fetch(url,{method:"POST",headers:Object.assign({"Content-Type":"application/json","Authorization":"Bearer "+key},extra||{}),body:JSON.stringify({model:mdl,messages:o.M,temperature:0.2,max_tokens:Math.min(o.max,4000),stream:true}),signal:ac.signal});
    if(!r.ok||!r.body){const j=await r.json().catch(()=>({}));const e=new Error((j.error&&(j.error.message||j.error))||("HTTP "+r.status));e.status=r.status;throw e}
    const rd=r.body.getReader(),dec=new TextDecoder();let buf="",txt="",own=false;
    for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
     while((i=buf.indexOf("\n"))>=0){const ln=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!ln.startsWith("data:"))continue;const d=ln.slice(5).trim();if(d==="[DONE]")continue;
      try{const j=JSON.parse(d);const c=j.choices&&j.choices[0]&&j.choices[0].delta&&j.choices[0].delta.content;if(c){txt+=c;const v=iaLiveClean(txt);
       if(v){if(!window._iaOwn){window._iaOwn=mdl;own=true}if(own&&typeof window._iaOnChunk==="function")window._iaOnChunk(v)}}}catch(e){}}}
    const t=iaClean(txt);if(!t){if(own)window._iaOwn=null;throw new Error("Resposta vazia")}S.iaUsed=mdl;return t}
   catch(e){if(window._iaOwn===mdl)window._iaOwn=null;throw e}finally{clearTimeout(tm)}}
  const r=await iaHttp(url,"POST",{model:mdl,messages:o.M,temperature:0.2,max_tokens:Math.min(o.max,4000)},70000,Object.assign({"Authorization":"Bearer "+key},extra||{}));
  if(!r.ok){const e=new Error((r.j.error&&(r.j.error.message||r.j.error))||("HTTP "+r.status));e.status=r.status;throw e}
  const t=iaClean(r.j.choices&&r.j.choices[0]&&r.j.choices[0].message&&r.j.choices[0].message.content);if(!t)throw new Error("Resposta vazia");S.iaUsed=mdl;return t}
 catch(e){last=e;if(e.status===401||e.status===403)break}}throw last||new Error("Sem modelo disponível")};
// enquanto um servidor já está respondendo ao vivo, não aciona os outros
iaHedge=function(tasks,stagger){return new Promise((res,rej)=>{let i=0,pending=0,done=false,timer=null;const errs=[];
 const fin=e=>{done=true;clearTimeout(timer);rej(e)};
 const launch=()=>{if(done||i>=tasks.length)return;if(window._iaOwn&&pending>0){timer=setTimeout(launch,stagger);return}const [nm,fn]=tasks[i++];pending++;clearTimeout(timer);if(i<tasks.length)timer=setTimeout(launch,stagger);
  fn().then(t=>{if(done)return;done=true;clearTimeout(timer);S.iaSrv=nm;res(t)}).catch(e=>{pending--;errs.push(e);if(done)return;if(/filtro de segurança/.test(e.message||""))return fin(e);if(i<tasks.length)launch();else if(pending===0)fin(iaAgg(errs))})};
 launch()})};
(function(){const _iaSendL=iaSend;iaSend=async function(){window._iaOwn=null;
 window._iaOnChunk=t=>{const w=document.getElementById("iaWait");if(!w)return;clearInterval(iaSend._iv);w.innerHTML=iaMd(t,[])+'<span class="ia-cur">▍</span>'};
 try{return await _iaSendL.apply(this,arguments)}finally{window._iaOnChunk=null;window._iaOwn=null}}})();
(function(){const st=document.createElement("style");st.textContent="@keyframes iaBl{50%{opacity:0}}.ia-cur{animation:iaBl 1s steps(1) infinite;color:var(--accent)}";document.head.appendChild(st)})();

/* ---------- 2. Termos de Uso ---------- */
function vTermos(){return '<div class="stack"><h1>Termos de Uso</h1><div class="card sm" style="line-height:1.6">'+
 [["1. Uso profissional","O Clínica Vet Pro é destinado a médicos-veterinários e estudantes de Medicina Veterinária. As informações são de apoio à decisão e não substituem o exame clínico, o julgamento do profissional, a bula do produto nem a legislação vigente. A responsabilidade pela prescrição e pela conduta é sempre do médico-veterinário."],
  ["2. Conta","A conta é pessoal e intransferível. No plano Clínica, cada veterinário usa o próprio login. Contas compartilhadas podem ser desativadas."],
  ["3. Assinatura","Após o teste grátis, o acesso completo exige assinatura ativa. O pagamento é feito por Pix na versão web e a liberação ocorre após a confirmação. Não há renovação automática: ao vencer, o acesso é suspenso até nova assinatura. O plano Estudante exige comprovante de matrícula."],
  ["4. Cancelamento e reembolso","Você pode deixar de renovar quando quiser. Pagamentos feitos há até 7 dias podem ser reembolsados mediante solicitação pelo suporte (direito de arrependimento — art. 49 do Código de Defesa do Consumidor)."],
  ["5. Assistente de IA","As respostas são geradas automaticamente e podem conter erros: confira doses e condutas. Não envie dados pessoais dos tutores. Fotos enviadas são usadas apenas para gerar a resposta."],
  ["6. Dados","Pacientes, atendimentos e receitas ficam no seu aparelho; o backup na nuvem e o compartilhamento do plano Clínica são opcionais e ativados por você. O tratamento de dados segue a LGPD, conforme a Política de Privacidade."],
  ["7. Conteúdo","O conteúdo é revisado periodicamente, mas diretrizes e registros de produtos mudam. É proibido copiar o conteúdo do aplicativo para fins comerciais."],
  ["8. Alterações","Estes termos podem ser atualizados; a versão vigente fica sempre disponível no aplicativo."]].map(([a,b])=>'<b>'+a+'</b><p style="margin:2px 0 10px">'+b+'</p>').join("")+
 '</div><a class="btn" href="https://leolimauk.github.io/Leo-Lima-vet/legal/privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a></div>'}
(function(){const _vContaT=vConta;vConta=function(){return _vContaT().replace('<a class="item" href="javascript:void(0)" onclick="newsShow(true)">','<a class="item" href="#/termos"><div class="t">Termos de Uso</div></a><a class="item" href="javascript:void(0)" onclick="newsShow(true)">')}})();
(function(){const f=document.getElementById("suN");if(!f)return;const b=document.getElementById("lgSign");if(!b)return;
 const n=document.createElement("p");n.className="xs muted";n.style.margin="8px 0 0";n.innerHTML='Ao criar a conta você aceita os <a href="javascript:void(0)" onclick="lgTermos()">Termos de Uso</a> e a <a href="https://leolimauk.github.io/Leo-Lima-vet/legal/privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a>.';b.appendChild(n)})();
function lgTermos(){const o=document.createElement("div");o.className="ov show";o.style.zIndex=300;o.onclick=e=>{if(e.target===o)o.remove()};o.innerHTML='<div class="box" style="max-height:88vh;overflow:auto">'+vTermos()+'<button class="btn pri block" style="margin-top:10px" onclick="this.closest(\'.ov\').remove()">Fechar</button></div>';document.body.appendChild(o)}

/* ---------- 4. Plano anual ---------- */
PG_PLANOS.splice(2,0,["ano","📅 Profissional anual",299.00,"12 meses por R$ 299,00 — sai a R$ 24,92/mês (2 meses grátis)."]);
(function(){const m=location.search.match(/[?&]plano=ano\b/);if(m)S.pgPl="ano"})();
(function(){const _sel=pgPlanoSel;pgPlanoSel=function(k){_sel(k);if(k!=="ano")return;const w=document.getElementById("pgPixW");if(w)w.innerHTML=w.innerHTML.split("/mês").join("/ano")}})();

/* ---------- 7. Atlas de ECG — cão e gato ---------- */
function eG(t,c,a,s){const x=(t-c)/s;return a*Math.exp(-.5*x*x)}
// batimento: P (amp, largura), PR, QRS (q,R,S, largura), T (amp, centro, largura)
function eBeat(t,b){let v=0;const pr=b.PR;if(b.P)v+=eG(t,-pr,b.P[0],b.P[1]);const s=b.qs||.008;
 v+=eG(t,-2.6*s,b.q||0,s*.8)+eG(t,0,b.R,s)+eG(t,2.8*s,b.S||0,s);if(b.rp)v+=eG(t,6*s,b.rp,s);
 if(b.T)v+=eG(t,b.T[1],b.T[0],b.T[2]);return v}
const EB={
 cao:{P:[.2,.012],PR:.1,q:-.1,R:1.6,S:-.15,qs:.008,T:[.28,.17,.03]},
 gato:{P:[.12,.01],PR:.07,q:0,R:.45,S:-.05,qs:.0065,T:[.14,.12,.022]},
 vpc:{P:null,PR:.1,q:0,R:2.0,S:-.9,qs:.022,T:[-.7,.24,.045]}};
function eSeries(id,dur){const E=[];const B=(o)=>Object.assign({},EB.cao,o||{});let rnd=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})();
 const reg=(bpm,b,t0)=>{for(let t=t0||.3;t<dur+.5;t+=60/bpm)E.push({t,b})};
 switch(id){
  case"sin_cao":reg(110,B());break;
  case"sin_gato":reg(180,Object.assign({},EB.gato));break;
  case"arr_sin":{let t=.3;while(t<dur+.5){E.push({t,b:B()});t+=.55*(1+.38*Math.sin(2*Math.PI*t/2.6))}break}
  case"taqui_sin":reg(190,B({PR:.08,T:[.25,.13,.025]}));break;
  case"bradi_sin":reg(45,B());break;
  case"fa":{let t=.25;while(t<dur+.5){E.push({t,b:B({P:null,R:1.9})});t+=.2+rnd()*.22}break}
  case"tsv":reg(280,B({P:null,T:[.2,.1,.02]}));break;
  case"vpc":{let t=.3,i=0;while(t<dur+.5){if(i%4===3){E.push({t:t-.22,b:EB.vpc});t+=.55;i++;continue}E.push({t,b:B()});t+=.55;i++}break}
  case"tv":reg(250,EB.vpc,.2);break;
  case"bav1":reg(100,B({PR:.2}));break;
  case"mobitz1":{const PR=[.1,.15,.19,null];let pt=.15,i=0;while(pt<dur+.5){const r=PR[i%4];if(r==null)E.push({pOnly:1,pt,b:B()});else E.push({t:pt+r,b:B({PR:r})});pt+=.5;i++}break}
  case"mobitz2":{let pt=.15,i=0;while(pt<dur+.5){if(i%3===2)E.push({pOnly:1,pt,b:B()});else E.push({t:pt+.1,b:B()});pt+=.5;i++}break}
  case"bav3":{for(let pt=.1;pt<dur+.5;pt+=.42)E.push({pOnly:1,pt,b:B()});for(let t=.5;t<dur+.5;t+=1.6)E.push({t,b:Object.assign({},EB.vpc,{T:[-.6,.26,.05]})});break}
  case"no_sin":{const T=[.3,.85,1.4,3.9,4.45,5.0,5.55];T.forEach(t=>E.push({t,b:B()}));E.push({t:3.35,b:B({P:null})});break}
  case"hiperk":reg(80,B({P:[.06,.014],T:[1.0,.15,.018],qs:.011}));break;
  case"silencio":reg(48,B({P:null,qs:.013,T:[.9,.17,.022]}));break;
  case"brd":reg(120,B({R:.6,q:0,S:-1.1,qs:.016,T:[.2,.2,.035]}));break;
  case"sobrecarga":reg(120,B({R:3.5,qs:.01,T:[.4,.18,.032]}));break;
  case"derrame":{let i=0;for(let t=.25;t<dur+.5;t+=60/170){E.push({t,b:B({P:[.06,.012],R:i%2?.35:.6,S:-.06,T:[.08,.13,.025]})});i++}break}
 }return E}
function eVal(id,t,E){if(id==="fv")return .5*Math.sin(2*Math.PI*5.2*t)+.3*Math.sin(2*Math.PI*7.4*t+1)+.2*Math.sin(2*Math.PI*3.1*t+2);
 if(id==="assist")return .02*Math.sin(2*Math.PI*.4*t);let v=0;
 if(id==="fa")v+=.05*Math.sin(2*Math.PI*9.1*t)+.035*Math.sin(2*Math.PI*12.7*t+1)+.03*Math.sin(2*Math.PI*7.3*t+2);
 for(const e of E){if(e.pOnly){v+=eG(t,e.pt,e.b.P[0],e.b.P[1]);continue}const d=t-e.t;if(d>-.3&&d<.5)v+=eBeat(d,e.b)}return v}
function ecgVSvg(id,dur,compact){dur=dur||5;const N=dur*500,E=eSeries(id,dur);const V=[];let mx=-1e9,mn=1e9;for(let i=0;i<=N;i++){const v=eVal(id,i/500,E);V.push(v);if(v>mx)mx=v;if(v<mn)mn=v}
 const mm=10,pxs=25*mm,pxv=10*mm;const top=Math.max(mx,.6)*pxv+mm*1.2,H=Math.ceil((top-Math.min(mn,-.6)*pxv+mm*1.2)/(mm*5))*mm*5,W=dur*pxs;
 let d="";V.forEach((v,i)=>{d+=(i?"L":"M")+(i/500*pxs).toFixed(1)+" "+(top-v*pxv).toFixed(1)});
 let g="";for(let x=0;x<=W;x+=mm)g+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+H+'" stroke="'+(x%(5*mm)?"#fbd5d5":"#f5a3a3")+'" stroke-width="'+(x%(5*mm)?1:1.6)+'"/>';
 for(let y=0;y<=H;y+=mm)g+='<line x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'" stroke="'+(y%(5*mm)?"#fbd5d5":"#f5a3a3")+'" stroke-width="'+(y%(5*mm)?1:1.6)+'"/>';
 return '<svg viewBox="0 0 '+W+' '+H+'" style="display:block;width:100%;height:auto;max-height:'+(compact?120:380)+'px;background:#fff;border-radius:10px">'+g+'<path d="'+d+'" fill="none" stroke="#111" stroke-width="3" stroke-linejoin="round"/></svg>'}
const ECGV=[
 ["sin_cao","Ritmo sinusal — cão","Normal",["FC 70–160 bpm (até 180 em raças pequenas; até 220 em filhotes)","P positiva em DII ≤ 0,04 s e ≤ 0,4 mV; PR 0,06–0,13 s","QRS ≤ 0,05 s (≤ 0,06 em raças grandes); R ≤ 2,5 mV (≤ 3,0 mV em raças grandes)"],"Referência para comparação. Registre em decúbito lateral direito, membros paralelos, a 50 mm/s para medir intervalos."],
 ["sin_gato","Ritmo sinusal — gato","Normal",["FC 140–220 bpm (no ambiente clínico)","P ≤ 0,04 s e ≤ 0,2 mV; PR 0,05–0,09 s","QRS ≤ 0,04 s; R ≤ 0,9 mV — complexos pequenos são normais no gato"],"Arritmia sinusal é incomum no gato no consultório; quando presente, pode indicar tônus vagal alto ou doença respiratória."],
 ["arr_sin","Arritmia sinusal respiratória (cão)","Normal",["Variação cíclica do intervalo RR com a respiração (acelera na inspiração)","P e QRS normais; marca-passo errante comum"],"Ritmo NORMAL em cães (tônus vagal), principalmente braquicefálicos. Desaparece com exercício, excitação ou atropina. Não tratar."],
 ["taqui_sin","Taquicardia sinusal","Taquiarritmias",["Ritmo sinusal regular acima do normal da espécie (cão > 160–180; gato > 220–240)","P antes de cada QRS (pode fundir-se à T)"],"Tratar a causa: dor, estresse, febre, hipovolemia/choque, anemia, hipóxia, hipertireoidismo (gato), fármacos (atropina, catecolaminas)."],
 ["bradi_sin","Bradicardia sinusal","Bradiarritmias",["Ritmo sinusal abaixo do normal (cão < 60–70; gato < 120–140)","P–QRS–T normais"],"Causas: hipotermia, opioides e α2-agonistas, hipotireoidismo, hipercalemia, aumento da pressão intracraniana (reflexo de Cushing), tônus vagal (vômito, dor abdominal). Sintomática: atropina 0,02–0,04 mg/kg IV/IM e tratar a causa. Gato bradicárdico: pensar em hipercalemia (obstrução uretral) e hipotermia."],
 ["fa","Fibrilação atrial (cão de raça grande)","Taquiarritmias",["RR irregularmente irregular, geralmente rápido","Sem onda P; linha de base com ondas f","QRS de morfologia normal"],"Associada a cardiomiopatia dilatada e doença valvar avançada; pode ocorrer isolada em raças gigantes. Controle de FC: diltiazem 0,5–1,5 mg/kg VO a cada 8 h, associado ou não a digoxina 0,003–0,005 mg/kg VO a cada 12 h (cão; máx. 0,25 mg/dose). Meta: FC média < 125 bpm no Holter. Tratar a insuficiência cardíaca. Ecocardiograma."],
 ["tsv","Taquicardia supraventricular","Taquiarritmias",["QRS estreito, regular e muito rápido (cão > 250–300 bpm)","P ausente ou retrógrada; início e fim súbitos"],"Instável: cardioversão elétrica sincronizada. Estável: manobra vagal; diltiazem 0,05–0,25 mg/kg IV lento (2–5 min) ou esmolol 0,05–0,1 mg/kg IV lento, repetível. Investigar via acessória (Labrador) e cardiopatia."],
 ["vpc","Complexos ventriculares prematuros","Taquiarritmias",["Batimento precoce, QRS largo e bizarro, sem P relacionada","T de polaridade oposta ao QRS; pausa compensatória"],"Causas: cardiomiopatia arritmogênica do Boxer, CMD (Dobermann), esplenopatia, dilatação-vólvulo gástrico, trauma (miocardite traumática), dor, hipóxia, distúrbios de K/Mg. Tratar se instabilidade, TV sustentada, frequência > 160–180 bpm em salvas, R sobre T ou multiformes: lidocaína cão 2 mg/kg IV lento (repetir até 8 mg/kg) e CRI 25–80 mcg/kg/min; gato 0,25–0,5 mg/kg IV muito lento (toxicidade neurológica)."],
 ["tv","Taquicardia ventricular","Taquiarritmias",["Sequência rápida de complexos ventriculares (QRS largo) — geralmente > 160–180 bpm","Dissociação AV"],"Lidocaína (cão) 2 mg/kg IV lento, repetir até 8 mg/kg, depois CRI 25–80 mcg/kg/min. Refratária: procainamida ou amiodarona IV (risco de hipotensão/reação anafilactoide). Instável: cardioversão sincronizada. Corrigir K e Mg; tratar a causa (DVG, baço, trauma). Crônico no Boxer: sotalol."],
 ["fv","Fibrilação ventricular","Parada",["Atividade elétrica caótica, sem complexos identificáveis"],"Parada cardiorrespiratória: RCP 100–120/min em ciclos de 2 min e desfibrilação imediata (externa: 4–6 J/kg monofásico ou 2–4 J/kg bifásico — RECOVER). Adrenalina 0,01 mg/kg IV a cada 3–5 min (ciclos alternados). FV refratária: amiodarona 2,5–5 mg/kg IV ou lidocaína 2 mg/kg IV (cão)."],
 ["assist","Assistolia","Parada",["Linha isoelétrica — confirmar cabos, ganho e mais de uma derivação"],"RCP de alta qualidade (RECOVER), ventilação 10/min, adrenalina 0,01 mg/kg IV a cada 3–5 min (ciclos alternados); atropina 0,04 mg/kg IV se suspeita de causa vagal. Não desfibrilar."],
 ["bav1","BAV de 1º grau","Bradiarritmias",["PR prolongado (cão > 0,13 s; gato > 0,09 s)","Todas as P conduzem"],"Geralmente sem repercussão. Causas: tônus vagal, idade, digoxina, α2-agonistas, betabloqueadores, bloqueadores de canal de cálcio, hipercalemia."],
 ["mobitz1","BAV de 2º grau Mobitz I (Wenckebach)","Bradiarritmias",["PR aumenta até uma P não conduzir","Ciclos repetidos"],"Pode ser fisiológico em cães em repouso e braquicefálicos (tônus vagal) — desaparece com exercício ou atropina. Avaliar fármacos."],
 ["mobitz2","BAV de 2º grau Mobitz II / alto grau","Bradiarritmias",["PR constante com P bloqueadas de forma súbita","Alto grau: 2 ou mais P bloqueadas seguidas"],"Geralmente doença do nó AV. Teste de atropina 0,04 mg/kg IV/IM; síncope ou intolerância ao exercício: marca-passo."],
 ["bav3","BAV de 3º grau (total)","Bradiarritmias",["Dissociação AV completa: P regulares e QRS independentes","Escape ventricular lento (cão 20–40 bpm) e largo"],"Cão: síncope, fraqueza, ICC — tratamento definitivo é o marca-passo; atropina costuma falhar; temporário: isoproterenol 0,04–0,08 mcg/kg/min ou dopamina 2–10 mcg/kg/min. Gato: o escape costuma ser mais rápido (100–140 bpm) e muitos toleram bem sem marca-passo."],
 ["no_sin","Doença do nó sinusal (parada sinusal)","Bradiarritmias",["Pausas maiores que 2× o RR normal, seguidas ou não de escape","Pode alternar com taquicardias supraventriculares (bradi-taqui)"],"Schnauzer miniatura, West Highland White Terrier, Cocker e Dachshund. Síncope: teste de atropina; marca-passo é o tratamento definitivo. Paliativo: terbutalina ou teofilina VO."],
 ["hiperk","Hipercalemia","Distúrbios eletrolíticos",["T apiculada e estreita; P achatada","Bradicardia; QRS alarga com a piora"],"Gato com obstrução uretral, Addison, uroabdome, lesão renal anúrica. Gluconato de cálcio 10% 0,5–1,5 mL/kg IV lento em 5–10 min com ECG; insulina regular 0,25–0,5 U/kg IV + glicose (1–2 g por unidade, depois dextrose em infusão); bicarbonato 1–2 mEq/kg IV lento se acidose; fluidoterapia e desobstrução."],
 ["silencio","Silêncio atrial","Distúrbios eletrolíticos",["Ausência total de P","Ritmo de escape lento e regular; T alta"],"Quase sempre hipercalemia grave (obstrução uretral, Addison) — emergência: mesmo tratamento da hipercalemia. Persistente com K normal: miopatia atrial (Springer Spaniel)."],
 ["brd","Bloqueio de ramo direito","Condução",["QRS alargado com S profunda em DI, DII, DIII e aVF","Desvio do eixo para a direita"],"Em cães, frequentemente sem significado clínico (congênito). Pode acompanhar cardiopatias, doença de Chagas, trauma ou neoplasia cardíaca."],
 ["sobrecarga","Sobrecarga de ventrículo esquerdo","Condução",["R alta em DII (cão > 2,5 mV raças pequenas / > 3,0 mV raças grandes; gato > 0,9 mV)","QRS no limite superior ou alargado"],"Sugere dilatação ou hipertrofia de VE (doença valvar mitral, CMD, CMH felina, persistência do ducto arterioso). O ECG é pouco sensível: confirme com ecocardiograma e radiografia."],
 ["derrame","Derrame pericárdico","Condução",["Complexos de baixa voltagem (R < 1 mV no cão)","Alternância elétrica (amplitude do QRS alterna batimento a batimento); taquicardia sinusal"],"Suspeita de tamponamento (hipotensão, pulso fraco, abafamento de bulhas, ascite): pericardiocentese guiada por ultrassom. Causas comuns: hemangiossarcoma, tumor de base de aorta, idiopático."]];
function vEcgV(id){if(id&&id!=="treino"){const e=ECGV.find(x=>x[0]===id);if(!e)return vEcgV();
  return '<div class="stack"><div class="xs muted" style="letter-spacing:.12em;font-weight:800">ATLAS DE ECG · '+esc(e[2].toUpperCase())+'</div><h1 style="margin:0">'+esc(e[1])+'</h1><div class="card" style="padding:8px">'+ecgVSvg(e[0],5)+'<div class="xs muted" style="margin-top:4px">DII · 25 mm/s · 10 mm/mV — traçado ilustrativo gerado pelo app</div></div>'+
  '<div class="card"><h3>Critérios</h3><ul class="sm" style="margin:6px 0 0 18px;padding:0">'+e[3].map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div><div class="card"><h3>Conduta e comentários</h3><p class="sm" style="margin:6px 0 0">'+esc(e[4])+'</p></div>'+
  '<div class="row wrapf" style="gap:8px"><a class="btn" href="#/ecg/treino" onclick="S.ecgQ=null">🎯 Treinar reconhecimento</a><a class="btn" href="#/ecg">Todos os traçados</a></div>'+
  '<p class="xs muted">Fontes: Tilley — Manual of Canine and Feline Cardiology; Santilli et al. — Electrocardiography of the Dog and Cat; ACVIM; RECOVER 2024.</p></div>'}
 if(id==="treino")return vEcgVQ();const G=[...new Set(ECGV.map(e=>e[2]))];
 return '<div class="stack"><h1 style="margin:0">Atlas de ECG</h1><p class="sm muted" style="margin:0">'+ECGV.length+' traçados de cão e gato com critérios e conduta. Funciona sem internet.</p><a class="btn pri block" href="#/ecg/treino" onclick="S.ecgQ=null">🎯 Treinar: qual é o ritmo?</a>'+
 G.map(g=>'<div class="sec-l">'+esc(g)+'</div><div class="list">'+ECGV.filter(e=>e[2]===g).map(e=>'<a class="item" href="#/ecg/'+e[0]+'"><div class="t" style="margin-bottom:6px">'+esc(e[1])+'</div><div style="pointer-events:none">'+ecgVSvg(e[0],2.5,1)+'</div></a>').join("")+'</div>').join("")+'</div>'}
function vEcgVQ(){let q=S.ecgQ;if(!q){const e=ECGV[Math.floor(Math.random()*ECGV.length)];const o=ECGV.filter(x=>x!==e).sort(()=>Math.random()-.5).slice(0,3).concat([e]).sort(()=>Math.random()-.5);const p=S.ecgQ0||{ac:0,n:0};q=S.ecgQ={e:e[0],o:o.map(x=>x[0]),r:null,ac:p.ac,n:p.n}}
 const E=ECGV.find(x=>x[0]===q.e);
 return '<div class="stack"><div class="xs muted" style="letter-spacing:.12em;font-weight:800">TREINO DE ECG · '+q.ac+'/'+q.n+' ACERTOS</div><h1 style="margin:0">Qual é o ritmo?</h1><div class="card" style="padding:8px">'+ecgVSvg(q.e,5)+'</div><div class="list">'+
 q.o.map(id=>{const x=ECGV.find(y=>y[0]===id);const st=q.r==null?"":id===q.e?"background:#dcfce7;border-color:#16a34a;color:#14532d":id===q.r?"background:#fee2e2;border-color:#dc2626;color:#7f1d1d":"";
  return '<button class="item" style="width:100%;text-align:left;'+st+'" '+(q.r==null?'onclick="ecgVResp(\''+id+'\')"':'')+'><div class="t">'+esc(x[1])+'</div></button>'}).join("")+'</div>'+
 (q.r!=null?'<div class="note '+(q.r===q.e?"ok":"bad")+'"><b>'+(q.r===q.e?"Correto!":"Resposta: "+esc(E[1]))+'</b><br/>'+esc(E[3].join(" · "))+'</div><button class="btn pri block" onclick="S.ecgQ=null;route._keep=true;rerender()">Próximo</button>':'')+'</div>'}
function ecgVResp(id){const q=S.ecgQ;q.r=id;q.n++;if(id===q.e)q.ac++;S.ecgQ0={ac:q.ac,n:q.n};route._keep=true;rerender()}
if(typeof MENU_G!=="undefined"){const g=MENU_G.find(x=>x[1].some(y=>y[0]==="#/radio"));if(g){const i=g[1].findIndex(y=>y[0]==="#/radio");g[1].splice(i+1,0,["#/ecg","Atlas de ECG","gauge","c5",ECGV.length+" traçados · treino"])}}

/* ---------- 9. Novidades desta versão ---------- */
NEWS.length=0;NEWS.push(["⚡","IA em tempo real","A resposta do assistente aparece enquanto é escrita — sem esperar o texto inteiro."],["📈","Atlas de ECG (cão e gato)",ECGV.length+" traçados com critérios e conduta, e treino “qual é o ritmo?”. Em Menu → Atlas de ECG."],["📅","Plano anual","Profissional anual por R$ 299,00 — 2 meses grátis."],["📜","Termos de Uso","Disponíveis em Ajustes → Conta e suporte."]);
