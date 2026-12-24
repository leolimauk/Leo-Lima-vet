/* ================= Acabamento visual ================= */
// botão de plantão: some ao rolar para baixo e ao digitar; volta ao rolar para cima ou no topo
(function(){let y0=0,tk=false;const upd=()=>{tk=false;const b=document.getElementById("fab");if(!b)return;const y=window.scrollY||0,typing=/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"");
 const off=typing||(y>120&&y>y0+4);const on=y<120||y<y0-4;if(off)b.classList.add("fab-off");else if(on)b.classList.remove("fab-off");y0=y};
 window.addEventListener("scroll",()=>{if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});document.addEventListener("focusin",upd);document.addEventListener("focusout",()=>setTimeout(upd,50));
 window.addEventListener("hashchange",()=>{const b=document.getElementById("fab");if(b)b.classList.remove("fab-off");y0=0})})();
// internação: dose e intervalo da medicação aparecem inteiros
const _vIntP=vInt;vInt=function(id){const h=_vIntP(id);return id?h.split('<div class="s">').join('<div class="s wr">'):h};
// ficha do paciente: topo mais compacto (condições recolhidas e botão curto)
const _vPacP=vPac;vPac=function(id,sub){let h=_vPacP(id,sub);const p=id?pcP(id):null;if(!p||typeof condChips!=="function")return h;
 const old='<div class="card" style="margin-bottom:12px"><h3 style="margin:0 0 6px">Condições clínicas</h3><p class="xs muted" style="margin:0 0 8px">Ao atender este paciente, o bulário, as calculadoras e a receita avisam sobre fármacos de risco.</p>'+condChips(p.cond||[],"pcCondTog(\'"+id+"\',\'$K\')")+'</div>';
 const sel=(p.cond||[]).map(k=>(CONDS.find(c=>c[0]===k)||[k,k])[1]);S.condOpen=S.condOpen||{};
 const neu='<details class="card cond-d" style="margin-bottom:12px;padding:12px 16px" '+(S.condOpen[id]?"open":"")+' ontoggle="S.condOpen[\''+id+'\']=this.open"><summary><span style="min-width:0"><b class="sm">Condições clínicas</b> <span class="xs muted">'+(sel.length?"· "+sel.map(esc).join(" · "):"· nenhuma marcada")+'</span></span><span class="xs muted cond-ed">editar ▾</span></summary><p class="xs muted" style="margin:8px 0">Ao atender este paciente, o bulário, as calculadoras e a receita avisam sobre fármacos de risco.</p>'+condChips(p.cond||[],"pcCondTog(\'"+id+"\',\'$K\')")+'</details>';
 h=h.replace(old,neu);return h.replace("▶ Atender agora — usar peso e espécie nas calculadoras","▶ Atender agora")};
// IA: copiar e compartilhar cada resposta
function iaPlain(t){return String(t||"").replace(/\r/g,"").replace(/^#{1,6}[ \t]*/gm,"").replace(/\*\*(.+?)\*\*/g,"$1").replace(/__(.+?)__/g,"$1").replace(/^[ \t]*[-*][ \t]+/gm,"• ").replace(/`([^`]+)`/g,"$1").replace(/\[(.+?)\]\([^)]*\)/g,"$1").replace(/\n{3,}/g,"\n\n").trim()}
function shareTxt(t){try{if(window.AndroidFiles&&AndroidFiles.shareText){AndroidFiles.shareText(t);return}}catch(e){}
 if(navigator.share){navigator.share({text:t}).catch(()=>{});return}openExt(waLink("",t))}
function iaMsgTxt(i,share){const C=S.iaChat||[],m=C[i];if(!m)return"";let q="";for(let j=i-1;j>=0;j--)if(C[j].r==="u"){q=C[j].t;break}
 const a=iaPlain(m.t);return share?(q?"❓ "+q+"\n\n":"")+a+"\n\n— Clínica Vet Pro · apoio clínico, confira sempre a conduta.":a}
const _vIaP=vIa;vIa=function(){const h=_vIaP();AFTER.push(iaActs);return h};
function iaActs(){const C=S.iaChat||[];const idx=C.map((m,i)=>m.r==="u"?-1:i).filter(i=>i>=0);
 document.querySelectorAll("#iaLog .iab.iaa").forEach((el,k)=>{const i=idx[k];if(i==null||el.id||el.querySelector(".ia-act"))return;
  el.insertAdjacentHTML("beforeend",'<div class="ia-act"><button class="btn sm ghost" onclick="copy(iaMsgTxt('+i+'))">'+ic("copy",14)+' Copiar</button><button class="btn sm ghost" onclick="shareTxt(iaMsgTxt('+i+',1))">↗ Compartilhar</button></div>')})}
// na tela da IA o botão de plantão cobria o "Enviar"
if(typeof fabSync==="function"){const _fabSyncP=fabSync;fabSync=function(page){_fabSyncP(page);const b=document.getElementById("fab");if(b&&page==="ia")b.style.display="none"}}
