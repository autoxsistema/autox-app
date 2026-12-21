/* ===== Portais embutidos: Pesquisa de Débitos (Banco Rendimento) e RENAVE (WebRenave) =====
   A página do site abre dentro do sistema, sem barra de endereço, com login guardado à parte
   e navegação limitada aos endereços do próprio site. */
const PORTAIS_UI = [
  { chave: 'debitos', page: 'Pesquisa de Débitos', icone: '＄', nome: 'Banco Rendimento', texto: 'Consulte e pague débitos de IPVA, licenciamento e multas sem sair do sistema. Boletos e comprovantes baixados podem ser anexados à ficha do veículo.', catPadrao: 'Comprovante de pagamento', nota: 'Débitos — Banco Rendimento' },
  { chave: 'despachante', page: 'Patrick Despachante', icone: '▧', nome: 'Patrick Despachante', texto: '', catPadrao: 'Outro documento', nota: 'Patrick Despachante', jaNoMenu: true },
  { chave: 'renave', page: 'RENAVE', icone: '⇄', nome: 'WebRenave', texto: 'Registre entradas e saídas de veículos no RENAVE (estoque eletrônico de revendas) sem sair do sistema. Comprovantes e ATPV-e baixados podem ser anexados à ficha do veículo.', catPadrao: 'Outro documento', nota: 'RENAVE — WebRenave' }
];
const portalPorPagina = p => PORTAIS_UI.find(x => x.page === p);
const portalPorChave = k => PORTAIS_UI.find(x => x.chave === k);
for (const P of PORTAIS_UI) { if (!P.jaNoMenu) { groups['DOCUMENTAÇÃO'].push([P.page, P.icone]); PAGINAS.vendedor.push(P.page); PAGINAS.auxiliar.push(P.page); } }
const DEB = 'Pesquisa de Débitos'; // compatibilidade

(function () {
  const st = document.createElement('style');
  st.textContent = `.portalbox{display:none;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel);margin-top:4px}
.portalbox.on{display:flex}
.debbar{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--line);background:var(--soft)}
.debbar button{padding:6px 11px;font-size:13px}
.debbar .debnome{display:flex;align-items:center;gap:8px;margin-left:8px;font-weight:600;font-size:13px}
.debbar .debnome small{font-weight:400;opacity:.7}
.debbar .grow{flex:1}
.debcarr{width:14px;height:14px;border:2px solid var(--line);border-top-color:#2563eb;border-radius:50%;animation:debgira .8s linear infinite;display:none}
.debcarr.on{display:inline-block}
@keyframes debgira{to{transform:rotate(360deg)}}
.portalbox webview{flex:1;width:100%;border:0;background:#fff}
.debaviso{display:none;padding:10px 14px;background:#fff7ed;border-bottom:1px solid #fed7aa;color:#9a3412;font-size:13px}
.debaviso.on{display:block}
body.portalpage{overflow:hidden}
body.portalpage main{padding:10px 12px;max-width:none}
body.portalpage main>header,body.portalpage #netbar:not(.on){display:none}
body.portalpage .portalbox{margin:0;border-radius:10px}
body.portalpage.menuOculto .debbar{padding-left:44px}`;
  document.head.appendChild(st);
})();

const portalWv = {}; let portaisInfo = null;
let debWv = null; // webview do Banco Rendimento (compatibilidade)
const wvDe = k => portalWv[k];
async function portalMontar(P) {
  let box = $('portal_' + P.chave); if (box) return box;
  portaisInfo = portaisInfo || await window.api.debInfo();
  box = $('portal_' + P.chave); if (box) return box;
  const info = portaisInfo[P.chave];
  box = document.createElement('div'); box.id = 'portal_' + P.chave; box.className = 'portalbox';
  box.innerHTML = `<div class="debbar">
    <button class="secondary" title="Voltar" onclick="wvDe('${P.chave}').canGoBack()&&wvDe('${P.chave}').goBack()">←</button>
    <button class="secondary" title="Avançar" onclick="wvDe('${P.chave}').canGoForward()&&wvDe('${P.chave}').goForward()">→</button>
    <button class="secondary" title="Recarregar" onclick="wvDe('${P.chave}').reload()">⟳</button>
    <button class="secondary" title="Página inicial" onclick="wvDe('${P.chave}').loadURL(portaisInfo['${P.chave}'].home)">⌂ Início</button>
    <span class="debnome">🔒 ${esc(P.nome)} <small>• conexão segura</small> <i class="debcarr"></i></span>
    <span class="grow"></span>
    <button class="secondary" title="Encerrar a sessão e apagar o login guardado" onclick="portalSair('${P.chave}')">Sair e limpar</button>
  </div><div class="debaviso"></div>`;
  const wv = document.createElement('webview');
  wv.setAttribute('partition', info.partition); wv.setAttribute('allowpopups', ''); wv.setAttribute('plugins', ''); wv.src = info.home;
  box.appendChild(wv);
  $('content').after(box);
  portalWv[P.chave] = wv; if (P.chave === 'debitos') debWv = wv;
  const carr = box.querySelector('.debcarr');
  wv.addEventListener('did-start-loading', () => carr.classList.add('on'));
  wv.addEventListener('did-stop-loading', () => carr.classList.remove('on'));
  wv.addEventListener('did-fail-load', e => { if (e.errorCode === -3 || e.errorCode === -20 || e.errorCode === -1 || !e.isMainFrame) return; portalAviso(P.chave, `Não foi possível abrir a página (${esc(e.errorDescription || 'sem conexão')}). Confira a internet e clique em ⟳ Recarregar.`); });
  wv.addEventListener('did-navigate', () => portalAviso(P.chave, ''));
  return box;
}
function portalAviso(chave, html) { const a = $('portal_' + chave)?.querySelector('.debaviso'); if (!a) return; a.innerHTML = html; a.classList.toggle('on', !!html); }
function debAviso(html) { portalAviso('debitos', html); }
function debAjustar() {
  const box = document.querySelector('.portalbox.on'); if (!box) return;
  const top = box.getBoundingClientRect().top + window.scrollY;
  box.style.height = Math.max(420, window.innerHeight - top - 10) + 'px';
}
window.addEventListener('resize', debAjustar);

async function portalSair(chave) {
  const P = portalPorChave(chave);
  if (!confirm(`Sair do ${P.nome} e apagar o login guardado neste computador?`)) return;
  await window.api.debLimpar(chave); wvDe(chave).loadURL(portaisInfo[chave].home); toast(`Sessão do ${P.nome} encerrada.`);
}

window.api.onDebEvento(d => {
  const P = portalPorChave(d.portal || 'debitos'); if (!P) return;
  if (d.tipo === 'bloqueado') portalAviso(P.chave, `⚠ A página tentou abrir um endereço fora do ${esc(P.nome)} (<b>${esc(d.host)}</b>) e foi bloqueada por segurança.${can('config') ? ` <a href="#" onclick="portalPermitirHost('${P.chave}','${esc(d.host)}','${esc(d.url)}');return false">Permitir este endereço</a>` : ''} • <a href="#" onclick="window.open('${esc(d.url)}');return false">Abrir no navegador</a>`);
  if (d.tipo === 'download') portalArquivo(P, d);
  if (d.tipo === 'erroArquivo') portalAviso(P.chave, `⚠ Não foi possível obter o arquivo do ${esc(P.nome)} (${esc(d.erro)}). <a href="#" onclick="window.open('${esc(d.url)}');return false">Abrir no navegador</a>`);
});
async function portalPermitirHost(chave, host, url) {
  if (!confirm(`Permitir que o ${portalPorChave(chave).nome} abra páginas de "${host}"?\n\nFaça isso apenas se for um endereço do próprio site.`)) return;
  await window.api.debPermitir(chave, host); portalAviso(chave, ''); wvDe(chave).loadURL(url);
}

// Arquivo baixado do site: anexar ao veículo ou salvar no computador
function portalArquivo(P, d) {
  const nome = d.nome || 'documento.pdf', file = new File([d.bytes], nome, { type: d.mime || 'application/pdf' });
  const carros = [...data.cars].sort((a, b) => a.name.localeCompare(b.name));
  ui.ultArquivo = { nome, bytes: d.bytes };
  modal(`Arquivo do ${esc(P.nome)}`, `<div class="pendrow" style="margin-bottom:12px"><span class="grow">📄 <b>${esc(nome)}</b> <small class="muted">(${fsize(file.size)})</small></span><button type="button" class="sm" onclick="window.api.openBytes(ui.ultArquivo.nome, ui.ultArquivo.bytes).then(r=>{if(!r.ok)alert('Não foi possível abrir: '+r.error)})">👁 Abrir</button></div>
    <p class="muted" style="margin-top:0">Para guardar no sistema, escolha o veículo e clique em Anexar. Sem veículo, o arquivo é salvo no computador.</p>
    <div class="grid2">${select('car', 'Veículo', [['', '— Não anexar —'], ...carros.map(c => [String(c.id), `${c.plate} • ${c.name}`])], '', true)}${select('cat', 'Tipo', ['Comprovante de pagamento', 'Outro documento', 'CRV / CRLV'], P.catPadrao)}</div>
    ${input('note', 'Descrição (opcional)', P.nota, 'text', 'optional')}`, async (v) => {
    if (v.car) { const ref = await storeFile(file), c = car(+v.car); c.files.push({ id: uid(), cat: v.cat, note: v.note || '', ...ref }); save(); toast(`Anexado à ficha de ${c.plate}.`); }
    else { const o = await window.api.saveBytes(nome, new Uint8Array(await file.arrayBuffer())); if (o.ok) toast('Arquivo salvo no computador.'); }
  }, { ok: 'Anexar / salvar' });
  const m = nome.toUpperCase().replace(/[^A-Z0-9]/g, ' ').match(/\b[A-Z]{3}\d[A-Z0-9]\d{2}\b/);
  if (m) { const c = data.cars.find(x => plateKey(x.plate) === m[0]); if (c) $('dlg').querySelector('select[name=car]').value = String(c.id); }
}

// Navegação: cada portal fica montado (não recarrega nem perde o login ao trocar de módulo)
const _renderPortais = window.render;
window.render = function () {
  _renderPortais();
  if (!me) return;
  const P = page === 'Pesquisa de Débitos' ? null : portalPorPagina(page);   // 4.8.3: Pesquisa de Débitos só pela integração com o banco
  document.querySelectorAll('.portalbox').forEach(b => b.classList.toggle('on', !!P && b.id === 'portal_' + P.chave));
  document.body.classList.toggle('portalpage', !!P);
  // o Patrick Despachante agora é o portal do escritório: some o contador de pendências antigo
  document.querySelectorAll('#nav button').forEach(b => { if (b.textContent.includes('Patrick Despachante')) b.querySelector('.badge')?.remove(); });
  if (P) {
    $('content').innerHTML = bannerLic();
    portalMontar(P).then(box => { if (page === P.page) { box.classList.add('on'); debAjustar(); } });
  }
};

// "Solicitar documentação" (dashboard, ficha do veículo, vendas) agora abre o portal do despachante
window.newProcess = function () { if ($('dlg')?.open) dlg.close(); go('Patrick Despachante'); };

/* ===== Venda → Patrick Despachante: dados do veículo e do comprador prontos para preencher o portal ===== */
const brData = d => { const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || ''); };
function dadosDaVenda(s) {
  const c = car(s.car), P = partiesOf(c) || {}, n = typeof nomeCarro === 'function' ? nomeCarro(c) : { marca: '', modelo: c.name, versao: '' };
  const a = typeof anoCarro === 'function' ? anoCarro(c) : { fab: '', mod: '' };
  let B = P.buyer && P.buyer.name ? { ...P.buyer } : null;
  const cl = (B?.doc && clientByDoc(B.doc)) || data.clients.find(x => s.client && x.id === s.client) || data.clients.find(x => norm(x.name) === norm(s.customer || ''));
  B = { ...(cl || {}), ...(B || {}) }; if (!B.name) B.name = s.customer || '';
  const cid = String(B.city || ''), mUF = cid.match(/[-/]\s*([A-Z]{2})\s*$/i);
  return {
    titulo: `${c.plate} • ${c.name} → ${B.name || 'comprador'}`,
    veiculo: [['placa', 'Placa', c.plate], ['renavam', 'RENAVAM', P.renavam || c.ficha?.veic?.renavam || ''], ['chassi', 'Chassi', P.chassi || c.ficha?.veic?.chassi || ''], ['marca_modelo', 'Marca / modelo', [n.marca, n.modelo, n.versao].filter(Boolean).join(' ') || c.name], ['ano_fab', 'Ano fabricação', a.fab || ''], ['ano_mod', 'Ano modelo', a.mod || ''], ['cor', 'Cor', c.color || ''], ['km', 'Quilometragem', c.km ? String(c.km) : ''], ['valor', 'Valor da venda', s.price ? fmtMoneyIn(s.price) : ''], ['data_venda', 'Data da venda', brData(s.date)]],
    comprador: [['nome', 'Nome do comprador', B.name || ''], ['cpf_cnpj', 'CPF/CNPJ', B.doc || ''], ['rg', 'RG', B.rg || ''], ['nascimento', 'Data de nascimento', brData(B.birth)], ['telefone', 'Celular / WhatsApp', B.phone || B.cell || ''], ['email', 'E-mail', B.email || ''], ['cep', 'CEP', B.cep || ''], ['endereco', 'Endereço', B.address || ''], ['numero', 'Número', B.number || ''], ['complemento', 'Complemento', B.complement || ''], ['bairro', 'Bairro', B.district || ''], ['cidade', 'Município', cid.replace(/\s*[-/]\s*[A-Z]{2}\s*$/i, '')], ['uf', 'UF', mUF ? mUF[1].toUpperCase() : '']]
  };
}
// regras: palavras do rótulo do campo no portal → dado (a ordem importa: os mais específicos primeiro)
const REGRAS_CAMPO = [
  ['placa', 'placa'], ['renavam', 'renavam'], ['chassi', 'chassi'], ['ano_fab', 'ano.{0,6}fab|fabricac'], ['ano_mod', 'ano.{0,6}mod|^ano$'], ['km', 'quilometr|\\bkm\\b|hodometr'],
  ['data_venda', 'data.{0,8}venda|venda.{0,8}data'], ['valor', 'valor|preco'], ['cor', '\\bcor\\b'], ['marca_modelo', 'marca|modelo|veiculo'],
  ['cpf_cnpj', 'cpf|cnpj'], ['rg', '\\brg\\b|identidade'], ['nascimento', 'nasc'], ['email', 'e.?mail'], ['telefone', 'telefone|celular|whats|fone'], ['cep', '\\bcep\\b'],
  ['endereco', 'endereco|logradouro|\\brua\\b'], ['complemento', 'complement'], ['numero', '\\bnumero\\b|^n[o°º]?$'], ['bairro', 'bairro'], ['cidade', 'cidade|municipio'], ['uf', '\\buf\\b|^estado$'],
  ['nome', 'nome|comprador|adquirente|cliente']
];
function scriptPreencher(dados) {
  const val = Object.fromEntries([...dados.veiculo, ...dados.comprador].map(([k, , v]) => [k, String(v || '')]));
  return `(() => {
    const V = ${JSON.stringify(val)}, R = ${JSON.stringify(REGRAS_CAMPO)};
    const nm = t => String(t || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\\s+/g, ' ').trim();
    const desc = el => { const p = [];
      el.labels && [...el.labels].forEach(l => p.push(l.textContent));
      ['aria-label', 'placeholder', 'name', 'id', 'title'].forEach(a => p.push(el.getAttribute(a) || ''));
      const lb = el.getAttribute('aria-labelledby'); if (lb) lb.split(' ').forEach(i => p.push(document.getElementById(i)?.textContent || ''));
      let pai = el.parentElement; for (let k = 0; k < 3 && pai && pai !== document.body && pai.querySelectorAll('input, textarea, select').length === 1; k++, pai = pai.parentElement) { const t = [...pai.childNodes].filter(n => n !== el && !(n.contains && n.contains(el))).map(n => n.textContent || '').join(' '); if (t.trim() && t.length < 80) { p.push(t); break; } }
      return nm(p.join(' ')); };
    const setar = (el, v) => {
      if (el.tagName === 'SELECT') { const alvo = nm(v); const op = [...el.options].find(o => nm(o.value) === alvo || nm(o.textContent) === alvo) || [...el.options].find(o => alvo && (nm(o.textContent).includes(alvo))); if (!op) return false; el.value = op.value; }
      else { if (el.type === 'date') { const m = v.match(/^(\\d{2})\\/(\\d{2})\\/(\\d{4})$/); if (m) v = m[3] + '-' + m[2] + '-' + m[1]; }
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); }
      ['input', 'change', 'blur'].forEach(t => el.dispatchEvent(new Event(t, { bubbles: true }))); return true; };
    const usados = new Set(), feitos = [];
    const campos = [...document.querySelectorAll('input, textarea, select')].filter(el => el.offsetParent !== null && !el.disabled && !el.readOnly && !['hidden', 'password', 'checkbox', 'radio', 'file', 'submit', 'button', 'search'].includes(el.type));
    for (const el of campos) {
      if (el.tagName !== 'SELECT' && el.value) continue;
      const d = desc(el); if (!d) continue;
      if (/vendedor|alienante|proprietario anterior|loja|usuario|senha|despachante/.test(d)) continue;
      for (const [k, re] of R) {
        if (usados.has(k) || !V[k]) continue;
        if (k === 'numero' && /renavam|motor|chassi|contrato|processo|telefone|celular|cpf|documento/.test(d)) continue;
        if (k === 'valor' && /taxa|honorar|servico/.test(d)) continue;
        if (k === 'marca_modelo' && /ano|placa/.test(d)) continue;
        if (k === 'nome' && /mae|pai|fantasia|social da loja/.test(d)) continue;
        if (new RegExp(re).test(d)) { if (setar(el, V[k])) { usados.add(k); feitos.push(k); } break; }
      }
    }
    return feitos;
  })()`;
}
function barraVenda() {
  const box = $('portal_despachante'); if (!box) return;
  box.querySelector('.vendabar')?.remove();
  const d = ui.dadosDesp; if (!d) return;
  const bar = document.createElement('div'); bar.className = 'vendabar';
  const linha = ([k, l, v]) => v ? `<div><small>${l}</small><b>${esc(v)}</b><button type="button" class="secondary sm" title="Copiar" onclick="navigator.clipboard.writeText(${esc(JSON.stringify(String(v)))});toast('${esc(l)} copiado.')">⧉</button></div>` : '';
  bar.innerHTML = `<div class="row" style="gap:8px;align-items:center"><span>📋 <b>Dados da venda:</b> ${esc(d.titulo)}</span><span class="grow"></span>
    <button class="sm" onclick="preencherPortal()">✨ Preencher formulário aberto</button><button class="secondary sm" onclick="this.closest('.vendabar').classList.toggle('aberta')">Ver dados ▾</button><button class="secondary sm" title="Fechar" onclick="ui.dadosDesp=null;barraVenda()">×</button></div>
    <div class="vdados"><div><h4>Veículo</h4>${d.veiculo.map(linha).join('')}</div><div><h4>Comprador</h4>${d.comprador.map(linha).join('')}</div></div>
    <small class="muted">Abra no portal o formulário do novo processo e clique em "Preencher formulário aberto". Campos que o sistema não reconhecer podem ser copiados em "Ver dados".</small>`;
  box.querySelector('.debbar').after(bar);
  debAjustar();
}
async function preencherPortal() {
  const wv = wvDe('despachante'); if (!wv || !ui.dadosDesp) return;
  try {
    const feitos = await wv.executeJavaScript(scriptPreencher(ui.dadosDesp));
    const nomes = Object.fromEntries([...ui.dadosDesp.veiculo, ...ui.dadosDesp.comprador].map(([k, l]) => [k, l]));
    if (feitos.length) toast(`${feitos.length} campo(s) preenchido(s): ${feitos.map(k => nomes[k]).join(', ')}.`);
    else { alert('Nenhum campo vazio reconhecido nesta página do portal. Abra o formulário do novo processo e tente de novo, ou copie os dados em "Ver dados".'); $('portal_despachante').querySelector('.vendabar')?.classList.add('aberta'); }
  } catch (e) { alert('Não foi possível preencher: ' + e.message); }
}
(function () {
  const st = document.createElement('style');
  st.textContent = `.vendabar{padding:8px 12px;border-bottom:1px solid var(--line);background:#ecfdf5;color:#064e3b;font-size:13px}
body.dark .vendabar{background:#052e2b;color:#a7f3d0}
.vendabar .vdados{display:none;grid-template-columns:1fr 1fr;gap:16px;margin:8px 0}
.vendabar.aberta .vdados{display:grid}
.vendabar h4{margin:0 0 4px}
.vendabar .vdados>div>div{display:grid;grid-template-columns:150px 1fr auto;gap:6px;align-items:center;padding:2px 0;border-bottom:1px dashed rgba(0,0,0,.08)}
.vendabar .vdados small{opacity:.7}.vendabar .vdados button{padding:2px 8px}`;
  document.head.appendChild(st);
})();
// Botão "Despachante" na venda: abre o portal com os dados prontos
window.newProcessFromSale = function (id) {
  const s = data.sales.find(x => x.id === id); if (!s) return;
  ui.dadosDesp = dadosDaVenda(s);
  if ($('dlg')?.open) dlg.close();
  go('Patrick Despachante');
  setTimeout(() => portalMontar(portalPorChave('despachante')).then(barraVenda), 50);
};
