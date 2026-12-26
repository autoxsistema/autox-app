/* ===== 4.2: ATPV-e Intenção de Venda, Impressão de CRLV-e e Pesquisas Detran E-CRV =====
   Os três falam com o e-CRV do Detran através do integrador do escritório (API).
   Enquanto o integrador não for configurado, as telas ficam prontas e mostram "Pronto para integração". */
const ATPV = 'ATPV-e Intenção de Venda', CRLV = 'Impressão de CRLV-e', ECRV = 'Pesquisas Detran E-CRV';
const ECRV_MODS = [[ATPV, '✍', 'atpv'], [CRLV, '⎙', 'crlv'], [ECRV, '🔍', 'ecrv']];
{ const G = groups['DOCUMENTAÇÃO'], i = G.findIndex(([p]) => p === DESP); G.splice(i < 0 ? G.length : i + 1, 0, ...ECRV_MODS.map(([p, ic]) => [p, ic])); }
for (const k of ['vendedor', 'auxiliar']) if (PAGINAS[k]) PAGINAS[k].push(ATPV, CRLV, ECRV);

const ECRV_PESQ = [
  ['veiculo', 'Dados do veículo', 'Cadastro no Detran: marca/modelo, ano, cor, combustível, categoria, município'],
  ['debitos', 'Débitos e multas', 'IPVA, licenciamento, multas e taxas em aberto'],
  ['restricoes', 'Restrições', 'Administrativa, judicial (RENAJUD), tributária, roubo/furto'],
  ['gravame', 'Gravame / financiamento', 'Alienação fiduciária e arrendamento (SNG)'],
  ['comunicacao', 'Comunicação de venda', 'Se já existe comunicação de venda registrada'],
  ['proprietario', 'Proprietário atual', 'Nome e CPF/CNPJ do proprietário no cadastro']
];
const ecrvApi = () => (data.settings.ecrvApi ||= { ativo: false, url: '', token: '', cabecalho: 'Authorization', prefixo: 'Bearer ' });
const ecrvHist = () => (data.settings.ecrvHist ||= []);
const ecrvAtivo = () => { const A = ecrvApi(); return !!(A.ativo && A.url); };
const soDig = s => String(s || '').replace(/\D/g, '');
const placaFmt = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
const anoAtual = () => new Date().getFullYear();

/* ---------- comunicação com o integrador ---------- */
async function ecrvPedir(rota, corpo) {
  const A = ecrvApi();
  if (!A.url) throw new Error('O integrador do e-CRV ainda não foi configurado.');
  const L = loja();
  const h = A.token ? { [A.cabecalho || 'Authorization']: (A.prefixo || '') + A.token } : {};
  const r = await window.api.httpPost(A.url.replace(/\/+$/, '') + rota, { origem: 'AutoX', versao: '4.9.0', loja: { razao_social: L.razao || data.settings.storeName, cnpj: L.cnpj || '' }, usuario: me?.nome || '', ...corpo }, h);
  let j = null; try { j = JSON.parse(r.text || ''); } catch { }
  if (!r.ok) throw new Error((j && (j.mensagem || j.erro || j.message)) || (r.status ? `O integrador respondeu com erro (HTTP ${r.status}).` : 'Não foi possível falar com o integrador: ' + (r.error || 'sem conexão') + '.'));
  if (j && j.ok === false) throw new Error(j.mensagem || j.erro || 'O e-CRV recusou o pedido.');
  return j || {};
}
async function ecrvPdf(j) {
  if (j.pdf_base64) return Uint8Array.from(atob(j.pdf_base64.replace(/^data:[^,]+,/, '')), c => c.charCodeAt(0));
  if (j.pdf_url) { const r = await window.api.httpGetBytes(j.pdf_url); if (r.ok) return r.bytes; throw new Error('Não foi possível baixar o PDF: ' + (r.error || '')); }
  return null;
}
function ecrvRegistrar(o) { const H = ecrvHist(); H.unshift({ id: uid(), em: Date.now(), por: me?.nome || '', ...o }); H.length = Math.min(H.length, 1000); save(); }

/* ---------- tokens: 1 token = 1 ATPV-e, 1 impressão de CRLV-e, 1 pesquisa, 1 NF-e emitida ou 1 consulta de débitos ---------- */
const TK_DE = { atpv: 'atpv', crlv: 'crlv', ecrv: 'pesquisa' }, TK_NOME = { atpv: 'ATPV-e ou CRLV-e', crlv: 'ATPV-e ou CRLV-e', doc: 'ATPV-e ou CRLV-e', pesquisa: 'pesquisas', nf: 'NF-e', debito: 'consulta de débitos', ia: 'IA SDR' };
function tokensCarregar() { if (ui.tkCarregando) return; ui.tkCarregando = true; apiJ('/api/tokens').then(r => { ui.tokens = r; }).catch(() => { ui.tokens = { erro: true }; }).finally(() => { ui.tkCarregando = false; if (/^#?\/(atpv|crlv|pesquisa|ecrv)/.test(location.hash) || document.querySelector('.ecrvpg') || ['Emissão de NF', 'Pesquisa de Débitos', SDR].includes(page)) render(); }); }
function tokensSelo(tipo) {
  const T = ui.tokens; if (!T) { tokensCarregar(); return '<span class="tkselo">🎟 …</span>'; }
  if (T.erro) return '';
  const n = T.saldo?.[tipo] ?? 0;
  return `<span class="tkselo ${n <= 0 ? 'zero' : n <= 3 ? 'pouco' : ''}" title="${T.origem === 'avaliacao' ? 'Cortesia da avaliação. Depois de ativar a assinatura, o saldo vem do plano e dos pacotes de tokens.' : '1 token = 1 uso. Os tokens valem 60 dias a partir da compra.' + (T.venc?.[tipo] ? ` ${T.venc[tipo].qtd} vencem em ${T.venc[tipo].em.split('-').reverse().join('/')}.` : '') + ' Para comprar mais, fale com o suporte do AutoX.'}">🎟 ${n} ${n === 1 ? 'token' : 'tokens'} de ${TK_NOME[tipo]}${T.origem === 'avaliacao' ? ' (avaliação)' : ''}${T.venc?.[tipo] && n > 0 && (new Date(T.venc[tipo].em) - Date.now()) < 15 * 864e5 ? ` · ${T.venc[tipo].qtd} vencem em ${T.venc[tipo].em.split('-').reverse().slice(0, 2).join('/')}` : ''}</span>`;
}
async function tokenUsar(tipo, ref) {
  const r = await apiJ('/api/tokens', { method: 'POST', body: { acao: 'usar', tipo, ref } });
  ui.tokens = r; return r;
}
function tokenDevolver(tipo, ref) { return apiJ('/api/tokens', { method: 'POST', body: { acao: 'devolver', tipo, ref } }).then(r => { ui.tokens = r; }).catch(() => { }); }
// executa um pedido ao e-CRV cobrando 1 token; se o pedido falhar, o token é devolvido
async function comToken(tipo, ref, fn) {
  await tokenUsar(tipo, ref);
  try { return await fn(); } catch (e) { await tokenDevolver(tipo, ref); throw e; }
}

/* ---------- partes comuns das telas ---------- */
function ecrvTopo(titulo, texto, ico) {
  const A = ecrvApi(), ativo = ecrvAtivo(), adm = can('config');
  return `<div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/${ico}.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">${titulo}</h2><p class="muted" style="margin:0">${texto}</p></div>
    ${tokensSelo(TK_DE[ico])}<span class="dstatus ${ativo ? 'on' : ''}">${ativo ? '● Integrador ativo' : '● Pronto para integração'}</span></div>
    <div class="row" style="gap:8px;margin-top:12px">${adm ? `<button class="secondary sm" onclick="ecrvConfig()">⚙ Configurar integrador</button>` : ''}${adm && A.url ? `<button class="secondary sm" onclick="ecrvTestar()">Testar conexão</button>` : ''}<button class="secondary sm" onclick="ecrvFormato()">{ } Formato dos dados</button>
    ${!ativo ? `<small class="muted">${adm ? 'Informe o endereço e a chave do integrador do escritório para liberar as consultas.' : 'O administrador precisa configurar o integrador do escritório.'}</small>` : `<small class="muted" style="margin-left:auto">e-CRV pelo integrador do escritório</small>`}</div></div>`;
}
function ecrvSelCarro(sel, onchange) {
  const vend = new Set(data.sales.map(s => s.car));
  const L = [...data.cars].sort((a, b) => (vend.has(b.id) - vend.has(a.id)) || String(b.entry || '').localeCompare(String(a.entry || '')));
  return `<select onchange="${onchange}"><option value="">— digitar os dados —</option>${L.map(c => `<option value="${c.id}" ${+sel === c.id ? 'selected' : ''}>${esc(c.plate || 'sem placa')} • ${esc(c.name)}${saleOf(c) ? ' — vendido' : ''}</option>`).join('')}</select>`;
}
const ecrvBtn = (txt, fn) => `<button ${ecrvAtivo() ? '' : 'disabled title="Disponível depois de configurar o integrador"'} onclick="${fn}">${txt}</button>`;
function ecrvHistTab(tipo) {
  const F = (ui.ecrvFiltro ||= {})[tipo] ||= { placa: '', de: '', ate: '' };
  const di = F.de ? new Date(F.de + 'T00:00').getTime() : 0, df = F.ate ? new Date(F.ate + 'T23:59:59').getTime() : Infinity, pq = placaFmt(F.placa);
  const todos = ecrvHist().filter(h => h.tipo === tipo), H = todos.filter(h => (!pq || placaFmt(h.placa).includes(pq)) && h.em >= di && h.em <= df);
  const filtro = `<div class="ecrv-filtro"><label>Placa<input value="${esc(F.placa)}" placeholder="ABC1D23" maxlength="8" style="text-transform:uppercase" oninput="ui.ecrvFiltro['${tipo}'].placa=this.value;ecrvHistAtualizar('${tipo}',this)"></label>
    <label>De<input type="date" value="${esc(F.de)}" onchange="ui.ecrvFiltro['${tipo}'].de=this.value;ecrvHistAtualizar('${tipo}',this)"></label><label>Até<input type="date" value="${esc(F.ate)}" onchange="ui.ecrvFiltro['${tipo}'].ate=this.value;ecrvHistAtualizar('${tipo}',this)"></label>
    ${F.placa || F.de || F.ate ? `<button type="button" class="ghost sm" onclick="ui.ecrvFiltro['${tipo}']={placa:'',de:'',ate:''};render()">Limpar filtro</button>` : ''}<span class="grow"></span><small class="muted">${H.length} de ${todos.length}</small></div>`;
  const corpo = !todos.length ? '<p class="muted" style="margin:0">Nenhum pedido ainda.</p>' : !H.length ? '<p class="muted" style="margin:0">Nenhum pedido encontrado com esse filtro.</p>'
    : table(['Data', 'Placa', tipo === 'pesquisa' ? 'Pesquisas' : 'Pedido', 'Situação', 'Por'], H.slice(0, 100).map(h => [ftime(h.em), `<b>${esc(h.placa || '')}</b>`, esc(h.resumo || h.protocolo || '—'), h.ok ? (h.situacao === 'Com pendências' ? `<span class="tag bad">Com pendências</span>` : `<span class="tag ok">${esc(h.situacao || 'Concluído')}</span>`) : `<span class="red" title="${esc(h.mensagem || '')}">Falhou</span>`, esc(h.por || '')]));
  return `<div class="ecrv-hist" data-tipo="${tipo}">${filtro}<div class="ecrv-hist-lista">${corpo}</div></div>`;
}
function ecrvHistAtualizar(tipo, el) {
  const box = el.closest('.ecrv-hist'), pos = el.selectionStart, nome = el.type === 'date' ? null : 1;
  const novo = document.createElement('div'); novo.innerHTML = ecrvHistTab(tipo);
  box.querySelector('.ecrv-hist-lista').replaceWith(novo.querySelector('.ecrv-hist-lista'));
  const cont = box.querySelector('.ecrv-filtro small'); if (cont) cont.textContent = novo.querySelector('.ecrv-filtro small').textContent;
}
function ecrvResultado(j, extra = '') {
  if (!j) return '';
  const campos = Array.isArray(j.campos) ? j.campos : j.dados && typeof j.dados === 'object' ? Object.entries(j.dados).map(([k, v]) => ({ rotulo: k.replace(/_/g, ' '), valor: typeof v === 'object' ? JSON.stringify(v) : v })) : [];
  return `<div class="ecrv-res ${j._erro ? 'erro' : 'ok'}"><div class="row" style="gap:10px;align-items:center"><b style="font-size:15px">${j._erro ? '⚠ ' + esc(j._erro) : '✓ ' + esc(j.mensagem || 'Pedido concluído no e-CRV.')}</b><span class="grow"></span>${j.protocolo ? `<span class="tag">Protocolo ${esc(j.protocolo)}</span>` : ''}${j.situacao ? tag(j.situacao) : ''}</div>
    ${campos.length ? `<div class="ecrv-campos">${campos.map(c => `<div><small>${esc(c.rotulo)}</small><b>${esc(c.valor ?? '—')}</b></div>`).join('')}</div>` : ''}${extra}</div>`;
}
function ecrvPdfBotoes(chave, carId) {
  return `<div class="row" style="gap:8px;margin-top:12px;justify-content:flex-start"><button class="sm" onclick="ecrvAbrirPdf('${chave}')">📄 Abrir / imprimir PDF</button>${carId ? `<button class="secondary sm" onclick="ecrvAnexar('${chave}',${carId})">📎 Anexar na ficha do veículo</button>` : ''}</div>`;
}
const ECRV_PDFS = {};
function ecrvAbrirPdf(k) { const p = ECRV_PDFS[k]; if (p) window.api.openBytes(p.nome, p.bytes); }
async function ecrvAnexar(k, carId) {
  const p = ECRV_PDFS[k], c = car(carId); if (!p || !c) return;
  if (c.files.some(f => f.note === p.nota)) return toast('Este documento já está na ficha.');
  const ref = await storeFile(new File([p.bytes], p.nome, { type: 'application/pdf' }));
  c.files.push({ id: uid(), cat: 'CRV / CRLV', note: p.nota, ...ref }); save(); toast('Documento anexado na ficha de ' + (c.plate || c.name) + '.');
}

/* ---------- ATPV-e: intenção de venda (mesma ordem de campos do e-CRV) ---------- */
function atpvDados(c) {
  const s = c && saleOf(c), cl = s && data.clients.find(x => x.id === s.client), b = (c && c.parties && c.parties.buyer) || cl || {};
  const p = c?.parties || {}, m = c ? modoDe(c) : 'sim';
  const dono = m === 'sim' ? { doc: loja().cnpj || '', email: loja().email || '' } : (p.seller || {});
  return {
    placa: c?.plate || '', renavam: p.renavam || '', chassi: p.chassi || '', p_doc: dono.doc || '', p_email: dono.email || '',
    valor: s ? fmtMoneyIn(s.price) : c?.price ? fmtMoneyIn(c.price) : '', km: c?.km ? String(c.km) : '', data: s?.date || today(),
    c_doc: b.doc || '', c_nome: b.name || s?.customer || '', c_email: b.email || '', c_cep: b.cep || '', c_end: b.address || '', c_num: b.number || '', c_compl: b.complement || '', c_bairro: b.district || '',
    c_cidade: String(b.city || '').replace(/\s*[-/]\s*[A-Z]{2}$/, ''), c_uf: b.uf || (String(b.city || '').match(/[A-Z]{2}$/) || [loja().uf || 'SP'])[0]
  };
}
function ecrvLupa(fn) {
  return `<span class="ecrv-lupa"><button type="button" class="secondary" title="Buscar veículo do estoque" onclick="this.nextElementSibling.classList.toggle('on')"><img src="img/mod/estoque.jpg" alt=""><i>⌄</i></button>
    <div class="ecrv-lupa-lista">${data.cars.length ? [...data.cars].sort((a, b) => String(b.entry || '').localeCompare(String(a.entry || ''))).map(c => `<button type="button" onclick="${fn}(${c.id})"><b>${esc(c.plate || 'sem placa')}</b> ${esc(c.name)}${saleOf(c) ? ' <small>vendido</small>' : ''}</button>`).join('') : '<p class="muted" style="margin:8px">Nenhum veículo no estoque.</p>'}</div></span>`;
}
function atpvEscolher(id) { ui.atpvCar = id; ui.atpvForm = null; ui.atpvRes = null; render(); }
function atpvPlaca(el) { const c = data.cars.find(x => placaFmt(x.plate) === placaFmt(el.value)); if (c && c.id !== ui.atpvCar) atpvEscolher(c.id); }
function vAtpv() {
  const c = car(ui.atpvCar), d = ui.atpvForm || atpvDados(c);
  const f = (n, l, extra = '') => `<label class="ef-${n}">${l}<input name="${n}" value="${esc(d[n] || '')}" ${extra}></label>`;
  return `<div class="ecrvpg">${ecrvTopo(ATPV, 'Registra no e-CRV a intenção de venda e gera a ATPV-e (Autorização para Transferência de Propriedade do Veículo) para o comprador assinar.', 'atpv')}
  <div class="panel"><form id="atpvF" class="ecrv-form" onsubmit="event.preventDefault()" oninput="ui.atpvForm=Object.fromEntries(new FormData(this))">
    <input type="hidden" name="data" value="${esc(d.data || today())}">
    <div class="ef-row"><label class="ef-placa">Placa<input name="placa" value="${esc(d.placa || '')}" required maxlength="8" style="text-transform:uppercase" onchange="atpvPlaca(this)"></label>${ecrvLupa('atpvEscolher')}${f('renavam', 'Renavam', 'required inputmode="numeric" maxlength="11"')}${f('chassi', 'Chassi', 'maxlength="17" style="text-transform:uppercase"')}</div>
    <div class="ef-row">${f('p_doc', 'CPF/CNPJ Proprietário', 'required inputmode="numeric" onblur="this.value=fmtDoc(this.value)"')}</div>
    <div class="ef-row">${f('p_email', 'E-mail do proprietário', 'type="email"')}</div>
    <div class="ef-row">${f('valor', 'Valor da Venda', 'required ' + MONA)}${f('km', 'Hodômetro', 'required inputmode="numeric"')}</div>
    <fieldset class="ef-comprador"><legend>*** Dados do Comprador ***</legend>
      <div class="ef-row">${f('c_doc', 'CPF/CNPJ', 'required inputmode="numeric" onblur="this.value=fmtDoc(this.value)"')}${f('c_nome', 'Nome', 'required')}</div>
      <div class="ef-row">${f('c_email', 'E-mail', 'type="email"')}</div>
      <div class="ef-row">${f('c_cep', 'C.E.P.', 'required inputmode="numeric" oninput="ecrvCep(this.form,this.value)"')}${f('c_end', 'Endereço', 'required')}${f('c_num', 'Número', 'required')}</div>
      <div class="ef-row">${f('c_compl', 'Complemento')}${f('c_bairro', 'Bairro', 'required')}${f('c_cidade', 'Município', 'required')}${f('c_uf', 'UF', 'required maxlength="2" style="text-transform:uppercase"')}</div>
      <small class="muted" id="ecrvCepSt"></small>
    </fieldset>
    <div class="ef-botoes">${ecrvBtn('📤 Enviar e-CRV', 'atpvEnviar()')}<button type="button" class="secondary" onclick="ui.atpvCar=null;ui.atpvForm={};ui.atpvRes=null;render()">➕ Limpar campos</button></div></form>
    ${ui.atpvRes ? ecrvResultado(ui.atpvRes, ui.atpvRes.pdf ? ecrvPdfBotoes('atpv', ui.atpvRes.carId) : '') : ''}
  </div>
  <div class="panel"><h2 style="margin-top:0">Histórico</h2>${ecrvHistTab('atpv')}</div></div>`;
}
async function ecrvCep(form, cep) {
  const c = soDig(cep), st = $('ecrvCepSt'); if (c.length !== 8 || form._cep === c) return; form._cep = c; if (st) st.textContent = 'Buscando CEP…';
  try { const r = await getJSON(`https://viacep.com.br/ws/${c}/json/`); if (r.erro) throw 0; form.c_end.value = r.logradouro || form.c_end.value; form.c_bairro.value = r.bairro || form.c_bairro.value; form.c_cidade.value = r.localidade || ''; form.c_uf.value = r.uf || ''; ui.atpvForm = Object.fromEntries(new FormData(form)); if (st) st.textContent = 'Endereço preenchido pelo CEP.'; }
  catch { if (st) st.textContent = 'CEP não encontrado ou sem conexão: preencha manualmente.'; }
}
async function atpvEnviar() {
  const fm = $('atpvF'); if (!fm.reportValidity()) return;
  const d = Object.fromEntries(new FormData(fm)); ui.atpvForm = d;
  const placa = placaFmt(d.placa), valor = num(d.valor) || 0;
  if (!confirm(`Enviar a intenção de venda ao e-CRV?\n\n${placa} • Renavam ${d.renavam}\nComprador: ${d.c_nome} (${d.c_doc})\nValor: ${money(valor)} • Hodômetro ${d.km} km\n\nUsa 1 token de ATPV-e (devolvido se o e-CRV recusar).`)) return;
  const b = fm.querySelector('.ef-botoes button'); b.disabled = true; b.textContent = 'Enviando ao e-CRV…';
  const corpo = { veiculo: { placa, renavam: soDig(d.renavam), chassi: String(d.chassi || '').toUpperCase(), hodometro: soDig(d.km) }, proprietario: { cpf_cnpj: soDig(d.p_doc), email: d.p_email },
    venda: { valor, data: d.data || today() },
    comprador: { cpf_cnpj: soDig(d.c_doc), nome: d.c_nome, email: d.c_email, cep: soDig(d.c_cep), endereco: d.c_end, numero: d.c_num, complemento: d.c_compl, bairro: d.c_bairro, municipio: d.c_cidade, uf: String(d.c_uf || '').toUpperCase() },
    referencia: { veiculo_id: ui.atpvCar || null } };
  try {
    const j = await comToken('atpv', 'ATPV ' + placa + ' ' + uid(), () => ecrvPedir('/atpv-e/intencao-venda', corpo));
    const pdf = await ecrvPdf(j).catch(() => null);
    if (pdf) ECRV_PDFS.atpv = { nome: `ATPV-e ${placa}.pdf`, bytes: pdf, nota: 'ATPV-e (intenção de venda) ' + (j.protocolo || placa) };
    ui.atpvRes = { ...j, pdf: !!pdf, carId: ui.atpvCar };
    ecrvRegistrar({ tipo: 'atpv', placa, ok: true, protocolo: j.protocolo || '', situacao: j.situacao || 'Registrada', mensagem: j.mensagem || '' });
    toast('Intenção de venda enviada ao e-CRV.');
  } catch (e) { ui.atpvRes = { _erro: e.message }; ecrvRegistrar({ tipo: 'atpv', placa, ok: false, mensagem: e.message }); }
  render();
}

/* ---------- CRLV-e: consultar licenciamento e imprimir ---------- */
function crlvEscolher(id) { const c = car(id); ui.crlvCar = id; ui.crlvForm = { placa: c?.plate || '', renavam: c?.parties?.renavam || '', d1: '', d2: '', d3: '' }; render(); }
function crlvPlaca(el) { const c = data.cars.find(x => placaFmt(x.plate) === placaFmt(el.value)); if (c && c.id !== ui.crlvCar) crlvEscolher(c.id); }
function crlvDoc(d) { const a = soDig(d.d1), b = soDig(d.d2), c = soDig(d.d3); return b ? a.slice(0, 8).padStart(8, '0') + b.padStart(4, '0') + c : a + c; }
function vCrlv() {
  const d = ui.crlvForm || { placa: '', renavam: '', d1: '', d2: '', d3: '' };
  const L = ui.crlvLista ||= [];
  const linha = r => [`<b>${esc(r.placa)}</b>`, r.erro ? `<span class="red">${esc(r.erro)}</span>` : esc(r.retorno || ''), esc(r.restricao || ''), esc(r.ano || ''), esc(r.emissao || ''), r.status ? (/licenciado|regular|em dia|pago/i.test(r.status) ? `<span class="tag ok">${esc(r.status)}</span>` : `<span class="tag bad">${esc(r.status)}</span>`) : '',
    r.pdf ? `<button class="sm" onclick="ecrvAbrirPdf('crlv:${esc(r.placa)}')">📄 PDF</button>${r.carId ? ` <button class="secondary sm" onclick="ecrvAnexar('crlv:${esc(r.placa)}',${r.carId})">📎</button>` : ''}` : ''];
  return `<div class="ecrvpg">${ecrvTopo(CRLV, 'Consulta o licenciamento e gera o CRLV-e (documento de porte obrigatório) em PDF, direto do e-CRV.', 'crlv')}
  <div class="panel"><div class="ecrv-aba">Dados do veículo</div>
  <form id="crlvF" class="ecrv-form ecrv-caixa" onsubmit="event.preventDefault()" oninput="ui.crlvForm=Object.fromEntries(new FormData(this))">
    <div class="ef-row"><label class="ef-placa">Placa<input name="placa" value="${esc(d.placa || '')}" required maxlength="8" style="text-transform:uppercase" onchange="crlvPlaca(this)"></label>${ecrvLupa('crlvEscolher')}
      <label class="ef-renavam">Renavam<input name="renavam" value="${esc(d.renavam || '')}" required inputmode="numeric" maxlength="11"></label>
      <div class="ef-doc"><span>CPF/CNPJ</span><div><input name="d1" value="${esc(d.d1 || '')}" inputmode="numeric" maxlength="11" title="CPF (9 primeiros dígitos) ou CNPJ (8 primeiros dígitos)"><i>/</i><input name="d2" value="${esc(d.d2 || '')}" inputmode="numeric" maxlength="4" title="Filial do CNPJ (deixe vazio para CPF)"><i>-</i><input name="d3" value="${esc(d.d3 || '')}" inputmode="numeric" maxlength="2" title="Dígitos verificadores"></div></div></div>
    <div class="ef-botoes ef-grandes">${ecrvAtivo() ? '' : ''}
      <button type="button" ${ecrvAtivo() ? '' : 'disabled title="Disponível depois de configurar o integrador"'} onclick="crlvLicenciamento()"><span>🔍</span>Consultar<br>Licenciamento</button>
      <button type="button" ${ecrvAtivo() ? '' : 'disabled title="Disponível depois de configurar o integrador"'} onclick="crlvEnviar()"><span>▦</span>Imprimir<br>CRLV-e</button>
      <button type="button" class="secondary" onclick="ui.crlvCar=null;ui.crlvForm=null;render()"><span>➕</span>Limpar<br>campos</button></div></form>
    <div class="ecrv-grade">${table(['Placa', 'Retorno e-CRV', 'Restr. Administrativa', 'Ano', 'Emissão', 'Status', ''], L.map(linha))}${L.length ? '' : '<p class="muted" style="margin:10px 4px">As consultas desta sessão aparecem aqui.</p>'}</div>
  </div>
  <div class="panel"><h2 style="margin-top:0">Histórico</h2>${ecrvHistTab('crlv')}</div></div>`;
}
function crlvLinha(placa, o) { const L = ui.crlvLista ||= []; const i = L.findIndex(r => r.placa === placa); const r = { ...(i >= 0 ? L[i] : { placa }), ...o }; if (i >= 0) L[i] = r; else L.unshift(r); return r; }
function crlvLer() { const fm = $('crlvF'); if (!fm.reportValidity()) return null; const d = Object.fromEntries(new FormData(fm)); ui.crlvForm = d; return { d, placa: placaFmt(d.placa), doc: crlvDoc(d) }; }
async function crlvLicenciamento() {
  const x = crlvLer(); if (!x) return;
  const b = document.querySelector('#crlvF .ef-botoes button'); b.disabled = true;
  try {
    const j = await ecrvPedir('/crlv-e/licenciamento', { veiculo: { placa: x.placa, renavam: soDig(x.d.renavam) }, proprietario: { cpf_cnpj: x.doc } });
    crlvLinha(x.placa, { retorno: j.mensagem || 'Consulta realizada', restricao: j.restricao_administrativa || '', ano: j.ano || '', emissao: j.emissao || '', status: j.status || '', erro: '', carId: ui.crlvCar });
    ecrvRegistrar({ tipo: 'crlv', placa: x.placa, ok: true, protocolo: 'Licenciamento ' + (j.ano || ''), situacao: j.status || 'Consultado', mensagem: j.mensagem || '' });
  } catch (e) { crlvLinha(x.placa, { erro: e.message }); ecrvRegistrar({ tipo: 'crlv', placa: x.placa, ok: false, protocolo: 'Licenciamento', mensagem: e.message }); }
  render();
}
async function crlvEnviar() {
  const x = crlvLer(); if (!x) return;
  const b = document.querySelectorAll('#crlvF .ef-botoes button')[1]; b.disabled = true;
  const ano = +(ui.crlvLista || []).find(r => r.placa === x.placa)?.ano || anoAtual();
  try {
    const { j, pdf } = await comToken('crlv', 'CRLV ' + x.placa + ' ' + uid(), async () => {
      const j = await ecrvPedir('/crlv-e', { veiculo: { placa: x.placa, renavam: soDig(x.d.renavam) }, proprietario: { cpf_cnpj: x.doc }, exercicio: ano });
      const pdf = await ecrvPdf(j);
      if (!pdf) throw new Error(j.mensagem || 'O integrador não devolveu o PDF do CRLV-e.');
      return { j, pdf };
    });
    const k = 'crlv:' + x.placa; ECRV_PDFS[k] = ECRV_PDFS.crlv = { nome: `CRLV-e ${x.placa} ${j.exercicio || ano}.pdf`, bytes: pdf, nota: `CRLV-e ${j.exercicio || ano}` };
    crlvLinha(x.placa, { retorno: j.mensagem || 'CRLV-e gerado', ano: j.exercicio || ano, emissao: j.emissao || fdate(today()), status: j.status || 'Licenciado', erro: '', pdf: true, carId: ui.crlvCar });
    ecrvRegistrar({ tipo: 'crlv', placa: x.placa, ok: true, protocolo: 'CRLV-e ' + (j.exercicio || ano), situacao: 'Impresso', mensagem: j.mensagem || '' });
    window.api.openBytes(ECRV_PDFS[k].nome, pdf);
  } catch (e) { crlvLinha(x.placa, { erro: e.message }); ecrvRegistrar({ tipo: 'crlv', placa: x.placa, ok: false, protocolo: 'CRLV-e', mensagem: e.message }); }
  render();
}

/* ---------- Pesquisas e-CRV ---------- */
function vEcrv() {
  const c = car(ui.ecrvCar), d = ui.ecrvForm || { placa: c?.plate || '', renavam: c?.parties?.renavam || '', chassi: c?.parties?.chassi || '', uf: loja().uf || 'SP' };
  const sel = ui.ecrvTipos ||= ['veiculo', 'debitos', 'restricoes', 'gravame'];
  const f = (n, l, cls, extra = '') => `<label class="${cls}">${l}<input name="${n}" value="${esc(d[n] || '')}" ${extra}></label>`;
  const R = ui.ecrvRes;
  return `<div class="ecrvpg">${ecrvTopo(ECRV, 'Consulta o veículo no e-CRV do Detran pelo integrador do escritório: cadastro, débitos, restrições, gravame e comunicação de venda.', 'ecrv')}
  <div class="panel"><h2 style="margin-top:0">Nova pesquisa</h2>
    <form id="ecrvForm" onsubmit="event.preventDefault()" oninput="ui.ecrvForm=Object.fromEntries(new FormData(this))">
    <div class="g12"><label class="s12">Veículo do estoque${ecrvSelCarro(ui.ecrvCar, 'ui.ecrvCar=+this.value||null;ui.ecrvForm=null;ui.ecrvRes=null;render()')}</label>
      ${f('placa', 'Placa', 's3', 'style="text-transform:uppercase"')}${f('renavam', 'RENAVAM', 's3', 'inputmode="numeric"')}${f('chassi', 'Chassi', 's4', 'style="text-transform:uppercase"')}${f('uf', 'UF', 's2', 'maxlength="2" style="text-transform:uppercase"')}</div></form>
    <div class="ecrv-tipos">${ECRV_PESQ.map(([k, t, s]) => `<label class="${sel.includes(k) ? 'on' : ''}"><input type="checkbox" ${sel.includes(k) ? 'checked' : ''} onchange="ui.ecrvTipos=[...document.querySelectorAll('.ecrv-tipos input:checked')].map(i=>i.value);this.parentNode.classList.toggle('on',this.checked)" value="${k}"><b>${t}</b><small>${s}</small></label>`).join('')}</div>
    <div class="row" style="gap:10px;margin-top:14px;justify-content:flex-start">${ecrvBtn('🔍 Pesquisar no e-CRV', 'ecrvPesquisar()')}${R && !R._erro ? `<button class="secondary" onclick="ecrvImprimir()">🖨 Imprimir resultado</button>` : ''}</div>
    ${R ? (R._erro ? ecrvResultado(R) : ecrvResultados(R)) : ''}
  </div>
  <div class="panel"><h2 style="margin-top:0">Histórico de pesquisas</h2>${ecrvHistTab('pesquisa')}</div></div>`;
}
const situTag = s => { const t = String(s || ''); return /nada consta|regular|sem |livre|não possui|nao possui|quitado/i.test(t) ? `<span class="tag ok">${esc(t)}</span>` : t ? `<span class="tag bad">${esc(t)}</span>` : ''; };
function ecrvResultados(R) {
  const res = R.resultados || {};
  const blocos = ECRV_PESQ.filter(([k]) => res[k]).map(([k, t]) => { const r = res[k]; const campos = Array.isArray(r.campos) ? r.campos : r.dados ? Object.entries(r.dados).map(([a, v]) => ({ rotulo: a.replace(/_/g, ' '), valor: v })) : [];
    return `<div class="ecrv-bloco"><div class="row" style="gap:8px;align-items:center"><b>${t}</b><span class="grow"></span>${situTag(r.situacao)}</div>${r.mensagem ? `<p class="muted" style="margin:6px 0 0;font-size:13px">${esc(r.mensagem)}</p>` : ''}${campos.length ? `<div class="ecrv-campos">${campos.map(c => `<div><small>${esc(c.rotulo)}</small><b>${esc(c.valor ?? '—')}</b></div>`).join('')}</div>` : ''}</div>`; }).join('');
  return `<div class="ecrv-res ok"><div class="row" style="gap:10px;align-items:center"><b style="font-size:15px">✓ ${esc(R.mensagem || 'Pesquisa concluída no e-CRV.')}</b><span class="grow"></span><small class="muted">${ftime(R._em)} • ${esc(R._placa || '')}</small></div>${blocos || ecrvResultado(R).replace(/^<div class="ecrv-res ok">/, '<div>')}</div>`;
}
async function ecrvPesquisar() {
  const fm = $('ecrvForm'), d = Object.fromEntries(new FormData(fm)); ui.ecrvForm = d;
  const placa = placaFmt(d.placa), tipos = ui.ecrvTipos || [];
  if (!placa && !soDig(d.renavam) && !d.chassi) return alert('Informe a placa, o RENAVAM ou o chassi.');
  if (!tipos.length) return alert('Escolha pelo menos uma pesquisa.');
  const b = document.querySelector('.ecrvpg button[onclick="ecrvPesquisar()"]'); if (b) { b.disabled = true; b.textContent = 'Pesquisando no e-CRV…'; }
  try {
    const j = await comToken('pesquisa', 'Pesquisa ' + (placa || soDig(d.renavam)) + ' ' + uid(), () => ecrvPedir('/pesquisa', { tipos, veiculo: { placa, renavam: soDig(d.renavam), chassi: String(d.chassi || '').toUpperCase(), uf: String(d.uf || '').toUpperCase() } }));
    ui.ecrvRes = { ...j, _em: Date.now(), _placa: placa };
    const nomes = tipos.map(k => ECRV_PESQ.find(p => p[0] === k)?.[1]).join(', ');
    const consta = Object.values(j.resultados || {}).some(r => r && r.situacao && !/nada consta|regular|sem |livre|não possui|nao possui|quitado/i.test(r.situacao));
    ecrvRegistrar({ tipo: 'pesquisa', placa, ok: true, resumo: nomes, situacao: consta ? 'Com pendências' : 'Nada consta', mensagem: j.mensagem || '' });
    const c = car(ui.ecrvCar); if (c) { c.ecrvUltima = { em: Date.now(), consta, tipos }; save(); }
  } catch (e) { ui.ecrvRes = { _erro: e.message }; ecrvRegistrar({ tipo: 'pesquisa', placa, ok: false, resumo: tipos.join(', '), mensagem: e.message }); }
  render();
}
function ecrvImprimir() {
  const R = ui.ecrvRes; if (!R || R._erro) return;
  const res = R.resultados || {};
  const corpo = ECRV_PESQ.filter(([k]) => res[k]).map(([k, t]) => { const r = res[k]; const campos = Array.isArray(r.campos) ? r.campos : r.dados ? Object.entries(r.dados).map(([a, v]) => ({ rotulo: a.replace(/_/g, ' '), valor: v })) : [];
    return `<h3 style="margin:18px 0 6px">${t} — ${esc(r.situacao || '')}</h3>${r.mensagem ? `<p>${esc(r.mensagem)}</p>` : ''}${campos.length ? `<table>${campos.map(c => `<tr><td style="width:40%"><b>${esc(c.rotulo)}</b></td><td>${esc(c.valor ?? '—')}</td></tr>`).join('')}</table>` : ''}`; }).join('');
  printDoc('Pesquisa e-CRV ' + (R._placa || ''), `<h1>Pesquisa Detran e-CRV</h1><p><b>Veículo:</b> ${esc(R._placa || '')} &nbsp; <b>Data:</b> ${ftime(R._em)} &nbsp; <b>Loja:</b> ${esc(data.settings.storeName)}</p>${corpo}<p style="font-size:11px;color:#666;margin-top:30px">Consulta feita pelo AutoX através do integrador do escritório. Confira sempre a situação atual no Detran antes de concluir o negócio.</p>`);
}

/* ---------- configuração e formato ---------- */
window.ecrvConfig = function () {
  if (!can('config')) return;
  const A = ecrvApi(), D = typeof despApi === 'function' ? despApi() : {};
  modal('Integrador do e-CRV (escritório)', `<p class="muted" style="margin-top:0">O integrador é o serviço do escritório que se conecta ao e-CRV do Detran. Informe o <b>endereço base</b> e a <b>chave</b> que o escritório fornecer. Ele atende os três módulos: ATPV-e Intenção de Venda, Impressão de CRLV-e e Pesquisas Detran E-CRV.</p>
    <div class="g12"><label class="s12" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="ativo" style="width:auto;margin:0" ${A.ativo ? 'checked' : ''}> Ativar o integrador</label>
    <label class="s12">Endereço base do integrador<input name="url" value="${esc(A.url)}" placeholder="https://integrador.escritorio.com.br/api/ecrv"></label>
    <label class="s6">Chave / token<input name="token" value="${esc(A.token)}" autocomplete="off"></label><label class="s3">Cabeçalho<input name="cabecalho" value="${esc(A.cabecalho || 'Authorization')}"></label><label class="s3">Prefixo<input name="prefixo" value="${esc(A.prefixo ?? 'Bearer ')}"></label></div>
    ${D.token && !A.token ? `<p><button type="button" class="secondary sm" onclick="const f=this.closest('form');f.token.value=${JSON.stringify(D.token).replace(/"/g, '&quot;')};f.cabecalho.value=${JSON.stringify(D.cabecalho || 'Authorization').replace(/"/g, '&quot;')};f.prefixo.value=${JSON.stringify(D.prefixo || '').replace(/"/g, '&quot;')}">Usar a mesma chave do Despachante</button></p>` : ''}`, (v, form) => {
    if (form.ativo.checked && !/^https:\/\//.test(v.url.trim()) && !(window.AG_TESTE_HTTP && /^http:\/\/localhost/.test(v.url.trim()))) { alert('O endereço precisa começar com https://'); return false; }
    Object.assign(A, { ativo: form.ativo.checked, url: v.url.trim().replace(/\/+$/, ''), token: v.token.trim(), cabecalho: v.cabecalho.trim() || 'Authorization', prefixo: v.prefixo });
    save(); toast(A.ativo ? 'Integrador ativado.' : 'Integrador salvo (desligado).'); setTimeout(render, 30);
  }, { wide: true });
};
async function ecrvTestar() {
  toast('Testando a conexão com o integrador…');
  try { const j = await ecrvPedir('/status', { teste: true }); alert('Conexão com o integrador OK.' + (j.mensagem ? '\n\n' + j.mensagem : '') + (j.ecrv ? '\ne-CRV: ' + j.ecrv : '')); }
  catch (e) { alert('Não foi possível conectar ao integrador.\n\n' + e.message); }
}
function ecrvFormato() {
  const base = { origem: 'AutoX', versao: '4.9.0', loja: { razao_social: 'REVENDA EXEMPLO LTDA', cnpj: '12.345.678/0001-90' }, usuario: 'NOME DO USUÁRIO' };
  const ex = [
    ['POST /status', { ...base, teste: true }, { ok: true, mensagem: 'Integrador no ar', ecrv: 'conectado' }],
    ['POST /atpv-e/intencao-venda', { ...base, veiculo: { placa: 'ABC1D23', renavam: '01234567890', chassi: '9BWZZZ377VT004251', hodometro: '45000' }, venda: { valor: 45000, data: '2027-01-15' }, proprietario: { cpf_cnpj: '12345678000190', email: 'loja@email.com' }, comprador: { cpf_cnpj: '52998224725', nome: 'NOME DO COMPRADOR', email: 'comprador@email.com', cep: '14800000', endereco: 'RUA EXEMPLO', numero: '100', complemento: '', bairro: 'CENTRO', municipio: 'ARARAQUARA', uf: 'SP' }, referencia: { veiculo_id: 12 } },
      { ok: true, protocolo: '2027000123456', situacao: 'Registrada', mensagem: 'Intenção de venda registrada', pdf_base64: '<PDF da ATPV-e em base64>' }],
    ['POST /crlv-e/licenciamento', { ...base, veiculo: { placa: 'ABC1D23', renavam: '01234567890' }, proprietario: { cpf_cnpj: '52998224725' } }, { ok: true, mensagem: 'Consulta realizada', ano: 2027, emissao: '10/01/2027', status: 'Licenciado', restricao_administrativa: 'Nada consta' }],
    ['POST /crlv-e', { ...base, veiculo: { placa: 'ABC1D23', renavam: '01234567890' }, proprietario: { cpf_cnpj: '' }, exercicio: 2027 }, { ok: true, mensagem: 'CRLV-e 2027', pdf_base64: '<PDF do CRLV-e em base64>' }],
    ['POST /pesquisa', { ...base, tipos: ['veiculo', 'debitos', 'restricoes', 'gravame', 'comunicacao', 'proprietario'], veiculo: { placa: 'ABC1D23', renavam: '01234567890', chassi: '', uf: 'SP' } },
      { ok: true, mensagem: 'Pesquisa concluída', resultados: { veiculo: { situacao: 'Regular', campos: [{ rotulo: 'Marca/Modelo', valor: 'VW/GOL 1.6' }, { rotulo: 'Ano', valor: '2019/2020' }] }, debitos: { situacao: 'Consta', mensagem: 'IPVA 2027 em aberto', campos: [{ rotulo: 'IPVA 2027', valor: 'R$ 1.234,56' }] }, restricoes: { situacao: 'Nada consta' }, gravame: { situacao: 'Nada consta' } } }]
  ];
  modal('Formato do integrador e-CRV', `<p class="muted" style="margin-top:0">Passe isto ao desenvolvedor do integrador do escritório. O AutoX faz um <b>POST</b> com JSON para <code>endereço base + rota</code>, com a chave no cabeçalho configurado (padrão <code>Authorization: Bearer &lt;chave&gt;</code>). Em erro, responda <code>{"ok": false, "mensagem": "…"}</code>. PDFs podem vir em <code>pdf_base64</code> ou <code>pdf_url</code> (https). Situações reconhecidas como livres: "Nada consta", "Regular", "Quitado".</p>
    ${ex.map(([r, q, s]) => `<h3 class="ecrv-sub">${r}</h3><div class="ecrv-json"><div><small>Pedido</small><pre class="jsonex">${esc(JSON.stringify(q, null, 2))}</pre></div><div><small>Resposta</small><pre class="jsonex">${esc(JSON.stringify(s, null, 2))}</pre></div></div>`).join('')}
    <button type="button" class="secondary sm" onclick="navigator.clipboard.writeText([...this.closest('form').querySelectorAll('h3,pre')].map(e=>e.textContent).join('\\n\\n'));toast('Formato copiado.')">Copiar tudo</button>`, () => { }, { ok: 'Fechar', wide: true });
}

/* ---------- páginas, botões do painel ---------- */
const _render42 = window.render;
window.render = function () {
  _render42();
  if (!me) return;
  if (page === ATPV) $('content').innerHTML = bannerLic() + vAtpv();
  else if (page === CRLV) $('content').innerHTML = bannerLic() + vCrlv();
  else if (page === ECRV) $('content').innerHTML = bannerLic() + vEcrv();
  if ([ATPV, CRLV, ECRV].includes(page)) document.body.classList.remove('portalpage');
  if (page === 'Dashboard') {
    const hero = $('content').querySelector('.hero'), sc = hero && (hero.querySelector('.shortcuts') || hero);
    if (sc && !sc.querySelector('.ecrvbtn')) {
      const html = ECRV_MODS.filter(([p]) => podePagina(p)).map(([p, , k]) => `<button type="button" class="agbtn ecrvbtn" onclick="go('${p}')" title="${esc(p)}" aria-label="${esc(p)}"><img src="img/mod/${k}.jpg" alt=""></button>`).join('');
      const ag = sc.querySelector('.agbtn:not(.ecrvbtn)');
      ag ? ag.insertAdjacentHTML('beforebegin', html) : sc.insertAdjacentHTML('beforeend', html);
    }
  }
};

(function () {
  const st = document.createElement('style');
  st.textContent = `.ecrvpg .panel{margin-bottom:16px}
.tkselo{padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:700;background:#e0e7ff;color:#3730a3;white-space:nowrap;margin-right:6px}.tkselo.pouco{background:#fef3c7;color:#92400e}.tkselo.zero{background:#fee2e2;color:#b91c1c}
.ecrv-ico{width:52px;height:52px;border-radius:12px;flex:none;object-fit:cover;box-shadow:0 4px 12px rgba(0,0,0,.18)}
.ecrv-sub{font-size:14px;margin:16px 0 8px;color:var(--muted,#475569)}
.ecrvpg button[disabled]{opacity:.5;cursor:not-allowed}
.ecrv-res{margin-top:16px;border-radius:12px;padding:14px 16px;border:1px solid #bbf7d0;background:#f0fdf4}
.ecrv-res.erro{border-color:#fecaca;background:#fef2f2;color:#991b1b}
.ecrv-campos{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px 16px;margin-top:10px}
.ecrv-campos div{border-bottom:1px dashed rgba(100,116,139,.3);padding:3px 0}.ecrv-campos small{display:block;opacity:.7;font-size:11.5px;text-transform:capitalize}.ecrv-campos b{font-size:13.5px}
.ecrv-bloco{background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-top:10px;color:var(--text)}
.ecrv-tipos{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-top:14px}
.ecrv-tipos label{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:8px;align-items:center;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;margin:0;background:var(--soft)}
.ecrv-tipos label.on{border-color:#2563eb;background:#eff6ff}
.ecrv-tipos input{grid-row:span 2;width:18px!important;height:18px;margin:0}.ecrv-tipos b{font-size:13.5px}.ecrv-tipos small{font-size:11.5px;opacity:.7;grid-column:2}
.ecrv-json{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ecrv-form .ef-row{display:flex;gap:12px;align-items:flex-end;margin-bottom:10px;flex-wrap:wrap}
.ecrv-form .ef-row>label{margin:0;flex:1 1 160px;min-width:0}
.ecrv-form .ef-placa{flex:0 0 120px!important}.ecrv-form .ef-renavam{flex:0 0 190px!important}.ecrv-form .ef-chassi{flex:0 1 260px!important}
.ecrv-form .ef-p_doc{flex:0 1 300px!important}.ecrv-form .ef-valor,.ecrv-form .ef-km{flex:0 1 180px!important}
.ecrv-form .ef-c_doc{flex:0 1 220px!important}.ecrv-form .ef-c_cep{flex:0 1 130px!important}.ecrv-form .ef-c_num{flex:0 1 110px!important}.ecrv-form .ef-c_compl{flex:0 1 220px!important}.ecrv-form .ef-c_cidade{flex:0 1 220px!important}.ecrv-form .ef-c_uf{flex:0 0 64px!important}
.ef-comprador{border:1px solid var(--line);border-radius:10px;padding:8px 14px 10px;margin:14px 0 0}.ef-comprador legend{font-weight:800;color:var(--axlink);padding:0 6px;font-size:14px}
.ecrv-lupa{position:relative;flex:none}.ecrv-lupa>button{display:flex;align-items:center;gap:4px;padding:3px 6px!important;height:42px}.ecrv-lupa>button img{width:34px;height:34px;border-radius:7px;object-fit:cover}.ecrv-lupa>button i{font-style:normal}
.ecrv-lupa-lista{display:none;position:absolute;z-index:30;top:46px;left:0;width:340px;max-height:300px;overflow:auto;background:var(--panel,#fff);border:1px solid var(--line);border-radius:10px;box-shadow:0 14px 30px rgba(0,0,0,.18);padding:4px}
.ecrv-lupa-lista.on{display:block}.ecrv-lupa-lista button{all:unset;display:block;box-sizing:border-box;width:100%;padding:8px 10px;border-radius:7px;cursor:pointer;font-size:13.5px}.ecrv-lupa-lista button:hover{background:var(--soft)}.ecrv-lupa-lista small{color:#64748b}
.ef-botoes{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.ef-grandes button{display:flex;align-items:center;gap:10px;text-align:left;line-height:1.2;min-width:160px;padding:10px 16px!important}.ef-grandes button span{font-size:22px}
.ecrv-aba{display:inline-block;border:1px solid var(--line);border-bottom:0;border-radius:8px 8px 0 0;padding:6px 14px;font-size:13px;font-weight:600;background:var(--soft);color:var(--axlink)}
.ecrv-caixa{border:1px solid var(--line);border-radius:0 10px 10px 10px;padding:14px;background:var(--soft)}
.ef-doc{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}.ef-doc>div{display:flex;align-items:center;gap:6px}.ef-doc input:nth-child(1){width:150px}.ef-doc input:nth-of-type(2){width:72px}.ef-doc input:nth-of-type(3){width:52px}.ef-doc i{font-style:normal;color:#64748b}
.ecrv-grade{margin-top:14px;border:1px solid var(--line);border-radius:10px;min-height:120px;overflow:auto}
.ecrv-filtro{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:10px}.ecrv-filtro label{margin:0;font-size:12.5px}.ecrv-filtro input{width:150px}.ecrv-json small{font-weight:700}
.tag.ok{background:#dcfce7;color:#166534}.tag.bad{background:#fee2e2;color:#991b1b}
@media (max-width:820px){.ecrv-json{grid-template-columns:1fr}}
.hero.row{flex-wrap:nowrap;gap:22px;align-items:center;padding:16px 22px!important}
.hero.row>div:first-child{flex:1 1 220px;min-width:200px}
.hero.row h1{font-size:25px;margin:0 0 4px}.hero.row p{font-size:13.5px}
.hero.row .shortcuts{flex:0 1 auto;flex-wrap:nowrap;justify-content:flex-end;gap:10px}
.hero.row .shortcuts>button.ghost{white-space:nowrap}
.hero.row .agbtn{width:76px;height:76px;border-radius:14px!important}
@media (max-width:1180px){.hero.row{flex-wrap:wrap}.hero.row .shortcuts{flex-wrap:wrap;justify-content:flex-start}}
body.movel .hero.row{flex-wrap:wrap}body.movel .hero.row .shortcuts{flex-wrap:wrap;justify-content:flex-start}`;
  document.head.appendChild(st);
})();
document.addEventListener('click', e => { if (!e.target.closest('.ecrv-lupa')) document.querySelectorAll('.ecrv-lupa-lista.on').forEach(x => x.classList.remove('on')); });
