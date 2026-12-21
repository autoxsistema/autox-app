/* ===== 3.8: partes da venda por situação do documento, envio ao despachante (portal ou API) ===== */
// Documentação: Nota Fiscal, Despachante, Pesquisa de Débitos
ROTULO['Emissão de NF'] = 'Nota Fiscal';
{ const ordem = ['Emissão de NF', DESP, 'Pesquisa de Débitos'], G = groups['DOCUMENTAÇÃO']; G.sort((a, b) => (ordem.indexOf(a[0]) + 1 || 99) - (ordem.indexOf(b[0]) + 1 || 99)); }

/* ---------- situação do documento ---------- */
const MODOS = {
  sim: { rot: 'Sim — está no nome da loja', venda: 'Loja → Cliente', nota: 'O veículo está no nome da loja. Na venda, a loja é a vendedora e o cliente o comprador.' },
  transf: { rot: 'Transferindo para a loja', venda: 'Proprietário → Loja', nota: 'Transferência para a loja em andamento. Os dados enviados ao despachante são do proprietário (vendedor) e da loja (compradora).' },
  nao: { rot: 'Não — fica no nome do proprietário', venda: 'Proprietário → Cliente', nota: 'O documento continua no nome do proprietário. Na venda, ele é o vendedor no documento e o cliente o comprador; a loja é interveniente no contrato.' }
};
const modoDe = c => c.origin === 'Consignado' ? 'consig' : ['sim', 'nao', 'transf'].includes(c.transf) ? c.transf : (c.ficha?.veic?.transf === 'nao' ? 'nao' : 'sim');
function lojaParte() { const F = loja(), S = storeParty(); return { ...S, phone: F.phone || '', city: F.city ? `${F.city} / ${F.uf}` : '', loja: 1 }; }
function vendedorDe(c) { const P = partiesOf(c) || {}, S = P.seller || {}, cl = S.doc ? clientByDoc(S.doc) : null; return { ...(cl || {}), ...Object.fromEntries(Object.entries(S).filter(([, v]) => v)) }; }
function compradorDe(c) { const s = saleOf(c), P = partiesOf(c) || {}, B = P.buyer || {}; const cl = (s && data.clients.find(x => x.id === s.client)) || (B.doc ? clientByDoc(B.doc) : null); const r = { ...(cl || {}), ...Object.fromEntries(Object.entries(B).filter(([, v]) => v)) }; if (!r.name && s) r.name = s.customer; return r; }
// quem vende e quem compra no envio ao despachante
function partesEnvio(c, modo) {
  const L = lojaParte(), S = vendedorDe(c), B = compradorDe(c);
  if (modo === 'transf') return { vend: S, comp: L };
  if (modo === 'nao' || modo === 'consig') return { vend: S, comp: B };
  return { vend: L, comp: B };
}

window.fluxoPartes = function (c) {
  const m = modoDe(c), L = lojaParte(), S = vendedorDe(c), B = compradorDe(c), sale = saleOf(c), seta = '<div class="seta">→</div>';
  const saidaVend = m === 'nao' || m === 'consig' ? S : L;
  return `<div class="transfbar"><b>Veículo transferido para a loja?</b><div class="chips">${m === 'consig' ? `<span class="tag warn">Consignado — o proprietário continua dono (definido na entrada do estoque)</span>`
      : Object.entries(MODOS).map(([k, o]) => `<button type="button" class="secondary sm escolha ${m === k ? 'on' : ''}" onclick="transfMudar(${c.id},'${k}')">${m === k ? '✓ ' : ''}${o.rot}</button>`).join(' ')}</div></div>
  <div class="etapa e1"><h4>1 • Entrada <small>${m === 'consig' ? 'consignação — sem compra' : 'compra pela loja'} • ${fdate(c.entry)}${m !== 'consig' && can('custos') ? ' • ' + money(c.cost) : ''}</small></h4>
   <div class="par">${pessoaCard(m === 'consig' ? 'Proprietário (consignante)' : 'Vendedor', S, 'c-verde')}${seta}${pessoaCard(m === 'consig' ? 'Loja (consignatária)' : 'Comprador', L, 'c-azul')}</div>
   <p class="nota">${m === 'transf' ? '🔄 <b>Transferindo para a loja:</b> ' + MODOS.transf.nota : m === 'sim' ? 'O veículo foi transferido: o documento está no nome da loja.' : m === 'nao' ? 'A loja comprou, mas o documento continua no nome do proprietário até a venda.' : 'Consignação: o proprietário continua dono; a loja intermedeia a venda.'}</p>
   ${m === 'transf' ? `<p style="margin:8px 0 0"><button class="sm" onclick="enviarDespachante(${c.id},'transf')">📤 Enviar transferência para a loja ao despachante</button></p>` : ''}</div>
  <div class="etapa e2"><h4>2 • Saída <small>venda${sale ? ' • ' + fdate(sale.date) + ' • ' + money(sale.price) : ' • ainda não vendido'}</small></h4>
   <div class="par">${pessoaCard('Vendedor' + (saidaVend === S ? ' (no documento)' : ''), saidaVend, 'c-verde')}${seta}${pessoaCard('Comprador', B, 'c-azul', 'Comprador')}</div>
   <p class="nota">${m === 'nao' || m === 'consig' ? `O vendedor no documento continua sendo <b>${esc(S.name || 'o proprietário')}</b>; a <b>loja</b> aparece como interveniente no contrato de venda.` : 'A loja é a vendedora no contrato de venda.'} Ao enviar a venda ao despachante vão os dados de <b>${saidaVend === S ? 'proprietário → cliente' : 'loja → cliente'}</b>.</p>
   ${sale ? `<p style="margin:8px 0 0"><button class="sm" onclick="enviarDespachante(${c.id},'${m === 'nao' || m === 'consig' ? 'nao' : 'sim'}')">📤 Enviar venda ao despachante</button></p>` : ''}</div>`;
};
window.transfMudar = function (id, v) { const c = car(id); if (!c) return; c.transf = v; persist(); carDetail(id, 'partes'); toast('Situação do documento: ' + MODOS[v].rot + '.'); };

// Cadastro e partes: o formulário antigo fica recolhido em "Editar dados das partes"
const _carDetail38 = window.carDetail;
window.carDetail = function (id, tab = 'resumo') {
  _carDetail38(id, tab);
  const d = $('dlg'); if (tab !== 'partes' || !d.open) return;
  const fx = d.querySelector('.fluxo'); if (!fx) return;
  const resto = []; for (let n = fx.nextSibling; n; n = n.nextSibling) resto.push(n);
  if (!resto.length) return;
  const det = document.createElement('details'); det.className = 'partesEdit'; det.open = !!ui.partesAbertas;
  det.innerHTML = '<summary>✎ Editar dados das partes e do documento (vendedor, comprador, RENAVAM, chassi)</summary>';
  det.ontoggle = () => { ui.partesAbertas = det.open; };
  resto.forEach(n => det.appendChild(n)); fx.after(det);
};

/* ---------- dados para o despachante ---------- */
const brData8 = x => { const m = String(x || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : (x || ''); };
function linhasPessoa(p) {
  const cid = String(p.city || ''), mUF = cid.match(/[-/]\s*([A-Z]{2})\s*$/i), cidade = cid.replace(/\s*[-/]\s*[A-Z]{2}\s*$/i, '');
  return [['nome', 'Nome / razão social', p.name || ''], ['cpf', 'CPF/CNPJ', p.doc || ''], ['rg', 'RG / IE', p.rg || ''], ['nasc', 'Data de nascimento', brData8(p.birth)], ['tel', 'Telefone / WhatsApp', p.phone || p.cell || ''], ['email', 'E-mail', p.email || ''],
    ['cep', 'CEP', p.cep || ''], ['end', 'Endereço', p.address || ''], ['num', 'Número', p.number || ''], ['compl', 'Complemento', p.complement || ''], ['bairro', 'Bairro', p.district || ''], ['cidade', 'Município', cidade], ['uf', 'UF', mUF ? mUF[1].toUpperCase() : '']];
}
function dadosEnvio(c, modo) {
  const s = saleOf(c), P = partesOf8(c), n = typeof nomeCarro === 'function' ? nomeCarro(c) : {}, a = typeof anoCarro === 'function' ? anoCarro(c) : {}, X = partesEnvio(c, modo);
  const valor = modo === 'transf' ? c.cost : (s ? s.price : c.price), dataOp = modo === 'transf' ? c.entry : (s ? s.date : today());
  return {
    modo, carId: c.id, saleId: s?.id || null,
    titulo: `${c.plate} • ${c.name} — ${MODOS[modo === 'consig' ? 'nao' : modo].venda}: ${X.vend.name || '?'} → ${X.comp.name || '?'}`,
    veiculo: [['placa', 'Placa', c.plate], ['renavam', 'RENAVAM', P.renavam || c.ficha?.veic?.renavam || ''], ['chassi', 'Chassi', P.chassi || c.ficha?.veic?.chassi || ''], ['marca', 'Marca / modelo', [n.marca, n.modelo, n.versao].filter(Boolean).join(' ') || c.name], ['anofab', 'Ano fabricação', a.fab || ''], ['anomod', 'Ano modelo', a.mod || ''], ['cor', 'Cor', c.color || ''], ['km', 'Hodômetro (km)', c.km ? String(c.km) : ''], ['valor', modo === 'transf' ? 'Valor da compra' : 'Valor da venda', valor ? fmtMoneyIn(valor).replace(/^R\$\s*/, '') : ''], ['data', 'Data', brData8(dataOp)]],
    vendedor: linhasPessoa(X.vend), comprador: linhasPessoa(X.comp)
  };
}
const partesOf8 = c => partiesOf(c) || {};
window.dadosDaVenda = function (s) { const c = car(s.car); return dadosEnvio(c, modoDe(c) === 'transf' ? 'sim' : modoDe(c)); };

// preenche o formulário aberto no portal: separa os campos do vendedor (proprietário) e do comprador
window.scriptPreencher = function (d) {
  const obj = L => Object.fromEntries(L.map(([k, , v]) => [k, String(v || '')]));
  return `(() => {
    const V = ${JSON.stringify(obj(d.veiculo))}, P = { S: ${JSON.stringify(obj(d.vendedor))}, B: ${JSON.stringify(obj(d.comprador))} };
    const nm = t => String(t || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/\\./g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\\s+/g, ' ').trim();
    const visivel = el => el.offsetParent !== null && !el.disabled && !el.readOnly && !['hidden', 'password', 'checkbox', 'radio', 'file', 'submit', 'button', 'search'].includes(el.type);
    const campos = [...document.querySelectorAll('input, textarea, select')].filter(visivel);
    const rotulo = el => { const p = [];
      el.labels && [...el.labels].forEach(l => p.push(l.textContent));
      ['aria-label', 'name', 'id', 'title'].forEach(a => p.push(el.getAttribute(a) || ''));
      const lb = el.getAttribute('aria-labelledby'); if (lb) lb.split(' ').forEach(i => p.push(document.getElementById(i)?.textContent || ''));
      let pai = el.parentElement; for (let k = 0; k < 3 && pai && pai !== document.body && pai.querySelectorAll('input, textarea, select').length === 1; k++, pai = pai.parentElement) { const t = [...pai.childNodes].filter(n => n !== el && !(n.contains && n.contains(el))).map(n => n.textContent || '').join(' '); if (t.trim() && t.length < 80) { p.push(t); break; } }
      return nm(p.join(' ')); };
    // títulos de seção (Dados do comprador, Dados da ATPV-e, Vendedor...)
    const titulos = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,legend,[role=heading],[class*="title"],[class*="Title"],[class*="font-semibold"],[class*="font-bold"]')].filter(t => { const x = t.textContent.trim(); return x.length >= 3 && x.length <= 60 && !t.querySelector('input,select,textarea'); });
    const secao = el => { let s = ''; for (const t of titulos) if (t.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) s = nm(t.textContent); return s; };
    const vazio = el => { const v = String(el.value || '').trim(); return !v || /^(r\\$\\s*)?0+([.,]0+)?$/i.test(v) || v === el.placeholder; };
    const setar = (el, v) => {
      if (el.tagName === 'SELECT') { const a = nm(v); const op = [...el.options].find(o => nm(o.value) === a || nm(o.textContent) === a) || [...el.options].find(o => a && nm(o.textContent).includes(a)); if (!op) return false; el.value = op.value; }
      else { if (el.type === 'date') { const m = v.match(/^(\\d{2})\\/(\\d{2})\\/(\\d{4})$/); if (m) v = m[3] + '-' + m[2] + '-' + m[1]; } if (el.type === 'number') v = v.replace(/\\./g, '').replace(',', '.');
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); }
      ['input', 'change', 'blur'].forEach(t => el.dispatchEvent(new Event(t, { bubbles: true }))); return true; };
    const RV = [['placa', /placa/], ['renavam', /renavam/], ['chassi', /chassi/], ['km', /hodometr|quilometr|\\bkm\\b/], ['valor', /valor|preco/], ['anofab', /ano.{0,6}fab|fabricac/], ['anomod', /ano.{0,6}mod/], ['cor', /^cor\\b|\\bcor$/], ['marca', /marca|modelo/], ['data', /data.{0,10}(venda|compra|operac)/]];
    const RP = [['cpf', /cpf|cnpj|documento/], ['rg', /\\brg\\b|identidade|inscricao estadual/], ['nasc', /nasc/], ['email', /e ?mail/], ['tel', /telefone|celular|whats|fone/], ['cep', /\\bcep\\b/], ['end', /endereco|logradouro|\\brua\\b/], ['compl', /complement/], ['num', /^numero|\\bnumero\\b|^n[o°º]?$/], ['bairro', /bairro/], ['cidade', /cidade|municipio/], ['uf', /^uf$|\\buf\\b|^estado$/], ['nome', /nome|razao social/]];
    const temUF = campos.some(el => /^uf$|\\buf\\b/.test(rotulo(el)));
    const usados = new Set(), feitos = [];
    for (const el of campos) {
      if (el.tagName !== 'SELECT' && !vazio(el)) continue;
      const r = rotulo(el); if (!r) continue;
      if (/usuario|senha|login|pesquis|buscar/.test(r)) continue;
      const sec = secao(el);
      // de quem é o campo: pelo rótulo, depois pela seção
      const quem = /proprietario|vendedor|alienante|cedente/.test(r) ? 'S' : /comprador|adquirente|cessionario/.test(r) ? 'B' : /comprador|adquirente|cessionario/.test(sec) ? 'B' : /vendedor|proprietario|alienante|atpv|veiculo/.test(sec) ? 'S' : 'B';
      let feito = false;
      for (const [k, re] of RV) { if (!re.test(r) || usados.has('V' + k) || !V[k]) continue; if (k === 'marca' && /nome/.test(r)) continue; if (setar(el, V[k])) { usados.add('V' + k); feitos.push(k); } feito = true; break; }
      if (feito) continue;
      for (const [k, re] of RP) {
        if (!re.test(r)) continue;
        if (k === 'num' && /renavam|motor|chassi|contrato|telefone|celular|cpf|documento/.test(r)) continue;
        if (k === 'nome' && /mae|pai|fantasia|usuario/.test(r)) continue;
        const D = P[quem]; let val = D[k]; if (k === 'cidade' && !temUF && D.uf) val = D.cidade + ' / ' + D.uf;
        if (usados.has(quem + k) || !val) break;
        if (setar(el, val)) { usados.add(quem + k); feitos.push((quem === 'S' ? 'vendedor: ' : 'comprador: ') + k); }
        break;
      }
    }
    return feitos;
  })()`;
};
const NOMES_CAMPO = { placa: 'placa', renavam: 'RENAVAM', chassi: 'chassi', km: 'hodômetro', valor: 'valor', anofab: 'ano fab.', anomod: 'ano mod.', cor: 'cor', marca: 'marca/modelo', data: 'data', cpf: 'CPF/CNPJ', rg: 'RG', nasc: 'nascimento', email: 'e-mail', tel: 'telefone', cep: 'CEP', end: 'endereço', compl: 'complemento', num: 'número', bairro: 'bairro', cidade: 'município', uf: 'UF', nome: 'nome' };
window.preencherPortal = async function () {
  const wv = wvDe('despachante'); if (!wv || !ui.dadosDesp) return;
  try {
    const f = await wv.executeJavaScript(scriptPreencher(ui.dadosDesp));
    if (f.length) toast(`${f.length} campo(s) preenchido(s): ${f.map(x => x.replace(/(\w+)$/, k => NOMES_CAMPO[k] || k)).join(', ')}.`);
    else { alert('Nenhum campo vazio reconhecido nesta página do portal. Abra o formulário e tente de novo, ou copie os dados em "Ver dados".'); $('portal_despachante').querySelector('.vendabar')?.classList.add('aberta'); }
  } catch (e) { alert('Não foi possível preencher: ' + e.message); }
};
window.barraVenda = function () {
  const box = $('portal_despachante'); if (!box) return;
  box.querySelector('.vendabar')?.remove();
  const d = ui.dadosDesp; if (!d) return;
  const c = car(d.carId), api = despApi();
  const linha = ([k, l, v]) => v ? `<div><small>${l}</small><b>${esc(v)}</b><button type="button" class="secondary sm" title="Copiar" onclick="navigator.clipboard.writeText(${esc(JSON.stringify(String(v)))});toast('${esc(l)} copiado.')">⧉</button></div>` : '';
  const bar = document.createElement('div'); bar.className = 'vendabar';
  bar.innerHTML = `<div class="row" style="gap:8px;align-items:center"><span>📋 <b>Dados:</b> ${esc(d.titulo)}</span><span class="grow"></span>
    ${c && modoDe(c) !== 'consig' ? `<select title="Quem vende e quem compra" onchange="ui.dadosDesp=dadosEnvio(car(${d.carId}),this.value);barraVenda()" style="width:auto;margin:0">${[['sim', 'Loja → Cliente'], ['nao', 'Proprietário → Cliente'], ['transf', 'Proprietário → Loja (transferência)']].map(([k, t]) => `<option value="${k}" ${d.modo === k ? 'selected' : ''}>${t}</option>`).join('')}</select>` : ''}
    <button class="sm" onclick="preencherPortal()">✨ Preencher formulário aberto</button>${api.ativo ? `<button class="sm" onclick="despEnviarApi()">📤 Enviar por API</button>` : ''}<button class="secondary sm" onclick="this.closest('.vendabar').classList.toggle('aberta')">Ver dados ▾</button><button class="secondary sm" title="Fechar" onclick="ui.dadosDesp=null;barraVenda()">×</button></div>
    <div class="vdados"><div><h4>Veículo</h4>${d.veiculo.map(linha).join('')}</div><div><h4>Vendedor</h4>${d.vendedor.map(linha).join('')}</div><div><h4>Comprador</h4>${d.comprador.map(linha).join('')}</div></div>
    <small class="muted">Abra no portal o formulário e clique em "Preencher formulário aberto": os campos do proprietário/vendedor e do comprador são preenchidos separadamente. O que não for reconhecido pode ser copiado em "Ver dados".</small>`;
  box.querySelector('.debbar').after(bar);
  debAjustar();
};
function enviarDespachante(carId, modo) {
  const c = car(carId); if (!c) return;
  ui.dadosDesp = dadosEnvio(c, modo || modoDe(c));
  if ($('dlg')?.open) $('dlg').close();
  go(DESP);
  setTimeout(() => portalMontar(portalPorChave('despachante')).then(barraVenda), 50);
}
window.newProcessFromSale = function (id) {
  const s = data.sales.find(x => x.id === id); if (!s) return;
  const c = car(s.car), m = modoDe(c);
  enviarDespachante(s.car, m === 'nao' || m === 'consig' ? 'nao' : 'sim');
};

/* ---------- integração com API do despachante (preparada) ---------- */
const despApi = () => (data.settings.despApi ||= { ativo: false, url: '', token: '', cabecalho: 'Authorization', prefixo: 'Bearer ' });
function despPayload(d) {
  const o = L => Object.fromEntries(L.map(([k, , v]) => [k, v || '']));
  const ren = { nome: 'nome', cpf: 'cpf_cnpj', rg: 'rg_ie', nasc: 'nascimento', tel: 'telefone', email: 'email', cep: 'cep', end: 'endereco', num: 'numero', compl: 'complemento', bairro: 'bairro', cidade: 'municipio', uf: 'uf' };
  const pessoa = L => Object.fromEntries(L.map(([k, , v]) => [ren[k] || k, v || '']));
  const L = loja();
  return { origem: 'AutoX', versao: '4.9.0', tipo: { sim: 'venda_loja_para_cliente', nao: 'venda_proprietario_para_cliente', transf: 'transferencia_para_loja', consig: 'venda_proprietario_para_cliente' }[d.modo] || d.modo,
    loja: { razao_social: L.razao || data.settings.storeName, cnpj: L.cnpj || '' }, veiculo: o(d.veiculo), vendedor: pessoa(d.vendedor), comprador: pessoa(d.comprador), referencia: { veiculo_id: d.carId, venda_id: d.saleId } };
}
async function despEnviarApi(teste) {
  const A = despApi();
  if (!A.url) return can('config') ? despApiConfig() : alert('A integração por API ainda não foi configurada.');
  const corpo = teste ? { teste: true, origem: 'AutoX' } : despPayload(ui.dadosDesp);
  const h = A.token ? { [A.cabecalho || 'Authorization']: (A.prefixo || '') + A.token } : {};
  toast(teste ? 'Testando a conexão…' : 'Enviando ao despachante…');
  const r = await window.api.httpPost(A.url, corpo, h);
  if (teste) return alert(r.ok ? `Conexão OK (HTTP ${r.status}).` : `Falhou: ${r.error || 'HTTP ' + r.status}${r.text ? '\n' + String(r.text).slice(0, 300) : ''}`);
  const c = car(ui.dadosDesp.carId);
  if (c) { (c.despEnvios ||= []).push({ em: Date.now(), modo: ui.dadosDesp.modo, ok: r.ok, status: r.status, resposta: String(r.text || r.error || '').slice(0, 500) }); persist(); }
  if (r.ok) toast('Dados enviados ao despachante.'); else alert('O despachante não aceitou o envio: ' + (r.error || 'HTTP ' + r.status) + (r.text ? '\n' + String(r.text).slice(0, 300) : ''));
}
function despApiConfig() {
  if (!can('config')) return;
  const A = despApi(), ex = ui.dadosDesp ? despPayload(ui.dadosDesp) : despPayload({ modo: 'sim', carId: 0, saleId: 0, veiculo: [['placa', '', 'ABC1D23'], ['renavam', '', '01234567890'], ['chassi', '', '9BWZZZ377VT004251'], ['valor', '', '45.000,00']], vendedor: linhasPessoa(lojaParte()), comprador: linhasPessoa({ name: 'NOME DO CLIENTE', doc: '000.000.000-00' }) });
  modal('Integração com o despachante', `<p class="muted">Hoje o envio é feito pelo portal (formulário preenchido na tela). Quando o despachante oferecer uma API, informe aqui o endereço e a chave: aparece o botão <b>📤 Enviar por API</b>, que manda os dados direto, sem preencher o formulário.</p>
    <div class="g12"><label class="s12" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="ativo" style="width:auto;margin:0" ${A.ativo ? 'checked' : ''}> Ativar o envio por API</label>
    <label class="s12">Endereço (URL) para enviar os dados<input name="url" value="${esc(A.url)}" placeholder="https://api.despachante.com.br/processos"></label>
    <label class="s6">Chave / token<input name="token" value="${esc(A.token)}" autocomplete="off"></label><label class="s3">Cabeçalho<input name="cabecalho" value="${esc(A.cabecalho)}"></label><label class="s3">Prefixo<input name="prefixo" value="${esc(A.prefixo)}"></label></div>
    <p><button type="button" class="secondary sm" onclick="const f=this.closest('form');Object.assign(despApi(),{url:f.url.value.trim(),token:f.token.value.trim(),cabecalho:f.cabecalho.value.trim(),prefixo:f.prefixo.value});despEnviarApi(true)">Testar conexão</button></p>
    <details><summary>Ver o formato dos dados enviados (JSON) — para passar ao desenvolvedor do despachante</summary><pre class="jsonex">${esc(JSON.stringify(ex, null, 2))}</pre><button type="button" class="secondary sm" onclick="navigator.clipboard.writeText(this.previousElementSibling.textContent);toast('JSON copiado.')">Copiar JSON</button></details>`, (v, form) => {
    Object.assign(A, { ativo: form.ativo.checked, url: v.url.trim(), token: v.token.trim(), cabecalho: v.cabecalho.trim() || 'Authorization', prefixo: v.prefixo });
    if (A.ativo && !/^https:\/\//.test(A.url)) { alert('O endereço precisa começar com https://'); return false; }
    toast(A.ativo ? 'Envio por API ativado.' : 'Integração salva (envio por API desligado).');
    if (ui.dadosDesp) setTimeout(barraVenda, 50);
  }, { wide: true });
}
// botão de configuração da integração na barra do portal do Despachante
const _render38 = window.render;
window.render = function () {
  _render38();
  if (page === DESP && can('config')) setTimeout(() => {
    const bb = $('portal_despachante')?.querySelector('.debbar');
    if (bb && !bb.querySelector('.apibtn')) bb.insertAdjacentHTML('beforeend', `<button class="secondary sm apibtn" title="Integração por API" onclick="despApiConfig()">⚙ Integração${despApi().ativo ? ' (API ativa)' : ''}</button>`);
  }, 80);
};

(function () {
  const st = document.createElement('style');
  st.textContent = `.partesEdit{margin-top:6px;border:1px dashed var(--line);border-radius:12px;padding:8px 12px}
.partesEdit>summary{cursor:pointer;font-weight:600;font-size:13.5px;opacity:.8;padding:4px 0}
.partesEdit[open]>summary{margin-bottom:10px}
.vendabar .vdados{grid-template-columns:1fr 1fr 1fr!important}
.jsonex{max-height:260px;overflow:auto;background:#0f172a;color:#e2e8f0;padding:10px;border-radius:8px;font-size:12px}`;
  document.head.appendChild(st);
})();

// Nota Fiscal: destinatário é sempre o comprador da venda; descrição do veículo no formato novo
window.nfDados = function (s) {
  const c = car(s.car), d = dadosEnvio(c, 'sim'), V = Object.fromEntries(d.veiculo.map(([k, , v]) => [k, v])), P = Object.fromEntries(linhasPessoa(compradorDe(c)).map(([k, , v]) => [k, v]));
  const B = { nome: P.nome, cpf_cnpj: P.cpf, cep: P.cep, endereco: P.end, numero: P.num, complemento: P.compl, bairro: P.bairro, cidade: P.cidade, uf: P.uf, telefone: P.tel, email: P.email };
  const desc = ['VEICULO USADO', V.marca, V.anofab && V.anomod ? `${V.anofab}/${V.anomod}` : V.anomod, V.cor ? 'COR ' + V.cor : '', 'PLACA ' + V.placa, V.chassi ? 'CHASSI ' + V.chassi : '', V.renavam ? 'RENAVAM ' + V.renavam : '', V.km ? 'KM ' + V.km : ''].filter(Boolean).join(' ').toUpperCase();
  return { V, B, desc };
};
