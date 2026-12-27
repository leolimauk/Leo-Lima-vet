/* ================= Aulas: clínica e cirurgia de cães e gatos, com vídeo-aula ================= */
const AULAS=[];
const AULA_AREA={c:"Clínica de cães e gatos",x:"Cirurgia de cães e gatos"};
(function(){const st=document.createElement("style");st.textContent=
".au-vid{padding:0;overflow:hidden}.au-thumb{position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;padding:0;margin:0;background:#0f172a;cursor:pointer}"+
".au-thumb img{width:100%;height:100%;object-fit:cover;display:block;opacity:.88}.au-thumb .pl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:68px;height:48px;border-radius:14px;background:#dc2626;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 18px rgba(0,0,0,.35)}"+
".au-thumb .pl:after{content:'';border-left:20px solid #fff;border-top:12px solid transparent;border-bottom:12px solid transparent;margin-left:5px}"+
".au-thumb .cap{position:absolute;left:0;right:0;bottom:0;padding:18px 12px 8px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;font-size:13px;font-weight:700;text-align:left}"+
".au-frame{width:100%;aspect-ratio:16/9;border:0;display:block;background:#000}.au-links{display:flex;flex-wrap:wrap;gap:8px;padding:10px 12px}"+
".au-txt p{margin:6px 0}.au-txt ul,.au-txt ol{margin:6px 0 6px 18px;padding:0}.au-txt li{margin:3px 0}.au-txt li.sub{list-style:circle;margin-left:16px}"+
".au-q button.item{width:100%;text-align:left}.au-q .ok{background:#dcfce7;border-color:#16a34a;color:#14532d}.au-q .bad{background:#fee2e2;border-color:#dc2626;color:#7f1d1d}"+
".au-bar{height:8px;border-radius:8px;background:var(--line,#e5e7eb);overflow:hidden}.au-bar i{display:block;height:100%;background:#16a34a}";
document.head.appendChild(st)})();

function aulaDone(){return store.get("aulas",{})}
function aulaMd(t){const L=String(t).split("\n");let h="",lst=null;
 const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\*(.+?)\*/g,"<i>$1</i>");
 const close=()=>{if(lst){h+="</"+lst+">";lst=null}};
 L.forEach(l=>{let m;
  if((m=l.match(/^  - (.*)/))){if(!lst){lst="ul";h+="<ul>"}h+='<li class="sub">'+fmt(m[1])+"</li>"}
  else if((m=l.match(/^- (.*)/))){if(lst!=="ul"){close();lst="ul";h+="<ul>"}h+="<li>"+fmt(m[1])+"</li>"}
  else if((m=l.match(/^\d+\. (.*)/))){if(lst!=="ol"){close();lst="ol";h+="<ol>"}h+="<li>"+fmt(m[1])+"</li>"}
  else if(l.trim()){close();h+="<p>"+fmt(l)+"</p>"}});
 close();return '<div class="au-txt sm">'+h+"</div>"}

function aulaVideo(a){const yt="https://www.youtube.com/watch?v="+a.yt,busca="https://www.youtube.com/results?search_query="+encodeURIComponent(a.q);
 return '<div class="card au-vid" id="auVid"><button class="au-thumb" data-yt="'+esc(a.yt)+'" onclick="aulaPlay(this)" aria-label="Assistir à vídeo-aula"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+esc(a.yt)+'/hqdefault.jpg" onerror="this.style.display=\'none\'"/><span class="pl"></span><span class="cap">▶ '+esc(a.vt)+'</span></button>'+
 '<div class="au-links"><a class="btn sm" target="_blank" rel="noopener" href="'+yt+'">Abrir no YouTube</a><a class="btn sm" target="_blank" rel="noopener" href="'+busca+'">Mais vídeos sobre o tema</a></div>'+
 '<div class="xs muted" style="padding:0 12px 10px">Vídeo gratuito do YouTube, de autoria do respectivo canal. Precisa de internet.</div></div>'}
function aulaPlay(b){const id=b.getAttribute("data-yt");if(!/^[\w-]{11}$/.test(id))return;const f=document.createElement("iframe");
 f.className="au-frame";f.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&rel=0&playsinline=1";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";f.title="Vídeo-aula";b.replaceWith(f)}

function vAulas(id){const D=aulaDone();
 if(id){const i=AULAS.findIndex(x=>x.id===id);if(i<0)return vAulas();const a=AULAS[i],pv=AULAS[i-1],nx=AULAS[i+1],ok=!!D[a.id];
  return '<div class="stack"><div class="xs muted" style="letter-spacing:.12em;font-weight:800">'+esc((a.a==="x"?"CIRURGIA":"CLÍNICA")+" · "+a.g.toUpperCase())+'</div><h1 style="margin:0">'+esc(a.t)+'</h1>'+
  '<p class="sm" style="margin:0">'+esc(a.r)+'</p>'+aulaVideo(a)+
  a.s.map(s=>'<div class="card"><h3>'+esc(s[0])+'</h3>'+aulaMd(s[1])+'</div>').join("")+
  '<div class="card" style="border-left:4px solid #16a34a"><h3>Pontos-chave</h3><ul class="sm" style="margin:6px 0 0 18px;padding:0">'+a.k.map(k=>'<li>'+esc(k)+'</li>').join("")+'</ul></div>'+
  '<div class="card au-q"><h3>Teste seu entendimento</h3>'+a.qz.map((q,qi)=>'<div style="margin-top:10px" id="auQ'+qi+'"><div class="sm" style="font-weight:700;margin-bottom:6px">'+(qi+1)+'. '+esc(q[0])+'</div><div class="list">'+q[1].map((o,oi)=>[o,oi]).sort(()=>Math.random()-.5).map(([o,oi])=>'<button class="item" data-i="'+oi+'" onclick="aulaResp(\''+a.id+'\','+qi+','+oi+')"><div class="t" style="font-weight:500">'+esc(o)+'</div></button>').join("")+'</div><div class="ex"></div></div>').join("")+'</div>'+
  '<button class="btn '+(ok?"":"pri ")+'block" id="auDone" onclick="aulaMark(\''+a.id+'\')">'+(ok?"✓ Aula concluída (desmarcar)":"Marcar aula como concluída")+'</button>'+
  '<div class="row wrapf" style="gap:8px">'+(pv?'<a class="btn" href="#/aulas/'+pv.id+'">← '+esc(pv.t)+'</a>':'')+(nx?'<a class="btn" href="#/aulas/'+nx.id+'">'+esc(nx.t)+' →</a>':'')+'<a class="btn" href="#/aulas">Todas as aulas</a></div>'+
  '<p class="xs muted" style="margin:0"><b>Referências:</b> '+esc(a.ref)+'</p>'+
  '<p class="xs muted" style="margin:0">Texto autoral para estudo. As doses são referências para cães e gatos adultos: confirme na bula e ajuste ao paciente.</p></div>'}
 const f=S.aulF||"",L=AULAS.filter(a=>!f||a.a===f),n=AULAS.filter(a=>D[a.id]).length,pc=AULAS.length?Math.round(n*100/AULAS.length):0;
 const areas=[...new Set(L.map(a=>a.a))];
 return '<div class="stack"><h1 style="margin:0">Aulas</h1><p class="sm muted" style="margin:0">'+AULAS.length+' aulas de clínica e cirurgia de cães e gatos, cada uma com vídeo-aula, texto, pontos-chave e teste.</p>'+
 '<div class="card"><div class="row" style="justify-content:space-between"><b class="sm">Seu progresso</b><span class="sm">'+n+'/'+AULAS.length+' · '+pc+'%</span></div><div class="au-bar" style="margin-top:8px"><i style="width:'+pc+'%"></i></div></div>'+
 '<div class="row wrapf" style="gap:6px">'+[["","Todas"],["c","Clínica"],["x","Cirurgia"]].map(o=>'<button class="btn sm'+(f===o[0]?" pri":"")+'" onclick="S.aulF=\''+o[0]+'\';rerender()">'+o[1]+'</button>').join("")+'</div>'+
 areas.map(ar=>'<h2 style="margin:8px 0 0;font-size:18px">'+esc(AULA_AREA[ar])+'</h2>'+[...new Set(L.filter(a=>a.a===ar).map(a=>a.g))].map(g=>'<div class="sec-l">'+esc(g)+'</div><div class="list">'+L.filter(a=>a.a===ar&&a.g===g).map(a=>'<a class="item" href="#/aulas/'+a.id+'"><div class="t">'+(D[a.id]?'<span style="color:#16a34a">✓</span> ':'▶ ')+esc(a.t)+'</div></a>').join("")+'</div>').join("")).join("")+
 '</div>'}

function aulaResp(id,qi,oi){const a=AULAS.find(x=>x.id===id);if(!a)return;const q=a.qz[qi],box=document.getElementById("auQ"+qi);if(!box||box.dataset.r)return;box.dataset.r="1";
 box.querySelectorAll("button.item").forEach(b=>{const i=+b.dataset.i;b.disabled=true;if(i===q[2])b.classList.add("ok");else if(i===oi)b.classList.add("bad")});
 box.querySelector(".ex").innerHTML='<div class="note '+(oi===q[2]?"ok":"bad")+'" style="margin-top:6px"><b>'+(oi===q[2]?"Correto!":"Resposta: "+esc(q[1][q[2]]))+'</b><br/>'+esc(q[3])+'</div>'}
function aulaMark(id){const D=aulaDone();if(D[id])delete D[id];else D[id]=Date.now();store.set("aulas",D);const b=document.getElementById("auDone");
 if(b){b.className="btn "+(D[id]?"":"pri ")+"block";b.textContent=D[id]?"✓ Aula concluída (desmarcar)":"Marcar aula como concluída"}}

function aulasInit(){
 if(typeof MENU_G!=="undefined"){const g=MENU_G.find(x=>x[1].some(y=>y[0]==="#/apostila"));if(g&&!g[1].some(y=>y[0]==="#/aulas"))g[1].unshift(["#/aulas","Aulas","bookopen","c4",AULAS.length+" aulas · vídeo + texto"])}
 if(typeof NEWS!=="undefined"){NEWS.length=0;NEWS.push(["🎓","Aulas de clínica e cirurgia",AULAS.length+" aulas de cães e gatos com vídeo-aula, texto autoral, pontos-chave e teste. Em Menu → Estudo → Aulas."],["🩺","Clínica","Da fluidoterapia à DRC (IRIS), endocrinologia, cardiologia (ACVIM), dermatologia, infecciosas, neurologia, hematologia, intoxicações e oncologia."],["🔪","Cirurgia","Assepsia, suturas, anestesia, castração, piometra, cesariana, DVG, enterotomia, mastectomia, ligamento cruzado, feridas e cistotomia."],["✅","Seu progresso","Marque as aulas concluídas e acompanhe o percentual."])}}
