/* ===== Cores nos cards, ranking de vendedores, Emissão de NF-e e Arquivo (compras e vendas) ===== */
groups['GESTÃO DA LOJA'].splice(groups['GESTÃO DA LOJA'].findIndex(g => g[0] === 'Financeiro') + 1, 0, ['Arquivo', '▤']);
groups['DOCUMENTAÇÃO'].push(['Emissão de NF', '▥']);
TAGC.ok.push('Autorizada', 'Venda'); TAGC.warn.push('Processando', 'Compra', 'Consignação'); TAGC.bad.push('Erro', 'Rejeitada'); TAGC.cold && TAGC.cold.push('Cancelada', 'Não emitida');

/* ---------- Ranking de vendedores (Dashboard) ---------- */
function rankingVendedores(per) {
  const hoje = today(), mes = hoje.slice(0, 7), ano = hoje.slice(0, 4);
  const S = data.sales.filter(s => per === 'tudo' || (per === 'ano' ? s.date.startsWith(ano) : s.date.startsWith(mes)));
  const M = {};
  S.forEach(s => { const k = (s.seller || '').trim() || 'Sem vendedor'; (M[k] ||= { nome: k, n: 0, v: 0 }); M[k].n++; M[k].v += +s.price || 0; });
  return Object.values(M).sort((a, b) => b.n - a.n || b.v - a.v);
}
function painelRanking() {
  const per = ui.rkP || 'mes', R = rankingVendedores(per), max = Math.max(1, ...R.map(r => r.n));
  const nomes = { mes: 'Este mês', ano: 'Este ano', tudo: 'Tudo' }, med = ['🥇', '🥈', '🥉'];
  const barras = R.slice(0, 10).map((r, i) => `<div class="rkrow" tabindex="0"><span class="rkpos">${med[i] || (i + 1) + 'º'}</span><span class="rknome" title="${esc(r.nome)}">${esc(r.nome)}</span>
    <span class="rktrack"><span class="rkbar" style="width:${Math.max(3, r.n / max * 100)}%"></span></span><span class="rkval"><b>${r.n}</b> venda${r.n > 1 ? 's' : ''}<small>${money(r.v)}</small></span>
    <span class="rktip"><b>${esc(r.nome)}</b><br>${r.n} venda(s) • ${money(r.v)}<br>Ticket médio ${money(r.v / r.n)}</span></div>`).join('');
  return `<div class="panel rkpanel"><div class="row"><h2 style="margin:0">🏆 Ranking de vendedores</h2><div class="chips">${Object.entries(nomes).map(([k, t]) => `<button class="${per === k ? '' : 'secondary'} sm" onclick="ui.rkP='${k}';render()">${t}</button>`).join(' ')}</div></div>
   ${R.length ? `<div class="rklist">${barras}</div><details style="margin-top:8px"><summary class="muted">Ver em tabela</summary>${table(['Posição', 'Vendedor', 'Vendas', 'Valor vendido', 'Ticket médio'], R.map((r, i) => [(i + 1) + 'º', esc(r.nome), r.n, money(r.v), money(r.v / r.n)]), [2, 3, 4])}</details>`
      : `<p class="muted empty" style="padding:30px 0">Nenhuma venda ${per === 'mes' ? 'neste mês' : per === 'ano' ? 'neste ano' : 'registrada'}. O ranking aparece aqui conforme as vendas forem registradas.</p>`}</div>`;
}

/* ---------- Emissão de NF-e (Notaas, conta central do AutoX) ----------
   A loja cadastra o emissor uma vez (certificado A1 + dados fiscais) e emite pelo servidor de licenças (ax-nf).
   Em produção cada nota usa 1 token, descontado no servidor e devolvido se a nota não for aceita.
   Notas antigas emitidas pela Focus NFe (sem s.nf.prov) continuam abrindo e cancelando pelo token antigo. */
const NF_ST = { autorizado: 'Autorizada', processando_autorizacao: 'Processando', erro_autorizacao: 'Erro', denegado: 'Rejeitada', cancelado: 'Cancelada' };
const NF_DE_NOTAAS = { queued: 'processando_autorizacao', processing: 'processando_autorizacao', issued: 'autorizado', error: 'erro_autorizacao', cancelled: 'cancelado', inutilized: 'cancelado' };
const NF_PAG = [['99', 'Outros / vários meios'], ['01', 'Dinheiro'], ['17', 'PIX'], ['16', 'Depósito bancário'], ['18', 'Transferência'], ['15', 'Boleto'], ['03', 'Cartão de crédito'], ['04', 'Cartão de débito'], ['14', 'Duplicata mercantil'], ['90', 'Sem pagamento']];
const nfCfg = () => (data.settings.nf ||= { amb: 'homologacao', token: '', regime: '1', icms: '102', pis: '49', cofins: '49', ncm: '', natureza: 'Venda de veículo usado', info: 'Venda de veículo usado. Documento emitido por revenda de veículos.' });
const nfSit = () => ui.nfSit || {};
const nfPronta = () => !!nfSit().configurado;
const nfProducao = () => nfSit().ambiente === 1;
function nfStatus(s) { return s.nf?.status ? (NF_ST[s.nf.status] || s.nf.status) : 'Não emitida'; }
const nfApi = (acao, corpo = {}) => apiJ('/api/nf', { method: 'POST', body: { acao, ...corpo } });
async function nfCarregar(forcar) {
  if (ui.nfSitCarregando || (ui.nfSit && !forcar)) return;
  ui.nfSitCarregando = true;
  try { ui.nfSit = await nfApi('situacao'); } catch (e) { ui.nfSit = { configurado: false, erro: e.message }; }
  ui.nfSitCarregando = false; if (page === 'Emissão de NF') render();
}
function vNF() {
  nfCarregar();
  const N = nfCfg(), T = nfSit(), S = [...data.sales].sort((a, b) => b.date.localeCompare(a.date)), F = ui.nfF || 'todas', q = norm(ui.nfQ || '');
  const st = s => nfStatus(s);
  let L = S.filter(s => F === 'todas' || (F === 'pendentes' ? ['Não emitida', 'Erro', 'Rejeitada'].includes(st(s)) : F === 'autorizadas' ? st(s) === 'Autorizada' : st(s) === 'Processando'));
  if (q) L = L.filter(s => norm([s.customer, car(s.car)?.name, car(s.car)?.plate, s.nf?.numero].join(' ')).includes(q));
  const cont = k => S.filter(s => k(st(s))).length;
  const vence = T.certValidade ? Math.round((Date.parse(T.certValidade) - Date.now()) / 864e5) : null;
  const aviso = !ui.nfSit ? '<div class="nfamb">Consultando o emissor de notas…</div>'
    : nfPronta() ? `<div class="nfamb ${nfProducao() ? 'prod' : ''}">${nfProducao() ? `🟢 Emitindo em <b>PRODUÇÃO</b>: as notas têm valor fiscal. Cada nota transmitida usa 1 token. ${typeof tokensSelo === 'function' ? tokensSelo('nf') : ''}` : '🧪 Ambiente de <b>homologação</b> (teste): as notas não têm valor fiscal e não usam token. Quando estiver tudo certo, mude para Produção em Configurar emissor.'}</div>
      ${vence !== null && vence <= 30 ? `<div class="warnbox">${vence < 0 ? '⛔ O certificado digital A1 da loja <b>venceu</b>. Nenhuma nota será autorizada até trocar o certificado.' : `⚠ O certificado digital A1 da loja vence em <b>${vence} dia${vence === 1 ? '' : 's'}</b> (${fdate(String(T.certValidade).slice(0, 10))}).`}${can('config') ? ' <button class="sm" onclick="nfConfigurar()">Trocar certificado</button>' : ''}</div>` : ''}`
    : `<div class="warnbox">${T.erro ? esc(T.erro) + ' ' : ''}Para emitir notas, cadastre o emissor uma única vez: certificado digital A1 da loja e dados fiscais. Não é preciso contratar nenhum emissor por fora.${can('config') ? ' <button class="sm" onclick="nfConfigurar()">⚙ Cadastrar emissor</button>' : ' Peça ao administrador.'}</div>`;
  const rows = L.map(s => {
    const c = car(s.car), t = st(s), nf = s.nf || {};
    const acoes = t === 'Autorizada' ? `<button class="secondary sm" onclick="nfAbrir(${s.id},'danfe')">📄 DANFE</button> <button class="secondary sm" onclick="nfAbrir(${s.id},'xml')">XML</button>${can('excluir') ? ` <button class="secondary sm danger" onclick="nfCancelar(${s.id})">Cancelar</button>` : ''}`
      : t === 'Processando' ? `<button class="secondary sm" onclick="nfConsultar(${s.id})">⟳ Consultar</button>`
        : t === 'Cancelada' ? '' : `<button class="sm" onclick="nfEmitir(${s.id})">🧾 Emitir NF</button>`;
    return [fdate(s.date), esc(s.customer), `<a href="#" class="carlink" onclick="carDetail(${s.car});return false">${esc(c?.name || '—')}</a><br><small>${esc(c?.plate || '')}</small>`, money(s.price),
      `${tag(t)}${nf.numero ? `<br><small>Nº ${esc(String(nf.numero))}${nf.serie ? ' • série ' + esc(String(nf.serie)) : ''}</small>` : ''}${nf.msg && t !== 'Autorizada' ? `<br><small class="red">${esc(nf.msg)}</small>` : ''}`, acoes];
  });
  const card = (cls, k, v, n, f) => `<div class="tile ptile ${cls}${F === f ? ' sel' : ''}" onclick="ui.nfF='${f}';render()"><small>${k}</small><strong>${v}</strong><small>${n}</small></div>`;
  return `<div class="row"><p class="muted">Emita a nota fiscal de venda com os dados já cadastrados: loja (emitente), comprador (destinatário) e veículo. A emissão é feita pelo AutoX, com o certificado digital da própria loja.</p>${can('config') ? `<button class="secondary" onclick="nfConfigurar()">⚙ ${nfPronta() ? 'Configurar emissor' : 'Cadastrar emissor'}</button>` : ''}</div>
   ${aviso}
   <div class="cards">${card('pc-azul', 'Vendas', S.length, 'todas as vendas', 'todas')}${card('pc-ambar', 'Sem nota', cont(t => ['Não emitida', 'Erro', 'Rejeitada'].includes(t)), 'aguardando emissão', 'pendentes')}${card('pc-roxo', 'Processando', cont(t => t === 'Processando'), 'na SEFAZ', 'processando')}${card('pc-verde', 'Autorizadas', cont(t => t === 'Autorizada'), 'notas emitidas', 'autorizadas')}</div>
   <div class="panel"><div class="row" style="margin-bottom:10px"><span></span><input class="promq" placeholder="Buscar cliente, veículo, placa ou nº da nota" value="${esc(ui.nfQ || '')}" onchange="ui.nfQ=this.value;render()" onkeydown="if(event.key==='Enter'){ui.nfQ=this.value;render()}"></div>
   ${table(['Data', 'Cliente', 'Veículo', 'Valor', 'Nota fiscal', 'Ações'], rows, [3])}</div>`;
}
const nfLerArquivo = f => new Promise((ok, falha) => { const r = new FileReader(); r.onload = () => ok(String(r.result).replace(/^data:[^,]*,/, '')); r.onerror = () => falha(new Error('Não foi possível ler o arquivo.')); r.readAsDataURL(f); });
async function nfCertificadoDoForm(form) {
  const f = form.querySelector('input[name=cert]')?.files?.[0], senha = form.querySelector('input[name=senha]')?.value || '';
  if (!f) return null;
  if (!/\.(pfx|p12)$/i.test(f.name)) throw new Error('O certificado precisa ser o arquivo A1 (.pfx ou .p12).');
  if (f.size > 50 * 1024) throw new Error('O arquivo do certificado passou de 50 KB. Confira se é o certificado A1.');
  if (!senha) throw new Error('Informe a senha do certificado.');
  return { nome: f.name, base64: await nfLerArquivo(f), senha };
}
function nfConfigurar() {
  if (!can('config')) return;
  const N = nfCfg(), T = nfSit(), L = loja(), opt = (a, v) => a.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('');
  const tributos = `<div class="vcard vc-roxo"><h4>🧾 Tributação padrão das notas</h4><p class="muted" style="margin-top:0">Sugestões para venda de veículo usado: <b>confirme com o contador da loja</b>.</p><div class="g12">
    <label class="s4">Regime tributário<select name="regime">${opt([['1', 'Simples Nacional'], ['2', 'Simples — excesso de sublimite'], ['3', 'Regime normal']], N.regime)}</select></label>
    <label class="s4">ICMS — CSOSN (Simples) ou CST<input name="icms" value="${esc(N.icms)}" placeholder="Ex.: 102 (Simples) ou 00"></label>
    <label class="s2">PIS — CST<input name="pis" value="${esc(N.pis)}"></label><label class="s2">COFINS — CST<input name="cofins" value="${esc(N.cofins)}"></label>
    <label class="s6">NCM padrão do veículo<input name="ncm" value="${esc(N.ncm)}" placeholder="Ex.: 87032310 — varia pela cilindrada"></label>
    <label class="s6">Natureza da operação<input name="natureza" value="${esc(N.natureza)}"></label>
    <label class="s12">Informações complementares (padrão)<textarea name="info" rows="2">${esc(N.info)}</textarea></label></div></div>`;
  const salvarTributos = v => Object.assign(N, { regime: v.regime, icms: v.icms.trim(), pis: v.pis.trim(), cofins: v.cofins.trim(), ncm: onlyDigits(v.ncm), natureza: v.natureza.trim(), info: v.info.trim() });
  const certCampos = `<label class="s8">Certificado digital A1 (.pfx ou .p12)<input name="cert" type="file" accept=".pfx,.p12"></label><label class="s4">Senha do certificado<input name="senha" type="password" autocomplete="off"></label>`;
  if (!nfPronta()) {
    const falta = [[L.razao, 'razão social'], [onlyDigits(L.cnpj || '').length === 14, 'CNPJ'], [L.address, 'endereço'], [L.district, 'bairro'], [L.city, 'cidade'], [onlyDigits(L.cep || '').length === 8, 'CEP']].filter(([v]) => !v).map(([, t]) => t);
    modal('Cadastrar emissor de NF-e', `<p class="muted" style="margin-top:0">O AutoX emite as notas pela conta dele no emissor <b>Notaas</b>: a loja não precisa contratar nada por fora. É feito uma única vez. O certificado e a senha são enviados direto ao emissor e não ficam guardados no AutoX. O emissor começa em <b>homologação</b> (teste); depois é só mudar para Produção.</p>
     <div class="vcard vc-azul"><h4>🏢 Emitente (Configurações › Dados da loja)</h4><p style="margin:0">${esc(L.razao || '—')} • CNPJ ${esc(L.cnpj || '—')}${L.ie ? ' • IE ' + esc(L.ie) : ''}<br>${esc([L.address, L.number, L.district, L.city && L.city + '/' + L.uf, L.cep].filter(Boolean).join(', '))}</p>
     ${falta.length ? `<p class="red" style="margin:6px 0 0">Falta preencher em Dados da loja: <b>${falta.join(', ')}</b>.</p>` : ''}</div>
     <div class="vcard vc-verde"><h4>🔐 Certificado e numeração</h4><div class="g12">${certCampos}
      <label class="s4">Série da NF-e<input name="serie" type="number" min="1" max="889" value="1"></label>
      <label class="s8">Último número de NF-e já emitido nesta série<input name="ultimo" type="number" min="0" value="0" title="Se a loja já emitia notas em outro sistema, informe o último número para continuar a sequência."></label></div>
      <p class="muted" style="margin:4px 0 0"><small>Se a loja já emitia NF-e em outro sistema, informe a mesma série e o último número usado, para a numeração continuar sem pular nem repetir.</small></p></div>
     ${tributos}`, (v, form) => {
      if (falta.length) { alert('Complete os dados da loja em Configurações › Dados da loja: ' + falta.join(', ') + '.'); return false; }
      salvarTributos(v); persist();
      const btn = form.querySelector('button:not(.secondary)'); btn.disabled = true; btn.textContent = 'Cadastrando…';
      nfCertificadoDoForm(form).then(cert => {
        if (!cert) throw new Error('Selecione o arquivo do certificado A1 e informe a senha.');
        return nfApi('cadastrar', { certificado: cert, serie: +v.serie || 1, ultimoNumero: +v.ultimo || 0, empresa: { cnpj: L.cnpj, razao: L.razao, fantasia: data.settings.storeName, ie: L.ie, regime: v.regime, logradouro: L.address, numero: L.number, complemento: L.complement, bairro: L.district, cidade: L.city, uf: L.uf, cep: L.cep, email: L.email, telefone: L.phone } });
      }).then(r => { ui.nfSit = r; $('dlg').close(); render(); toast('Emissor de NF-e cadastrado em homologação (teste).'); })
        .catch(e => { btn.disabled = false; btn.textContent = 'Cadastrar emissor'; alert(e.message); });
      return false;
    }, { wide: true, ok: 'Cadastrar emissor' });
    return;
  }
  modal('Configurar emissor de NF-e', `<div class="vcard vc-azul"><h4>🏢 Emissor cadastrado</h4><p style="margin:0">${esc(T.razao || '')} • CNPJ ${esc(T.cnpj || '')} • série ${esc(String(T.serie || 1))}<br>Certificado A1: ${T.certValidade ? 'válido até <b>' + fdate(String(T.certValidade).slice(0, 10)) + '</b>' : 'validade não informada'}${T.certTitular ? ' • ' + esc(T.certTitular) : ''}</p></div>
   <div class="vcard ${nfProducao() ? 'vc-verde' : 'vc-ambar'}"><h4>Ambiente</h4><div class="g12"><label class="s6">Ambiente de emissão<select name="amb">${opt([['2', 'Homologação (teste, sem valor fiscal)'], ['1', 'Produção (valor fiscal, usa token)']], T.ambiente || 2)}</select></label></div></div>
   <div class="vcard vc-ambar"><h4>🔐 Trocar certificado (opcional)</h4><div class="g12">${certCampos}</div></div>
   ${tributos}`, (v, form) => {
    salvarTributos(v); persist();
    const btn = form.querySelector('button:not(.secondary)'); btn.disabled = true; btn.textContent = 'Salvando…';
    (async () => {
      const cert = await nfCertificadoDoForm(form);
      if (cert) Object.assign(ui.nfSit, await nfApi('certificado', { certificado: cert }));
      const amb = +v.amb === 1 ? 1 : 2;
      if (amb !== (T.ambiente || 2)) {
        if (amb === 1 && !confirm('Mudar para PRODUÇÃO? A partir daqui as notas têm valor fiscal e cada nota usa 1 token.')) throw new Error('');
        Object.assign(ui.nfSit, await nfApi('ambiente', { ambiente: amb }));
      }
    })().then(() => { $('dlg').close(); render(); toast('Emissor de NF-e atualizado.'); })
      .catch(e => { btn.disabled = false; btn.textContent = 'Salvar'; if (e.message) alert(e.message); });
    return false;
  }, { wide: true, ok: 'Salvar' });
}
function nfDados(s) {
  const d = dadosDaVenda(s), V = Object.fromEntries(d.veiculo.map(([k, , v]) => [k, v])), B = Object.fromEntries(d.comprador.map(([k, , v]) => [k, v]));
  const desc = ['VEICULO USADO', V.marca_modelo, V.ano_fab && V.ano_mod ? `${V.ano_fab}/${V.ano_mod}` : V.ano_mod, V.cor ? 'COR ' + V.cor : '', 'PLACA ' + V.placa, V.chassi ? 'CHASSI ' + V.chassi : '', V.renavam ? 'RENAVAM ' + V.renavam : '', V.km ? 'KM ' + V.km : ''].filter(Boolean).join(' ').toUpperCase();
  return { V, B, desc };
}
function nfEmitir(id) {
  const s = data.sales.find(x => x.id === id); if (!s) return;
  if (!nfPronta()) return can('config') ? nfConfigurar() : alert('O emissor de NF-e ainda não foi cadastrado. Peça ao administrador.');
  const N = nfCfg(), { B, desc } = nfDados(s), ufLoja = (loja().uf || '').toUpperCase(), prod = nfProducao();
  const uf = (B.uf || '').toUpperCase(), cfop = uf && ufLoja && uf !== ufLoja ? '6102' : '5102';
  modal('Emitir NF-e de venda', `<p class="muted">Confira os dados importados do cadastro antes de transmitir. ${prod ? '<b class="red">Ambiente de PRODUÇÃO: a nota terá valor fiscal.</b> Será usado 1 token de NF-e.' : '<b>Homologação (teste):</b> não usa token.'}</p>
   <div class="vcard vc-azul"><h4>🏢 Emitente</h4><p style="margin:0">${esc(loja().razao || data.settings.storeName)} • CNPJ ${esc(loja().cnpj || '')}${loja().ie ? ' • IE ' + esc(loja().ie) : ''}${loja().city ? ' • ' + esc(loja().city) + '/' + esc(ufLoja) : ''}</p></div>
   <div class="vcard vc-verde"><h4>👤 Destinatário (comprador)</h4><div class="g12">
    ${evF('n_nome', 'Nome / razão social', B.nome, 8, { req: true })}${evF('n_doc', 'CPF/CNPJ', B.cpf_cnpj, 4, { req: true })}
    ${evF('n_cep', 'CEP', B.cep, 3)}${evF('n_end', 'Endereço', B.endereco, 6)}${evF('n_num', 'Número', B.numero, 3)}
    ${evF('n_compl', 'Complemento', B.complemento, 4)}${evF('n_bairro', 'Bairro', B.bairro, 4)}${evF('n_cid', 'Município', B.cidade, 3)}${evF('n_uf', 'UF', uf, 1)}
    ${evF('n_tel', 'Telefone', B.telefone, 6)}${evF('n_email', 'E-mail (recebe a nota)', B.email, 6)}</div></div>
   <div class="vcard vc-ambar"><h4>🚗 Produto (veículo)</h4><div class="g12">
    <label class="s12">Descrição<textarea name="n_desc" rows="2">${esc(desc)}</textarea></label>
    ${evF('n_ncm', 'NCM', N.ncm, 3, { attrs: 'placeholder="8 dígitos"' })}${evF('n_cfop', 'CFOP', cfop, 3)}${evF('n_valor', 'Valor', s.price, 3, { money: true })}${evF('n_nat', 'Natureza da operação', N.natureza, 3)}</div></div>
   <div class="vcard vc-roxo"><h4>🧾 Tributação, pagamento e observações</h4><div class="g12">
    ${evF('n_icms', N.regime === '3' ? 'ICMS — CST' : 'ICMS — CSOSN', N.icms, 3)}${evF('n_pis', 'PIS — CST', N.pis, 3)}${evF('n_cofins', 'COFINS — CST', N.cofins, 3)}
    <label class="s3">Forma de pagamento<select name="n_pag">${NF_PAG.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label>
    <label class="s12">Informações complementares<textarea name="n_info" rows="2">${esc(N.info)}</textarea></label></div></div>`, v => {
    const doc = onlyDigits(v.n_doc), falta = [['n_nome', 'nome'], ['n_end', 'endereço'], ['n_num', 'número'], ['n_bairro', 'bairro'], ['n_cid', 'município'], ['n_uf', 'UF'], ['n_cep', 'CEP']].filter(([k]) => !String(v[k] || '').trim()).map(([, t]) => t);
    if (![11, 14].includes(doc.length) || !validDoc(v.n_doc)) { alert('CPF/CNPJ do destinatário inválido.'); return false; }
    if (falta.length) { alert('Preencha os dados do destinatário: ' + falta.join(', ') + '.'); return false; }
    if (onlyDigits(v.n_cep).length !== 8) { alert('Informe o CEP do destinatário com 8 dígitos.'); return false; }
    if (onlyDigits(v.n_ncm).length !== 8) { alert('Informe o NCM do veículo com 8 dígitos (confirme com o contador).'); return false; }
    if (!/^\d{4}$/.test(onlyDigits(v.n_cfop))) { alert('Informe o CFOP com 4 dígitos.'); return false; }
    if (!(+v.n_valor > 0)) { alert('Informe o valor.'); return false; }
    nfTransmitir(s, v);
  }, { wide: true, ok: 'Transmitir NF-e' });
  $('dlg').classList.add('aval');
}
function nfMontar(s, v) {
  const N = nfCfg(), doc = onlyDigits(v.n_doc), valor = r2(+v.n_valor), icms = onlyDigits(v.n_icms), cfop = onlyDigits(v.n_cfop);
  const item = { codigo: String(car(s.car)?.plate || s.car), descricao: v.n_desc.trim().slice(0, 120), ncm: onlyDigits(v.n_ncm), cfop, unidade: 'UN', quantidade: 1, valorUnitario: valor, valorTotal: valor, origem: 0, cstPis: onlyDigits(v.n_pis) || undefined, cstCofins: onlyDigits(v.n_cofins) || undefined };
  if (N.regime === '3') item.cst = icms || '00'; else item.csosn = icms || '102';
  return {
    naturezaOperacao: v.n_nat.trim(), finalidade: 1, tipoOperacao: 1, consumidorFinal: 1, presencaComprador: 1,
    dest: { [doc.length === 14 ? 'cnpj' : 'cpf']: doc, nome: v.n_nome.trim(), email: v.n_email.trim() || undefined, telefone: onlyDigits(v.n_tel) || undefined,
      endereco: { logradouro: v.n_end.trim(), numero: v.n_num.trim(), complemento: v.n_compl.trim() || undefined, bairro: v.n_bairro.trim(), cidade: v.n_cid.trim(), uf: v.n_uf.trim().toUpperCase(), cep: onlyDigits(v.n_cep) } },
    items: [item], pagamentos: [{ tipoPagamento: v.n_pag || '99', valor: v.n_pag === '90' ? 0 : valor }], transporte: { modalidadeFrete: 9 },
    informacoesComplementares: v.n_info.trim() || undefined
  };
}
function nfDoNotaas(s, j) {
  Object.assign(s.nf, {
    status: NF_DE_NOTAAS[j.status] || s.nf.status, numero: j.numero ?? s.nf.numero, serie: j.serie ?? s.nf.serie, chave: j.chave || s.nf.chave,
    msg: j.status === 'issued' ? '' : (j.status === 'error' ? (j.motivo || 'Rejeitada pela SEFAZ.') : (j.motivo || s.nf.msg || ''))
  });
  if (j.tokenDevolvido) s.nf.tkDev = true;
}
async function nfTransmitir(s, v) {
  const ref = 'ax' + s.id + '-' + Date.now().toString(36), prod = nfProducao();
  toast('Transmitindo a NF-e…');
  let r;
  try { r = await nfApi('emitir', { ref, nota: nfMontar(s, v) }); }
  catch (e) { alert('A nota não foi transmitida: ' + e.message); return; }
  if (r.saldo) ui.tokens = r.saldo;
  if (!r.aceita) {
    s.nf = { prov: 'notaas', ref, status: 'erro_autorizacao', msg: r.motivo, at: Date.now(), amb: prod ? 'producao' : 'homologacao' }; persist(); render();
    alert('A nota não foi aceita: ' + r.motivo + (r.tokenDevolvido ? '\nO token de NF-e foi devolvido.' : '')); return;
  }
  s.nf = { prov: 'notaas', ref, invoiceId: r.invoiceId, tk: r.tk || '', at: Date.now(), amb: r.ambiente === 1 ? 'producao' : 'homologacao', status: 'processando_autorizacao' };
  nfDoNotaas(s, r); persist(); render();
  if (s.nf.status === 'processando_autorizacao') nfAcompanhar(s.id, 0);
  else if (s.nf.status === 'autorizado') { toast(`NF-e nº ${s.nf.numero || ''} autorizada.`); nfAnexarDanfe(s); }
}
async function nfConsultar(id, silencioso) {
  const s = data.sales.find(x => x.id === id); if (!s?.nf) return;
  if (s.nf.prov !== 'notaas') return nfConsultarFocus(s, silencioso);
  if (!s.nf.invoiceId) return;
  let j; try { j = await nfApi('consultar', { invoiceId: s.nf.invoiceId, tk: s.nf.tkDev ? '' : s.nf.tk }); }
  catch (e) { if (!silencioso) alert('Não foi possível consultar: ' + e.message); return; }
  if (j.saldo) ui.tokens = j.saldo;
  const antes = s.nf.status; nfDoNotaas(s, j);
  if (s.nf.status === 'autorizado' && antes !== 'autorizado') { toast(`NF-e nº ${s.nf.numero || ''} autorizada.`); nfAnexarDanfe(s); }
  else if (s.nf.status === 'erro_autorizacao' && !silencioso) alert('A SEFAZ rejeitou a nota: ' + (s.nf.msg || 'veja a mensagem na lista.') + (j.tokenDevolvido ? '\nO token de NF-e foi devolvido.' : ''));
  else if (s.nf.status === 'cancelado' && antes !== 'cancelado') toast('NF-e cancelada.');
  persist(); if (page === 'Emissão de NF') render();
}
function nfAcompanhar(id, k) { if (k > 6) return; setTimeout(async () => { await nfConsultar(id, true); const s = data.sales.find(x => x.id === id); if (s?.nf?.status === 'processando_autorizacao') nfAcompanhar(id, k + 1); }, [3000, 5000, 8000, 15000, 30000, 60000, 120000][k]); }
async function nfBaixar(s, tipo) {
  if (s.nf.prov !== 'notaas') {   // nota antiga, da Focus NFe
    const N = nfCfg(), cam = tipo === 'xml' ? s.nf.xml : s.nf.danfe; if (!cam) throw new Error('Arquivo ainda não disponível. Clique em Consultar.');
    const r = await window.api.nfArquivo(s.nf.amb || N.amb, N.token, cam); if (!r.ok) throw new Error(r.error); return r.buf;
  }
  const j = await nfApi('arquivo', { invoiceId: s.nf.invoiceId, tipo });
  return Uint8Array.from(atob(j.base64), c => c.charCodeAt(0));
}
async function nfAnexarDanfe(s) {
  const c = car(s.car); if (!c) return;
  try {
    const buf = await nfBaixar(s, 'danfe');
    const ref = await storeFile(new File([buf], `NF-e ${s.nf.numero || ''} - ${c.plate}.pdf`, { type: 'application/pdf' }));
    c.files.push({ id: uid(), cat: 'Nota fiscal de venda', who: 'comprador', note: `NF-e nº ${s.nf.numero || ''} (DANFE)`, ...ref }); persist();
  } catch { }
}
async function nfAbrir(id, tipo) {
  const s = data.sales.find(x => x.id === id); if (!s?.nf) return;
  let buf; try { buf = await nfBaixar(s, tipo); } catch (e) { return alert('Não foi possível baixar: ' + e.message); }
  const o = await window.api.openBytes(`NF-e ${s.nf.numero || s.nf.ref}.${tipo === 'xml' ? 'xml' : 'pdf'}`, buf); if (!o.ok) alert(o.error || 'Não foi possível abrir.');
}
function nfCancelar(id) {
  const s = data.sales.find(x => x.id === id); if (!s?.nf) return;
  modal('Cancelar NF-e', `<p>Cancelar a NF-e nº <b>${esc(String(s.nf.numero || ''))}</b> de ${esc(s.customer)}? O cancelamento só é aceito dentro do prazo da SEFAZ (em geral 24 horas após a autorização).</p><label>Justificativa (15 a 255 caracteres)<textarea name="j" rows="2" required minlength="15" maxlength="255"></textarea></label>`, v => {
    if (v.j.trim().length < 15) { alert('A justificativa precisa ter ao menos 15 caracteres.'); return false; }
    nfCancelarEnviar(s, v.j.trim());
  }, { ok: 'Cancelar a nota' });
}
async function nfCancelarEnviar(s, just) {
  if (s.nf.prov !== 'notaas') return nfCancelarFocus(s, just);
  try { await nfApi('cancelar', { invoiceId: s.nf.invoiceId, motivo: just }); }
  catch (e) { alert(e.message); return; }
  toast('Cancelamento enviado à SEFAZ…');
  setTimeout(() => nfConsultar(s.id, true), 4000); setTimeout(() => nfConsultar(s.id, true), 15000);
}
/* notas antigas emitidas pela Focus NFe: consulta e cancelamento com o token que a loja configurou antes */
function nfAtualizarFocus(s, j) {
  Object.assign(s.nf, { status: j.status || s.nf.status, numero: j.numero || s.nf.numero, serie: j.serie || s.nf.serie, chave: j.chave_nfe || s.nf.chave, danfe: j.caminho_danfe || s.nf.danfe, xml: j.caminho_xml_nota_fiscal || s.nf.xml, msg: j.status === 'autorizado' ? '' : (j.mensagem_sefaz || j.mensagem || s.nf.msg || '') });
  if (s.nf.tk && !s.nf.tkDev && ['erro_autorizacao', 'denegado'].includes(s.nf.status) && typeof tokenDevolver === 'function') { s.nf.tkDev = true; tokenDevolver('nf', s.nf.tk); }
}
async function nfConsultarFocus(s, silencioso) {
  const N = nfCfg(); if (!s.nf.ref || !N.token) return;
  const r = await window.api.nfReq(s.nf.amb || N.amb, N.token, 'GET', '/v2/nfe/' + s.nf.ref);
  let j = {}; try { j = JSON.parse(r.text || '{}'); } catch { }
  if (!r.ok) { if (!silencioso) alert('Não foi possível consultar: ' + (j.mensagem || r.error || 'HTTP ' + r.status)); return; }
  nfAtualizarFocus(s, j); persist(); if (page === 'Emissão de NF') render();
}
async function nfCancelarFocus(s, just) {
  const N = nfCfg(), r = await window.api.nfReq(s.nf.amb || N.amb, N.token, 'DELETE', '/v2/nfe/' + s.nf.ref, { justificativa: just });
  let j = {}; try { j = JSON.parse(r.text || '{}'); } catch { }
  if (!r.ok || (j.status && j.status !== 'cancelado')) { alert('Cancelamento não aceito: ' + (j.mensagem_sefaz || j.mensagem || r.error || 'HTTP ' + r.status)); return; }
  s.nf.status = 'cancelado'; s.nf.msg = ''; persist(); render(); toast('NF-e cancelada.');
}

/* ---------- Arquivo: compras e vendas, com ficha e documentos ---------- */
function registrosArquivo() {
  const L = data.sales.map(s => { const c = car(s.car), B = compradorDaVenda(s); return { tipo: 'Venda', data: s.date, nome: B.name || s.customer || '—', placa: c?.plate || '', veic: c?.name || '—', car: s.car, sale: s.id, valor: s.price }; });
  data.cars.forEach(c => {
    const S = partiesOf(c)?.seller || {}, consig = c.origin === 'Consignado';
    if (c.origin !== 'Compra' && !consig && !S.name) return;
    L.push({ tipo: consig ? 'Consignação' : 'Compra', data: c.entry || '', nome: S.name || '— (vendedor não informado)', placa: c.plate, veic: c.name, car: c.id, valor: can('custos') ? c.cost : 0 });
  });
  return L.sort((a, b) => String(b.data).localeCompare(String(a.data)));
}
function vArquivo() {
  const F = ui.arqF || 'todos', q = norm(ui.arqQ || ''), T = registrosArquivo();
  let L = T.filter(r => F === 'todos' || (F === 'vendas' ? r.tipo === 'Venda' : r.tipo !== 'Venda'));
  if (q) L = L.filter(r => norm([r.nome, r.placa, r.veic, onlyDigits(r.placa)].join(' ')).includes(q) || norm(r.placa).replace(/-/g, '').includes(q.replace(/-/g, '')));
  const card = (cls, k, v, n, f) => `<div class="tile ptile ${cls}${F === f ? ' sel' : ''}" onclick="ui.arqF='${f}';render()"><small>${k}</small><strong>${v}</strong><small>${n}</small></div>`;
  const nv = T.filter(r => r.tipo === 'Venda').length;
  return `<p class="muted">Arquivo de compras e vendas da loja: encontre pelo nome do cliente ou pela placa e abra a ficha com os dados e os documentos anexados.</p>
   <div class="cards">${card('pc-azul', 'Todos', T.length, 'registros', 'todos')}${card('pc-verde', 'Vendas', nv, 'veículos vendidos', 'vendas')}${card('pc-ambar', 'Compras e consignações', T.length - nv, 'veículos que entraram', 'compras')}</div>
   <div class="panel"><div class="row" style="margin-bottom:12px"><input class="arqq" autofocus placeholder="🔍 Pesquisar por nome do cliente ou placa" value="${esc(ui.arqQ || '')}" oninput="clearTimeout(window._arqT);const v=this.value;window._arqT=setTimeout(()=>{ui.arqQ=v;render();const i=document.querySelector('.arqq');i.focus();i.setSelectionRange(v.length,v.length)},250)"><span class="muted">${L.length} registro(s)</span></div>
   <div class="arqlist">${L.map(r => `<div class="arqrow" onclick="fichaArquivo('${r.tipo}',${r.car},${r.sale || 0})"><span class="arqtipo">${tag(r.tipo)}</span>${plateB(r.placa)}<span class="grow"><b>${esc(r.nome)}</b><br><small>${esc(r.veic)}</small></span><span class="r"><small>${r.data ? fdate(r.data) : ''}</small><br><b>${r.valor ? money(r.valor) : ''}</b></span><span class="arqseta">›</span></div>`).join('') || '<p class="muted" style="padding:20px 0">Nenhum registro encontrado.</p>'}</div></div>`;
}
function arqDocs(tipo, c, pessoa) {
  const lado = tipo === 'Venda' ? 'comprador' : 'vendedor';
  const L = (c.files || []).filter(f => f.cat !== 'Foto' && (!f.who || f.who === lado)).map(f => ({ ...f, titulo: f.cat, sub: f.note || f.name, origem: 'car' }));
  const cl = pessoa?.doc ? clientByDoc(pessoa.doc) : null;
  if (cl?.docs) Object.entries(cl.docs).forEach(([nome, ref]) => { if (ref?.fileId && !L.some(x => x.fileId === ref.fileId)) L.push({ ...ref, titulo: nome, sub: 'Cadastro do cliente', origem: 'cli' }); });
  return L;
}
function fichaArquivo(tipo, carId, saleId) {
  const c = car(carId); if (!c) return;
  const s = saleId ? data.sales.find(x => x.id === saleId) : null, P = partiesOf(c) || {};
  const pessoa = tipo === 'Venda' ? compradorDaVenda(s) : { ...(P.seller?.doc ? clientByDoc(P.seller.doc) || {} : {}), ...(P.seller || {}) };
  const d = s ? dadosDaVenda(s) : null, n = typeof nomeCarro === 'function' ? nomeCarro(c) : {}, a = typeof anoCarro === 'function' ? anoCarro(c) : {};
  const lin = (k, v, extra = '') => v ? `<div class="fl"><small>${k}</small><b>${esc(String(v))}</b>${extra}</div>` : '';
  const end = [pessoa.address, pessoa.number, pessoa.complement, pessoa.district, pessoa.city].filter(Boolean).join(', ');
  const docs = arqDocs(tipo, c, pessoa);
  const thumb = f => { const img = /^image\//.test(f.type || '') || /\.(png|jpe?g|webp|gif)$/i.test(f.name || ''); const del = can('excluirAnexo') ? `<button type="button" class="arqdel" title="Excluir documento" onclick="event.stopPropagation();arqExcluir('${tipo}',${c.id},${saleId || 0},'${f.origem}','${esc(f.origem === 'car' ? f.id : f.titulo).replace(/'/g, "\\'")}')">×</button>` : '';
    return `<div class="arqdoc" title="${esc(f.name || '')}" onclick="openFile('${f.fileId}')"><div class="arqprev">${del}${img ? `<img data-fid="${f.fileId}" alt="">` : (/pdf/i.test(f.type || f.name || '') ? `<span class="arqpdf" data-pdf="${f.fileId}">PDF</span>` : `<span class="arqpdf">DOC</span>`)}</div><b>${esc(f.titulo)}</b><small>${esc(f.sub || '')}</small></div>`; };
  const pg = s ? `${esc(s.pay || '')}` : '';
  modal(`${tipo === 'Venda' ? '📦 Venda' : tipo === 'Consignação' ? '📥 Consignação' : '📥 Compra'} • ${esc(c.plate)} • ${esc(pessoa.name || '')}`, `
   <div class="arqgrid"><div class="vcard vc-verde"><h4>👤 ${tipo === 'Venda' ? 'Comprador' : 'Vendedor / proprietário'}</h4>
     ${lin('Nome', pessoa.name)}${lin('CPF/CNPJ', pessoa.doc)}${lin('RG', pessoa.rg)}${lin('Celular / WhatsApp', pessoa.phone, pessoa.phone ? ` <button type="button" class="secondary sm" onclick="abrirWhatsApp('${esc(pessoa.phone)}')">WhatsApp</button>` : '')}${lin('E-mail', pessoa.email)}${lin('Endereço', end)}${lin('CEP', pessoa.cep)}
     ${!pessoa.name ? '<p class="muted">Dados da pessoa não informados neste registro.</p>' : ''}</div>
    <div class="vcard vc-azul"><h4>🚗 Veículo</h4>
     ${lin('Placa', c.plate)}${lin('Marca / modelo', [n.marca, n.modelo, n.versao].filter(Boolean).join(' ') || c.name)}${lin('Ano', a.fab && a.mod ? a.fab + '/' + a.mod : a.mod)}${lin('Cor', c.color)}${lin('Km', c.km ? km(c.km) : '')}${lin('Chassi', P.chassi || c.ficha?.veic?.chassi)}${lin('RENAVAM', P.renavam || c.ficha?.veic?.renavam)}
     ${tipo === 'Venda' ? lin('Data da venda', fdate(s.date)) + lin('Valor da venda', money(s.price)) + lin('Pagamento', pg) + (s.nf?.numero ? lin('Nota fiscal', 'NF-e nº ' + s.nf.numero) : '') : lin('Data de entrada', c.entry ? fdate(c.entry) : '') + (can('custos') ? lin('Valor de aquisição', money(c.cost)) : '')}
     <p style="margin:8px 0 0"><button type="button" class="secondary sm" onclick="carDetail(${c.id})">Abrir ficha completa do veículo</button></p></div></div>
   <div class="vcard vc-ambar"><h4>📎 Documentos anexados (${docs.length})</h4>
    <div class="arqdocs">${docs.map(thumb).join('')}<label class="arqdoc arqadd" title="Anexar documento"><input type="file" multiple accept=".pdf,image/*,.doc,.docx" hidden onchange="arqAnexar('${tipo}',${c.id},${saleId || 0},this)"><span>+</span><small>Anexar</small></label></div>
    <div class="row" style="margin-top:8px;justify-content:flex-start;gap:8px"><small class="muted">Categoria dos novos anexos:</small><select id="arqCat" style="width:auto;margin:0">${PARTE_DOCS.concat(['CRV / CRLV', 'Nota fiscal de venda', 'Contrato', 'Comprovante de pagamento']).map(x => `<option>${x}</option>`).join('')}</select></div></div>`, null, { wide: true });
  $('dlg').classList.add('aval', 'arqdlg');
  loadThumbs();
  if (typeof arqPdfThumbs === 'function') arqPdfThumbs();
}
function arqExcluir(tipo, carId, saleId, origem, chave) {
  if (!can('excluirAnexo')) return alert('Seu perfil não pode excluir anexos.');
  const c = car(carId); if (!c) return;
  let fid = null, nome = '';
  if (origem === 'car') { const f = c.files.find(x => String(x.id) === String(chave)); if (!f) return; fid = f.fileId; nome = f.cat + (f.name ? ' (' + f.name + ')' : ''); if (!confirm(`Excluir o documento "${nome}"?`)) return; c.files = c.files.filter(x => x !== f); }
  else {
    const s = saleId ? data.sales.find(x => x.id === saleId) : null;
    const pessoa = tipo === 'Venda' && s ? compradorDaVenda(s) : (partiesOf(c)?.seller || {});
    const cl = pessoa?.doc ? clientByDoc(pessoa.doc) : null, ref = cl?.docs?.[chave]; if (!ref) return;
    if (!confirm(`Excluir o documento "${chave}" do cadastro do cliente ${cl.name || ''}?`)) return;
    fid = ref.fileId; delete cl.docs[chave];
  }
  if (fid && !data.cars.some(x => (x.files || []).some(f => f.fileId === fid)) && !data.clients.some(cl => Object.values(cl.docs || {}).some(r => r?.fileId === fid))) FileDB.del(fid);
  persist(); toast('Documento excluído.'); fichaArquivo(tipo, carId, saleId);
}
async function arqAnexar(tipo, carId, saleId, inp) {
  const c = car(carId), files = [...inp.files], cat = $('arqCat')?.value || 'Outro documento'; if (!c || !files.length) return;
  let n = 0;
  for (const f of files) { try { c.files.push({ id: uid() + n, cat, who: tipo === 'Venda' ? 'comprador' : 'vendedor', note: 'Anexado no Arquivo', ...(await storeFile(f)) }); n++; } catch (e) { alert(f.name + ': ' + e.message); } }
  if (n) { persist(); toast(n + ' documento(s) anexado(s).'); fichaArquivo(tipo, carId, saleId); }
}

/* ---------- telas, ranking no Dashboard ---------- */
const _renderMod = window.render;
window.render = function () {
  _renderMod();
  if (!me) return;
  if (page === 'Emissão de NF') $('content').innerHTML = bannerLic() + vNF();
  else if (page === 'Arquivo') $('content').innerHTML = bannerLic() + vArquivo();
  else if (page === 'Dashboard') {
    const pend = [...document.querySelectorAll('#content .panel h2')].find(h => h.textContent.trim() === 'Pendências');
    const alvo = pend?.closest('.two');
    if (alvo) alvo.insertAdjacentHTML('afterend', painelRanking());
  }
};

(function () {
  const st = document.createElement('style');
  st.textContent = `
/* cores em todos os cards */
.cards>.tile:not(.ptile){--tc:#0d9488;border-top:4px solid var(--tc);background:color-mix(in srgb,var(--tc) 6%,var(--panel))}
.cards>.tile:not(.ptile)>small:first-child{color:color-mix(in srgb,var(--tc) 80%,var(--text,#0f172a));font-weight:600}
.cards>.tile:not(.ptile):nth-child(6n+2){--tc:#059669}.cards>.tile:not(.ptile):nth-child(6n+3){--tc:#d97706}.cards>.tile:not(.ptile):nth-child(6n+4){--tc:#7c3aed}.cards>.tile:not(.ptile):nth-child(6n+5){--tc:#0891b2}.cards>.tile:not(.ptile):nth-child(6n+6){--tc:#db2777}
#content .panel{border-top:3px solid color-mix(in srgb,#2563eb 55%,var(--line))}
#content .two>.panel:nth-child(2){border-top-color:color-mix(in srgb,#059669 55%,var(--line))}
.pc-roxo{--pc:#7c3aed}
/* ranking */
.rkpanel{margin-top:18px}
.rklist{margin-top:14px;display:flex;flex-direction:column;gap:10px}
.rkrow{position:relative;display:grid;grid-template-columns:34px 170px 1fr 150px;align-items:center;gap:10px;outline:none}
.rkpos{font-size:17px;text-align:center}.rknome{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rktrack{height:22px;border-radius:0 6px 6px 0;background:color-mix(in srgb,#2563eb 7%,transparent)}
.rkbar{display:block;height:100%;background:#2563eb;border-radius:0 6px 6px 0;transition:filter .15s}
.rkrow:hover .rkbar,.rkrow:focus .rkbar{filter:brightness(1.15)}
.rkval{font-size:13.5px}.rkval small{display:block;color:var(--muted,#64748b)}
.rktip{display:none;position:absolute;left:230px;top:calc(100% + 4px);z-index:5;background:#0f172a;color:#fff;padding:7px 10px;border-radius:8px;font-size:12.5px;line-height:1.45;pointer-events:none;white-space:nowrap}
.rkrow:hover .rktip,.rkrow:focus .rktip{display:block}
/* NF */
.nfamb{padding:10px 14px;border-radius:10px;margin:8px 0 0;background:#fffbeb;border:1px solid #f59e0b;color:#78350f}
.nfamb.prod{background:#ecfdf5;border-color:#10b981;color:#064e3b}
body.dark .nfamb{background:#3a2a06;color:#fde68a}body.dark .nfamb.prod{background:#052e2b;color:#a7f3d0}
/* Arquivo */
.arqq{width:460px;max-width:100%;margin:0!important}
.arqlist{display:flex;flex-direction:column;gap:8px}
.arqrow{display:flex;align-items:center;gap:14px;padding:10px 14px;border:1px solid var(--line);border-left:4px solid #2563eb;border-radius:10px;cursor:pointer;background:var(--panel)}
.arqrow:hover{background:color-mix(in srgb,#2563eb 6%,var(--panel))}
.arqtipo{width:104px}.arqrow .r{text-align:right;min-width:120px}.arqseta{font-size:22px;color:var(--muted,#94a3b8)}
.arqgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.arqgrid>.vcard{margin:0}
.arqdlg .vcard .fl{display:grid;grid-template-columns:140px 1fr auto;gap:8px;align-items:center;padding:4px 0;border-bottom:1px dashed color-mix(in srgb,var(--c) 25%,transparent)}
.arqdlg .vcard .fl small{opacity:.75}
.arqdocs{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px}
.arqdoc{display:flex;flex-direction:column;gap:3px;cursor:pointer;margin:0!important}
.arqprev{height:130px;border-radius:10px;border:1px solid var(--line);background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.arqprev img{width:100%;height:100%;object-fit:cover}
.arqprev img.pdfprev{object-fit:cover;object-position:top}
.arqdoc:hover .arqprev{box-shadow:0 0 0 2px #d97706}
.arqprev{position:relative}.arqdel{position:absolute;top:6px;right:6px;width:24px;height:24px;min-height:0;padding:0!important;border-radius:50%!important;border:0!important;background:#dc2626!important;color:#fff!important;font:700 16px/24px Arial,sans-serif!important;display:none;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.25);z-index:2;cursor:pointer}
.arqdoc:hover .arqdel{display:flex}@media(hover:none){.arqdel{display:flex}}.arqdel:hover{background:#b91c1c!important}
.arqpdf{font-weight:800;font-size:22px;color:#dc2626;border:2px solid #dc2626;border-radius:6px;padding:16px 10px}
.arqdoc b{font-size:12.5px;line-height:1.25}.arqdoc small{font-size:11.5px;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.arqadd>span{height:130px;border:2px dashed color-mix(in srgb,#d97706 50%,var(--line));border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:300;color:#b45309;background:color-mix(in srgb,#d97706 5%,var(--panel))}
.arqadd:hover>span{background:color-mix(in srgb,#d97706 12%,var(--panel))}
.arqadd small{text-align:center}`;
  document.head.appendChild(st);
})();
