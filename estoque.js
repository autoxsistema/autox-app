/* ===== Estoque: visualização em miniaturas (cards) e botão Ordenar ===== */
try { ui.stView = localStorage.getItem('ax-estoque-vis') || 'lista'; ui.stSort = localStorage.getItem('ax-estoque-ord') || 'recentes'; } catch { ui.stView = 'lista'; ui.stSort = 'recentes'; }

const ORDENS = [
  ['recentes', 'Entrada mais recente'], ['antigos', 'Entrada mais antiga'], ['marca', 'Marca / modelo (A–Z)'],
  ['preco_maior', 'Maior preço'], ['preco_menor', 'Menor preço'], ['ano_novo', 'Ano mais novo'], ['ano_velho', 'Ano mais antigo'],
  ['km_menor', 'Menor quilometragem'], ['dias', 'Mais dias em estoque'], ['status', 'Status']
];
function anoCarro(c) {
  const v = c.ficha?.veic || {}, f = c.fipe;
  const mod = +v.anomod || (f && f.ano && f.ano < 3000 ? +f.ano : 0) || +((String(c.name).match(/\b(19|20)\d{2}\b/g) || []).pop() || 0);
  const fab = +v.anofab || mod;
  return { fab, mod, txt: mod ? (fab && fab !== mod ? `${fab}/${mod}` : `${fab || mod}/${mod}`) : '—' };
}
function nomeCarro(c) {
  const f = c.fipe, tira = s => String(s || '').replace(/\b(19|20)\d{2}\b/g, '').replace(/\s+/g, ' ').trim();
  if (f && f.marca && f.modelo) { const p = String(f.modelo).split(' '); return { marca: f.marca, modelo: p[0], versao: p.slice(1).join(' ') }; }
  const p = tira(c.ficha?.veic?.model || c.name).split(' ');
  return { marca: p[0] || '', modelo: p[1] || '', versao: p.slice(2).join(' ') };
}
function cambioCarro(c) {
  const t = norm(`${c.fipe?.modelo || ''} ${c.name} ${c.ficha?.veic?.model || ''}`);
  if (/\bcvt\b/.test(t)) return 'CVT';
  if (/\b(aut|automatic|automatico|tiptronic|s-?tronic|dct|dsg|powershift|at)\b/.test(t)) return 'Automático';
  if (/\b(mec|manual|mt)\b/.test(t)) return 'Manual';
  return '—';
}
const combCarro = c => { const t = c.ficha?.veic?.comb || c.fipe?.combustivel || ''; if (!t) return '—'; if (/flex|alcool\/gasolina|álcool\/gasolina/i.test(t) && !/gnv/i.test(t)) return 'Flex'; return t.replace(/^Álcool\/Etanol$/, 'Etanol'); };
function ordenarCarros(L) {
  const s = ui.stSort, by = (f, dir = 1) => (a, b) => (f(a) > f(b) ? 1 : f(a) < f(b) ? -1 : 0) * dir;
  const cmp = {
    recentes: by(c => (c.entry || '') + String(c.id).padStart(15, '0'), -1), antigos: by(c => (c.entry || '') + String(c.id).padStart(15, '0')),
    marca: (a, b) => a.name.localeCompare(b.name, 'pt-BR'), preco_maior: by(c => +c.price || 0, -1), preco_menor: by(c => +c.price || 0),
    ano_novo: by(c => anoCarro(c).mod, -1), ano_velho: by(c => anoCarro(c).mod || 9999), km_menor: by(c => +c.km || 0),
    dias: by(c => daysIn(c), -1), status: (a, b) => STATUS_STOCK.indexOf(a.status) - STATUS_STOCK.indexOf(b.status) || a.name.localeCompare(b.name, 'pt-BR')
  }[s] || null;
  return cmp ? [...L].sort(cmp) : L;
}

(function () {
  const st = document.createElement('style');
  st.textContent = `.vtoggle{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.vtoggle button{border:0;border-radius:0;background:transparent;color:inherit;box-shadow:none;padding:8px 12px;font-weight:600}
.vtoggle button.on{background:#2563eb;color:#fff}
.ordwrap{position:relative;display:inline-block}
.ordmenu{position:absolute;top:calc(100% + 6px);left:0;z-index:30;background:var(--panel);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 30px rgba(15,23,42,.18);padding:6px;min-width:230px;display:none}
.ordmenu.on{display:block}
.ordmenu button{display:block;width:100%;text-align:left;background:transparent;color:inherit;border:0;box-shadow:none;padding:8px 10px;border-radius:8px;font-weight:500}
.ordmenu button:hover{background:var(--soft)}.ordmenu button.on{color:var(--axlink);font-weight:700}
.mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}
.mcard{border:1px solid var(--line);border-radius:14px;background:var(--panel);padding:12px;display:flex;flex-direction:column;gap:10px;cursor:pointer;transition:box-shadow .15s,transform .15s}
.mcard:hover{box-shadow:0 8px 22px rgba(15,23,42,.12);transform:translateY(-1px)}
.mhead{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.mhead b{font-size:15px}.mhead .mmod{color:var(--axlink);font-weight:600;font-size:15px}
.mhead small{display:block;opacity:.65;font-size:11px;text-transform:uppercase;letter-spacing:.02em;margin-top:2px}
.mtag{font-size:10px;font-weight:700;letter-spacing:.05em;padding:3px 8px;border-radius:6px;background:#dbeafe;color:var(--axlink);white-space:nowrap}
.mtag.cons{background:#ede9fe;color:#6d28d9}
.mbody{display:grid;grid-template-columns:140px 1fr;gap:12px;align-items:center}
.mfoto{position:relative;height:104px;border-radius:10px;overflow:hidden;background:linear-gradient(160deg,#1d8fe0,#0b63b6);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#e0f2fe;font-size:10px}
.mfoto img{width:100%;height:100%;object-fit:cover}
.mfoto svg{width:84px;opacity:.9;margin-bottom:4px}
.mfoto .mst{position:absolute;left:6px;top:6px;font-size:10px}
.mdl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;font-size:12px;margin:0}
.mdl{min-width:0}.mdl dt{opacity:.65;white-space:nowrap}.mdl dd{margin:0;text-align:right;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.mfoot{display:grid;grid-template-columns:140px 1fr;gap:12px}
.mprice{display:flex;align-items:center;justify-content:center;border-radius:9px;background:var(--soft);border:1px solid var(--line);font-weight:700;color:var(--axlink);padding:7px}
.mvenda{background:#059669!important;color:#fff!important;border:0!important;font-weight:700}
.mvenda:disabled{background:var(--soft)!important;color:inherit!important;opacity:.45;cursor:not-allowed}
.mvazio{padding:30px;text-align:center}`;
  document.head.appendChild(st);
})();

const CARRO_SVG = '<svg viewBox="0 0 120 50" aria-hidden="true"><path fill="#cfe6fb" d="M10 34c0-5 3-8 8-9l14-3 12-9c3-2 7-3 11-3h22c5 0 9 2 12 5l9 8 9 2c5 1 7 4 7 8v6c0 2-1 3-3 3h-6a10 10 0 0 0-20 0H43a10 10 0 0 0-20 0H13c-2 0-3-1-3-3z"/><circle cx="33" cy="40" r="7" fill="#9cc9f2"/><circle cx="93" cy="40" r="7" fill="#9cc9f2"/></svg>';
function cardCarro(c) {
  const n = nomeCarro(c), a = anoCarro(c), foto = c.files.find(f => f.cat === 'Foto');
  const pode = can('vendas') && podePagina('Vendas'), venda = pode && +c.price > 0 && ['Disponível', 'Reservado'].includes(c.status);
  const motivo = !pode ? 'Seu perfil não registra vendas' : !(+c.price > 0) ? 'Informe o preço de venda' : `Veículo ${String(c.status).toLowerCase()}`;
  return `<div class="mcard" onclick="carDetail(${c.id})">
   <div class="mhead"><div><b>${esc(n.marca)}</b> <span class="mmod">${esc(n.modelo)}</span><small>${esc(n.versao || '—')}</small></div><span class="mtag ${c.origin === 'Consignado' ? 'cons' : ''}">${c.origin === 'Consignado' ? 'CONSIGNADO' : 'ESTOQUE'}</span></div>
   <div class="mbody"><div class="mfoto">${foto ? `<img data-fid="${foto.fileId}" alt="">` : `${CARRO_SVG}<span>Veículo em Preparação</span>`}${c.status !== 'Disponível' ? `<span class="mst">${tag(c.status)}</span>` : ''}</div>
    <dl class="mdl"><dt>Placa:</dt><dd>${esc(c.plate)}</dd><dt>Quilometragem:</dt><dd>${c.km ? fmtNum(c.km) : 'n/i'}</dd><dt>Cor:</dt><dd>${esc(c.color || '—')}</dd><dt>Câmbio:</dt><dd>${cambioCarro(c)}</dd><dt>Combustível:</dt><dd title="${esc(combCarro(c))}">${esc(combCarro(c))}</dd><dt>Ano:</dt><dd>${esc(a.txt)}</dd></dl></div>
   <div class="mfoot"><span class="mprice">${money(c.price || 0)}</span><button class="mvenda" ${venda ? '' : `disabled title="${esc(motivo)}"`} onclick="event.stopPropagation();newSale(${c.id})">$ Iniciar Venda</button></div>
  </div>`;
}

// Lista (tabela) e miniaturas usam o mesmo filtro e a mesma ordem
const _stockTableBase = window.stockTable;
window.stockTable = function () {
  if (ui.stView === 'mini') {
    const q = query.toLowerCase();
    const L = ordenarCarros(stockCars().filter(c => (c.name + ' ' + c.plate + ' ' + c.color).toLowerCase().includes(q) && (!ui.stf || c.status === ui.stf || (ui.stf === 'Consignado' && c.origin === 'Consignado'))));
    setTimeout(loadThumbs, 0);
    return L.length ? `<div class="mgrid">${L.map(cardCarro).join('')}</div>` : '<p class="muted mvazio">Nenhum veículo encontrado.</p>';
  }
  const orig = data.cars; data.cars = ordenarCarros(orig);
  try { return _stockTableBase(); } finally { data.cars = orig; }
};

const _vStockBase = window.vStock;
window.vStock = function () {
  const nomeOrd = (ORDENS.find(o => o[0] === ui.stSort) || ORDENS[0])[1];
  const ctrl = `<span class="vtoggle" title="Forma de exibir o estoque"><button class="${ui.stView !== 'mini' ? 'on' : ''}" onclick="verEstoque('lista')">☰ Lista</button><button class="${ui.stView === 'mini' ? 'on' : ''}" onclick="verEstoque('mini')">▦ Miniaturas</button></span>
   <span class="ordwrap"><button class="secondary" onclick="event.stopPropagation();$('ordMenu').classList.toggle('on')">⇅ Ordenar: ${esc(nomeOrd)} ▾</button><div class="ordmenu" id="ordMenu">${ORDENS.map(([k, t]) => `<button class="${k === ui.stSort ? 'on' : ''}" onclick="ordenarEstoque('${k}')">${k === ui.stSort ? '✓ ' : ''}${t}</button>`).join('')}</div></span>`;
  return _vStockBase().replace('</select></div>', `</select>${ctrl}</div>`);
};
function verEstoque(v) { ui.stView = v; try { localStorage.setItem('ax-estoque-vis', v); } catch { } render(); }
function ordenarEstoque(k) { ui.stSort = k; try { localStorage.setItem('ax-estoque-ord', k); } catch { } render(); }
document.addEventListener('click', () => $('ordMenu')?.classList.remove('on'));
