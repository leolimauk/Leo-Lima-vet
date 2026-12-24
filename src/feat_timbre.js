/* ================= Papel timbrado: logo do cliente, cores suaves e layout elegante ================= */
const LH_PAL={menta:["Menta","#0f766e","#e6f6f3","#99d8cc"],salvia:["Sálvia","#4f6f52","#eef3ea","#b9cdb3"],ceu:["Céu","#2f6690","#eaf2f8","#a9c7de"],lavanda:["Lavanda","#6a5a9c","#f1eef8","#c7bde3"],pessego:["Pêssego","#b5674b","#fbf0ea","#ebc3b1"],grafite:["Grafite","#334155","#f1f5f9","#cbd5e1"]};
function lhCor(){return LH_PAL[S.doc.cor]||LH_PAL.menta}
function lhPaw(x,y,s,c,o,r){return '<g transform="translate('+x+' '+y+') rotate('+(r||0)+') scale('+s+')" fill="'+c+'" opacity="'+o+'"><ellipse cx="0" cy="6" rx="7" ry="6"/><ellipse cx="-8" cy="-4" rx="3" ry="4"/><ellipse cx="-2.6" cy="-9" rx="3" ry="4"/><ellipse cx="3.6" cy="-9" rx="3" ry="4"/><ellipse cx="9" cy="-3.6" rx="3" ry="4"/></g>'}
function lhLogo(){return S.doc.logo||(typeof LOGO!=="undefined"?LOGO:"")}
function lhHead(tag){const D=S.doc,[,p,s,a]=lhCor();const cont=[D.end,D.tel,D.email,D.site].filter(Boolean).map(esc).join(" &nbsp;·&nbsp; ");
 return '<div class="lh-head" style="border-color:'+a+'"><div class="lh-band" style="background:linear-gradient(90deg,'+p+','+a+')"></div><div class="lh-row">'+(lhLogo()?'<img class="lh-logo" src="'+lhLogo()+'" alt="" />':vsym("","width:13mm;height:16mm;flex:none",p))+
 '<div class="lh-id"><div class="lh-cl" style="color:'+p+'">'+esc(D.clinica||D.nome||"Clínica Veterinária")+'</div>'+(D.nome?'<div class="lh-mv">'+esc(D.nome)+(D.crmv?' <span style="color:'+p+'">· CRMV '+esc(D.crmv)+'</span>':"")+(D.esp?'<br/><span class="lh-esp">'+esc(D.esp)+'</span>':"")+'</div>':"")+'</div>'+
 (tag?'<div class="lh-tag" style="background:'+s+';color:'+p+';border-color:'+a+'">'+tag+'</div>':"")+'</div>'+(cont?'<div class="lh-cont">'+cont+'</div>':"")+'</div>'}
function lhFoot(){const D=S.doc,[,p,s,a]=lhCor();return '<div class="lh-foot" style="background:'+s+';border-top:2px solid '+a+'"><svg width="70" height="22" viewBox="0 0 70 22" style="flex:none">'+lhPaw(10,11,.7,p,.55,-18)+lhPaw(32,9,.7,p,.4,8)+lhPaw(54,12,.7,p,.28,-6)+'</svg><span>'+esc([D.clinica,D.end,D.tel].filter(Boolean).join(" · ")||"Documento veterinário")+'</span></div>'}
function lhWm(){const [,p]=lhCor();return vsym("lh-wm","opacity:.05",p)}
function lhPage(inner,o){o=o||{};const [,p,s,a]=lhCor();return '<div class="rx-page lh-page'+(o.flow?' lh-flow':'')+'" style="--lp:'+p+';--ls:'+s+';--la:'+a+'">'+lhWm()+(o.via?'<div class="lh-via">'+o.via+'</div>':"")+lhHead(o.tag)+'<div class="lh-body">'+inner+'</div>'+(o.sign!==false?lhSign(o.signExtra):"")+lhFoot()+'</div>'}
function lhCidade(){const D=S.doc;return D.cidade||(D.end?D.end.split(/—|–| - |,/).pop().trim():"")}
function lhSign(extra){const D=S.doc;return '<div class="lh-sign"><div class="lh-date">'+esc((lhCidade()?lhCidade()+", ":"")+new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"}))+'</div><div class="lh-line"></div><b>'+esc(D.nome||"Assinatura e carimbo")+'</b>'+(D.crmv?'<div>Médico(a)-Veterinário(a) · CRMV '+esc(D.crmv)+'</div>':"")+(extra||"")+'</div>'}
function lhSec(t,body){return '<div class="lh-sec"><div class="lh-st">'+t+'</div>'+body+'</div>'}
function lhKV(pairs){return '<div class="lh-kv">'+pairs.filter(x=>x[1]).map(([k,v])=>'<div><span>'+k+'</span><b>'+esc(v)+'</b></div>').join("")+'</div>'}
function lhPrint(html,nome){document.getElementById("printArea").innerHTML=html;if(window.AndroidPrint&&AndroidPrint.print){setTimeout(()=>{try{AndroidPrint.print(nome||"Documento")}catch(e){}},300);return}try{window.print()}catch(e){}}
// pré-visualização na tela (página A4 reduzida)
function lhPreview(html){const ov=document.createElement("div");ov.className="lh-prev";ov.innerHTML='<div class="lh-prev-bar"><b>Pré-visualização</b><button class="btn sm" onclick="this.closest(\'.lh-prev\').remove()">Fechar</button></div><div class="lh-prev-scroll"><div class="lh-prev-box" style="position:relative;margin:0 auto"><div class="lh-prev-pg" style="position:absolute;left:0;top:0">'+html+'</div></div></div>';document.body.appendChild(ov);
 const w=Math.min(window.innerWidth-24,820),sc=w/794,pg=ov.querySelector(".lh-prev-pg"),box=ov.querySelector(".lh-prev-box");pg.style.transform="scale("+sc+")";box.style.width=w+"px";box.style.height=(pg.offsetHeight*sc)+"px"}
(function(){const st=document.createElement("style");st.textContent=`
.lh-page{font-family:"Inter","Helvetica Neue",Arial,sans-serif!important;color:#1f2937!important;padding:12mm 14mm 34mm!important;min-height:296mm;box-sizing:border-box;position:relative;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact;background:#fff}
.lh-wm{position:absolute;width:150mm;height:150mm;left:50%;top:52%;transform:translate(-50%,-50%);pointer-events:none;z-index:0}
.lh-page>.lh-head,.lh-page>.lh-body{position:relative;z-index:1}.lh-sign,.lh-foot,.lh-via{z-index:1}
.lh-head{border-bottom:2px solid;padding-bottom:9px;margin-bottom:14px}
.lh-band{height:6px;border-radius:6px;margin-bottom:12px}
.lh-row{display:flex;align-items:center;gap:14px}
.lh-logo{width:64px;height:64px;object-fit:contain;border-radius:12px;flex:none}
.lh-id{flex:1;min-width:0}
.lh-cl{font-family:Georgia,"Times New Roman",serif;font-size:22px;font-weight:700;letter-spacing:.2px;line-height:1.15}
.lh-mv{font-size:12.5px;margin-top:3px;color:#334155}
.lh-esp{font-size:11.5px;color:#64748b}
.lh-tag{border:1px solid;border-radius:999px;padding:5px 12px;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap}
.lh-cont{font-size:10.5px;color:#64748b;margin-top:7px}
.lh-via{position:absolute;top:6mm;right:14mm;font-size:10.5px;font-weight:800;color:var(--lp);letter-spacing:.08em;text-transform:uppercase}
.lh-body{font-size:13px;line-height:1.55}
.lh-sec{margin:12px 0;break-inside:avoid}
.lh-st{font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--lp);border-bottom:1px solid var(--la);padding-bottom:3px;margin-bottom:7px}
.lh-kv{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 14px;background:var(--ls);border-radius:10px;padding:9px 12px}
.lh-kv div{display:flex;flex-direction:column;min-width:0}.lh-kv span{font-size:9.5px;text-transform:uppercase;letter-spacing:.08em;color:#64748b}.lh-kv b{font-size:12.5px;font-weight:600;color:#0f172a;overflow-wrap:anywhere}
.lh-rx{display:flex;gap:12px;padding:10px 0;border-bottom:1px dashed var(--la);break-inside:avoid}
.lh-rx .n{flex:none;width:26px;height:26px;border-radius:13px;background:var(--lp);color:#fff;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center;margin-top:1px}
.lh-rx .d{flex:1}.lh-rx .d b{font-size:14px}.lh-rx .q{flex:none;font-weight:700;color:var(--lp);font-size:12.5px}
.lh-rx .pos{margin-top:3px;font-size:13px}
.lh-box{background:var(--ls);border-left:3px solid var(--lp);border-radius:8px;padding:8px 12px;margin-top:12px;font-size:12.5px}
.lh-tbl{width:100%;border-collapse:collapse;font-size:11.5px}.lh-tbl th{background:var(--ls);color:var(--lp);text-align:left;font-size:10px;letter-spacing:.06em;text-transform:uppercase;padding:5px 7px}.lh-tbl td{border-bottom:1px solid #e5e7eb;padding:5px 7px;vertical-align:top}
.lh-sign{position:absolute;left:14mm;right:14mm;bottom:20mm;text-align:center;font-size:11.5px;color:#334155}
.lh-sign .lh-date{margin-bottom:26px}.lh-line{width:70mm;margin:0 auto 5px;border-top:1px solid #334155}
.lh-foot{position:absolute;left:0;right:0;bottom:0;height:13mm;display:flex;align-items:center;gap:8px;padding:0 14mm;font-size:10px;color:#475569}
.lh-flow .lh-sign{position:static;margin-top:28px;margin-bottom:6mm}
.lh-body h4{font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--lp);margin:10px 0 6px}
.lh-prev{position:fixed;inset:0;z-index:300;background:rgba(12,13,11,.97);display:flex;flex-direction:column}
.lh-prev-bar{display:flex;justify-content:space-between;align-items:center;padding:calc(10px + max(var(--safe-t,0px),var(--safe-area-inset-top,0px))) 14px 10px;color:#fff}.lh-prev-bar .btn{background:#fff;color:#0c0d0b;border-color:#fff;font-weight:800;padding:8px 16px}
.lh-prev-scroll{flex:1;overflow:auto;padding:0 12px 24px}
.lh-prev-pg{width:794px;transform-origin:top left}
.lh-prev-pg .rx-page{width:794px;min-height:1123px;margin-bottom:16px;box-shadow:0 10px 40px rgba(0,0,0,.4);padding:45px 53px 113px!important}
.lh-prev-pg .lh-sign{left:53px;right:53px;bottom:76px}.lh-prev-pg .lh-foot{padding:0 53px;height:49px}
@media print{@page{size:A4;margin:0}.lh-page{min-height:296mm;padding:12mm 14mm 34mm!important;font-family:"Inter","Helvetica Neue",Arial,sans-serif!important}.lh-prev{display:none!important}}
`;document.head.appendChild(st)})();

/* ---------- Ajustes: logo, cor e dados do papel timbrado ---------- */
function lhLogoUp(file){if(!file)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const M=420;let w=im.width,h=im.height;const r=Math.min(1,M/Math.max(w,h));w=Math.round(w*r);h=Math.round(h*r);const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);
 const png=c.toDataURL("image/png");S.doc.logo=png.length<350000?png:c.toDataURL("image/jpeg",.88);store.set("doc",S.doc);toast("Logo salvo");rerender()};im.onerror=()=>toast("Imagem inválida");im.src=fr.result};fr.readAsDataURL(file)}
function vTimbre(){const D=S.doc,cur=D.cor||"menta";
 return '<div class="card"><h3>Papel timbrado</h3><p class="sm muted" style="margin:4px 0 10px">Logo e cor usados na receita, no prontuário, nos documentos e nos laudos.</p>'+
 '<div class="row" style="gap:12px;align-items:center"><div style="width:72px;height:72px;border-radius:14px;border:1px dashed var(--line-2);display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff">'+(D.logo?'<img src="'+D.logo+'" style="max-width:100%;max-height:100%" />':'<span class="xs muted">sem logo</span>')+'</div><div class="row wrapf" style="gap:6px"><button class="btn sm pri" onclick="document.getElementById(\'lhLf\').click()">Enviar logo</button>'+(D.logo?'<button class="btn sm ghost" onclick="delete S.doc.logo;store.set(\'doc\',S.doc);rerender()">Remover</button>':"")+'</div><input type="file" id="lhLf" accept="image/*" style="display:none" onchange="lhLogoUp(this.files[0]);this.value=\'\'" /></div>'+
 '<p class="xs muted" style="margin:6px 0 0">Prefira PNG com fundo transparente. Sem logo, sai o símbolo do app.</p>'+
 '<div class="field" style="margin-top:12px"><label>Cor</label><div class="row wrapf" style="gap:8px">'+Object.entries(LH_PAL).map(([k,[n,p,s,a]])=>'<button type="button" class="chip '+(cur===k?"on":"")+'" onclick="S.doc.cor=\''+k+'\';store.set(\'doc\',S.doc);rerender()"><span style="display:inline-block;width:14px;height:14px;border-radius:7px;background:linear-gradient(135deg,'+p+','+a+');margin-right:6px;vertical-align:middle"></span>'+n+'</button>').join("")+'</div></div>'+
 '<div class="grid g2m" style="margin-top:6px">'+[["cidade","Cidade (para a data)","ex.: Rio de Janeiro"],["esp","Especialidade / título (opcional)","ex.: Clínica e cirurgia de pequenos animais"],["email","E-mail (opcional)",""],["site","Instagram / site (opcional)","@suaclinica"]].map(([k,l,ph])=>'<div class="field"><label>'+l+'</label><input class="inp" value="'+esc(D[k]||"")+'" placeholder="'+ph+'" oninput="S.doc.'+k+'=this.value;store.set(\'doc\',S.doc)" /></div>').join("")+'</div>'+
 '<button class="btn" style="margin-top:10px" onclick="lhPreview(lhDemo())">👁 Ver como fica</button></div>'}
function lhDemo(){return lhPage(lhSec("Paciente",lhKV([["Animal","Thor"],["Espécie","Cão"],["Raça","SRD"],["Idade","4 anos"],["Peso","12,4 kg"],["Tutor(a)","Maria Silva"]]))+lhSec("Prescrição",'<div class="lh-rx"><div class="n">1</div><div class="d"><b>Meloxicam</b> — comprimido 2 mg<div class="pos">Administrar 1 comprimido por via oral a cada 24 horas, por 5 dias, após a alimentação.</div></div><div class="q">1 caixa</div></div><div class="lh-rx"><div class="n">2</div><div class="d"><b>Omeprazol</b> — cápsula 10 mg<div class="pos">Administrar 1 cápsula por via oral a cada 24 horas, em jejum, por 7 dias.</div></div><div class="q">1 frasco</div></div>')+'<div class="lh-box"><b>Orientações:</b> retorno em 7 dias para reavaliação.</div>',{tag:"Receituário"})}
