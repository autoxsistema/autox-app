/* ===== 3.9: Arquivo em envelopes digitais + Ordenar ===== */
try { ui.arqVis = localStorage.getItem('ax-arq-vis') || 'env'; ui.arqOrd = localStorage.getItem('ax-arq-ord') || 'recentes'; } catch { ui.arqVis = 'env'; ui.arqOrd = 'recentes'; }
const ARQ_ORD = [['recentes', 'Data: mais recentes'], ['antigos', 'Data: mais antigos'], ['nome', 'Nome do cliente (A–Z)'], ['nome_z', 'Nome do cliente (Z–A)'], ['placa', 'Placa (A–Z)'], ['veiculo', 'Veículo (A–Z)'], ['valor_maior', 'Maior valor'], ['valor_menor', 'Menor valor'], ['tipo', 'Tipo (venda, compra, consignação)']];
function arqOrdenar(L) {
  const by = (f, d = 1) => (a, b) => { const x = f(a), y = f(b); return (x > y ? 1 : x < y ? -1 : 0) * d; }, n = s => norm(String(s || ''));
  const o = ui.arqOrd, T = { Venda: 0, Compra: 1, 'Consignação': 2 };
  const f = { recentes: by(r => r.data || '', -1), antigos: by(r => r.data || '9999'), nome: by(r => n(r.nome)), nome_z: by(r => n(r.nome), -1), placa: by(r => n(r.placa)), veiculo: by(r => n(r.veic)), valor_maior: by(r => +r.valor || 0, -1), valor_menor: by(r => +r.valor || 0), tipo: (a, b) => (T[a.tipo] - T[b.tipo]) || String(b.data).localeCompare(String(a.data)) }[o];
  return f ? [...L].sort(f) : L;
}
function pessoaDoRegistro(r, c) {
  if (r.tipo === 'Venda') return compradorDaVenda(data.sales.find(x => x.id === r.sale) || {});
  const S = (partiesOf(c) || {}).seller || {}, cl = S.doc ? clientByDoc(S.doc) : null;
  return { ...(cl || {}), ...Object.fromEntries(Object.entries(S).filter(([, v]) => v)) };
}
function envelope(r, i) {
  const c = car(r.car); if (!c) return '';
  const P = partiesOf(c) || {}, n = nomeCarro(c), a = anoCarro(c), p = pessoaDoRegistro(r, c), s = r.sale ? data.sales.find(x => x.id === r.sale) : null;
  const k = r.tipo === 'Venda' ? 'v' : r.tipo === 'Compra' ? 'c' : 'g', nd = arqDocs(r.tipo, c, p).length;
  const ren = P.renavam || c.ficha?.veic?.renavam || '', ch = P.chassi || c.ficha?.veic?.chassi || '';
  const papel = r.tipo === 'Venda' ? 'Comprador' : r.tipo === 'Compra' ? 'Vendedor' : 'Proprietário';
  const cel = (x, l, v, cls = '') => `<span class="${cls}"><i>${l}</i>${esc(v || '—')}</span>`;
  return `<button type="button" class="env" onclick="fichaArquivo('${r.tipo}',${r.car},${r.sale || 0})" title="Abrir o envelope de ${esc(c.plate)}"><span class="eback"></span><span class="epap"><i></i><i></i><i></i></span><span class="efront"></span><span class="eflap"></span>
   <span class="estamp ${k}">${r.tipo === 'Venda' ? 'VENDIDO' : r.tipo === 'Compra' ? 'COMPRA' : 'CONSIGNADO'}</span><span class="eclip" title="${nd} documento(s)">📎 ${nd} doc${nd === 1 ? '' : 's'}</span>
   <span class="etq ${k}"><span class="etop">${plateB(c.plate)}<span><b>${esc([n.marca, n.modelo].filter(Boolean).join(' ') || c.name)}</b><small>${esc(n.versao || '')}${n.versao && a.mod ? ' • ' : ''}${a.mod ? a.txt : ''}</small></span></span>
    <span class="egrid">${cel(0, 'Cor', c.color)}${cel(0, 'Km', c.km ? fmtNum(c.km) : '')}${cel(0, 'Câmbio', cambioCarro(c))}${cel(0, 'Combustível', combCarro(c))}${cel(0, 'RENAVAM', ren, 'w2')}${cel(0, 'Chassi', ch, 'w3')}</span>
    <span class="epes"><i>${papel}</i><b>${esc(p.name || r.nome || '—')}</b>${p.doc ? `<small>CPF/CNPJ ${esc(p.doc)}</small>` : ''}<small>${[p.phone, p.city].filter(Boolean).map(esc).join(' • ') || '&nbsp;'}</small></span>
    <span class="erod"><span>${r.tipo === 'Venda' ? 'Venda' : 'Entrada'} em <b>${r.data ? fdate(r.data) : '—'}</b></span><b>${r.valor ? money(r.valor) : '—'}</b></span>${s?.pay ? `<small class="epag">${esc(s.pay)}</small>` : ''}</span></button>`;
}
window.vArquivo = function () {
  const F = ui.arqF || 'todos', q = norm(ui.arqQ || ''), T = registrosArquivo();
  let L = T.filter(r => F === 'todos' || (F === 'vendas' ? r.tipo === 'Venda' : r.tipo !== 'Venda'));
  if (q) L = L.filter(r => norm([r.nome, r.placa, r.veic, onlyDigits(r.placa)].join(' ')).includes(q) || norm(r.placa).replace(/-/g, '').includes(q.replace(/-/g, '')));
  L = arqOrdenar(L);
  const card = (cls, k, v, n, f) => `<div class="tile ptile ${cls}${F === f ? ' sel' : ''}" onclick="ui.arqF='${f}';render()"><small>${k}</small><strong>${v}</strong><small>${n}</small></div>`, nv = T.filter(r => r.tipo === 'Venda').length;
  const vis = ui.arqVis === 'lista' ? 'lista' : 'env';
  const lista = `<div class="arqlist">${L.map(r => `<div class="arqrow" onclick="fichaArquivo('${r.tipo}',${r.car},${r.sale || 0})"><span class="arqtipo">${tag(r.tipo)}</span>${plateB(r.placa)}<span class="grow"><b>${esc(r.nome)}</b><br><small>${esc(r.veic)}</small></span><span class="r"><small>${r.data ? fdate(r.data) : ''}</small><br><b>${r.valor ? money(r.valor) : ''}</b></span><span class="arqseta">›</span></div>`).join('') || '<p class="muted" style="padding:20px 0">Nenhum registro encontrado.</p>'}</div>`;
  const envs = `<div class="envs">${L.map(envelope).join('') || '<p class="muted" style="padding:20px 0">Nenhum envelope encontrado.</p>'}</div>`;
  return `<p class="muted">Arquivo de compras e vendas da loja: cada operação é um envelope digital com os dados e os documentos. Encontre pelo nome do cliente ou pela placa.</p>
   <div class="cards">${card('pc-azul', 'Todos', T.length, 'registros', 'todos')}${card('pc-verde', 'Vendas', nv, 'veículos vendidos', 'vendas')}${card('pc-ambar', 'Compras e consignações', T.length - nv, 'veículos que entraram', 'compras')}</div>
   <div class="panel"><div class="row arqtools"><input class="arqq" placeholder="🔍 Pesquisar por nome do cliente ou placa" value="${esc(ui.arqQ || '')}" oninput="clearTimeout(window._arqT);const v=this.value;window._arqT=setTimeout(()=>{ui.arqQ=v;render();const i=document.querySelector('.arqq');i.focus();i.setSelectionRange(v.length,v.length)},250)">
    <label class="arqord">Ordenar<select onchange="ui.arqOrd=this.value;try{localStorage.setItem('ax-arq-ord',this.value)}catch{};render()">${ARQ_ORD.map(([k, t]) => `<option value="${k}" ${ui.arqOrd === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <span class="arqvis">${[['env', '✉ Envelopes'], ['lista', '☰ Lista']].map(([k, t]) => `<button type="button" class="secondary sm escolha ${vis === k ? 'on' : ''}" onclick="ui.arqVis='${k}';try{localStorage.setItem('ax-arq-vis','${k}')}catch{};render()">${t}</button>`).join('')}</span>
    <span class="muted">${L.length} registro(s)</span></div>
   ${vis === 'lista' ? lista : envs}</div>`;
};

(function () {
  const st = document.createElement('style');
  st.textContent = `.arqtools{margin-bottom:12px;justify-content:flex-start;gap:12px;flex-wrap:wrap}
.arqord{display:flex;align-items:center;gap:8px;margin:0;font-size:13.5px;white-space:nowrap}.arqord select{width:auto;margin:0!important}
.arqvis{display:inline-flex;gap:4px}
.envs{display:grid;grid-template-columns:repeat(auto-fill,minmax(285px,1fr));gap:56px 18px;padding:64px 4px 6px;align-items:start}
.env{position:relative;display:block;width:100%;border:0!important;background:none!important;padding:84px 14px 14px!important;cursor:pointer;perspective:1000px;text-align:left;color:#1f2937!important;font:inherit;box-shadow:none!important;border-radius:8px!important;font-weight:400}
.env:focus-visible{outline:3px solid #93c5fd;outline-offset:6px}
.eback,.efront,.eflap{position:absolute;left:0;right:0}
.eback{inset:0;border-radius:8px;background:#e5e9ef;box-shadow:0 8px 22px rgba(15,23,42,.16),0 1px 2px rgba(15,23,42,.1)}
.epap{position:absolute;left:6%;right:6%;top:8px;height:120px;transition:transform .35s ease}
.epap i{position:absolute;inset:0;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.epap i:nth-child(1){transform:rotate(-2.5deg) translateX(-4px);background:#fef9c3}.epap i:nth-child(2){transform:rotate(1.8deg);background:#dbeafe}
.epap i:nth-child(3){background:#fff repeating-linear-gradient(#fff 0 12px,#e2e8f0 12px 13px);background-position:0 18px}
.efront{top:64px;bottom:0;border-radius:0 0 8px 8px;background:linear-gradient(175deg,#ffffff 0%,#f8fafc 60%,#eef2f6 100%);clip-path:polygon(0 0,50% 34px,100% 0,100% 100%,0 100%);box-shadow:inset 0 -2px 0 rgba(0,0,0,.04)}
.eflap{top:0;height:96px;transform-origin:top;background:linear-gradient(180deg,#f8fafc,#e3e8ee);clip-path:polygon(0 0,100% 0,50% 100%);transition:transform .45s ease,z-index 0s .2s;z-index:3;filter:drop-shadow(0 2px 2px rgba(15,23,42,.18))}
.env:hover .eflap,.env:focus-visible .eflap{transform:rotateX(180deg);z-index:0;transition:transform .45s ease,z-index 0s .15s}
.env:hover .epap,.env:focus-visible .epap{transform:translateY(-30%)}
.efront,.etq{z-index:2}.estamp,.eclip{z-index:4}
.etq{position:relative;background:#fff;border:1px solid #e2e8f0;border-top:5px solid var(--e);border-radius:6px;padding:9px 11px;display:flex;flex-direction:column;gap:7px;box-shadow:0 1px 3px rgba(15,23,42,.08)}
.etq.v{--e:#059669}.etq.c{--e:#d97706}.etq.g{--e:#7c3aed}
.etop{display:flex;gap:9px;align-items:center}.etop .plateB,.etop .plate{transform:scale(.82);transform-origin:left center;margin-right:-14px;flex:none}
.etop b{display:block;font-size:14px;line-height:1.2}.etop small{color:#64748b;font-size:11.5px}
.egrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 8px;font-size:12px;font-weight:600;padding:6px 0;border-top:1px dashed #e2e8f0;border-bottom:1px dashed #e2e8f0}
.egrid>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.egrid i,.epes i{display:block;font-style:normal;font-size:10px;font-weight:600;color:#94a3b8;text-transform:uppercase;letter-spacing:.04em}
.egrid .w2{grid-column:span 2}.egrid .w3{grid-column:span 3;letter-spacing:.04em}
.epes{display:flex;flex-direction:column;gap:1px}.epes b{font-size:13.5px}.epes small{font-size:11.5px;color:#475569}
.erod{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;font-size:12px;color:#475569}.erod>b{font-size:15px;color:#059669}
.epag{font-size:11px;color:#64748b;margin-top:-4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.estamp{position:absolute;right:4%;top:34px;transform:rotate(-12deg);font-weight:900;font-size:12px;letter-spacing:.08em;padding:3px 9px;border:2.5px solid currentColor;border-radius:5px;opacity:.85;background:rgba(255,255,255,.6)}
.estamp.v{color:#b91c1c}.estamp.c{color:var(--axlink)}.estamp.g{color:#6d28d9}
.eclip{position:absolute;left:5%;top:38px;font-size:11.5px;font-weight:700;color:#475569;background:rgba(255,255,255,.75);padding:2px 7px;border-radius:999px}
body.dark .eback{background:#2a3647}body.dark .efront{background:linear-gradient(175deg,#e9eef4,#d9e0e8)}body.dark .eflap{background:linear-gradient(180deg,#e2e8f0,#cbd5e1)}`;
  document.head.appendChild(st);
})();
