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
