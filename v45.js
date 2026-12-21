/* ===== 4.6: menu lateral fixo (aberto/fechado) e módulo Renave ===== */

/* ---------- preferências deste computador (ficam gravadas em disco pelo programa) ---------- */
const prefLer = k => { try { if (window.api?.prefGet) return window.api.prefGet(k); } catch { } try { return localStorage.getItem('ax-pref-' + k); } catch { return null; } };
const prefGravar = (k, v) => { try { if (window.api?.prefSet) window.api.prefSet(k, v); } catch { } try { localStorage.setItem('ax-pref-' + k, v); } catch { } };

/* ---------- menu lateral: fixar aberto ou fixar fechado ---------- */
(function () {
  let modo = prefLer('menu');
  if (modo !== 'aberto' && modo !== 'fechado') { let velho = null; try { velho = localStorage.getItem('ax-menu-oculto'); } catch { } modo = velho === '1' ? 'fechado' : 'aberto'; }
  const B = document.body, btn = () => document.getElementById('menuBtn');
  const st = document.createElement('style');
  st.textContent = `#menuFixar{margin:10px 0 6px;padding:8px;border:1px solid rgba(148,163,184,.18);border-radius:12px;background:rgba(15,23,42,.35)}
#menuFixar small{display:block;font-size:10.5px;letter-spacing:1.6px;color:#8ea0bd;font-weight:700;margin:0 0 6px 4px}
#menuFixar div{display:flex;gap:6px}
#menuFixar button{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;padding:7px 6px!important;font-size:12px;font-weight:600;border-radius:9px;background:transparent;border:1px solid rgba(148,163,184,.25);color:#cbd5e1;box-shadow:none;white-space:nowrap}
#menuFixar button:hover{background:rgba(37,99,235,.25);color:#fff}
#menuFixar button.on{background:#2563eb;border-color:#2563eb;color:#fff}
body.menuOculto.menuEspiar aside{transform:none;box-shadow:12px 0 40px rgba(0,0,0,.45);z-index:55}
body.menuOculto.menuEspiar #menuBtn{left:256px;background:#1e2b45;color:#cbd5e1;border-color:#2c3d5e}
@media(max-width:780px){#menuFixar{display:none}}`;
  document.head.appendChild(st);

  const aplicar = () => {
    B.classList.toggle('menuOculto', modo === 'fechado' || B.classList.contains('menuTempOculto'));
    B.classList.toggle('menuFixoFechado', modo === 'fechado');
    if (modo === 'aberto') B.classList.remove('menuEspiar');
    const b = btn();
    if (b) { const aberto = !B.classList.contains('menuOculto') || B.classList.contains('menuEspiar'); b.textContent = aberto ? '‹' : '☰'; b.title = (aberto ? 'Recolher o menu' : 'Mostrar o menu') + ' (Ctrl+B)'; }
    const box = document.getElementById('menuFixar');
    if (box) box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.modo === modo));
  };
  window.fixarMenu = m => { modo = m; B.classList.remove('menuTempOculto', 'menuEspiar'); prefGravar('menu', m); try { localStorage.setItem('ax-menu-oculto', m === 'fechado' ? '1' : '0'); } catch { } aplicar(); toast(m === 'fechado' ? 'Menu fixado fechado. Use ☰ para abrir quando precisar.' : 'Menu fixado aberto.'); };
  // botão redondo e Ctrl+B: abrem/fecham só por agora, sem mudar o que está fixado
  window.alternarMenu = () => {
    if (modo === 'fechado') B.classList.toggle('menuEspiar');
    else B.classList.toggle('menuTempOculto');
    aplicar();
  };
  const caixa = () => {
    if (document.getElementById('menuFixar')) return;
    const ub = document.getElementById('userbox'); if (!ub) return;
    ub.insertAdjacentHTML('beforebegin', `<div id="menuFixar"><small>MENU LATERAL</small><div>
      <button type="button" data-modo="aberto" title="O menu fica sempre aberto, mesmo depois de desligar o computador" onclick="fixarMenu('aberto')">📌 Fixar aberto</button>
      <button type="button" data-modo="fechado" title="O menu fica sempre fechado; abra pelo ☰ quando precisar" onclick="fixarMenu('fechado')">⇤ Fixar fechado</button></div></div>`);
    aplicar();
  };
  // com o menu fixado fechado, ele abre por cima da tela e fecha sozinho ao escolher uma opção
  document.addEventListener('click', e => {
    if (!B.classList.contains('menuEspiar')) return;
    if (e.target.closest('#nav button')) { setTimeout(() => { B.classList.remove('menuEspiar'); aplicar(); }, 60); return; }
    if (!e.target.closest('aside') && !e.target.closest('#menuBtn')) { B.classList.remove('menuEspiar'); aplicar(); }
  });
  aplicar();
  const t = setInterval(() => { caixa(); const b = btn(); if (b) { b.onclick = alternarMenu; aplicar(); } if (document.getElementById('menuFixar') && b) clearInterval(t); }, 300);
})();

/* ---------- Renave: Registro Nacional de Veículos em Estoque, pela integradora que a loja contratar ---------- */
const RENAVE = 'Renave';
{ const G = groups['DOCUMENTAÇÃO'], i = G.findIndex(([p]) => p === ECRV); G.splice(i < 0 ? G.length : i + 1, 0, [RENAVE, '🏬']); }
for (const k of ['vendedor', 'auxiliar']) if (PAGINAS[k]) PAGINAS[k].push(RENAVE);
PLANO_MODULO[RENAVE] = 'pro';
MOD_INFO[RENAVE] = ['renave', 'Registre a entrada e a saída dos veículos do estoque no Renave pela integradora que a sua loja contratar, com os dados do estoque e das vendas já preenchidos.'];

const RNV_OPS = [
  ['entrada', '⬇ Entrada no estoque', '/renave/entrada'],
  ['saida', '⬆ Saída por venda', '/renave/saida'],
  ['transferencia', '⇄ Transferência', '/renave/transferencia'],
  ['devolucao', '↩ Devolução de consignado', '/renave/devolucao-consignado'],
  ['cancelamento', '✕ Cancelamento', '/renave/cancelamento'],
  ['consulta', '🔍 Consultar', '/renave/estoque']
];
const RNV_ROTAS = { status: '/status', entrada: '/renave/entrada', saida: '/renave/saida', transferencia: '/renave/transferencia', devolucao: '/renave/devolucao-consignado', cancelamento: '/renave/cancelamento', estoque: '/renave/estoque', veiculo: '/renave/veiculo' };
const RNV_ROTA_NOME = { status: 'Testar conexão', entrada: 'Entrada no estoque', saida: 'Saída por venda', transferencia: 'Transferência entre lojas', devolucao: 'Devolução de consignado', cancelamento: 'Cancelamento', estoque: 'Listar estoque no Renave', veiculo: 'Consultar veículo' };
const rnvCfg = () => { const R = (data.settings.renave ||= { integradoras: [], ativa: '' }); R.integradoras ||= []; return R; };
const rnvInteg = () => { const R = rnvCfg(); return R.integradoras.find(x => x.id === R.ativa) || null; };
const rnvAtivo = () => { const I = rnvInteg(); return !!(I && I.url); };
const rnvHist = () => (data.settings.renaveHist ||= []);
const rnvDe = c => (c && (c.renave ||= {})) || {};
const rnvTem = (c, k) => { const x = rnvDe(c)[k]; return !!(x && x.protocolo && !x.cancelado); };

async function rnvPedir(op, corpo) {
  const I = rnvInteg();
  if (!I || !I.url) throw new Error('Escolha e configure a integradora do Renave.');
  const L = loja(), rota = (I.rotas && I.rotas[op]) || RNV_ROTAS[op];
  const h = I.token ? { [I.cabecalho || 'Authorization']: (I.prefixo || '') + I.token } : {};
  if (I.extraNome && I.extraValor) h[I.extraNome] = I.extraValor;
  const r = await window.api.httpPost(I.url.replace(/\/+$/, '') + rota, { origem: 'AutoX', versao: '4.9.0', operacao: op, ambiente: I.ambiente || 'producao', estabelecimento: { razao_social: L.razao || data.settings.storeName, cnpj: soDig(L.cnpj), codigo_integradora: I.codigoLoja || '' }, usuario: me?.nome || '', ...corpo }, h);
  let j = null; try { j = JSON.parse(r.text || ''); } catch { }
  if (!r.ok) throw new Error((j && (j.mensagem || j.erro || j.message)) || (r.status ? `A integradora respondeu com erro (HTTP ${r.status}).` : 'Não foi possível falar com a integradora: ' + (r.error || 'sem conexão') + '.'));
  if (j && j.ok === false) throw new Error(j.mensagem || j.erro || 'O Renave recusou o pedido.');
  return j || {};
}
function rnvRegistrar(o) { const H = rnvHist(); H.unshift({ id: uid(), em: Date.now(), por: me?.nome || '', integradora: rnvInteg()?.nome || '', ...o }); H.length = Math.min(H.length, 2000); save(); }

/* dados do veículo e das partes, puxados do estoque e da venda */
function rnvDados(c, op) {
  const p = c?.parties || {}, s = c && saleOf(c), cl = s && data.clients.find(x => x.id === s.client), b = p.buyer || cl || {}, v = p.seller || {}, R = rnvDe(c);
  const consig = c?.origin === 'Consignado';
  return {
    placa: c?.plate || '', renavam: p.renavam || '', chassi: p.chassi || '', km: c?.km ? String(c.km) : '', km_data: today(),
    tipo_entrada: consig ? 'consignacao' : 'propria', data_entrada: c?.entry || today(), valor_compra: c?.cost ? fmtMoneyIn(c.cost) : '', nfe_entrada: R.nfeEntrada || '',
    v_doc: v.doc || '', v_nome: v.name || '', v_email: v.email || '', consig_fim: c?.consign?.start && c?.consign?.term ? new Date(new Date(c.consign.start + 'T12:00').getTime() + c.consign.term * 864e5).toISOString().slice(0, 10) : '',
    data_saida: s?.date || today(), valor_venda: s ? fmtMoneyIn(s.price) : c?.price ? fmtMoneyIn(c.price) : '', nfe_saida: s?.nf?.chave || R.nfeSaida || '',
    c_doc: b.doc || '', c_nome: b.name || s?.customer || '', c_email: b.email || '', c_fone: b.cell || b.phone || '', c_cep: b.cep || '', c_end: b.address || '', c_num: b.number || '', c_compl: b.complement || '', c_bairro: b.district || '',
    c_cidade: String(b.city || '').replace(/\s*[-/]\s*[A-Z]{2}$/, ''), c_uf: b.uf || (String(b.city || '').match(/[A-Z]{2}$/) || [loja().uf || 'SP'])[0],
    destino_cnpj: '', destino_nome: '', valor_transf: c?.price ? fmtMoneyIn(c.price) : '', nfe_transf: '',
    cancelar: R.saida?.protocolo && !R.saida.cancelado ? 'saida' : 'entrada', protocolo: (R.saida?.protocolo && !R.saida.cancelado ? R.saida.protocolo : R.entrada?.protocolo) || '', motivo: ''
  };
}
function rnvEscolher(id) { ui.rnvCar = id; ui.rnvForm = null; ui.rnvRes = null; render(); }
function rnvPlaca(el) { const c = data.cars.find(x => placaFmt(x.plate) === placaFmt(el.value)); if (c && c.id !== ui.rnvCar) rnvEscolher(c.id); }
function rnvAba(a) { ui.rnvAba = a; ui.rnvRes = null; ui.rnvForm = ui.rnvCar ? null : ui.rnvForm; render(); }

function rnvTopo() {
  const R = rnvCfg(), I = rnvInteg(), ativo = rnvAtivo(), adm = can('config');
  return `<div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/renave.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">Renave</h2><p class="muted" style="margin:0">Registro Nacional de Veículos em Estoque: entrada, saída, transferência e consulta do estoque da loja, pela integradora autorizada que a loja contratar.</p></div>
    <span class="dstatus ${ativo ? 'on' : ''}">${ativo ? '● Integradora ativa' : '● Pronto para integração'}</span></div>
    <div class="row rnv-integ" style="gap:8px;margin-top:12px;align-items:center"><label style="margin:0;display:flex;align-items:center;gap:8px;font-weight:600">Integradora
      <select ${adm ? '' : 'disabled'} onchange="if(this.value==='+'){rnvConfig();this.value='${esc(R.ativa)}'}else{rnvCfg().ativa=this.value;save();render()}" style="min-width:230px">
        <option value="">— escolha a integradora —</option>${R.integradoras.map(x => `<option value="${esc(x.id)}" ${x.id === R.ativa ? 'selected' : ''}>${esc(x.nome)}${x.ambiente === 'homologacao' ? ' (homologação)' : ''}</option>`).join('')}${adm ? '<option value="+">+ Cadastrar integradora…</option>' : ''}</select></label>
      ${adm ? `<button class="secondary sm" onclick="rnvConfig(${I ? `'${esc(I.id)}'` : ''})">⚙ ${I ? 'Configurar integradora' : 'Cadastrar integradora'}</button>` : ''}${adm && I?.url ? `<button class="secondary sm" onclick="rnvTestar()">Testar conexão</button>` : ''}<button class="secondary sm" onclick="rnvFormato()">{ } Formato dos dados</button>
      ${!ativo ? `<small class="muted">${adm ? 'Cadastre a integradora que a loja contratou (endereço da API e chave de acesso que ela fornecer).' : 'O administrador precisa escolher e configurar a integradora.'}</small>` : `<small class="muted" style="margin-left:auto">${I.ambiente === 'homologacao' ? '⚠ Ambiente de homologação (testes)' : 'Ambiente de produção'}</small>`}</div></div>`;
}

function rnvPendencias() {
  const est = data.cars.filter(c => !saleOf(c) && !rnvTem(c, 'entrada')), vend = data.cars.filter(c => saleOf(c) && rnvTem(c, 'entrada') && !rnvTem(c, 'saida') && !rnvTem(c, 'transferencia'));
  if (!est.length && !vend.length) return '';
  const chip = (c, a) => `<button type="button" class="rnv-chip" onclick="ui.rnvAba='${a}';rnvEscolher(${c.id})"><b>${esc(c.plate || 'sem placa')}</b> ${esc(c.name)}</button>`;
  return `<div class="panel rnv-pend"><h3 style="margin:0 0 8px">Pendências no Renave</h3>
    ${est.length ? `<p><span class="tag bad">${est.length}</span> no estoque sem entrada registrada:</p><div class="rnv-chips">${est.slice(0, 30).map(c => chip(c, 'entrada')).join('')}</div>` : ''}
    ${vend.length ? `<p><span class="tag bad">${vend.length}</span> vendidos sem saída registrada:</p><div class="rnv-chips">${vend.slice(0, 30).map(c => chip(c, 'saida')).join('')}</div>` : ''}</div>`;
}

function vRenave() {
  const aba = ui.rnvAba || 'entrada', c = car(ui.rnvCar), d = ui.rnvForm || rnvDados(c, aba), R = rnvDe(c);
  const f = (n, l, extra = '', cls = '') => `<label class="ef-${n} ${cls}">${l}<input name="${n}" value="${esc(d[n] || '')}" ${extra}></label>`;
  const sel = (n, l, ops) => `<label class="ef-${n}">${l}<select name="${n}" onchange="ui.rnvForm=Object.fromEntries(new FormData(this.form));render()">${ops.map(([v, t]) => `<option value="${v}" ${d[n] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const nfe = (n, l) => f(n, l, 'inputmode="numeric" maxlength="54" placeholder="44 dígitos" oninput="this.value=this.value.replace(/[^0-9 ]/g,\'\')"', 'rnv-nfe');
  const veic = `<div class="ef-row"><label class="ef-placa">Placa<input name="placa" value="${esc(d.placa || '')}" required maxlength="8" style="text-transform:uppercase" onchange="rnvPlaca(this)"></label>${ecrvLupa('rnvEscolher')}${f('renavam', 'Renavam', 'required inputmode="numeric" maxlength="11"')}${f('chassi', 'Chassi', 'maxlength="17" style="text-transform:uppercase"')}</div>`;
  const hodo = `<div class="ef-row">${f('km', 'Hodômetro (km)', 'required inputmode="numeric"')}${f('km_data', 'Data da medição', 'type="date" required')}</div>`;
  const situ = c ? `<div class="rnv-situ">${['entrada', 'saida', 'transferencia', 'devolucao'].map(k => R[k]?.protocolo ? `<span class="tag ${R[k].cancelado ? '' : 'ok'}">${{ entrada: 'Entrada', saida: 'Saída', transferencia: 'Transferência', devolucao: 'Devolução' }[k]} ${R[k].cancelado ? 'cancelada' : 'registrada'} • ${esc(R[k].protocolo)} • ${fdate(R[k].data)}</span>` : '').join('') || '<span class="tag">Sem registro no Renave</span>'}</div>` : '';
  const btn = (txt, fn) => `<button type="button" ${rnvAtivo() ? '' : 'disabled title="Disponível depois de escolher a integradora"'} onclick="${fn}">${txt}</button>`;
  let corpo = '';
  if (aba === 'entrada') corpo = `${veic}${hodo}
    <div class="ef-row">${sel('tipo_entrada', 'Tipo de entrada', [['propria', 'Compra — veículo próprio da loja'], ['consignacao', 'Consignação — o dono continua proprietário']])}${f('data_entrada', 'Data de entrada', 'type="date" required')}
      ${d.tipo_entrada === 'consignacao' ? f('consig_fim', 'Fim do contrato de consignação', 'type="date"') : f('valor_compra', 'Valor de compra', 'required ' + MONA)}</div>
    ${d.tipo_entrada === 'consignacao' ? '' : `<div class="ef-row">${nfe('nfe_entrada', 'Chave da NF-e de entrada')}</div>`}
    <fieldset class="ef-comprador"><legend>*** ${d.tipo_entrada === 'consignacao' ? 'Proprietário (consignante)' : 'Vendedor (proprietário anterior)'} ***</legend>
      <div class="ef-row">${f('v_doc', 'CPF/CNPJ', 'required inputmode="numeric" onblur="this.value=fmtDoc(this.value)"')}${f('v_nome', 'Nome', 'required')}${f('v_email', 'E-mail', 'type="email"')}</div></fieldset>
    <div class="ef-botoes">${btn('⬇ Registrar entrada no Renave', 'rnvEnviar(\'entrada\')')}<button type="button" class="secondary" onclick="ui.rnvCar=null;ui.rnvForm=null;ui.rnvRes=null;render()">Limpar campos</button></div>`;
  else if (aba === 'saida') corpo = `${veic}${hodo}
    <div class="ef-row">${f('data_saida', 'Data da venda', 'type="date" required')}${f('valor_venda', 'Valor da venda', 'required ' + MONA)}${nfe('nfe_saida', 'Chave da NF-e de saída')}</div>
    <fieldset class="ef-comprador"><legend>*** Dados do Comprador ***</legend>
      <div class="ef-row">${f('c_doc', 'CPF/CNPJ', 'required inputmode="numeric" onblur="this.value=fmtDoc(this.value)"')}${f('c_nome', 'Nome', 'required')}</div>
      <div class="ef-row">${f('c_email', 'E-mail', 'type="email" required')}${f('c_fone', 'Telefone / celular')}</div>
      <div class="ef-row">${f('c_cep', 'C.E.P.', 'required inputmode="numeric" onblur="evCep&&this.value.replace(/\\D/g,\'\').length===8&&rnvCep(this)"')}${f('c_end', 'Endereço', 'required')}${f('c_num', 'Número', 'required')}</div>
      <div class="ef-row">${f('c_compl', 'Complemento')}${f('c_bairro', 'Bairro', 'required')}${f('c_cidade', 'Município', 'required')}${f('c_uf', 'UF', 'required maxlength="2" style="text-transform:uppercase"')}</div></fieldset>
    <div class="ef-botoes">${btn('⬆ Registrar saída no Renave', 'rnvEnviar(\'saida\')')}<button type="button" class="secondary" onclick="ui.rnvCar=null;ui.rnvForm=null;ui.rnvRes=null;render()">Limpar campos</button></div>
    <p class="muted" style="margin:10px 0 0">A saída por venda ao consumidor final gera a ATPV-e / termo de saída para o comprador assinar. ${c && saleOf(c) && !saleOf(c).nf?.chave ? 'Esta venda ainda não tem NF-e emitida no módulo Nota Fiscal.' : ''}</p>`;
  else if (aba === 'transferencia') corpo = `${veic}${hodo}
    <fieldset class="ef-comprador"><legend>*** Estabelecimento de destino ***</legend>
      <div class="ef-row">${f('destino_cnpj', 'CNPJ do destino', 'required inputmode="numeric" onblur="this.value=fmtDoc(this.value)"')}${f('destino_nome', 'Razão social')}</div></fieldset>
    <div class="ef-row" style="margin-top:12px">${f('valor_transf', 'Valor', MONA)}${nfe('nfe_transf', 'Chave da NF-e de transferência')}</div>
    <div class="ef-botoes">${btn('⇄ Registrar transferência', 'rnvEnviar(\'transferencia\')')}</div>
    <p class="muted" style="margin:10px 0 0">Para mover o veículo para outra revenda ou filial que também usa o Renave.</p>`;
  else if (aba === 'devolucao') corpo = `${veic}${hodo}
    <div class="ef-row">${f('motivo', 'Motivo da devolução', 'placeholder="Ex.: fim do contrato de consignação"')}</div>
    <div class="ef-botoes">${btn('↩ Registrar devolução ao proprietário', 'rnvEnviar(\'devolucao\')')}</div>
    <p class="muted" style="margin:10px 0 0">Tira do estoque um veículo consignado que volta para o dono sem ser vendido.</p>`;
  else if (aba === 'cancelamento') corpo = `${veic}
    <div class="ef-row">${sel('cancelar', 'Cancelar o registro de', [['entrada', 'Entrada no estoque'], ['saida', 'Saída por venda'], ['transferencia', 'Transferência'], ['devolucao', 'Devolução de consignado']])}${f('protocolo', 'Protocolo / número do registro', 'required')}</div>
    <div class="ef-row">${f('motivo', 'Motivo do cancelamento', 'required')}</div>
    <div class="ef-botoes">${btn('✕ Cancelar registro no Renave', 'rnvEnviar(\'cancelamento\')')}</div>
    <p class="muted" style="margin:10px 0 0">O Renave só aceita cancelamento dentro do prazo e das regras da Senatran. A integradora informa se foi aceito.</p>`;
  else corpo = `<div class="ef-row"><label class="ef-placa">Placa<input name="placa" value="${esc(d.placa || '')}" maxlength="8" style="text-transform:uppercase" onchange="rnvPlaca(this)"></label>${ecrvLupa('rnvEscolher')}${f('renavam', 'Renavam', 'inputmode="numeric" maxlength="11"')}${f('chassi', 'Chassi', 'maxlength="17" style="text-transform:uppercase"')}</div>
    <div class="ef-botoes">${btn('🔍 Consultar este veículo no Renave', 'rnvConsultarVeiculo()')}${btn('📋 Listar o estoque da loja no Renave', 'rnvListarEstoque()')}</div>
    ${ui.rnvLista ? rnvListaHtml() : ''}`;
  return `<div class="ecrvpg rnvpg">${rnvTopo()}${rnvPendencias()}
  <div class="panel"><div class="rnv-abas">${RNV_OPS.map(([k, t]) => `<button type="button" class="${k === aba ? 'on' : ''}" onclick="rnvAba('${k}')">${t}</button>`).join('')}</div>
  <form id="rnvF" class="ecrv-form ecrv-caixa" onsubmit="event.preventDefault()" oninput="ui.rnvForm=Object.fromEntries(new FormData(this))">${situ}${corpo}</form>
  ${ui.rnvRes ? ecrvResultado(ui.rnvRes, ui.rnvRes.pdf ? ecrvPdfBotoes('renave', ui.rnvRes.carId) : '').replace(/e-CRV/g, 'Renave') : ''}</div>
  <div class="panel"><h2 style="margin-top:0">Histórico do Renave</h2>${rnvHistTab()}</div></div>`;
}
function rnvCep(el) { const fm = el.form, cep = soDig(el.value); window.api.httpGet('https://viacep.com.br/ws/' + cep + '/json/').then(r => { let j = {}; try { j = JSON.parse(r.text || '{}'); } catch { } if (j.erro || !r.ok) return; const set = (n, v) => { if (fm[n] && !fm[n].value) fm[n].value = v || ''; }; set('c_end', j.logradouro); set('c_bairro', j.bairro); set('c_cidade', j.localidade); set('c_uf', j.uf); ui.rnvForm = Object.fromEntries(new FormData(fm)); }).catch(() => { }); }

function rnvHistTab() {
  const F = ui.rnvFiltro ||= { placa: '', de: '', ate: '' };
  const di = F.de ? new Date(F.de + 'T00:00').getTime() : 0, df = F.ate ? new Date(F.ate + 'T23:59:59').getTime() : Infinity, pq = placaFmt(F.placa);
  const todos = rnvHist(), H = todos.filter(h => (!pq || placaFmt(h.placa).includes(pq)) && h.em >= di && h.em <= df);
  const OPN = { entrada: 'Entrada', saida: 'Saída', transferencia: 'Transferência', devolucao: 'Devolução', cancelamento: 'Cancelamento', consulta: 'Consulta', estoque: 'Lista do estoque' };
  return `<div class="ecrv-filtro"><label>Placa<input value="${esc(F.placa)}" placeholder="ABC1D23" maxlength="8" style="text-transform:uppercase" onchange="ui.rnvFiltro.placa=this.value;render()"></label>
    <label>De<input type="date" value="${esc(F.de)}" onchange="ui.rnvFiltro.de=this.value;render()"></label><label>Até<input type="date" value="${esc(F.ate)}" onchange="ui.rnvFiltro.ate=this.value;render()"></label>
    ${F.placa || F.de || F.ate ? `<button type="button" class="ghost sm" onclick="ui.rnvFiltro={placa:'',de:'',ate:''};render()">Limpar filtro</button>` : ''}<span class="grow"></span><small class="muted">${H.length} de ${todos.length}</small></div>
  ${!todos.length ? '<p class="muted" style="margin:0">Nenhum registro ainda.</p>' : !H.length ? '<p class="muted" style="margin:0">Nenhum registro com esse filtro.</p>'
    : table(['Data', 'Placa', 'Operação', 'Protocolo', 'Situação', 'Integradora', 'Por'], H.slice(0, 150).map(h => [ftime(h.em), `<b>${esc(h.placa || '—')}</b>`, esc(OPN[h.op] || h.op), esc(h.protocolo || '—'), h.ok ? `<span class="tag ok">${esc(h.situacao || 'Concluído')}</span>` : `<span class="red" title="${esc(h.mensagem || '')}">Falhou</span>`, esc(h.integradora || ''), esc(h.por || '')]))}`;
}

function rnvLer(op) {
  const fm = $('rnvF'); if (!fm.reportValidity()) return null;
  const d = Object.fromEntries(new FormData(fm)); ui.rnvForm = d;
  for (const n of ['nfe_entrada', 'nfe_saida', 'nfe_transf']) if (d[n] && soDig(d[n]).length !== 44) { alert('A chave da NF-e precisa ter 44 dígitos.'); fm[n]?.focus(); return null; }
  if (op === 'entrada' && d.tipo_entrada !== 'consignacao' && !soDig(d.nfe_entrada)) { if (!confirm('A entrada de veículo próprio normalmente exige a chave da NF-e de entrada. Enviar mesmo assim?')) return null; }
  return d;
}
function rnvCorpo(op, d) {
  const veiculo = { placa: placaFmt(d.placa), renavam: soDig(d.renavam), chassi: String(d.chassi || '').toUpperCase(), hodometro: soDig(d.km), data_medicao_hodometro: d.km_data || today() };
  const ref = { veiculo_id: ui.rnvCar || null };
  if (op === 'entrada') return { tipo: d.tipo_entrada === 'consignacao' ? 'consignacao' : 'propria', veiculo, data_entrada: d.data_entrada, valor_compra: d.tipo_entrada === 'consignacao' ? null : num(d.valor_compra) || 0, nfe_chave: soDig(d.nfe_entrada) || null, consignacao_fim: d.tipo_entrada === 'consignacao' ? d.consig_fim || null : null, proprietario_anterior: { cpf_cnpj: soDig(d.v_doc), nome: d.v_nome, email: d.v_email }, referencia: ref };
  if (op === 'saida') return { veiculo, venda: { data: d.data_saida, valor: num(d.valor_venda) || 0, nfe_chave: soDig(d.nfe_saida) || null }, comprador: { cpf_cnpj: soDig(d.c_doc), nome: d.c_nome, email: d.c_email, telefone: d.c_fone, cep: soDig(d.c_cep), endereco: d.c_end, numero: d.c_num, complemento: d.c_compl, bairro: d.c_bairro, municipio: d.c_cidade, uf: String(d.c_uf || '').toUpperCase() }, referencia: ref };
  if (op === 'transferencia') return { veiculo, destino: { cnpj: soDig(d.destino_cnpj), razao_social: d.destino_nome }, valor: num(d.valor_transf) || 0, nfe_chave: soDig(d.nfe_transf) || null, referencia: ref };
  if (op === 'devolucao') return { veiculo, motivo: d.motivo || '', referencia: ref };
  if (op === 'cancelamento') return { registro: d.cancelar, protocolo: d.protocolo, motivo: d.motivo, veiculo: { placa: veiculo.placa, renavam: veiculo.renavam, chassi: veiculo.chassi }, referencia: ref };
}
async function rnvEnviar(op) {
  const d = rnvLer(op); if (!d) return;
  const placa = placaFmt(d.placa), NOME = { entrada: 'a ENTRADA no estoque', saida: 'a SAÍDA por venda', transferencia: 'a TRANSFERÊNCIA', devolucao: 'a DEVOLUÇÃO do consignado', cancelamento: 'o CANCELAMENTO' }[op];
  const resumo = op === 'saida' ? `\nComprador: ${d.c_nome} (${d.c_doc})\nValor: ${money(num(d.valor_venda) || 0)}` : op === 'entrada' ? `\n${d.tipo_entrada === 'consignacao' ? 'Consignação' : 'Compra'} de ${d.v_nome} (${d.v_doc})` : op === 'transferencia' ? `\nDestino: ${d.destino_cnpj}` : op === 'cancelamento' ? `\nProtocolo ${d.protocolo}` : '';
  if (!confirm(`Registrar ${NOME} no Renave?\n\n${placa} • Renavam ${d.renavam}${resumo}\n\nIntegradora: ${rnvInteg()?.nome}${rnvInteg()?.ambiente === 'homologacao' ? ' (homologação)' : ''}`)) return;
  const b = document.querySelector('#rnvF .ef-botoes button'); if (b) { b.disabled = true; b.textContent = 'Enviando ao Renave…'; }
  try {
    const j = await rnvPedir(op, rnvCorpo(op, d));
    const pdf = await ecrvPdf(j).catch(() => null);
    if (pdf) ECRV_PDFS.renave = { nome: `Renave ${op} ${placa}.pdf`, bytes: pdf, nota: `Renave — ${op} ${j.protocolo || placa}` };
    const c = car(ui.rnvCar);
    if (c) {
      const R = rnvDe(c);
      if (op === 'cancelamento') R[d.cancelar] = { protocolo: R[d.cancelar]?.protocolo || d.protocolo, data: today(), cancelado: true, cancelamento: j.protocolo || '' };
      else R[op] = { protocolo: j.protocolo || j.id || '', data: today(), situacao: j.situacao || '' };
      if (op === 'entrada' && d.nfe_entrada) R.nfeEntrada = soDig(d.nfe_entrada);
      if (op === 'saida' && d.nfe_saida) R.nfeSaida = soDig(d.nfe_saida);
    }
    ui.rnvRes = { ...j, pdf: !!pdf, carId: ui.rnvCar, mensagem: j.mensagem || 'Registro feito no Renave.' };
    rnvRegistrar({ op, placa, ok: true, protocolo: j.protocolo || '', situacao: j.situacao || 'Registrado', mensagem: j.mensagem || '' });
    toast('Renave: registro concluído.');
  } catch (e) { ui.rnvRes = { _erro: e.message }; rnvRegistrar({ op, placa, ok: false, mensagem: e.message }); }
  render();
}
async function rnvConsultarVeiculo() {
  const fm = $('rnvF'), d = Object.fromEntries(new FormData(fm)); ui.rnvForm = d;
  if (!placaFmt(d.placa) && !soDig(d.renavam) && !d.chassi) return alert('Informe a placa, o Renavam ou o chassi.');
  try { const j = await rnvPedir('veiculo', { veiculo: { placa: placaFmt(d.placa), renavam: soDig(d.renavam), chassi: String(d.chassi || '').toUpperCase() } }); ui.rnvRes = { ...j, mensagem: j.mensagem || 'Consulta realizada no Renave.' }; rnvRegistrar({ op: 'consulta', placa: placaFmt(d.placa), ok: true, situacao: j.situacao || 'Consultado' }); }
  catch (e) { ui.rnvRes = { _erro: e.message }; rnvRegistrar({ op: 'consulta', placa: placaFmt(d.placa), ok: false, mensagem: e.message }); }
  render();
}
async function rnvListarEstoque() {
  try { const j = await rnvPedir('estoque', {}); ui.rnvLista = Array.isArray(j.veiculos) ? j.veiculos : []; ui.rnvRes = null; rnvRegistrar({ op: 'estoque', placa: '', ok: true, situacao: ui.rnvLista.length + ' veículo(s)' }); }
  catch (e) { ui.rnvRes = { _erro: e.message }; ui.rnvLista = null; rnvRegistrar({ op: 'estoque', placa: '', ok: false, mensagem: e.message }); }
  render();
}
function rnvListaHtml() {
  const L = ui.rnvLista || [], meus = new Map(data.cars.filter(c => !saleOf(c)).map(c => [placaFmt(c.plate), c]));
  const noRenave = new Set(L.map(v => placaFmt(v.placa)));
  const faltam = [...meus.keys()].filter(p => p && !noRenave.has(p));
  return `<div class="ecrv-grade" style="padding:8px">${table(['Placa', 'Renavam', 'Chassi', 'Entrada', 'Tipo', 'Situação', 'No AutoX'], L.map(v => { const c = meus.get(placaFmt(v.placa)); return [`<b>${esc(v.placa || '')}</b>`, esc(v.renavam || ''), esc(v.chassi || ''), esc(v.data_entrada ? fdate(v.data_entrada) : ''), esc(v.tipo === 'consignacao' ? 'Consignado' : v.tipo === 'propria' ? 'Próprio' : (v.tipo || '')), esc(v.situacao || ''), c ? `<span class="tag ok">${esc(c.name)}</span>` : '<span class="tag bad">Não cadastrado</span>']; }))}
    ${faltam.length ? `<p style="margin:10px 4px 2px"><span class="tag bad">${faltam.length}</span> no estoque do AutoX e não aparecem no Renave: <b>${faltam.map(esc).join(', ')}</b></p>` : L.length ? '<p class="muted" style="margin:10px 4px 2px">✓ O estoque do AutoX confere com o Renave.</p>' : ''}</div>`;
}

/* ---------- cadastro das integradoras ---------- */
window.rnvConfig = function (id) {
  if (!can('config')) return;
  const R = rnvCfg(), I = R.integradoras.find(x => x.id === id) || { id: '', nome: '', url: '', token: '', cabecalho: 'Authorization', prefixo: 'Bearer ', ambiente: 'producao', codigoLoja: '', rotas: {} };
  const rotas = Object.keys(RNV_ROTAS).map(k => `<label class="s6">${RNV_ROTA_NOME[k]}<input name="r_${k}" value="${esc((I.rotas || {})[k] || '')}" placeholder="${RNV_ROTAS[k]}"></label>`).join('');
  modal(I.id ? 'Integradora do Renave — ' + I.nome : 'Cadastrar integradora do Renave', `<p class="muted" style="margin-top:0">O Renave é operado por <b>integradoras autorizadas pela Senatran</b>. Cadastre a que sua loja contratou com o endereço da API e a chave de acesso que ela fornecer. Você pode cadastrar mais de uma e escolher qual usar.</p>
    <div class="g12"><label class="s6">Nome da integradora<input name="nome" required value="${esc(I.nome)}" placeholder="Ex.: nome da empresa contratada"></label>
    <label class="s3">Ambiente<select name="ambiente"><option value="producao" ${I.ambiente !== 'homologacao' ? 'selected' : ''}>Produção</option><option value="homologacao" ${I.ambiente === 'homologacao' ? 'selected' : ''}>Homologação (testes)</option></select></label>
    <label class="s3">Código da loja na integradora<input name="codigoLoja" value="${esc(I.codigoLoja || '')}" placeholder="se ela pedir"></label>
    <label class="s12">Endereço base da API<input name="url" value="${esc(I.url)}" placeholder="https://api.integradora.com.br/v1"></label>
    <label class="s6">Chave / token de acesso<input name="token" value="${esc(I.token)}" autocomplete="off"></label><label class="s3">Cabeçalho<input name="cabecalho" value="${esc(I.cabecalho || 'Authorization')}"></label><label class="s3">Prefixo<input name="prefixo" value="${esc(I.prefixo ?? 'Bearer ')}"></label>
    <label class="s6">Cabeçalho extra (opcional)<input name="extraNome" value="${esc(I.extraNome || '')}" placeholder="Ex.: X-Cliente-Id"></label><label class="s6">Valor do cabeçalho extra<input name="extraValor" value="${esc(I.extraValor || '')}"></label>
    <label class="s12" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="usar" style="width:auto;margin:0" ${!I.id || R.ativa === I.id ? 'checked' : ''}> Usar esta integradora na loja</label></div>
    ${I.id ? `<p style="margin:10px 0 0"><button type="button" class="ghost sm" style="color:#b91c1c" onclick="rnvExcluirInteg('${esc(I.id)}')">Excluir esta integradora</button></p>` : ''}
    <details class="rnv-rotas"><summary>Endereços de cada operação (avançado — só se a integradora pedir caminhos diferentes)</summary><div class="g12">${rotas}</div></details>`, (v, form) => {
    if (!v.nome.trim()) { alert('Informe o nome da integradora.'); return false; }
    if (v.url.trim() && !/^https:\/\//.test(v.url.trim()) && !(window.AG_TESTE_HTTP && /^http:\/\/localhost/.test(v.url.trim()))) { alert('O endereço precisa começar com https://'); return false; }
    const novo = { ...I, id: I.id || uid().toString(36), nome: v.nome.trim(), url: v.url.trim().replace(/\/+$/, ''), token: v.token.trim(), cabecalho: v.cabecalho.trim() || 'Authorization', prefixo: v.prefixo, ambiente: v.ambiente, codigoLoja: v.codigoLoja.trim(), extraNome: v.extraNome.trim(), extraValor: v.extraValor.trim(),
      rotas: Object.fromEntries(Object.keys(RNV_ROTAS).map(k => [k, (v['r_' + k] || '').trim()]).filter(([, x]) => x).map(([k, x]) => [k, x.startsWith('/') ? x : '/' + x])) };
    const i = R.integradoras.findIndex(x => x.id === novo.id); if (i >= 0) R.integradoras[i] = novo; else R.integradoras.push(novo);
    if (form.usar.checked) R.ativa = novo.id; else if (R.ativa === novo.id) R.ativa = '';
    save(); toast('Integradora salva.'); setTimeout(render, 30);
  }, { wide: true });
};
function rnvExcluirInteg(id) {
  const R = rnvCfg(), I = R.integradoras.find(x => x.id === id); if (!I || !confirm('Excluir a integradora ' + I.nome + '? O histórico continua guardado.')) return;
  R.integradoras = R.integradoras.filter(x => x.id !== id); if (R.ativa === id) R.ativa = ''; save(); dlg.close(); render();
}
async function rnvTestar() {
  toast('Testando a conexão com a integradora…');
  try { const j = await rnvPedir('status', { teste: true }); alert('Conexão com a integradora OK.' + (j.mensagem ? '\n\n' + j.mensagem : '') + (j.renave ? '\nRenave: ' + j.renave : '')); }
  catch (e) { alert('Não foi possível conectar à integradora.\n\n' + e.message); }
}
function rnvFormato() {
  const base = { origem: 'AutoX', versao: '4.9.0', operacao: '…', ambiente: 'producao', estabelecimento: { razao_social: 'REVENDA EXEMPLO LTDA', cnpj: '12345678000190', codigo_integradora: '' }, usuario: 'NOME DO USUÁRIO' };
  const v = { placa: 'ABC1D23', renavam: '01234567890', chassi: '9BWZZZ377VT004251', hodometro: '45000', data_medicao_hodometro: '2027-01-10' };
  const comp = { cpf_cnpj: '52998224725', nome: 'NOME DO COMPRADOR', email: 'comprador@email.com', telefone: '16999990000', cep: '14800000', endereco: 'RUA EXEMPLO', numero: '100', complemento: '', bairro: 'CENTRO', municipio: 'ARARAQUARA', uf: 'SP' };
  const ok = (p, x = {}) => ({ ok: true, protocolo: p, situacao: 'Registrado', mensagem: 'Registro realizado no Renave', ...x });
  const ex = [
    ['status', { ...base, operacao: 'status', teste: true }, { ok: true, mensagem: 'Integradora no ar', renave: 'conectado' }],
    ['entrada', { ...base, operacao: 'entrada', tipo: 'propria', veiculo: v, data_entrada: '2027-01-10', valor_compra: 38000, nfe_chave: '35270112345678000190550010000012341000012345', consignacao_fim: null, proprietario_anterior: { cpf_cnpj: '11122233396', nome: 'NOME DO VENDEDOR', email: '' }, referencia: { veiculo_id: 12 } }, ok('RNV-E-000123')],
    ['saida', { ...base, operacao: 'saida', veiculo: v, venda: { data: '2027-02-01', valor: 45000, nfe_chave: '35270212345678000190550010000012351000012356' }, comprador: comp, referencia: { veiculo_id: 12 } }, ok('RNV-S-000456', { pdf_base64: '<ATPV-e / termo de saída em base64 (opcional)>' })],
    ['transferencia', { ...base, operacao: 'transferencia', veiculo: v, destino: { cnpj: '98765432000110', razao_social: 'OUTRA REVENDA LTDA' }, valor: 40000, nfe_chave: null, referencia: { veiculo_id: 12 } }, ok('RNV-T-000789')],
    ['devolucao', { ...base, operacao: 'devolucao', veiculo: v, motivo: 'Fim do contrato de consignação', referencia: { veiculo_id: 12 } }, ok('RNV-D-000321')],
    ['cancelamento', { ...base, operacao: 'cancelamento', registro: 'entrada', protocolo: 'RNV-E-000123', motivo: 'Lançado em duplicidade', veiculo: { placa: 'ABC1D23', renavam: '01234567890', chassi: '9BWZZZ377VT004251' } }, ok('RNV-C-000654', { situacao: 'Cancelado' })],
    ['veiculo', { ...base, operacao: 'veiculo', veiculo: { placa: 'ABC1D23', renavam: '', chassi: '' } }, { ok: true, situacao: 'Em estoque', campos: [{ rotulo: 'Estabelecimento', valor: 'REVENDA EXEMPLO LTDA' }, { rotulo: 'Entrada', valor: '10/01/2027' }, { rotulo: 'Tipo', valor: 'Próprio' }] }],
    ['estoque', { ...base, operacao: 'estoque' }, { ok: true, veiculos: [{ placa: 'ABC1D23', renavam: '01234567890', chassi: '9BWZZZ377VT004251', data_entrada: '2027-01-10', tipo: 'propria', situacao: 'Em estoque' }] }]
  ];
  modal('Formato da integração Renave', `<p class="muted" style="margin-top:0">Passe isto à integradora. O AutoX faz um <b>POST</b> com JSON para <code>endereço base + caminho</code>, com a chave no cabeçalho configurado (padrão <code>Authorization: Bearer &lt;chave&gt;</code>). Os caminhos podem ser trocados no cadastro da integradora. Em erro, responda <code>{"ok": false, "mensagem": "…"}</code>. Documentos podem vir em <code>pdf_base64</code> ou <code>pdf_url</code> (https).</p>
    ${ex.map(([k, q, s]) => `<h3 class="ecrv-sub">POST ${RNV_ROTAS[k]} <small class="muted">— ${RNV_ROTA_NOME[k]}</small></h3><div class="ecrv-json"><div><small>Pedido</small><pre class="jsonex">${esc(JSON.stringify(q, null, 2))}</pre></div><div><small>Resposta</small><pre class="jsonex">${esc(JSON.stringify(s, null, 2))}</pre></div></div>`).join('')}
    <button type="button" class="secondary sm" onclick="navigator.clipboard.writeText([...this.closest('form').querySelectorAll('h3,pre')].map(e=>e.textContent).join('\\n\\n'));toast('Formato copiado.')">Copiar tudo</button>`, () => { }, { ok: 'Fechar', wide: true });
}

/* ---------- página ---------- */
const _render45 = window.render;
window.render = function () {
  _render45();
  if (!me) return;
  if (page === RENAVE && liberado(RENAVE)) { document.body.classList.remove('portalpage'); $('content').innerHTML = bannerLic() + vRenave(); }
};
(function () {
  const st = document.createElement('style');
  st.textContent = `.rnv-abas{display:flex;gap:4px;flex-wrap:wrap}
.rnv-abas button{border-radius:10px 10px 0 0!important;border:1px solid var(--line)!important;border-bottom:0!important;background:var(--soft)!important;color:var(--axlink)!important;font-weight:700;padding:8px 14px!important;box-shadow:none!important}
.rnv-abas button.on{background:#2563eb!important;color:#fff!important;border-color:#2563eb!important}
.rnvpg .ecrv-caixa{border-radius:0 10px 10px 10px}
.rnvpg .rnv-nfe{flex:1 1 380px!important}
.rnvpg .ef-tipo_entrada{flex:0 1 340px!important}.rnvpg .ef-km,.rnvpg .ef-km_data,.rnvpg .ef-data_entrada,.rnvpg .ef-data_saida,.rnvpg .ef-valor_compra,.rnvpg .ef-valor_venda,.rnvpg .ef-consig_fim{flex:0 1 190px!important}
.rnvpg .ef-v_doc,.rnvpg .ef-c_doc,.rnvpg .ef-destino_cnpj{flex:0 1 230px!important}.rnvpg .ef-c_cep{flex:0 1 130px!important}.rnvpg .ef-c_num{flex:0 1 110px!important}.rnvpg .ef-c_uf{flex:0 0 64px!important}.rnvpg .ef-cancelar{flex:0 1 260px!important}
.rnv-situ{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.rnv-pend p{margin:6px 0}.rnv-chips{display:flex;gap:6px;flex-wrap:wrap}
.rnv-chip{background:var(--soft)!important;color:inherit!important;border:1px solid var(--line)!important;border-radius:999px!important;padding:4px 12px!important;font-size:12.5px;font-weight:500;box-shadow:none!important}
.rnv-chip:hover{border-color:#2563eb!important}
.rnv-rotas{margin-top:10px}.rnv-rotas summary{cursor:pointer;font-weight:600;font-size:13px;color:var(--axlink);margin-bottom:8px}`;
  document.head.appendChild(st);
})();
