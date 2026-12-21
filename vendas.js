/* ===== Venda: comprador pelo CPF (com cadastro na mesma janela), várias formas de pagamento e promissórias ===== */
const FORMAS = ['Dinheiro', 'PIX', 'Transferência / TED', 'Cartão de débito', 'Cartão de crédito', 'Financiamento', 'Promissória', 'Troca (veículo na troca)', 'Cheque', 'Boleto', 'Consórcio', 'Outro'];
const FORMA_AGORA = new Set(['Dinheiro', 'PIX', 'Transferência / TED', 'Cartão de débito', 'Cartão de crédito', 'Troca (veículo na troca)']);
const DET_PH = { 'Financiamento': 'Banco / financeira', 'Cartão de crédito': 'Bandeira e nº de vezes', 'Troca (veículo na troca)': 'Veículo recebido (modelo e placa)', 'Cheque': 'Banco e nº dos cheques', 'Boleto': 'Vencimento / observação', 'Consórcio': 'Administradora / cota' };
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const r2 = x => Math.round(x * 100) / 100;
const diasAte = iso => Math.round((new Date(iso + 'T12:00') - new Date(today() + 'T12:00')) / 864e5);
function somaDias(iso, d) { const t = new Date(iso + 'T12:00'); t.setDate(t.getDate() + d); return t.toISOString().slice(0, 10); }
function somaMeses(iso, k) { const [y, m, d] = iso.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1 + k, 1)); const ult = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(d, ult)); return t.toISOString().slice(0, 10); }
function dataExtenso(iso) { const [y, m, d] = iso.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${y}`; }
function gerarParcelas(total, n, primeiro, intervalo) {
  const v = Math.floor(total / n * 100) / 100;
  return Array.from({ length: n }, (_, i) => ({ n: i + 1, venc: intervalo === 'Mensal' ? somaMeses(primeiro, i) : somaDias(primeiro, i * (intervalo === 'Quinzenal' ? 15 : 7)), valor: i === n - 1 ? r2(total - v * (n - 1)) : v, pago: 0, pagoEm: '' }));
}

function linhaPagto(l = {}, dataVenda = today()) {
  const f = l.forma || 'PIX';
  const opt = (arr, v) => arr.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('');
  return `<div class="vpline" data-forma="${esc(f)}">
   <div class="vprow"><select class="vp-forma" title="Forma de pagamento">${FORMAS.map(x => `<option ${x === f ? 'selected' : ''}>${x}</option>`).join('')}</select>
    <input class="vp-valor" ${MONA} value="${esc(fmtMoneyIn(l.valor || 0))}" title="Valor desta forma">
    <label class="vp-chk"><input type="checkbox" class="vp-agora" ${(l.agora ?? FORMA_AGORA.has(f)) ? 'checked' : ''}> Recebido na venda</label>
    <input class="vp-det" placeholder="${esc(DET_PH[f] || 'Detalhes (opcional)')}" value="${esc(l.det || '')}">
    <button type="button" class="secondary sm vp-del" title="Remover esta forma">×</button></div>
   <div class="vp-prom"><div class="vprow">
    <label>Nº de parcelas<input type="number" class="vp-n" min="1" max="120" value="${l.n || 10}"></label>
    <label>1º vencimento<input type="date" class="vp-1" value="${l.primeiro || somaMeses(dataVenda, 1)}"></label>
    <label>Intervalo<select class="vp-int">${opt([['Mensal', 'Mensal'], ['Quinzenal', 'Quinzenal'], ['Semanal', 'Semanal']], l.intervalo || 'Mensal')}</select></label>
    <label>Lembrete<select class="vp-lemb">${opt([[1, '1 dia antes'], [3, '3 dias antes'], [5, '5 dias antes'], [7, '7 dias antes']], l.lembrete || 3)}</select></label></div>
    <div class="vp-tab"></div></div></div>`;
}
function vpRegerar(el) {
  const valor = num(el.querySelector('.vp-valor').value) || 0, n = Math.max(1, Math.min(120, +el.querySelector('.vp-n').value || 1)), p1 = el.querySelector('.vp-1').value || somaMeses(today(), 1);
  el._parc = valor > 0 ? gerarParcelas(valor, n, p1, el.querySelector('.vp-int').value) : [];
  vpTabela(el);
}
function vpTabela(el) {
  const P = el._parc || [], tot = r2(sum(P, q => q.valor)), valor = num(el.querySelector('.vp-valor').value) || 0;
  el.querySelector('.vp-tab').innerHTML = P.length ? `<table class="vp-parc"><thead><tr><th>Parcela</th><th>Vencimento</th><th class="r">Valor</th></tr></thead><tbody>${P.map((q, i) => `<tr><td>${q.n}/${P.length}</td><td><input type="date" class="vp-pv" data-i="${i}" value="${q.venc}"></td><td class="r"><input class="vp-pval" data-i="${i}" ${MONA} value="${esc(fmtMoneyIn(q.valor))}"></td></tr>`).join('')}</tbody></table>
   <small class="${Math.abs(tot - valor) > 0.009 ? 'red' : 'muted'}">Soma das parcelas: ${money(tot)}${Math.abs(tot - valor) > 0.009 ? ` — diferente do valor em promissória (${money(valor)})` : ''}</small>` : '<small class="muted">Informe o valor em promissória para gerar as parcelas.</small>';
}
function lerPagtos(form) {
  return [...form.querySelectorAll('.vpline')].map(el => {
    const forma = el.querySelector('.vp-forma').value, valor = r2(num(el.querySelector('.vp-valor').value) || 0);
    const p = { forma, valor, agora: forma !== 'Promissória' && el.querySelector('.vp-agora').checked, det: el.querySelector('.vp-det').value.trim() };
    if (forma === 'Promissória') Object.assign(p, { intervalo: el.querySelector('.vp-int').value, lembrete: +el.querySelector('.vp-lemb').value || 3, parcelas: (el._parc || []).map(q => ({ ...q })) });
    return p;
  }).filter(p => p.valor > 0);
}
const resumoPagto = pays => pays.map(p => p.forma === 'Promissória' && p.parcelas?.length ? `Promissória ${p.parcelas.length}x ${money(p.parcelas[0].valor)}` : `${p.forma} ${money(p.valor)}`).join(' + ');

// lupa do comprador: busca pelo CPF/CNPJ (ou pelo nome) e preenche os campos
function vendaPreencherCliente(form, rec) {
  const c = cliParaForm(rec);
  form.querySelectorAll('[name^="c_"]').forEach(el => { const k = el.name.slice(2); if (k === 'doc') { el.value = c.doc || el.value; return; } el.value = c[k] ?? ''; });
  form.dataset.cli = rec.id;
  vbMsg(`✓ Cliente cadastrado: <b>${esc(rec.name)}</b> — dados preenchidos. O que você alterar aqui atualiza o cadastro.`, 'green');
}
function vbMsg(html, cls = 'muted') { const m = $('vbMsg'); if (m) { m.innerHTML = html; m.className = 'vbmsg ' + cls; return; } const t = document.createElement('div'); t.innerHTML = html; if (t.querySelector('button')) { const box = document.querySelector('#dlg [name=c_doc]')?.closest('label')?.querySelector('.docmsg'); if (box) { box.innerHTML = html; return; } } toast(t.textContent.replace(/\s+/g, ' ').trim()); }
function vendaBuscarCliente(form, silencioso) {
  const q = form.c_doc.value.trim();
  if (!q) { if (!silencioso) vbMsg('Digite o CPF/CNPJ (ou parte do nome) e clique na lupa.'); return; }
  if (/\d{5}/.test(onlyDigits(q)) || /^\d/.test(q)) {
    if (validDoc(q)) form.c_doc.value = fmtDoc(q);
    const rec = clientByDoc(q);
    if (rec) { if (silencioso && +form.dataset.cli === rec.id) return; vendaPreencherCliente(form, rec); return; }
    form.dataset.cli = '';
    vbMsg(validDoc(q) ? 'Cliente <b>não cadastrado</b>: preencha os dados abaixo — ele será cadastrado ao salvar a venda.' : '⚠ CPF/CNPJ inválido. Confira o número.', validDoc(q) ? 'amber' : 'red');
    return;
  }
  if (silencioso) return;
  const achados = data.clients.filter(c => norm(c.name).includes(norm(q))).slice(0, 8);
  if (achados.length === 1) { vendaPreencherCliente(form, achados[0]); return; }
  if (!achados.length) { vbMsg('Nenhum cliente com esse nome. Digite o CPF/CNPJ para cadastrar.', 'amber'); return; }
  vbMsg('Escolha o cliente: ' + achados.map(c => `<button type="button" class="secondary sm" onclick="vendaPreencherCliente(this.form,data.clients.find(x=>x.id===${c.id}))">${esc(c.name)}${c.doc ? ' • ' + esc(c.doc) : ''}</button>`).join(' '));
}

window.newSale = function (carId) {
  const stock = stockCars(); if (!stock.length) { alert('Não há veículos em estoque.'); return; }
  const c0 = car(carId) && car(carId).status !== 'Vendido' ? car(carId) : stock[0];
  const vend = me.perfil === 'vendedor' ? `<label class="s3">Vendedor<input name="seller" value="${esc(me.nome)}" readonly></label>`
    : sellers().length ? evF('seller', 'Vendedor', sellers().includes(me.nome) ? me.nome : sellers()[0], 3, { sel: sellers() })
      : `<label class="s3">Vendedor<input name="seller" placeholder="Cadastre vendedores em Configurações"></label>`;
  const body = `<div class="vcard vc-azul"><h4>🚗 Veículo</h4><div class="g12">
    ${evF('car', 'Veículo', c0.id, 6, { sel: stock.map(c => [c.id, c.name + ' • ' + c.plate]) })}${vend}${evF('date', 'Data da venda', today(), 3, { type: 'date' })}</div></div>
   <div class="vcard vc-verde"><h4>👤 Comprador</h4>
    ${cliCampos({}, { lupa: true })}</div>
   <div class="vcard vc-ambar"><h4>💳 Valores e pagamento</h4><div class="g12">
    ${evF('price', 'Valor negociado', c0.price, 4, { money: true })}${can('custos') ? evF('commission', 'Comissão do vendedor', 0, 4, { money: true }) : '<input type="hidden" name="commission" value="0">'}</div>
    <h5 class="vp-tit">Formas de pagamento</h5><div id="vpLinhas">${linhaPagto({ forma: 'PIX', valor: c0.price })}</div>
    <button type="button" class="secondary sm" id="vpAdd">+ Adicionar forma de pagamento</button>
    <div id="vpResumo" class="vp-resumo"></div></div>
   <div class="vcard vc-roxo" id="saleCard"><h4>📊 Resultado da venda</h4><div id="saleOut"></div></div>`;
  const d = modal('Registrar venda', body, (v, form) => {
    const c = car(v.car); if (!c || c.status === 'Vendido') return false;
    const price = r2(+v.price || 0); if (price <= 0) { alert('Informe o valor negociado.'); return false; }
    if (!(v.c_name || '').trim()) { alert('Informe o comprador: digite o CPF/CNPJ e clique na lupa, ou preencha o nome.'); form.c_doc.focus(); return false; }
    if ((v.c_doc || '').trim() && !validDoc(v.c_doc) && !confirm('CPF/CNPJ do comprador inválido. Registrar mesmo assim?')) return false;
    const pays = lerPagtos(form), tot = r2(sum(pays, p => p.valor));
    if (!pays.length) { alert('Informe ao menos uma forma de pagamento.'); return false; }
    if (Math.abs(tot - price) > 0.009) { alert(`A soma das formas de pagamento (${money(tot)}) precisa ser igual ao valor negociado (${money(price)}).`); return false; }
    for (const p of pays.filter(p => p.forma === 'Promissória')) {
      if (!p.parcelas.length || p.parcelas.some(q => !q.venc || !(q.valor > 0))) { alert('Confira as parcelas da promissória: todas precisam de vencimento e valor.'); return false; }
      if (Math.abs(r2(sum(p.parcelas, q => q.valor)) - p.valor) > 0.009) { alert(`A soma das parcelas da promissória precisa ser ${money(p.valor)}.`); return false; }
    }
    // comprador: atualiza o cadastro existente ou cadastra
    let rec = form.dataset.cli ? data.clients.find(x => x.id === +form.dataset.cli) : null;
    if (!rec && (v.c_doc || '').trim()) rec = clientByDoc(v.c_doc);
    const novo = !rec; rec = cliGravar(v, rec);
    const received = r2(sum(pays.filter(p => p.agora), p => p.valor));
    data.sales.push({ id: uid(), car: c.id, client: rec.id, customer: rec.name, seller: v.seller || '', sellerUserId: (NET.equipe || []).find(u => u.nome === v.seller)?.id || null, pay: resumoPagto(pays), pays, price, received, commission: +v.commission || 0, date: v.date, previousStatus: c.status, payments: received ? [{ date: v.date, value: received, desc: 'Na venda' }] : [] });
    c.status = 'Vendido';
    const P = partiesOf(c); P.buyer = Object.fromEntries(PARTY_F.map(([k]) => [k, rec[k] || ''])); c.parties = P;
    const np = sum(pays, p => (p.parcelas || []).length);
    toast(`Venda registrada${novo ? ' e cliente cadastrado' : ''}.${np ? ` ${np} promissória(s) no controle de Promissórias.` : ''}`);
  }, { wide: true, after: () => { const s = data.sales[data.sales.length - 1]; if (s) carDetail(s.car); } });
  d.classList.add('aval', 'vendadlg');
  const f = d.querySelector('form'); f.noValidate = true;
  const linhas = () => [...f.querySelectorAll('.vpline')];
  let mexeuValores = false;
  const resumo = () => {
    const price = num(f.price.value) || 0, pays = lerPagtos(f), tot = r2(sum(pays, p => p.valor)), agora = r2(sum(pays.filter(p => p.agora), p => p.valor)), falta = r2(price - tot);
    $('vpResumo').innerHTML = `<span>Total das formas: <b>${money(tot)}</b> de ${money(price)}</span>${Math.abs(falta) > 0.009 ? `<span class="${falta > 0 ? 'amber' : 'red'}"><b>${falta > 0 ? 'Falta distribuir ' + money(falta) : 'Passou ' + money(-falta)}</b></span>` : '<span class="green"><b>✓ Fechado</b></span>'}<span>Recebido na venda: <b class="green">${money(agora)}</b></span><span>A receber depois: <b>${money(r2(tot - agora))}</b></span>`;
    linhas().forEach(el => el.querySelector('.vp-del').style.visibility = linhas().length > 1 ? '' : 'hidden');
  };
  const calc = () => {
    if (!$('saleOut') || !f.isConnected) return;
    resumo();
    if (!can('custos')) { $('saleCard').style.display = 'none'; return; }
    const c = car(f.car.value), s = { price: num(f.price.value) || 0, commission: num(f.commission.value) || 0 };
    $('saleOut').innerHTML = c ? resultCalc(c, s.price ? { ...s, seller: f.seller.value } : null) : '';
  };
  const ajustarUnica = () => { const L = linhas(); if (L.length === 1 && !mexeuValores) { L[0].querySelector('.vp-valor').value = fmtMoneyIn(num(f.price.value) || 0); if (L[0].dataset.forma === 'Promissória') vpRegerar(L[0]); } };
  f.car.onchange = e => { f.price.value = fmtMoneyIn(car(e.target.value).price); ajustarUnica(); calc(); };
  $('vpAdd').onclick = () => {
    const price = num(f.price.value) || 0, falta = Math.max(0, r2(price - sum(lerPagtos(f), p => p.valor)));
    $('vpLinhas').insertAdjacentHTML('beforeend', linhaPagto({ forma: linhas().length ? 'Promissória' : 'PIX', valor: falta }, f.date.value || today()));
    const el = linhas().at(-1); if (el.dataset.forma === 'Promissória') vpRegerar(el);
    mexeuValores = true; calc();
  };
  f.addEventListener('click', e => { if (e.target.classList.contains('vp-del')) { e.target.closest('.vpline').remove(); calc(); } });
  f.addEventListener('change', e => {
    const el = e.target.closest('.vpline'); if (!el) return;
    if (e.target.classList.contains('vp-forma')) {
      const fo = e.target.value; el.dataset.forma = fo;
      el.querySelector('.vp-agora').checked = FORMA_AGORA.has(fo);
      el.querySelector('.vp-det').placeholder = DET_PH[fo] || 'Detalhes (opcional)';
      if (fo === 'Promissória') vpRegerar(el);
    } else if (e.target.matches('.vp-n, .vp-1, .vp-int') || (e.target.classList.contains('vp-valor') && el.dataset.forma === 'Promissória')) vpRegerar(el);
    else if (e.target.classList.contains('vp-pv')) el._parc[+e.target.dataset.i].venc = e.target.value;
    else if (e.target.classList.contains('vp-pval')) { el._parc[+e.target.dataset.i].valor = r2(num(e.target.value) || 0); vpTabela(el); }
    calc();
  });
  f.addEventListener('input', e => {
    if (e.target.classList.contains('vp-valor')) mexeuValores = true;
    if (e.target.name === 'price') ajustarUnica();
    calc();
  });
  f.addEventListener('focusout', () => setTimeout(calc, 0));
  if (typeof waAprimorar === 'function') waAprimorar(d);
  calc(); setTimeout(() => f.c_name.focus(), 30);
};

// contrato: descreve as formas de pagamento da venda
window.autoPay = (function (orig) {
  return function (c, kind) {
    const s = kind !== 'compra' && saleOf(c);
    if (!s || !s.pays?.length) return orig(c, kind);
    return s.pays.map(p => {
      const v = `${money(p.valor)} (${extenso(p.valor)})`;
      if (p.forma === 'Promissória') { const P = p.parcelas || []; return `${v} em ${P.length} nota(s) promissória(s) de ${money(P[0]?.valor || 0)}${P.length > 1 ? ` cada${P.some(q => q.valor !== P[0].valor) ? ' (última ajustada)' : ''}` : ''}, com vencimento${P.length > 1 ? `s de ${fdate(P[0].venc)} a ${fdate(P.at(-1).venc)}` : ` em ${fdate(P[0]?.venc || today())}`}`; }
      if (p.forma === 'Financiamento') return `${v} por meio de financiamento contratado pelo COMPRADOR${p.det ? ' junto a ' + p.det : ''}`;
      if (p.forma.startsWith('Troca')) return `${v} mediante a entrega de veículo usado${p.det ? ' (' + p.det + ')' : ''}, recebido como parte do pagamento`;
      return `${v} em ${p.forma.toLowerCase()}${p.det ? ' (' + p.det + ')' : ''}${p.agora ? ', pagos nesta data' : ''}`;
    }).join('; ');
  };
})(window.autoPay);

/* ===== Promissórias: controle das parcelas, lembretes e cobrança ===== */
groups['GESTÃO DA LOJA'].splice(groups['GESTÃO DA LOJA'].findIndex(g => g[0] === 'Vendas') + 1, 0, ['Promissórias', '✎']);
TAGC.ok.push('Paga'); TAGC.bad.push('Vencida'); TAGC.warn.push('Vence hoje', 'Vence em breve');
function todasParcelas() {
  const L = [];
  data.sales.forEach(s => (s.pays || []).forEach((p, pi) => (p.parcelas || []).forEach((q, qi) => L.push({ s, p, pi, q, qi, tot: p.parcelas.length }))));
  return L;
}
function situacaoParc(x) { if (x.q.pago) return 'Paga'; const d = diasAte(x.q.venc); return d < 0 ? 'Vencida' : d === 0 ? 'Vence hoje' : d <= (x.p.lembrete || 3) ? 'Vence em breve' : 'A vencer'; }
function compradorDaVenda(s) { const cl = data.clients.find(x => x.id === s.client); const b = partiesOf(car(s.car) || {})?.buyer || {}; return { name: cl?.name || b.name || s.customer, phone: cl?.phone || b.phone || '', doc: cl?.doc || b.doc || '', ...(cl ? {} : b), ...(cl || {}) }; }
function avisosProm() {
  const L = todasParcelas().filter(x => !x.q.pago), venc = L.filter(x => diasAte(x.q.venc) < 0), prox = L.filter(x => { const d = diasAte(x.q.venc); return d >= 0 && d <= (x.p.lembrete || 3); });
  return { venc, prox, vVal: sum(venc, x => x.q.valor), pVal: sum(prox, x => x.q.valor) };
}
function vProm() {
  const L = todasParcelas(), F = ui.promF || 'abertas', q = norm(ui.promQ || '');
  const abertas = L.filter(x => !x.q.pago), A = avisosProm(), sete = abertas.filter(x => { const d = diasAte(x.q.venc); return d >= 0 && d <= 7; }), pagas = L.filter(x => x.q.pago);
  const filtros = { abertas: ['Em aberto', abertas], vencidas: ['Vencidas', A.venc], sete: ['Vencem em 7 dias', sete], pagas: ['Recebidas', pagas], todas: ['Todas', L] };
  let lista = filtros[F]?.[1] || abertas;
  if (q) lista = lista.filter(x => norm([x.s.customer, car(x.s.car)?.name, car(x.s.car)?.plate].join(' ')).includes(q));
  lista = [...lista].sort((a, b) => F === 'pagas' ? String(b.q.pagoEm).localeCompare(a.q.pagoEm) : a.q.venc.localeCompare(b.q.venc));
  const card = (cls, k, v, n, f) => `<div class="tile ptile ${cls}${F === f ? ' sel' : ''}" onclick="ui.promF='${f}';render()"><small>${k}</small><strong>${v}</strong><small>${n}</small></div>`;
  const rows = lista.map(x => {
    const c = car(x.s.car), st = situacaoParc(x), B = compradorDaVenda(x.s), d = diasAte(x.q.venc);
    return [`<b>${fdate(x.q.venc)}</b><br><small class="muted">${x.q.pago ? 'paga em ' + fdate(x.q.pagoEm) : d < 0 ? `há ${-d} dia(s)` : d === 0 ? 'hoje' : `em ${d} dia(s)`}</small>`,
      `${esc(B.name)}${B.phone ? `<br><small>${esc(B.phone)}</small>` : ''}`,
      `<a href="#" class="carlink" onclick="carDetail(${x.s.car});return false">${esc(c?.name || '—')}</a><br><small>${esc(c?.plate || '')}</small>`,
      `${x.q.n}/${x.tot}`, `<b>${money(x.q.valor)}</b>${x.q.juros ? `<br><small>+ ${money(x.q.juros)} juros/multa</small>` : ''}`, tag(st),
      x.q.pago ? `${can('excluir') ? `<button class="secondary sm" onclick="estornarParcela(${x.s.id},${x.pi},${x.qi})">Desfazer</button> ` : ''}<button class="secondary sm" onclick="imprimirPromissorias(${x.s.id},${x.pi})">🖨</button>`
        : `<button class="sm" onclick="receberParcela(${x.s.id},${x.pi},${x.qi})">Receber</button> <button class="secondary sm wacobrar" title="Cobrar / lembrar pelo WhatsApp" onclick="cobrarParcela(${x.s.id},${x.pi},${x.qi})">WhatsApp</button> <button class="secondary sm" title="Imprimir as promissórias desta venda" onclick="imprimirPromissorias(${x.s.id},${x.pi})">🖨</button>`];
  });
  return `<div class="row"><p class="muted">Parcelas das vendas com nota promissória: vencimentos, lembretes, cobrança pelo WhatsApp e recebimento. As parcelas são geradas ao registrar a venda com a forma "Promissória".</p><button onclick="newSale()">+ Registrar venda</button></div>
   <div class="cards">${card('pc-azul', 'Em aberto', money(sum(abertas, x => x.q.valor)), abertas.length + ' parcela(s)', 'abertas')}${card('pc-verm', 'Vencidas', money(A.vVal), A.venc.length + ' parcela(s)', 'vencidas')}${card('pc-ambar', 'Vencem em 7 dias', money(sum(sete, x => x.q.valor)), sete.length + ' parcela(s)', 'sete')}${card('pc-verde', 'Recebidas', money(sum(pagas, x => x.q.valor)), pagas.length + ' parcela(s)', 'pagas')}</div>
   <div class="panel"><div class="row" style="margin-bottom:10px"><div class="chips">${Object.entries(filtros).map(([k, [t]]) => `<button class="${F === k ? '' : 'secondary'} sm" onclick="ui.promF='${k}';render()">${t}</button>`).join(' ')}</div><input class="promq" placeholder="Buscar cliente, veículo ou placa" value="${esc(ui.promQ || '')}" onchange="ui.promQ=this.value;render()" onkeydown="if(event.key==='Enter'){ui.promQ=this.value;render()}"></div>
   ${table(['Vencimento', 'Cliente', 'Veículo', 'Parcela', 'Valor', 'Situação', 'Ações'], rows, [4])}</div>`;
}
function parcelaDe(sid, pi, qi) { const s = data.sales.find(x => x.id === sid), p = s?.pays?.[pi], q = p?.parcelas?.[qi]; return { s, p, q }; }
function receberParcela(sid, pi, qi) {
  const { s, p, q } = parcelaDe(sid, pi, qi); if (!q || q.pago) return;
  const d = diasAte(q.venc);
  modal('Receber promissória', `<p class="muted">${esc(s.customer)} • ${esc(car(s.car)?.name || '')} • parcela ${q.n}/${p.parcelas.length} • vencimento ${fdate(q.venc)}${d < 0 ? ` <b class="red">(vencida há ${-d} dia(s))</b>` : ''}</p>
   <div class="grid2"><label>Valor da parcela<input value="${esc(money(q.valor))}" readonly></label>${input('juros', 'Juros / multa recebidos', 0, 'money', 'optional')}${input('date', 'Data do recebimento', today(), 'date')}</div>`, v => {
    q.pago = 1; q.pagoEm = v.date; q.juros = r2(+v.juros || 0);
    s.received = r2(s.received + q.valor);
    (s.payments ||= []).push({ date: v.date, value: q.valor, desc: `Promissória ${q.n}/${p.parcelas.length}`, juros: q.juros || 0 });
    toast(`Parcela ${q.n}/${p.parcelas.length} recebida.`);
  });
}
function estornarParcela(sid, pi, qi) {
  const { s, p, q } = parcelaDe(sid, pi, qi); if (!q || !q.pago) return;
  if (!confirm(`Desfazer o recebimento da parcela ${q.n}/${p.parcelas.length} (${money(q.valor)})?`)) return;
  const desc = `Promissória ${q.n}/${p.parcelas.length}`, i = (s.payments || []).findIndex(x => x.desc === desc);
  if (i >= 0) s.payments.splice(i, 1);
  s.received = r2(Math.max(0, s.received - q.valor)); q.pago = 0; q.pagoEm = ''; q.juros = 0;
  persist(); toast('Recebimento desfeito.');
}
function cobrarParcela(sid, pi, qi) {
  const { s, p, q } = parcelaDe(sid, pi, qi); if (!q) return;
  const B = compradorDaVenda(s), d = diasAte(q.venc), c = car(s.car);
  if (!B.phone) return alert('O comprador não tem celular/WhatsApp cadastrado. Atualize o cadastro em Clientes.');
  const nome = String(B.name || '').split(' ')[0];
  const txt = `Olá, ${nome}! Aqui é da ${data.settings.storeName}. ${d < 0 ? 'Consta em aberto' : 'Passando para lembrar'} a parcela ${q.n}/${p.parcelas.length} da nota promissória referente ao veículo ${c?.name || ''}${c?.plate ? ' (' + c.plate + ')' : ''}, no valor de ${money(q.valor)}, ${d < 0 ? 'vencida em' : d === 0 ? 'com vencimento hoje,' : 'com vencimento em'} ${fdate(q.venc)}. Qualquer dúvida, estamos à disposição.`;
  abrirWhatsApp(B.phone, txt);
}
function imprimirPromissorias(sid, pi) {
  const s = data.sales.find(x => x.id === sid), p = s?.pays?.[pi]; if (!p?.parcelas?.length) return;
  const L = storeParty(), B = compradorDaVenda(s), c = car(s.car), praca = cityLabel() || L.city || '';
  const end = [B.address, B.number, B.complement, B.district, B.city].filter(Boolean).join(', ');
  const notas = p.parcelas.map(q => `<div class="np"><div class="nph"><b>NOTA PROMISSÓRIA Nº ${q.n}/${p.parcelas.length}</b><span>Vencimento: <b>${fdate(q.venc)}</b></span><span class="npv">${money(q.valor)}</span></div>
    <p>No dia <b>${dataExtenso(q.venc)}</b> pagarei por esta única via de <b>NOTA PROMISSÓRIA</b> a <b>${esc(L.name || '')}</b>${L.doc ? `, CPF/CNPJ <b>${esc(L.doc)}</b>` : ''}, ou à sua ordem, a quantia de <b>${money(q.valor)} (${esc(extenso(q.valor))})</b> em moeda corrente deste país.</p>
    <p>Pagável em: <b>${esc(praca)}</b>. Referente à compra do veículo ${esc(c?.name || '')}${c?.plate ? ', placa ' + esc(c.plate) : ''}.</p>
    <p>Emitente: <b>${esc(B.name || '')}</b>${B.doc ? ` — CPF/CNPJ <b>${esc(B.doc)}</b>` : ''}<br>Endereço: ${esc(end || '____________________________________________')}</p>
    <p>${esc(praca)}, ${dataExtenso(s.date)}.</p><div class="sig"><div>Assinatura do emitente</div></div></div>`).join('');
  printDoc('Notas promissórias • ' + (B.name || ''), `<style>.np{border:2px solid #111;border-radius:6px;padding:14px 18px;margin:0 0 22px;page-break-inside:avoid;font-size:13.5px;line-height:1.6}.nph{display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid #111;padding-bottom:6px;margin-bottom:8px}.npv{font-size:18px;font-weight:700;border:1px solid #111;padding:2px 10px}.np .sig{margin-top:34px}.np:nth-of-type(2n){page-break-after:always}</style>${notas}`);
}
// "Receber" na lista de vendas: se a venda tem promissórias em aberto, recebe por parcela
const _receberVenda = window.receive;
window.receive = function (id) {
  const s = data.sales.find(x => x.id === id); if (!s) return;
  const abertas = todasParcelas().filter(x => x.s.id === id && !x.q.pago);
  if (!abertas.length) return _receberVenda(id);
  const resto = r2(s.price - s.received - sum(abertas, x => x.q.valor));
  modal('Recebimentos • ' + esc(s.customer), `<p class="muted">${esc(car(s.car)?.name || '')} • saldo ${money(s.price - s.received)}</p>
   ${table(['Parcela', 'Vencimento', 'Valor', 'Situação', ''], abertas.map(x => [`${x.q.n}/${x.tot}`, fdate(x.q.venc), money(x.q.valor), tag(situacaoParc(x)), `<button class="sm" onclick="receberParcela(${id},${x.pi},${x.qi})">Receber</button>`]), [2])}
   ${resto > 0.009 ? `<p>Outras formas a receber: <b>${money(resto)}</b> <button class="secondary sm" onclick="_receberVenda(${id})">Registrar recebimento</button></p>` : ''}`);
};

// menu, alerta no Dashboard e contador no menu
const _renderProm = window.render;
window.render = function () {
  _renderProm();
  if (!me) return;
  if (page === 'Promissórias') $('content').innerHTML = bannerLic() + vProm();
  if (!podePagina('Promissórias')) return;
  const A = avisosProm(), n = A.venc.length + A.prox.length;
  document.querySelectorAll('#nav button').forEach(b => { if (b.textContent.includes('Promissórias') && n) { b.querySelector('.badge')?.remove(); b.insertAdjacentHTML('beforeend', `<span class="badge${A.venc.length ? ' bad' : ''}">${n}</span>`); } });
  if (page === 'Dashboard' && n) $('content').insertAdjacentHTML('afterbegin', `<div class="promalert ${A.venc.length ? 'bad' : ''}"><span>🔔 <b>Promissórias:</b> ${A.venc.length ? `${A.venc.length} vencida(s) (${money(A.vVal)})` : ''}${A.venc.length && A.prox.length ? ' • ' : ''}${A.prox.length ? `${A.prox.length} vencendo nos próximos dias (${money(A.pVal)})` : ''}</span><button class="sm" onclick="ui.promF='${A.venc.length ? 'vencidas' : 'sete'}';go('Promissórias')">Ver promissórias</button></div>`);
};
// lembrete na área de trabalho, uma vez por dia
setInterval(() => {
  try {
    if (typeof booted === 'undefined' || !booted || !me || !podePagina('Promissórias')) return;
    const k = 'ax-prom-aviso', hoje = today(); if (localStorage.getItem(k) === hoje) return;
    const A = avisosProm(); localStorage.setItem(k, hoje);
    if (!A.venc.length && !A.prox.length) return;
    const txt = [A.venc.length ? `${A.venc.length} vencida(s): ${money(A.vVal)}` : '', A.prox.length ? `${A.prox.length} vencendo: ${money(A.pVal)}` : ''].filter(Boolean).join(' • ');
    toast('Promissórias — ' + txt);
    const n = new Notification('AutoX • Promissórias', { body: txt }); n.onclick = () => { window.focus(); ui.promF = A.venc.length ? 'vencidas' : 'sete'; go('Promissórias'); };
  } catch { }
}, 15000);

(function () {
  const st = document.createElement('style');
  st.textContent = `.vcard{--c:#64748b;border:1px solid color-mix(in srgb,var(--c) 30%,var(--line));border-left:5px solid var(--c);border-radius:12px;padding:12px 16px 14px;margin:0 0 14px;background:color-mix(in srgb,var(--c) 6%,var(--panel))}
.vcard>h4{margin:0 0 8px;color:var(--c);font-size:12.5px;letter-spacing:.06em;text-transform:uppercase}
.vc-azul{--c:#0d9488}.vc-verde{--c:#059669}.vc-ambar{--c:#d97706}.vc-roxo{--c:#7c3aed}
.vcard .avbox{background:color-mix(in srgb,var(--c) 3%,var(--panel))}
.vp-lupa{min-width:40px;height:36px;margin-top:4px;padding:0 10px!important;background:#059669!important;border:0!important;color:#fff!important;border-radius:8px;cursor:pointer}
.vbmsg{display:block;padding:8px 10px;border-radius:8px;background:rgba(100,116,139,.08);line-height:1.6}
.vbmsg.green{background:rgba(5,150,105,.12);color:#047857}.vbmsg.amber{background:rgba(217,119,6,.13);color:#92400e}.vbmsg.red{background:rgba(220,38,38,.1);color:#b91c1c}
.vp-tit{margin:12px 0 6px;font-size:13px}
.vpline{border:1px dashed color-mix(in srgb,var(--c) 45%,var(--line));border-radius:10px;padding:8px 10px;margin-bottom:8px;background:var(--panel)}
.vprow{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}
.vprow>select,.vprow>input{margin:0!important}
.vp-forma{flex:0 0 210px}.vp-valor{flex:0 0 150px}.vp-det{flex:1 1 180px}
.vp-chk{display:flex!important;align-items:center;gap:6px;margin:0!important;white-space:nowrap;font-size:13px}.vp-chk input{width:auto!important;margin:0!important}
.vpline[data-forma="Promissória"] .vp-chk{display:none!important}
.vpline:not([data-forma="Promissória"]) .vp-prom{display:none}
.vp-prom{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)}
.vp-prom label{margin:0!important;font-size:12.5px}.vp-prom .vprow input,.vp-prom .vprow select{width:150px}
.vp-parc{width:100%;margin:8px 0 4px;font-size:13px}.vp-parc td,.vp-parc th{padding:3px 6px}.vp-parc input{margin:0!important;padding:4px 8px;width:150px}
.vp-tab{max-height:240px;overflow:auto}
.vp-resumo{display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;padding:9px 12px;border-radius:10px;background:color-mix(in srgb,var(--c) 10%,var(--panel));font-size:13.5px}
.vp-resumo .amber{color:#b45309}
#saleOut table.calc{width:100%;max-width:none}
#saleOut table.calc tr:first-child td.r{color:#059669;font-weight:700}
#saleOut table.calc tr:not(:first-child):not(.total) td.r{color:#dc2626}
#saleOut table.calc tr.total td{background:color-mix(in srgb,#059669 10%,transparent);padding-top:10px;padding-bottom:10px}
#saleOut table.calc tr.total td:first-child{border-radius:8px 0 0 8px}#saleOut table.calc tr.total td:last-child{border-radius:0 8px 8px 0}
.ptile{cursor:pointer;border-top:4px solid var(--pc)!important;background:color-mix(in srgb,var(--pc) 7%,var(--panel))!important}
.ptile strong{color:var(--pc)}.ptile.sel{box-shadow:0 0 0 2px var(--pc)}
.pc-azul{--pc:#0d9488}.pc-verm{--pc:#dc2626}.pc-ambar{--pc:#d97706}.pc-verde{--pc:#059669}
.promq{max-width:300px;margin:0!important}
.promalert{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 14px;margin:0 0 14px;border-radius:12px;background:#fffbeb;border:1px solid #f59e0b;color:#78350f}
.promalert.bad{background:#fef2f2;border-color:#ef4444;color:#7f1d1d}
body.dark .promalert{background:#3a2a06;color:#fde68a}body.dark .promalert.bad{background:#3b0d0d;color:#fecaca}
nav .badge.bad{background:#dc2626;color:#fff}
.wacobrar{color:#15803d!important}`;
  document.head.appendChild(st);
})();
