/* ===== 4.7: AutoX Premium — Comercial (CRM e Leads, WhatsApp, IA SDR, Financiamentos) e Marketing (Site da Loja, Anúncios) ===== */
const CRM = 'CRM e Leads', WPP = 'WhatsApp', SDR = 'IA SDR', FIN = 'Financiamentos', SITE = 'Site da Loja', ANUN = 'Anúncios';
const PREMIUM_MODS = [[CRM, 'crm', '🎯'], [WPP, 'whatsapp', '💬'], [SDR, 'iasdr', '🤖'], [FIN, 'financiamento', '🏦'], [SITE, 'site', '🌐'], [ANUN, 'anuncios', '📣']];
{
  // menu lateral: grupos Comercial e Marketing logo depois de Documentação
  const novo = {};
  for (const [k, v] of Object.entries(groups)) { novo[k] = v; if (k === 'DOCUMENTAÇÃO') { novo['COMERCIAL'] = [[CRM, '🎯'], [WPP, '💬'], [SDR, '🤖'], [FIN, '🏦']]; novo['MARKETING'] = [[SITE, '🌐'], [ANUN, '📣']]; } }
  for (const k of Object.keys(groups)) delete groups[k];
  Object.assign(groups, novo);
  for (const k of ['vendedor']) if (PAGINAS[k]) PAGINAS[k].push(CRM, WPP, FIN);
  for (const k of ['auxiliar']) if (PAGINAS[k]) PAGINAS[k].push(CRM, WPP);
  for (const [p] of PREMIUM_MODS) PLANO_MODULO[p] = 'premium';
  Object.assign(MOD_INFO, {
    [CRM]: ['crm', 'Funil de vendas com todos os leads da loja: de onde vieram, o carro de interesse, a próxima ação e quem está atendendo.'],
    [WPP]: ['whatsapp', 'Converse com os clientes pelo WhatsApp da loja, com modelos de mensagem e o histórico de cada lead.'],
    [SDR]: ['iasdr', 'Uma inteligência artificial que atende os leads 24 horas, responde sobre o estoque, qualifica e agenda visitas.'],
    [FIN]: ['financiamento', 'Simule parcelas, preencha a ficha do cliente e acompanhe as propostas enviadas aos bancos.'],
    [SITE]: ['site', 'Gere o site da loja com o estoque, as fotos e o botão de WhatsApp, pronto para publicar.'],
    [ANUN]: ['anuncios', 'Publique e atualize os veículos nos portais de anúncios por uma integradora, e traga os leads para o CRM.']
  });
}
const P_ = () => (data.settings.premium ||= {});
const soTel = v => { let d = String(v || '').replace(/\D/g, ''); if (d.length >= 10 && d.length <= 11) d = '55' + d; return d; };
const fmtTel = v => { const d = String(v || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : v || ''; };
const estoqueVenda = () => data.cars.filter(c => !saleOf(c) && c.status !== 'Vendido');
const carroRotulo = c => c ? `${c.name}${c.plate ? ' • ' + c.plate : ''}` : '';
const preencher = (t, o) => String(t || '').replace(/\{(\w+)\}/g, (m, k) => o[k] != null && o[k] !== '' ? o[k] : m);

/* ---------- conexão com provedores contratados pela loja (WhatsApp, financiamento, anúncios) ---------- */
// cada provedor: { nome, url, token, cabecalho, prefixo, rotas:{op:'/caminho'} } — formato JSON padrão do AutoX
async function provPedir(chave, op, corpo, rotasPadrao) {
  const I = P_()[chave];
  if (!I || !I.url) throw new Error('Configure o provedor primeiro.');
  const rota = (I.rotas && I.rotas[op]) || rotasPadrao[op];
  const h = I.token ? { [I.cabecalho || 'Authorization']: (I.prefixo ?? 'Bearer ') + I.token } : {};
  if (I.extraNome && I.extraValor) h[I.extraNome] = I.extraValor;
  const L = loja();
  const r = await window.api.httpPost(I.url.replace(/\/+$/, '') + rota, { origem: 'AutoX', versao: '4.7.0', operacao: op, loja: { nome: data.settings.storeName || L.razao || '', cnpj: soDig(L.cnpj || '') }, ...corpo }, h);
  let j = null; try { j = JSON.parse(r.text || ''); } catch { }
  if (!r.ok) throw new Error((j && (j.mensagem || j.erro || j.message)) || (r.status ? `O provedor respondeu com erro (HTTP ${r.status}).` : 'Sem conexão com o provedor: ' + (r.error || 'verifique a internet') + '.'));
  if (j && j.ok === false) throw new Error(j.mensagem || j.erro || 'O provedor recusou o pedido.');
  return j || {};
}
function provConfig(chave, titulo, explica, rotas, nomesRotas, depois) {
  if (!can('config')) return;
  const I = P_()[chave] || { nome: '', url: '', token: '', cabecalho: 'Authorization', prefixo: 'Bearer ', rotas: {} };
  modal(titulo, `<p class="muted" style="margin-top:0">${explica}</p>
    <div class="g12"><label class="s6">Nome do provedor<input name="nome" value="${esc(I.nome || '')}" placeholder="Ex.: empresa contratada"></label>
    <label class="s6">Endereço base da API<input name="url" value="${esc(I.url || '')}" placeholder="https://api.provedor.com.br/v1"></label>
    <label class="s6">Chave / token de acesso<input name="token" value="${esc(I.token || '')}" autocomplete="off"></label><label class="s3">Cabeçalho<input name="cabecalho" value="${esc(I.cabecalho || 'Authorization')}"></label><label class="s3">Prefixo<input name="prefixo" value="${esc(I.prefixo ?? 'Bearer ')}"></label>
    <label class="s6">Cabeçalho extra (opcional)<input name="extraNome" value="${esc(I.extraNome || '')}" placeholder="Ex.: Client-Token"></label><label class="s6">Valor do cabeçalho extra<input name="extraValor" value="${esc(I.extraValor || '')}"></label></div>
    <details class="rnv-rotas"><summary>Endereços de cada operação (avançado)</summary><div class="g12">${Object.keys(rotas).map(k => `<label class="s6">${nomesRotas[k] || k}<input name="r_${k}" value="${esc((I.rotas || {})[k] || '')}" placeholder="${rotas[k]}"></label>`).join('')}</div></details>
    ${I.url ? `<p style="margin:12px 0 0"><button type="button" class="ghost sm" style="color:#b91c1c" onclick="if(confirm('Desligar este provedor?')){delete P_()['${chave}'];save();dlg.close();render()}">Desligar provedor</button></p>` : ''}`, v => {
    const url = v.url.trim().replace(/\/+$/, '');
    if (url && !/^https:\/\//.test(url) && !(window.AG_TESTE_HTTP && /^http:\/\/localhost/.test(url))) { alert('O endereço precisa começar com https://'); return false; }
    P_()[chave] = { nome: v.nome.trim() || 'Provedor', url, token: v.token.trim(), cabecalho: v.cabecalho.trim() || 'Authorization', prefixo: v.prefixo, extraNome: v.extraNome.trim(), extraValor: v.extraValor.trim(),
      rotas: Object.fromEntries(Object.keys(rotas).map(k => [k, (v['r_' + k] || '').trim()]).filter(([, x]) => x).map(([k, x]) => [k, x.startsWith('/') ? x : '/' + x])) };
    save(); toast('Provedor salvo.'); setTimeout(depois || render, 30);
  }, { wide: true });
}
function provFormato(titulo, exemplos, rotas) {
  modal(titulo, `<p class="muted" style="margin-top:0">Passe isto ao provedor. O AutoX faz um <b>POST</b> com JSON para <code>endereço base + caminho</code>, com a chave no cabeçalho configurado. Em erro, responda <code>{"ok": false, "mensagem": "…"}</code>.</p>
    ${exemplos.map(([k, nome, q, s]) => `<h3 class="ecrv-sub">POST ${rotas[k]} <small class="muted">— ${nome}</small></h3><div class="ecrv-json"><div><small>Pedido</small><pre class="jsonex">${esc(JSON.stringify({ origem: 'AutoX', versao: '4.7.0', operacao: k, loja: { nome: 'REVENDA EXEMPLO', cnpj: '12345678000190' }, ...q }, null, 2))}</pre></div><div><small>Resposta</small><pre class="jsonex">${esc(JSON.stringify(s, null, 2))}</pre></div></div>`).join('')}
    <button type="button" class="secondary sm" onclick="navigator.clipboard.writeText([...this.closest('#dlg').querySelectorAll('h3,pre')].map(e=>e.textContent).join('\\n\\n'));toast('Formato copiado.')">Copiar tudo</button>`, null, { wide: true });
}
function salvarArquivo(nome, bytes, filtros) { return window.api.saveBytes(nome, bytes, filtros); }
const provNome = chave => P_()[chave]?.url ? P_()[chave].nome : '';

/* ---------- inteligência artificial com a chave da própria loja ---------- */
const IA_PROVS = {
  autox: { nome: 'IA do AutoX (usa os tokens de IA da loja)', modelo: '', url: '' },
  openai: { nome: 'OpenAI (ChatGPT)', modelo: 'gpt-6-luna', url: 'https://api.openai.com/v1/chat/completions' },
  anthropic: { nome: 'Anthropic (Claude)', modelo: 'claude-haiku-5-5', url: 'https://api.anthropic.com/v1/messages' },
  google: { nome: 'Google (Gemini)', modelo: 'gemini-3.5-flash', url: 'https://generativelanguage.googleapis.com/v1beta/models/' },
  compativel: { nome: 'Outra compatível com OpenAI', modelo: '', url: '' }
};
const iaCfg = () => (P_().ia ||= { prov: 'autox', modelo: '', chave: '', url: '', nomeAssistente: 'Ana', tom: 'simpático e direto', modo: 'sugerir', horario: '', regras: '' });
// 5.0.1: modelos desligados pelas empresas de IA voltam para o padrão atual do provedor
const IA_MODELOS_VELHOS = /^(gpt-4o-mini|gpt-4o|gpt-4\.1(-mini|-nano)?|gpt-5(-mini|-nano)?(-\d{4}-\d\d-\d\d)?|gpt-3\.5.*|gemini-1\..*|gemini-2\.0.*|claude-(3|3-5|3-7)-.*)$/i;
function iaMigrarModelo() { const c = iaCfg(); if (c.modelo && IA_MODELOS_VELHOS.test(c.modelo.trim())) { c.modelo = ''; try { save(); } catch { } } }
const iaPronta = () => { const c = iaCfg(); return c.prov === 'autox' || !!(c.chave && (c.prov !== 'compativel' || c.url)); };
async function iaChamar(sistema, msgs, { json = false, max = 700 } = {}) {
  iaMigrarModelo();
  const c = iaCfg(), P = IA_PROVS[c.prov] || IA_PROVS.openai, modelo = c.modelo || P.modelo;
  if (!iaPronta()) throw new Error('Configure a inteligência artificial em IA SDR › Configuração (provedor e chave).');
  if (c.prov === 'autox') {   // 5.0.5: IA do AutoX — a chave fica no servidor do AutoX; cada resposta gasta 1 token de IA da loja
    const r = await apiJ('/api/ia', { method: 'POST', body: { sistema, msgs, json, max } });
    if (ui.tokens && ui.tokens.saldo) ui.tokens.saldo.ia = r.saldo;
    const t = String(r.texto || '').trim();
    if (!json) return t;
    try { return JSON.parse(t.replace(/^```(json)?|```$/g, '').trim()); } catch { throw new Error('A IA devolveu uma resposta fora do formato.'); }
  }
  let url, corpo, h, ler;
  if (c.prov === 'anthropic') {
    url = P.url; h = { 'x-api-key': c.chave, 'anthropic-version': '2023-06-01' };
    corpo = { model: modelo, max_tokens: max, system: sistema, messages: msgs.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })) };
    ler = j => (j.content || []).map(x => x.text || '').join('');
  } else if (c.prov === 'google') {
    url = P.url + encodeURIComponent(modelo) + ':generateContent'; h = { 'x-goog-api-key': c.chave };
    corpo = { systemInstruction: { parts: [{ text: sistema }] }, contents: msgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: Math.max(max * 3, 2048), ...(json ? { responseMimeType: 'application/json' } : {}) } };
    ler = j => (j.candidates?.[0]?.content?.parts || []).map(x => x.text || '').join('');
  } else {
    url = c.prov === 'compativel' ? c.url : P.url; h = { Authorization: 'Bearer ' + c.chave };
    // modelos atuais da OpenAI usam max_completion_tokens (e gastam parte dele "pensando"); serviços compatíveis seguem com max_tokens
    const lim = c.prov === 'openai' ? { max_completion_tokens: Math.max(max * 3, 2048) } : { max_tokens: max };
    corpo = { model: modelo, ...lim, messages: [{ role: 'system', content: sistema }, ...msgs], ...(json ? { response_format: { type: 'json_object' } } : {}) };
    ler = j => j.choices?.[0]?.message?.content || '';
  }
  const r = await window.api.httpPost(url, corpo, h);
  let j = null; try { j = JSON.parse(r.text || ''); } catch { }
  if (!r.ok) throw new Error('A IA respondeu com erro' + (r.status ? ` (HTTP ${r.status})` : '') + ': ' + ((j && (j.error?.message || j.error || j.message)) || r.error || 'sem resposta'));
  const t = String(ler(j || {}) || '').trim();
  if (!t) throw new Error('A IA não devolveu resposta.');
  if (!json) return t;
  try { return JSON.parse(t.replace(/^```(json)?|```$/g, '').trim()); } catch { const m = t.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]); throw new Error('A IA não devolveu um JSON válido.'); }
}
function estoqueTexto(max = 40) {
  return estoqueVenda().slice(0, max).map(c => `- ${c.name}${c.km ? ', ' + Number(c.km).toLocaleString('pt-BR') + ' km' : ''}${c.color ? ', ' + c.color : ''}${c.price ? ', ' + money(c.price) : ''} (código ${c.id})`).join('\n') || '(estoque vazio)';
}

/* =================== CRM e Leads =================== */
const ETAPAS = [['novo', 'Novo', '#64748b'], ['contato', 'Em contato', '#0d9488'], ['qualificado', 'Qualificado', '#7c3aed'], ['proposta', 'Proposta', '#d97706'], ['negociacao', 'Negociação', '#db2777'], ['ganho', 'Venda fechada', '#059669'], ['perdido', 'Perdido', '#b91c1c']];
const ORIGENS = ['WhatsApp', 'Site da loja', 'OLX', 'Webmotors', 'iCarros', 'Mercado Livre', 'Facebook / Instagram', 'Indicação', 'Visita na loja', 'Telefone', 'Outro'];
const TEMP = { quente: ['🔥 Quente', '#dc2626'], morno: ['🌤 Morno', '#d97706'], frio: ['❄ Frio', '#0d9488'] };
const lead = id => data.leads.find(l => l.id === Number(id));
const leadEtapa = k => ETAPAS.find(e => e[0] === k) || ETAPAS[0];
function leadNovo(base = {}) {
  const l = { id: uid(), criado: Date.now(), etapa: 'novo', nome: '', tel: '', email: '', origem: 'WhatsApp', carro: null, orcamento: 0, troca: '', financiar: '', temp: 'morno', resp: me?.nome || '', prox: '', proxData: '', obs: '', hist: [], msgs: [], ...base };
  data.leads.unshift(l); return l;
}
function leadHist(l, txt) { (l.hist ||= []).unshift({ em: Date.now(), por: me?.nome || '', txt }); }
function leadEditar(id) {
  const l = lead(id) || { etapa: 'novo', origem: 'WhatsApp', temp: 'morno', resp: me?.nome || '' }, novo = !l.id;
  const vend = [...new Set([me?.nome, ...(NET.equipe || []).map(u => u.nome), ...(data.settings.sellers || [])].filter(Boolean))];
  modal(novo ? 'Novo lead' : 'Lead — ' + esc(l.nome), `<div class="g12">
    <label class="s6">Nome<input name="nome" required value="${esc(l.nome || '')}"></label><label class="s3">WhatsApp / telefone<input name="tel" value="${esc(fmtTel(l.tel))}" inputmode="tel"></label><label class="s3">E-mail<input name="email" type="email" value="${esc(l.email || '')}"></label>
    <label class="s4">Origem<select name="origem">${ORIGENS.map(o => `<option ${o === l.origem ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
    <label class="s4">Etapa<select name="etapa">${ETAPAS.map(([k, t]) => `<option value="${k}" ${k === l.etapa ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="s4">Temperatura<select name="temp">${Object.entries(TEMP).map(([k, [t]]) => `<option value="${k}" ${k === l.temp ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="s8">Veículo de interesse<select name="carro"><option value="">— nenhum / ainda não sabe —</option>${estoqueVenda().map(c => `<option value="${c.id}" ${c.id === l.carro ? 'selected' : ''}>${esc(carroRotulo(c))}${c.price ? ' — ' + money(c.price) : ''}</option>`).join('')}</select></label>
    <label class="s4">Orçamento<input name="orcamento" ${MONA} value="${l.orcamento ? fmtMoneyIn(l.orcamento) : ''}"></label>
    <label class="s4">Tem carro na troca?<input name="troca" value="${esc(l.troca || '')}" placeholder="Ex.: Gol 2015"></label>
    <label class="s4">Financiamento<select name="financiar">${['', 'Sim', 'Não', 'Talvez'].map(o => `<option ${o === (l.financiar || '') ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
    <label class="s4">Responsável<select name="resp">${vend.map(v => `<option ${v === l.resp ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
    <label class="s8">Próxima ação<input name="prox" value="${esc(l.prox || '')}" placeholder="Ex.: ligar para confirmar a visita"></label><label class="s4">Quando<input name="proxData" type="date" value="${esc(l.proxData || '')}"></label>
    <label class="s12">Observações<textarea name="obs" rows="3">${esc(l.obs || '')}</textarea></label></div>`, v => {
    const r = novo ? leadNovo() : l, antes = r.etapa;
    Object.assign(r, { nome: v.nome.trim(), tel: soTel(v.tel), email: v.email.trim(), origem: v.origem, etapa: v.etapa, temp: v.temp, carro: v.carro ? Number(v.carro) : null, orcamento: num(v.orcamento) || 0, troca: v.troca.trim(), financiar: v.financiar, resp: v.resp, prox: v.prox.trim(), proxData: v.proxData, obs: v.obs });
    if (novo) leadHist(r, 'Lead cadastrado (' + r.origem + ')'); else if (antes !== r.etapa) leadHist(r, 'Etapa: ' + leadEtapa(antes)[1] + ' → ' + leadEtapa(r.etapa)[1]);
    if (r.proxData && v.proxData) leadAgenda(r);
    save(); toast(novo ? 'Lead cadastrado.' : 'Lead salvo.'); setTimeout(render, 20);
  }, { wide: true });
}
function leadAgenda(l) {
  // a próxima ação do lead aparece na Agenda
  data.agenda ||= [];
  let a = data.agenda.find(x => x.leadId === l.id);
  if (!a) { a = { id: uid(), leadId: l.id }; data.agenda.push(a); }
  Object.assign(a, { d: l.proxData, h: a.h || '09:00', t: (l.prox || 'Retornar contato') + ' — ' + l.nome, tipo: 'Retorno ao cliente', resp: l.resp || '', car: l.carro || null, lemb: a.lemb ?? 60, obs: 'Lead do CRM' + (l.tel ? ' • ' + fmtTel(l.tel) : ''), feito: false, avisado: '' });
  if (!a.criado) a.criado = Date.now();
}
function leadMover(id, etapa) {
  const l = lead(id); if (!l || l.etapa === etapa) return;
  if (etapa === 'perdido') { const m = prompt('Motivo da perda (preço, comprou em outro lugar, desistiu…):', l.motivo || ''); if (m === null) return render(); l.motivo = m; }
  leadHist(l, 'Etapa: ' + leadEtapa(l.etapa)[1] + ' → ' + leadEtapa(etapa)[1] + (etapa === 'perdido' && l.motivo ? ' (' + l.motivo + ')' : ''));
  l.etapa = etapa; save(); render();
}
function leadCliente(id) {
  const l = lead(id); if (!l) return;
  let cl = data.clients.find(c => (l.tel && soTel(c.phone) === l.tel) || (l.email && c.email === l.email));
  if (!cl) { cl = { id: uid(), name: l.nome, doc: '', phone: fmtTel(l.tel), email: l.email || '', cep: '', address: '', number: '', district: '', city: '', uf: '', civil: '', docs: {}, created: Date.now(), origem: 'CRM' }; data.clients.push(cl); }
  l.cliente = cl.id; leadHist(l, 'Cadastrado em Clientes'); save(); toast('Lead cadastrado em Clientes.'); render();
}
function leadDetalhe(id) {
  const l = lead(id); if (!l) return; const c = car(l.carro), [et, etn, cor] = leadEtapa(l.etapa);
  const fins = data.financiamentos.filter(f => f.leadId === l.id);
  modal(esc(l.nome), `<div class="lead-det"><div class="row" style="gap:6px;justify-content:flex-start;flex-wrap:wrap;margin-bottom:10px"><span class="tag" style="background:${cor};color:#fff">${etn}</span><span class="tag">${esc(l.origem)}</span><span class="tag" style="color:${TEMP[l.temp]?.[1]}">${TEMP[l.temp]?.[0] || ''}</span>${l.resp ? `<span class="tag">👤 ${esc(l.resp)}</span>` : ''}${l.sdr ? `<span class="tag" style="background:#ede9fe;color:#5b21b6">🤖 Qualificado pela IA</span>` : ''}</div>
    <div class="g12"><div class="s6"><small class="muted">WhatsApp / telefone</small><div><b>${esc(fmtTel(l.tel) || '—')}</b></div></div><div class="s6"><small class="muted">E-mail</small><div>${esc(l.email || '—')}</div></div>
    <div class="s6"><small class="muted">Veículo de interesse</small><div>${c ? `<b>${esc(carroRotulo(c))}</b>${c.price ? ' — ' + money(c.price) : ''}` : '—'}</div></div><div class="s6"><small class="muted">Orçamento • troca • financiamento</small><div>${l.orcamento ? money(l.orcamento) : '—'} • ${esc(l.troca || 'sem troca')} • ${esc(l.financiar || '—')}</div></div>
    <div class="s12"><small class="muted">Próxima ação</small><div>${l.prox ? esc(l.prox) + (l.proxData ? ' — ' + fdate(l.proxData) : '') : '—'}</div></div>${l.obs ? `<div class="s12"><small class="muted">Observações</small><div style="white-space:pre-wrap">${esc(l.obs)}</div></div>` : ''}${l.resumoIA ? `<div class="s12"><small class="muted">Resumo da IA</small><div style="white-space:pre-wrap">${esc(l.resumoIA)}</div></div>` : ''}</div>
    <div class="row" style="gap:6px;justify-content:flex-start;flex-wrap:wrap;margin:14px 0">
      <button type="button" onclick="dlg.close();leadEditar(${l.id})">✎ Editar</button>
      ${l.tel ? `<button type="button" class="secondary" onclick="dlg.close();go(WPP,{wppLead:${l.id}})">💬 Conversa no WhatsApp</button>` : ''}
      <button type="button" class="secondary" onclick="dlg.close();finNovo({leadId:${l.id}})">🏦 Simular financiamento</button>
      <button type="button" class="secondary" onclick="dlg.close();segNovo({leadId:${l.id}})">🛡 Cotar seguro</button>
      ${!l.cliente ? `<button type="button" class="secondary" onclick="dlg.close();leadCliente(${l.id})">☺ Cadastrar em Clientes</button>` : ''}
      ${c && !saleOf(c) && can('vendas') ? `<button type="button" class="secondary" onclick="dlg.close();leadMover(${l.id},'ganho');newSale(${c.id})">↗ Registrar venda</button>` : ''}
      <button type="button" class="ghost" style="color:#b91c1c;margin-left:auto" onclick="if(confirm('Excluir este lead?')){data.leads=data.leads.filter(x=>x.id!==${l.id});save();dlg.close();render()}">Excluir</button></div>
    ${fins.length ? `<h3 class="ecrv-sub">Financiamentos</h3>${fins.map(f => `<div>${fdate(f.data)} • ${money(f.valorFinanciado)} em ${f.prazo}x • <b>${esc(f.status)}</b></div>`).join('')}` : ''}
    <h3 class="ecrv-sub">Histórico</h3><div class="lead-hist">${(l.hist || []).map(h => `<div><small class="muted">${ftime(h.em)}${h.por ? ' • ' + esc(h.por) : ''}</small><div>${esc(h.txt)}</div></div>`).join('') || '<p class="muted">Sem registros.</p>'}</div>
    <form onsubmit="event.preventDefault();const t=this.n.value.trim();if(!t)return;leadHist(lead(${l.id}),t);save();leadDetalhe(${l.id})" class="row" style="gap:6px;margin-top:8px"><input name="n" placeholder="Anotar um contato, ligação ou visita…" style="flex:1"><button class="sm">Anotar</button></form></div>`, null, { wide: true });
}
function vCrm() {
  const F = ui.crmF ||= { q: '', origem: '', resp: '', temp: '' }, q = (F.q || '').toLowerCase();
  const L = data.leads.filter(l => (!q || [l.nome, l.tel, l.email, car(l.carro)?.name, l.obs].join(' ').toLowerCase().includes(q)) && (!F.origem || l.origem === F.origem) && (!F.resp || l.resp === F.resp) && (!F.temp || l.temp === F.temp));
  const ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0);
  const mes = data.leads.filter(l => l.criado >= ini.getTime()), ganhos = mes.filter(l => l.etapa === 'ganho').length;
  const abertos = data.leads.filter(l => !['ganho', 'perdido'].includes(l.etapa));
  const atrasados = abertos.filter(l => l.proxData && l.proxData < today()).length, hojeN = abertos.filter(l => l.proxData === today()).length;
  const porOrigem = ORIGENS.map(o => [o, mes.filter(l => l.origem === o).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  const resp = [...new Set(data.leads.map(l => l.resp).filter(Boolean))];
  const card = l => { const c = car(l.carro); const atr = l.proxData && l.proxData < today() && !['ganho', 'perdido'].includes(l.etapa);
    return `<div class="crm-card" draggable="true" ondragstart="event.dataTransfer.setData('text',${l.id})" onclick="leadDetalhe(${l.id})"><div class="row" style="gap:6px"><b>${esc(l.nome)}</b><span style="margin-left:auto;font-size:12px">${(TEMP[l.temp] || [''])[0].split(' ')[0]}</span></div>
      ${c ? `<div class="crm-car">🚗 ${esc(c.name)}</div>` : ''}<div class="crm-meta"><span>${esc(l.origem)}</span>${l.resp ? `<span>👤 ${esc(l.resp.split(' ')[0])}</span>` : ''}${l.sdr ? '<span>🤖</span>' : ''}</div>
      ${l.prox || l.proxData ? `<div class="crm-prox ${atr ? 'atr' : ''}">⏰ ${esc(l.prox || 'Retornar')}${l.proxData ? ' • ' + fdate(l.proxData) : ''}</div>` : ''}</div>`; };
  return `<div class="pm-pg"><div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/crm.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">CRM e Leads</h2><p class="muted" style="margin:0">Todos os interessados da loja num funil: arraste o cartão para mudar a etapa.</p></div><button onclick="leadEditar()">+ Novo lead</button></div></div>
  <div class="pm-kpis"><div class="kpi"><small>Leads no mês</small><b>${mes.length}</b></div><div class="kpi"><small>Em atendimento</small><b>${abertos.length}</b></div><div class="kpi"><small>Vendas fechadas no mês</small><b>${ganhos}</b><i>${mes.length ? Math.round(ganhos / mes.length * 100) : 0}% de conversão</i></div><div class="kpi ${atrasados ? 'alerta' : ''}"><small>Retornos atrasados / hoje</small><b>${atrasados} / ${hojeN}</b></div><div class="kpi"><small>De onde vêm (mês)</small><i style="font-style:normal">${porOrigem.slice(0, 3).map(([o, n]) => `${esc(o)} ${n}`).join(' • ') || '—'}</i></div></div>
  <div class="panel"><div class="row crm-filtros" style="gap:8px;flex-wrap:wrap;justify-content:flex-start"><input placeholder="🔍 Buscar nome, telefone, veículo…" value="${esc(F.q)}" oninput="ui.crmF.q=this.value;clearTimeout(window._crmT);window._crmT=setTimeout(()=>{render();const i=document.querySelector('.crm-filtros input');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)" style="flex:1;min-width:220px">
    <select onchange="ui.crmF.origem=this.value;render()"><option value="">Todas as origens</option>${ORIGENS.map(o => `<option ${o === F.origem ? 'selected' : ''}>${o}</option>`).join('')}</select>
    <select onchange="ui.crmF.resp=this.value;render()"><option value="">Todos os vendedores</option>${resp.map(o => `<option ${o === F.resp ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
    <select onchange="ui.crmF.temp=this.value;render()"><option value="">Quente, morno e frio</option>${Object.entries(TEMP).map(([k, [t]]) => `<option value="${k}" ${k === F.temp ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
  <div class="crm-quadro">${ETAPAS.map(([k, t, cor]) => { const E = L.filter(l => l.etapa === k); return `<div class="crm-col" ondragover="event.preventDefault();this.classList.add('sobre')" ondragleave="this.classList.remove('sobre')" ondrop="event.preventDefault();this.classList.remove('sobre');leadMover(event.dataTransfer.getData('text'),'${k}')"><div class="crm-colh" style="border-color:${cor}"><b>${t}</b><span>${E.length}</span></div>${E.slice(0, 60).map(card).join('') || '<div class="crm-vazio">—</div>'}</div>`; }).join('')}</div></div></div>`;
}

/* =================== painel inicial: faixa só com a Agenda e 2ª linha de módulos =================== */
function dashSegundaLinha() {
  // 1ª linha: gestão da loja (com Financiamentos e Agenda); 2ª linha: documentação e comercial/marketing
  const hero = $('content').querySelector('.hero'); if (!hero) return;
  hero.querySelectorAll('.ecrvbtn').forEach(b => b.remove());
  const r1 = $('content').querySelector('.modsrow'); if (!r1 || $('content').querySelector('.modsrow2')) return;
  const qp = typeof avisosProm === 'function' ? avisosProm() : { venc: [], prox: [] }, np = qp.venc.length + qp.prox.length, ah = typeof agHoje === 'function' ? agHoje() : 0;
  const badge = p => p === 'Promissórias' && np ? np : p === CRM && leadsAtrasados() ? leadsAtrasados() : 0;
  const btn = ([p, k]) => `<button type="button" class="modbtn" onclick="go('${p}')" title="${esc(rotulo(p))}" aria-label="${esc(rotulo(p))}"><img src="img/mod/${k}.jpg" alt="">${badge(p) ? `<em>${badge(p)}</em>` : ''}</button>`;
  const L1 = MODS.filter(([, p]) => p !== DESP && p !== 'Pesquisa de Débitos' && p !== 'Configurações').map(([k, p]) => [p, k]);
  const iNf = L1.findIndex(([p]) => /NF/.test(p)); L1.splice(iNf < 0 ? L1.length : iNf + 1, 0, [FIN, 'financiamento'], [SEG, 'seguro']);
  L1.push(['Configurações', 'config']);
  const L2 = [[DESP, 'despachante'], ['Pesquisa de Débitos', 'debitos'], ...ECRV_MODS.map(([p, , k]) => [p, k]), [RENAVE, 'renave'], [ECV, 'ecv'], ...PREMIUM_MODS.filter(([p]) => p !== FIN).map(([p, k]) => [p, k])];
  r1.innerHTML = L1.filter(([p]) => podePagina(p)).map(btn).join('');
  r1.insertAdjacentHTML('afterend', `<div class="modsrow modsrow2">${L2.filter(([p]) => podePagina(p)).map(btn).join('')}</div>`);
}
const leadsAtrasados = () => data.leads.filter(l => !['ganho', 'perdido'].includes(l.etapa) && l.proxData && l.proxData <= today()).length;

/* =================== WhatsApp =================== */
const WPP_ROTAS = { status: '/status', enviar: '/mensagens/enviar', recebidas: '/mensagens/recebidas' };
const WPP_NOMES = { status: 'Testar conexão', enviar: 'Enviar mensagem', recebidas: 'Buscar mensagens recebidas' };
const MODELOS_PADRAO = [
  ['Boas-vindas', 'Olá, {nome}! Aqui é {vendedor}, da {loja}. Obrigado pelo contato! Em que posso te ajudar?'],
  ['Enviar veículo', 'Olá, {nome}! Segue o {veiculo}, por {preco}. {km} • {cor}. Quer agendar uma visita ou um test drive?'],
  ['Agendar visita', '{nome}, podemos te esperar na {loja} amanhã? Me diga o melhor horário que deixo o carro separado pra você. 🚗'],
  ['Financiamento', '{nome}, consigo simular o financiamento do {veiculo} pra você. Me passa o CPF, a data de nascimento e quanto pretende dar de entrada?'],
  ['Retorno', 'Oi, {nome}! Tudo bem? Passando pra saber se ainda tem interesse no {veiculo}. Posso te ajudar em algo?'],
  ['Pós-venda', 'Olá, {nome}! Parabéns pelo seu {veiculo}! 🎉 Qualquer coisa, conte com a gente aqui na {loja}.']
];
const wppModelos = () => (P_().modelos ||= MODELOS_PADRAO.map(([t, x]) => ({ t, x })));
const wppPronto = () => !!P_().wpp?.url;
function varsLead(l) {
  const c = car(l?.carro);
  return { nome: (l?.nome || '').split(' ')[0] || 'tudo bem', veiculo: c ? c.name : 'veículo', preco: c?.price ? money(c.price) : 'consulte', km: c?.km ? Number(c.km).toLocaleString('pt-BR') + ' km' : '', cor: c?.color || '', placa: c?.plate || '', loja: data.settings.storeName || 'nossa loja', vendedor: (me?.nome || '').split(' ')[0] || 'a equipe' };
}
async function wppEnviar(id, texto, { auto = false } = {}) {
  const l = lead(id); if (!l || !texto.trim()) return;
  const m = { id: uid(), de: 'loja', txt: texto.trim(), em: Date.now(), por: auto ? 'IA SDR' : me?.nome || '' };
  if (wppPronto()) {
    try { const j = await provPedir('wpp', 'enviar', { telefone: l.tel, texto: m.txt, lead: { id: l.id, nome: l.nome } }, WPP_ROTAS); m.status = 'enviado'; m.ext = j.id || ''; }
    catch (e) { m.status = 'erro'; m.erro = e.message; if (!auto) toast('Não foi enviada: ' + e.message, true); }
  } else { m.status = 'aberto'; window.open('https://wa.me/' + l.tel + '?text=' + encodeURIComponent(m.txt), '_blank'); }
  (l.msgs ||= []).push(m); l.ultMsg = m.em;
  if (l.etapa === 'novo' && !auto) { leadHist(l, 'Etapa: Novo → Em contato'); l.etapa = 'contato'; }
  save(); if (page === WPP) render();
}
function wppReceber(m) {
  // m: { telefone, nome, texto, em, id }
  const tel = soTel(m.telefone); if (!tel || !m.texto) return null;
  let l = data.leads.find(x => x.tel === tel && !['ganho', 'perdido'].includes(x.etapa)) || data.leads.find(x => x.tel === tel);
  if (!l) { l = leadNovo({ nome: m.nome || fmtTel(tel), tel, origem: 'WhatsApp' }); leadHist(l, 'Lead criado por mensagem no WhatsApp'); }
  if (m.id && (l.msgs || []).some(x => x.ext === m.id)) return null;
  (l.msgs ||= []).push({ id: uid(), de: 'cliente', txt: String(m.texto), em: m.em ? new Date(m.em).getTime() || Date.now() : Date.now(), ext: m.id || '' });
  l.ultMsg = Date.now(); l.naoLidas = (l.naoLidas || 0) + 1;
  return l;
}
let _wppBusy = false;
async function wppBuscar(manual) {
  if (!wppPronto() || _wppBusy) return; _wppBusy = true;
  try {
    const j = await provPedir('wpp', 'recebidas', { desde: P_().wppDesde || 0 }, WPP_ROTAS);
    const M = Array.isArray(j.mensagens) ? j.mensagens : [], novos = new Set();
    for (const m of M) { const l = wppReceber(m); if (l) novos.add(l); }
    if (j.cursor != null) P_().wppDesde = j.cursor; else if (M.length) P_().wppDesde = Date.now();
    if (M.length) save();
    if (iaPronta() && iaCfg().modo === 'automatico') for (const l of novos) if (!l.iaPausada) await sdrResponder(l.id, { enviar: true }).catch(() => { });
    if (manual) toast(M.length ? `${M.length} mensagem(ns) nova(s).` : 'Nenhuma mensagem nova.');
    if (novos.size && [WPP, CRM, 'Dashboard'].includes(page) && !ui.dlgDirty && !document.querySelector('#dlg[open]')) render();
  } catch (e) { if (manual) alert('Não foi possível buscar as mensagens.\n\n' + e.message); }
  _wppBusy = false;
}
// busca automática: na tela do WhatsApp, ou o tempo todo no computador servidor quando o atendimento da IA está ligado
setInterval(() => { if (!me || !liberado(WPP)) return; if (page === WPP || (NET.modo === 'servidor' && iaCfg().modo === 'automatico')) wppBuscar(false); }, 30000);

function vWpp() {
  const conv = data.leads.filter(l => l.tel).sort((a, b) => (b.ultMsg || b.criado || 0) - (a.ultMsg || a.criado || 0));
  const q = (ui.wppQ || '').toLowerCase(), C = conv.filter(l => !q || (l.nome + ' ' + l.tel).toLowerCase().includes(q));
  const sel = lead(ui.wppLead) || null; if (sel && sel.naoLidas) { sel.naoLidas = 0; persist(); }
  const prov = provNome('wpp');
  const lista = C.slice(0, 200).map(l => { const u = (l.msgs || []).at(-1); return `<button type="button" class="wpp-it ${sel && sel.id === l.id ? 'on' : ''}" onclick="ui.wppLead=${l.id};render()"><b>${esc(l.nome)}</b>${l.naoLidas ? `<em>${l.naoLidas}</em>` : ''}<small>${u ? (u.de === 'loja' ? '✓ ' : '') + esc(u.txt.slice(0, 48)) : esc(fmtTel(l.tel))}</small></button>`; }).join('') || '<p class="muted" style="padding:10px">Nenhuma conversa. Leads com telefone aparecem aqui.</p>';
  const V = sel ? varsLead(sel) : {};
  const chat = sel ? `<div class="wpp-cab"><div><b>${esc(sel.nome)}</b><small>${esc(fmtTel(sel.tel))} • ${esc(leadEtapa(sel.etapa)[1])}${car(sel.carro) ? ' • 🚗 ' + esc(car(sel.carro).name) : ''}</small></div><span class="grow"></span>
      ${iaPronta() ? `<label class="wpp-ia" title="Quando o atendimento automático está ligado, a IA responde este cliente"><input type="checkbox" ${sel.iaPausada ? '' : 'checked'} onchange="lead(${sel.id}).iaPausada=!this.checked;save()"> 🤖 IA</label>` : ''}<button class="secondary sm" onclick="leadDetalhe(${sel.id})">Ver lead</button></div>
    <div class="wpp-msgs" id="wppMsgs">${(sel.msgs || []).map(m => `<div class="wpp-m ${m.de}"><div>${esc(m.txt).replace(/\n/g, '<br>')}</div><small>${ftime(m.em)}${m.de === 'loja' ? ' • ' + esc(m.por || '') + (m.status === 'erro' ? ' • <b style="color:#b91c1c" title="' + esc(m.erro || '') + '">não enviada</b>' : m.status === 'aberto' ? ' • aberta no WhatsApp' : ' ✓') : ''}</small></div>`).join('') || '<p class="muted" style="text-align:center;margin-top:30px">Nenhuma mensagem ainda. Escolha um modelo abaixo para começar.</p>'}</div>
    <div class="wpp-modelos">${wppModelos().map((m, i) => `<button type="button" class="wpp-mod" onclick="const t=$('wppTxt');t.value=preencher(wppModelos()[${i}].x,varsLead(lead(${sel.id})));t.focus()">${esc(m.t)}</button>`).join('')}${iaPronta() ? `<button type="button" class="wpp-mod ia" onclick="sdrSugerir(${sel.id})">🤖 Sugerir resposta</button>` : ''}</div>
    <form class="wpp-env" onsubmit="event.preventDefault();const t=$('wppTxt');wppEnviar(${sel.id},t.value);t.value=''"><textarea id="wppTxt" rows="2" placeholder="Escreva a mensagem…" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();this.form.requestSubmit()}"></textarea><button>${wppPronto() ? 'Enviar' : 'Abrir no WhatsApp'}</button></form>`
    : '<div class="wpp-vazio"><img src="img/mod/whatsapp.jpg" alt=""><p>Escolha uma conversa à esquerda.</p></div>';
  return `<div class="pm-pg"><div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/whatsapp.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">WhatsApp</h2><p class="muted" style="margin:0">${prov ? 'Conectado pelo provedor <b>' + esc(prov) + '</b>: as mensagens chegam e saem por aqui.' : 'Sem provedor de API: o botão abre o WhatsApp Web ou o do celular com a mensagem pronta. Para receber e responder por aqui (e usar a IA), configure o provedor.'}</p></div>
    <span class="dstatus ${prov ? 'on' : ''}">${prov ? '● Provedor ativo' : '● Pronto para integração'}</span></div>
    <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-start;flex-wrap:wrap">${can('config') ? `<button class="secondary sm" onclick="provConfig('wpp','Provedor de WhatsApp','Escolha o provedor de API de WhatsApp que a loja contratar (API oficial da Meta ou empresas como Z-API, Evolution, Twilio…) e cole aqui o endereço e a chave que ele fornecer.',WPP_ROTAS,WPP_NOMES)">⚙ ${prov ? 'Configurar provedor' : 'Conectar provedor'}</button>` : ''}${prov ? '<button class="secondary sm" onclick="wppBuscar(true)">↻ Buscar mensagens</button>' : ''}<button class="secondary sm" onclick="wppModelosEditar()">✎ Modelos de mensagem</button><button class="secondary sm" onclick="wppFormato()">{ } Formato dos dados</button><button class="secondary sm" onclick="leadEditar()">+ Nova conversa</button></div></div>
  <div class="panel wpp"><div class="wpp-lista"><input placeholder="🔍 Buscar conversa" value="${esc(ui.wppQ || '')}" oninput="ui.wppQ=this.value;clearTimeout(window._wq);window._wq=setTimeout(()=>{render();const i=document.querySelector('.wpp-lista input');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)">${lista}</div><div class="wpp-chat">${chat}</div></div></div>`;
}
function wppModelosEditar() {
  const M = wppModelos();
  modal('Modelos de mensagem', `<p class="muted" style="margin-top:0">Use <code>{nome}</code>, <code>{veiculo}</code>, <code>{preco}</code>, <code>{km}</code>, <code>{cor}</code>, <code>{placa}</code>, <code>{loja}</code> e <code>{vendedor}</code>: são trocados pelos dados do lead.</p>
    ${M.map((m, i) => `<div class="g12" style="margin-bottom:8px"><label class="s3">Nome<input name="t${i}" value="${esc(m.t)}"></label><label class="s9">Mensagem<textarea name="x${i}" rows="2">${esc(m.x)}</textarea></label></div>`).join('')}
    <div class="g12"><label class="s3">Novo modelo<input name="tn" placeholder="Nome"></label><label class="s9">Mensagem<textarea name="xn" rows="2"></textarea></label></div><p class="muted" style="font-size:12px">Para apagar um modelo, deixe o nome em branco.</p>`, v => {
    const N = M.map((m, i) => ({ t: v['t' + i].trim(), x: v['x' + i].trim() })).filter(m => m.t && m.x);
    if (v.tn.trim() && v.xn.trim()) N.push({ t: v.tn.trim(), x: v.xn.trim() });
    P_().modelos = N; save(); setTimeout(render, 20);
  }, { wide: true });
}
function wppFormato() {
  provFormato('Formato da integração de WhatsApp', [
    ['status', 'Testar conexão', { teste: true }, { ok: true, mensagem: 'Número conectado', numero: '5516999990000' }],
    ['enviar', 'Enviar mensagem', { telefone: '5516988887777', texto: 'Olá, Maria! Segue o Civic…', lead: { id: 17, nome: 'Maria Souza' } }, { ok: true, id: 'MSG-123' }],
    ['recebidas', 'Mensagens recebidas desde o último cursor', { desde: 0 }, { ok: true, cursor: 1797480000000, mensagens: [{ id: 'MSG-900', telefone: '5516988887777', nome: 'Maria Souza', texto: 'Oi, o Civic ainda está disponível?', em: '2027-01-10T14:32:00-03:00' }] }]
  ], WPP_ROTAS);
}

/* =================== IA SDR =================== */
function sdrSistema(l) {
  const c = iaCfg(), L = loja(), V = l ? car(l.carro) : null;
  return `Você é ${c.nomeAssistente || 'a assistente'}, atendente virtual (SDR) da revenda de veículos "${data.settings.storeName || 'nossa loja'}"${L.city ? ' em ' + L.city + (L.uf ? '/' + L.uf : '') : ''}${L.address ? ', endereço ' + L.address + (L.number ? ', ' + L.number : '') : ''}${L.phone ? ', telefone ' + L.phone : ''}.
Fale em português do Brasil, com tom ${c.tom || 'simpático e direto'}, mensagens curtas como no WhatsApp (no máximo 3 frases), sem listas longas.
Seu objetivo: entender o que o cliente procura e qualificar o lead — veículo de interesse, orçamento, se tem carro na troca, se vai financiar e quando pretende comprar — e então convidar para uma visita ou test drive, propondo dia e horário.
Use só os veículos do estoque abaixo; nunca invente carros, preços, condições ou taxas. Se não souber algo (taxa exata, aprovação de crédito, laudo), diga que um vendedor confirma. Não peça documentos sensíveis além de nome, CPF e data de nascimento quando o cliente quiser simular financiamento.${c.horario ? '\nHorário de atendimento da loja: ' + c.horario + '.' : ''}${c.regras ? '\nRegras da loja: ' + c.regras : ''}
${V ? `O cliente veio pelo anúncio de: ${V.name}${V.price ? ' por ' + money(V.price) : ''}.\n` : ''}Estoque disponível hoje:\n${estoqueTexto()}`;
}
function sdrHist(l) { return (l.msgs || []).slice(-20).map(m => ({ role: m.de === 'cliente' ? 'user' : 'assistant', content: m.txt })); }
async function sdrSugerir(id) {
  const l = lead(id), t = $('wppTxt'); if (!l) return;
  if (!(l.msgs || []).some(m => m.de === 'cliente')) { t.value = preencher(wppModelos()[0]?.x || 'Olá, {nome}!', varsLead(l)); return; }
  t.value = '🤖 Pensando…'; t.disabled = true;
  try { t.value = await iaChamar(sdrSistema(l), sdrHist(l)); } catch (e) { t.value = ''; alert(e.message); }
  t.disabled = false; t.focus();
}
async function sdrResponder(id, { enviar = false } = {}) {
  const l = lead(id); if (!l) return;
  const txt = await iaChamar(sdrSistema(l), sdrHist(l));
  if (enviar) await wppEnviar(l.id, txt, { auto: true });
  if ((l.msgs || []).filter(m => m.de === 'cliente').length >= 2) await sdrQualificar(l.id).catch(() => { });
  return txt;
}
async function sdrQualificar(id) {
  const l = lead(id); if (!l) return;
  const conversa = (l.msgs || []).slice(-30).map(m => (m.de === 'cliente' ? 'Cliente: ' : 'Loja: ') + m.txt).join('\n');
  const j = await iaChamar(`Você analisa conversas de uma revenda de veículos e devolve SOMENTE um JSON com as chaves: nome (string ou null), codigo_veiculo (número do código do estoque que o cliente quer, ou null), orcamento (número em reais ou null), troca (string descrevendo o carro de troca, ou ""), financiar ("Sim", "Não" ou "Talvez"), temperatura ("quente", "morno" ou "frio"), etapa ("contato", "qualificado" ou "proposta"), proxima_acao (string curta), resumo (até 2 frases).\nEstoque:\n${estoqueTexto(60)}`, [{ role: 'user', content: conversa }], { json: true, max: 400 });
  if (j.nome && (!l.nome || /^\(?\d/.test(l.nome))) l.nome = String(j.nome).slice(0, 80);
  if (j.codigo_veiculo && car(j.codigo_veiculo)) l.carro = Number(j.codigo_veiculo);
  if (Number(j.orcamento) > 0) l.orcamento = Number(j.orcamento);
  if (j.troca) l.troca = String(j.troca).slice(0, 80);
  if (['Sim', 'Não', 'Talvez'].includes(j.financiar)) l.financiar = j.financiar;
  if (TEMP[j.temperatura]) l.temp = j.temperatura;
  const ord = ETAPAS.map(e => e[0]);
  if (['contato', 'qualificado', 'proposta'].includes(j.etapa) && ord.indexOf(j.etapa) > ord.indexOf(l.etapa)) { leadHist(l, 'IA: etapa ' + leadEtapa(l.etapa)[1] + ' → ' + leadEtapa(j.etapa)[1]); l.etapa = j.etapa; }
  if (j.proxima_acao) l.prox = String(j.proxima_acao).slice(0, 120);
  if (j.resumo) l.resumoIA = String(j.resumo).slice(0, 400);
  l.sdr = true; save(); return j;
}
function vSdr() {
  const c = iaCfg(), pronta = iaPronta(), T = ui.sdrTeste ||= [];
  const atend = data.leads.filter(l => l.sdr).length, auto = data.leads.reduce((a, l) => a + (l.msgs || []).filter(m => m.por === 'IA SDR').length, 0);
  return `<div class="pm-pg"><div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/iasdr.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">IA SDR</h2><p class="muted" style="margin:0">Atendente virtual que responde os leads, tira dúvidas sobre o estoque, qualifica (interesse, orçamento, troca, financiamento) e convida para a visita. Funciona com a IA do AutoX (tokens) ou com a chave de IA da própria loja.</p></div>
    <span class="dstatus ${pronta ? 'on' : ''}">${pronta ? '● ' + esc(IA_PROVS[c.prov]?.nome || 'IA') + ' conectada' : '● Pronto para integração'}</span></div></div>
  <div class="pm-kpis"><div class="kpi"><small>Leads qualificados pela IA</small><b>${atend}</b></div><div class="kpi"><small>Respostas automáticas enviadas</small><b>${auto}</b></div><div class="kpi"><small>Modo</small><b style="font-size:16px">${c.modo === 'automatico' ? '🤖 Responde sozinha' : '✋ Sugere, a equipe envia'}</b><i>${c.modo === 'automatico' && !wppPronto() ? 'precisa do provedor de WhatsApp' : ''}</i></div></div>
  <div class="duas-col"><form class="panel" id="sdrCfg" onsubmit="event.preventDefault();sdrSalvar(this)"><h3 style="margin-top:0">Configuração</h3>
    <div class="g12"><label class="s6">Inteligência artificial<select name="prov" onchange="const F=this.form,a=this.value==='autox';F.querySelector('.sdr-url').style.display=this.value==='compativel'?'':'none';F.modelo.placeholder=(IA_PROVS[this.value]||{}).modelo||'nome do modelo';F.querySelectorAll('.sdr-propria').forEach(x=>x.style.display=a?'none':'');F.querySelector('.sdr-autox').style.display=a?'':'none'">${Object.entries(IA_PROVS).map(([k, p]) => `<option value="${k}" ${k === c.prov ? 'selected' : ''}>${p.nome}</option>`).join('')}</select></label>
    <label class="s6 sdr-propria" style="${c.prov === 'autox' ? 'display:none' : ''}">Modelo<input name="modelo" value="${esc(c.modelo || '')}" placeholder="${esc(IA_PROVS[c.prov]?.modelo || 'nome do modelo')}"></label>
    <div class="s6 sdr-autox" style="${c.prov === 'autox' ? '' : 'display:none'};align-self:end"><small class="muted">Tokens de IA da loja</small><b style="display:block;font-size:20px">${(ui.tokens && ui.tokens.saldo) ? (ui.tokens.origem === 'avaliacao' ? 'disponível com a assinatura ativa' : (ui.tokens.saldo.ia || 0) + ' resposta(s)') : (typeof tokensCarregar === 'function' && tokensCarregar(), '…')}</b>${typeof comprarTokens === 'function' && can('config') ? `<button type="button" class="secondary sm" style="margin-top:6px" onclick="comprarTokens('ia')">🎟 Comprar tokens</button>` : ''}</div>
    <label class="s12 sdr-url" style="${c.prov === 'compativel' ? '' : 'display:none'}">Endereço (compatível com OpenAI)<input name="url" value="${esc(c.url || '')}" placeholder="https://…/v1/chat/completions"></label>
    <label class="s12 sdr-propria" style="${c.prov === 'autox' ? 'display:none' : ''}">Chave da API (da conta da loja)<input name="chave" type="password" value="${esc(c.chave || '')}" autocomplete="off" placeholder="cole aqui a chave"></label>
    <label class="s6">Nome da assistente<input name="nomeAssistente" value="${esc(c.nomeAssistente || '')}"></label><label class="s6">Tom de voz<input name="tom" value="${esc(c.tom || '')}"></label>
    <label class="s12">Horário de atendimento da loja<input name="horario" value="${esc(c.horario || '')}" placeholder="Ex.: segunda a sexta 8h às 18h, sábado 8h às 13h"></label>
    <label class="s12">Regras e informações da loja<textarea name="regras" rows="3" placeholder="Ex.: aceitamos troca; garantia de 3 meses; não damos desconto pelo WhatsApp…">${esc(c.regras || '')}</textarea></label>
    <label class="s12">Modo de atendimento<select name="modo"><option value="sugerir" ${c.modo !== 'automatico' ? 'selected' : ''}>Sugerir respostas — a equipe revisa e envia</option><option value="automatico" ${c.modo === 'automatico' ? 'selected' : ''}>Responder sozinha pelo WhatsApp (precisa do provedor)</option></select></label></div>
    <p class="muted" style="font-size:12.5px">${can('config') ? '<b>IA do AutoX:</b> sem cadastro nem cartão; cada resposta gasta 1 token de IA da loja (compre pacotes em Configurações › Tokens). <b>Chave própria:</b> a loja usa a conta dela na empresa de IA e paga direto a ela. Dá para trocar a qualquer momento.' : 'Só o administrador altera a configuração.'}</p>
    ${can('config') ? '<button>Salvar configuração</button>' : ''}</form>
  <div class="panel sdr-teste"><h3 style="margin-top:0">Testar a conversa</h3><p class="muted" style="margin-top:-6px">Escreva como se fosse um cliente para ver como a IA responde com o seu estoque.</p>
    <div class="wpp-msgs" id="sdrMsgs">${T.map(m => `<div class="wpp-m ${m.de}"><div>${esc(m.txt).replace(/\n/g, '<br>')}</div></div>`).join('') || '<p class="muted" style="text-align:center;margin-top:30px">Ex.: “Oi, vocês têm SUV até 90 mil? Tenho um Gol 2015 pra dar na troca.”</p>'}</div>
    <form class="wpp-env" onsubmit="event.preventDefault();sdrTestar(this.t)"><textarea name="t" rows="2" placeholder="Mensagem do cliente…" ${pronta ? '' : 'disabled'} onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();this.form.requestSubmit()}"></textarea><button ${pronta ? '' : 'disabled title="Configure a IA primeiro"'}>Enviar</button></form>
    <div class="row" style="gap:6px;margin-top:8px;justify-content:flex-start">${T.length ? `<button class="secondary sm" onclick="ui.sdrTeste=[];render()">Limpar</button><button class="secondary sm" onclick="sdrTesteLead()">Criar lead com esta conversa</button>` : ''}</div></div></div></div>`;
}
function sdrSalvar(f) {
  if (!can('config')) return;
  const v = Object.fromEntries(new FormData(f)); Object.assign(iaCfg(), { prov: v.prov, modelo: v.modelo.trim(), url: (v.url || '').trim(), chave: v.chave.trim(), nomeAssistente: v.nomeAssistente.trim(), tom: v.tom.trim(), horario: v.horario.trim(), regras: v.regras.trim(), modo: v.modo });
  save(); toast('Configuração da IA salva.'); render();
}
async function sdrTestar(t) {
  const txt = t.value.trim(); if (!txt) return; const T = ui.sdrTeste ||= [];
  T.push({ de: 'cliente', txt }); T.push({ de: 'loja', txt: '…' }); render();
  try { T[T.length - 1].txt = await iaChamar(sdrSistema(null), T.slice(0, -1).map(m => ({ role: m.de === 'cliente' ? 'user' : 'assistant', content: m.txt }))); }
  catch (e) { T.pop(); alert(e.message); }
  render(); const box = $('sdrMsgs'); if (box) box.scrollTop = box.scrollHeight; document.querySelector('.sdr-teste textarea')?.focus();
}
async function sdrTesteLead() {
  const T = ui.sdrTeste || []; if (!T.length) return;
  const l = leadNovo({ nome: 'Lead de teste', origem: 'Outro', msgs: T.map(m => ({ id: uid(), de: m.de, txt: m.txt, em: Date.now(), por: m.de === 'loja' ? 'IA SDR' : '' })) });
  leadHist(l, 'Criado a partir do teste da IA SDR');
  try { await sdrQualificar(l.id); } catch (e) { alert('Lead criado, mas a IA não conseguiu qualificar: ' + e.message); }
  save(); ui.sdrTeste = []; go(CRM); leadDetalhe(l.id);
}

/* =================== Financiamentos =================== */
const BANCOS = ['BV', 'Santander', 'Itaú', 'Bradesco', 'Banco Pan', 'Safra', 'C6 Bank', 'Omni', 'Daycoval', 'Porto Bank'];
const FIN_ST = { 'Simulação': '#64748b', 'Em análise': '#0d9488', 'Pendência': '#d97706', 'Aprovada': '#059669', 'Recusada': '#b91c1c', 'Paga': '#0f766e', 'Cancelada': '#94a3b8' };
const FIN_ROTAS = { status: '/status', simular: '/financiamento/simular', proposta: '/financiamento/proposta', situacao: '/financiamento/situacao' };
const FIN_NOMES = { status: 'Testar conexão', simular: 'Simular nos bancos', proposta: 'Enviar proposta', situacao: 'Consultar situação' };
const finCfg = () => (P_().fin ||= { taxa: 1.99, custos: 0, prazos: [12, 24, 36, 48, 60] });
const pmt = (v, taxa, n) => { const i = taxa / 100; return i ? v * i / (1 - Math.pow(1 + i, -n)) : v / n; };
const finRec = id => data.financiamentos.find(f => f.id === Number(id));
function vFin() {
  const aba = ui.finAba || 'simular', prov = provNome('fin');
  const topo = `<div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/financiamento.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">Financiamentos</h2><p class="muted" style="margin:0">Simule as parcelas, preencha a ficha do cliente e acompanhe as propostas em cada banco${prov ? ', enviadas pela integradora <b>' + esc(prov) + '</b>' : ''}.</p></div><span class="dstatus ${prov ? 'on' : ''}">${prov ? '● Integradora ativa' : '● Pronto para integração'}</span></div>
    <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-start;flex-wrap:wrap">${can('config') ? `<button class="secondary sm" onclick="provConfig('fin','Integradora de financiamento','Se a loja usa uma plataforma que envia a ficha para vários bancos de uma vez, cole aqui o endereço e a chave que ela fornecer. Sem integradora, você acompanha as propostas manualmente.',FIN_ROTAS,FIN_NOMES)">⚙ ${prov ? 'Configurar integradora' : 'Conectar integradora'}</button>` : ''}<button class="secondary sm" onclick="finFormato()">{ } Formato dos dados</button></div></div>`;
  const abas = `<div class="rnv-abas"><button class="${aba === 'simular' ? 'on' : ''}" onclick="ui.finAba='simular';render()">🧮 Simulador</button><button class="${aba === 'propostas' ? 'on' : ''}" onclick="ui.finAba='propostas';render()">📋 Propostas (${data.financiamentos.filter(f => !['Paga', 'Cancelada', 'Recusada'].includes(f.status)).length})</button></div>`;
  return `<div class="pm-pg">${topo}<div class="panel">${abas}<div class="ecrv-caixa" style="border-radius:0 10px 10px 10px">${aba === 'simular' ? finSimuladorHtml() : finPropostasHtml()}</div></div></div>`;
}
function finSimuladorHtml() {
  const S = ui.finSim ||= { carro: '', valor: '', entrada: '', taxa: String(finCfg().taxa).replace('.', ','), custos: finCfg().custos ? fmtMoneyIn(finCfg().custos) : '' };
  const valor = num(S.valor) || 0, entrada = num(S.entrada) || 0, custos = num(S.custos) || 0, taxa = num(S.taxa) || 0, fin = Math.max(0, valor - entrada + custos);
  const linhas = finCfg().prazos.map(n => { const p = pmt(fin, taxa, n); return [`<b>${n}x</b>`, `<b>${money(p)}</b>`, money(p * n), money(p * n + entrada)]; });
  return `<form id="finSimF" class="ecrv-form" oninput="ui.finSim=Object.fromEntries(new FormData(this));clearTimeout(window._fs);window._fs=setTimeout(()=>{const a=document.activeElement?.name;render();if(a){const e=document.querySelector('#finSimF [name='+a+']');e&&e.focus();e&&e.setSelectionRange&&e.setSelectionRange(e.value.length,e.value.length)}},400)" onsubmit="event.preventDefault()">
    <div class="ef-row"><label style="flex:2 1 320px">Veículo do estoque<select name="carro" onchange="const c=car(this.value);ui.finSim={...Object.fromEntries(new FormData(this.form)),valor:c&&c.price?fmtMoneyIn(c.price):''};render()"><option value="">— escolha ou digite o valor —</option>${estoqueVenda().map(c => `<option value="${c.id}" ${String(c.id) === String(S.carro) ? 'selected' : ''}>${esc(carroRotulo(c))}${c.price ? ' — ' + money(c.price) : ''}</option>`).join('')}</select></label>
      <label>Valor do veículo<input name="valor" ${MONA} value="${esc(S.valor)}"></label><label>Entrada<input name="entrada" ${MONA} value="${esc(S.entrada)}"></label><label style="flex:0 1 150px">Taxa (% ao mês)<input name="taxa" inputmode="decimal" value="${esc(S.taxa)}"></label><label style="flex:0 1 170px">Custos (TAC, registro)<input name="custos" ${MONA} value="${esc(S.custos)}"></label></div></form>
    <div class="fin-res"><div><small class="muted">Valor financiado</small><b>${money(fin)}</b>${valor ? `<small class="muted">${Math.round(entrada / valor * 100)}% de entrada</small>` : ''}</div>${table(['Prazo', 'Parcela', 'Total financiado', 'Total com entrada'], linhas)}</div>
    <p class="muted" style="font-size:12.5px">Valores aproximados (tabela Price). Taxa final, IOF e aprovação dependem do banco e do perfil do cliente.</p>
    <div class="ef-botoes"><button type="button" ${fin > 0 ? '' : 'disabled'} onclick="finNovo({carro:Number(ui.finSim.carro)||null,valorVeiculo:num(ui.finSim.valor)||0,entrada:num(ui.finSim.entrada)||0,custos:num(ui.finSim.custos)||0,taxa:num(ui.finSim.taxa)||0})">📝 Preencher ficha e criar proposta</button>
    <button type="button" class="secondary" ${fin > 0 ? '' : 'disabled'} onclick="finCopiar()">📋 Copiar simulação</button>${can('config') ? `<button type="button" class="ghost sm" onclick="finPadroes()">Padrões do simulador</button>` : ''}</div>`;
}
function finTextoSim() {
  const S = ui.finSim, c = car(S.carro), valor = num(S.valor) || 0, entrada = num(S.entrada) || 0, fin = Math.max(0, valor - entrada + (num(S.custos) || 0)), taxa = num(S.taxa) || 0;
  return `Simulação de financiamento — ${data.settings.storeName || ''}\n${c ? c.name + '\n' : ''}Valor: ${money(valor)} • Entrada: ${money(entrada)}\n` + finCfg().prazos.map(n => `${n}x de ${money(pmt(fin, taxa, n))}`).join('\n') + '\n(valores aproximados, sujeitos à aprovação de crédito)';
}
function finCopiar() { navigator.clipboard.writeText(finTextoSim()); toast('Simulação copiada. Cole no WhatsApp do cliente.'); }
function finPadroes() {
  const F = finCfg();
  modal('Padrões do simulador', `<div class="g12"><label class="s4">Taxa padrão (% ao mês)<input name="taxa" inputmode="decimal" value="${String(F.taxa).replace('.', ',')}"></label><label class="s4">Custos padrão (TAC, registro)<input name="custos" ${MONA} value="${F.custos ? fmtMoneyIn(F.custos) : ''}"></label><label class="s4">Prazos (meses)<input name="prazos" value="${F.prazos.join(', ')}"></label></div>`, v => {
    F.taxa = num(v.taxa) || 0; F.custos = num(v.custos) || 0; F.prazos = String(v.prazos).split(/[^\d]+/).map(Number).filter(n => n > 0 && n <= 96).slice(0, 8);
    if (!F.prazos.length) F.prazos = [12, 24, 36, 48, 60]; ui.finSim = null; save(); setTimeout(render, 20);
  });
}
function finNovo(base = {}) {
  const l = lead(base.leadId), cl = l?.cliente ? data.clients.find(c => c.id === l.cliente) : null, c = car(base.carro ?? l?.carro);
  const f = { id: 0, carro: c?.id || null, valorVeiculo: base.valorVeiculo || c?.price || 0, entrada: base.entrada || 0, custos: base.custos ?? finCfg().custos, taxa: base.taxa || finCfg().taxa, prazo: 48, leadId: l?.id || null, ficha: { nome: cl?.name || l?.nome || '', cpf: cl?.doc || '', nasc: cl?.birth || '', tel: fmtTel(l?.tel) || cl?.phone || '', email: l?.email || cl?.email || '', cep: cl?.cep || '', endereco: cl?.address || '', numero: cl?.number || '', bairro: cl?.district || '', cidade: cl?.city || '', uf: cl?.uf || '' }, bancos: [] };
  finFicha(f);
}
function finFicha(f) {
  const novo = !f.id, F = f.ficha || {};
  const i = (n, l, x = '', cls = 's4') => `<label class="${cls}">${l}<input name="${n}" value="${esc(F[n] || '')}" ${x}></label>`;
  modal(novo ? 'Ficha de financiamento' : 'Proposta de financiamento', `<div class="g12">
    <label class="s8">Veículo<select name="carro">${[`<option value="">—</option>`, ...data.cars.filter(c => !saleOf(c) || c.id === f.carro).map(c => `<option value="${c.id}" ${c.id === f.carro ? 'selected' : ''}>${esc(carroRotulo(c))}</option>`)].join('')}</select></label>
    <label class="s4">Valor do veículo<input name="valorVeiculo" ${MONA} value="${fmtMoneyIn(f.valorVeiculo || 0)}"></label>
    <label class="s3">Entrada<input name="entrada" ${MONA} value="${fmtMoneyIn(f.entrada || 0)}"></label><label class="s3">Custos<input name="custos" ${MONA} value="${fmtMoneyIn(f.custos || 0)}"></label><label class="s3">Taxa (% a.m.)<input name="taxa" inputmode="decimal" value="${String(f.taxa || 0).replace('.', ',')}"></label><label class="s3">Prazo<select name="prazo">${[12, 18, 24, 30, 36, 42, 48, 54, 60, 72].map(n => `<option ${n === Number(f.prazo) ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <fieldset class="ef-comprador"><legend>*** Dados do cliente ***</legend><div class="g12">
    ${i('nome', 'Nome completo', 'required', 's6')}${i('cpf', 'CPF', 'required inputmode="numeric" onblur="this.value=fmtDoc(this.value)"', 's3')}${i('nasc', 'Data de nascimento', 'type="date"', 's3')}
    ${i('mae', 'Nome da mãe', '', 's6')}${i('tel', 'Celular / WhatsApp', 'inputmode="tel"', 's3')}${i('email', 'E-mail', 'type="email"', 's3')}
    ${i('profissao', 'Profissão', '', 's4')}${i('empresa', 'Empresa onde trabalha', '', 's4')}${i('renda', 'Renda mensal', MONA, 's2')}${i('tempo', 'Tempo de emprego', 'placeholder="Ex.: 3 anos"', 's2')}
    ${i('cep', 'CEP', 'inputmode="numeric"', 's2')}${i('endereco', 'Endereço', '', 's5')}${i('numero', 'Número', '', 's1')}${i('bairro', 'Bairro', '', 's2')}${i('cidade', 'Cidade', '', 's2')}
    <label class="s12" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="cnh" style="width:auto;margin:0" ${F.cnh ? 'checked' : ''}> Possui CNH</label></div></fieldset>
    <h3 class="ecrv-sub">Bancos</h3><div class="fin-bancos">${BANCOS.map(b => `<label><input type="checkbox" name="b_${esc(b)}" ${(f.bancos || []).some(x => x.banco === b) || (novo && ['BV', 'Santander', 'Banco Pan'].includes(b)) ? 'checked' : ''}> ${b}</label>`).join('')}</div>
    <label>Observações<textarea name="obs" rows="2">${esc(f.obs || '')}</textarea></label>`, v => {
    const r = f.id ? finRec(f.id) : { id: uid(), data: today(), criado: Date.now(), criadoPor: me?.nome || '', status: 'Simulação', bancos: [], hist: [] };
    const valor = num(v.valorVeiculo) || 0, entrada = num(v.entrada) || 0, custos = num(v.custos) || 0, taxa = num(v.taxa) || 0, prazo = Number(v.prazo);
    Object.assign(r, { carro: v.carro ? Number(v.carro) : null, valorVeiculo: valor, entrada, custos, taxa, prazo, valorFinanciado: Math.max(0, valor - entrada + custos), leadId: f.leadId || r.leadId || null, obs: v.obs,
      ficha: { nome: v.nome.trim(), cpf: v.cpf, nasc: v.nasc, mae: v.mae, tel: v.tel, email: v.email, profissao: v.profissao, empresa: v.empresa, renda: num(v.renda) || 0, tempo: v.tempo, cep: v.cep, endereco: v.endereco, numero: v.numero, bairro: v.bairro, cidade: v.cidade, cnh: !!v.cnh } });
    r.parcela = pmt(r.valorFinanciado, taxa, prazo);
    const marcados = BANCOS.filter(b => v['b_' + b]);
    r.bancos = marcados.map(b => r.bancos.find(x => x.banco === b) || { banco: b, status: 'Simulação' });
    if (!f.id) { data.financiamentos.unshift(r); (r.hist ||= []).unshift({ em: Date.now(), por: me?.nome || '', txt: 'Ficha criada' }); const l = lead(r.leadId); if (l) { leadHist(l, 'Ficha de financiamento criada'); if (l.financiar !== 'Sim') l.financiar = 'Sim'; } }
    finStatusGeral(r); save(); ui.finAba = 'propostas'; ui.finAbrir = r.id; toast('Proposta salva.'); setTimeout(() => { go(FIN); }, 30);
  }, { wide: true, ok: novo ? 'Criar proposta' : 'Salvar' });
}
function finStatusGeral(r) {
  const S = (r.bancos || []).map(b => b.status);
  r.status = S.includes('Paga') ? 'Paga' : S.includes('Aprovada') ? 'Aprovada' : S.includes('Pendência') ? 'Pendência' : S.includes('Em análise') ? 'Em análise' : S.length && S.every(s => s === 'Recusada') ? 'Recusada' : r.status === 'Cancelada' ? 'Cancelada' : 'Simulação';
}
function finPropostasHtml() {
  const F = data.financiamentos;
  if (!F.length) return '<p class="muted" style="margin:0">Nenhuma proposta ainda. Use o simulador e clique em “Preencher ficha e criar proposta”.</p>';
  const ab = finRec(ui.finAbrir);
  return `${table(['Data', 'Cliente', 'Veículo', 'Financiado', 'Parcela', 'Bancos', 'Situação', ''], F.slice(0, 200).map(f => [fdate(f.data), `<b>${esc(f.ficha?.nome || '')}</b>`, esc(car(f.carro)?.name || '—'), money(f.valorFinanciado), `${f.prazo}x ${money(f.parcela)}`, (f.bancos || []).map(b => `<span class="fin-b" style="border-color:${FIN_ST[b.status]};color:${FIN_ST[b.status]}" title="${esc(b.status)}">${esc(b.banco)}</span>`).join(' '), `<span class="tag" style="background:${FIN_ST[f.status]};color:#fff">${esc(f.status)}</span>`, `<button class="sm secondary" onclick="ui.finAbrir=${f.id};render()">Abrir</button>`]))}
  ${ab ? finDetalheHtml(ab) : ''}`;
}
function finDetalheHtml(f) {
  const prov = provNome('fin'), l = lead(f.leadId);
  return `<div class="panel fin-det" style="margin-top:14px;border:2px solid #2563eb"><div class="row" style="gap:10px;align-items:flex-start"><div style="flex:1"><h3 style="margin:0">${esc(f.ficha?.nome || '')} — ${esc(car(f.carro)?.name || 'veículo')}</h3><p class="muted" style="margin:2px 0 0">${money(f.valorVeiculo)} • entrada ${money(f.entrada)} • financiado ${money(f.valorFinanciado)} • ${f.prazo}x de ${money(f.parcela)} (${String(f.taxa).replace('.', ',')}% a.m.)${l ? ' • lead: ' + esc(l.nome) : ''}</p></div><button class="sm secondary" onclick="finFicha(finRec(${f.id}))">✎ Ficha</button><button class="sm secondary" onclick="ui.finAbrir=null;render()">Fechar</button></div>
    ${table(['Banco', 'Situação', 'Parcela aprovada', 'Observação', ''], (f.bancos || []).map((b, i) => [`<b>${esc(b.banco)}</b>${b.protocolo ? `<div class="muted" style="font-size:11px">${esc(b.protocolo)}</div>` : ''}`,
      `<select onchange="finBanco(${f.id},${i},{status:this.value})">${Object.keys(FIN_ST).filter(s => s !== 'Cancelada').map(s => `<option ${s === b.status ? 'selected' : ''}>${s}</option>`).join('')}</select>`,
      `<input ${MONA} style="max-width:140px" value="${b.parcela ? fmtMoneyIn(b.parcela) : ''}" onchange="finBanco(${f.id},${i},{parcela:num(this.value)||0})">`, `<input value="${esc(b.obs || '')}" onchange="finBanco(${f.id},${i},{obs:this.value})" placeholder="pendência, condição…">`, '']))}
    <div class="ef-botoes">${prov ? `<button onclick="finEnviar(${f.id})">📤 Enviar ficha pela integradora</button><button class="secondary" onclick="finConsultar(${f.id})">↻ Consultar situação</button>` : '<span class="muted">Sem integradora: atualize a situação de cada banco aqui mesmo.</span>'}
      ${f.status === 'Aprovada' && f.carro && car(f.carro) && !saleOf(car(f.carro)) && can('vendas') ? `<button class="secondary" onclick="newSale(${f.carro})">↗ Registrar venda</button>` : ''}
      <button class="ghost sm" style="margin-left:auto;color:#b91c1c" onclick="if(confirm('Cancelar esta proposta?')){const r=finRec(${f.id});r.status='Cancelada';save();render()}">Cancelar proposta</button></div>
    ${(f.hist || []).length ? `<div class="lead-hist" style="margin-top:10px">${f.hist.slice(0, 8).map(h => `<div><small class="muted">${ftime(h.em)} • ${esc(h.por || '')}</small><div>${esc(h.txt)}</div></div>`).join('')}</div>` : ''}</div>`;
}
function finBanco(id, i, mud) {
  const f = finRec(id); if (!f) return; const b = f.bancos[i]; const antes = b.status; Object.assign(b, mud);
  if (mud.status && mud.status !== antes) { (f.hist ||= []).unshift({ em: Date.now(), por: me?.nome || '', txt: `${b.banco}: ${antes} → ${b.status}` }); const l = lead(f.leadId); if (l) { leadHist(l, `Financiamento ${b.banco}: ${b.status}`); if (b.status === 'Aprovada' && ['novo', 'contato', 'qualificado'].includes(l.etapa)) l.etapa = 'proposta'; } }
  finStatusGeral(f); save(); render();
}
function finCorpo(f) { return { proposta: { id: f.id, valor_veiculo: f.valorVeiculo, entrada: f.entrada, custos: f.custos, valor_financiado: f.valorFinanciado, prazo: f.prazo, taxa_mensal: f.taxa }, bancos: (f.bancos || []).map(b => b.banco), cliente: { ...f.ficha, cpf: soDig(f.ficha?.cpf), cep: soDig(f.ficha?.cep), tel: soTel(f.ficha?.tel) }, veiculo: (c => c ? { descricao: c.name, placa: c.plate, renavam: c.parties?.renavam || '', chassi: c.parties?.chassi || '', km: c.km || 0, cor: c.color || '' } : null)(car(f.carro)) }; }
async function finEnviar(id) {
  const f = finRec(id); if (!f || !confirm(`Enviar a ficha de ${f.ficha?.nome} para ${f.bancos.map(b => b.banco).join(', ')} pela integradora?`)) return;
  try { const j = await provPedir('fin', 'proposta', finCorpo(f), FIN_ROTAS); finAplicar(f, j); (f.hist ||= []).unshift({ em: Date.now(), por: me?.nome || '', txt: 'Ficha enviada pela integradora' + (j.protocolo ? ' (' + j.protocolo + ')' : '') }); f.protocolo = j.protocolo || f.protocolo; toast('Ficha enviada.'); }
  catch (e) { alert('Não foi possível enviar.\n\n' + e.message); }
  finStatusGeral(f); save(); render();
}
async function finConsultar(id) {
  const f = finRec(id); if (!f) return;
  try { const j = await provPedir('fin', 'situacao', { protocolo: f.protocolo || '', proposta: { id: f.id } }, FIN_ROTAS); finAplicar(f, j); toast('Situação atualizada.'); }
  catch (e) { alert('Não foi possível consultar.\n\n' + e.message); }
  finStatusGeral(f); save(); render();
}
function finAplicar(f, j) { for (const r of j.bancos || []) { const b = f.bancos.find(x => x.banco.toLowerCase() === String(r.banco || '').toLowerCase()); if (!b) continue; if (FIN_ST[r.status]) b.status = r.status; if (r.parcela) b.parcela = Number(r.parcela); if (r.mensagem) b.obs = r.mensagem; if (r.protocolo) b.protocolo = r.protocolo; } }
function finFormato() {
  provFormato('Formato da integração de financiamento', [
    ['status', 'Testar conexão', { teste: true }, { ok: true, mensagem: 'Integradora no ar' }],
    ['proposta', 'Enviar ficha aos bancos', { proposta: { id: 41, valor_veiculo: 74900, entrada: 20000, custos: 900, valor_financiado: 55800, prazo: 48, taxa_mensal: 1.99 }, bancos: ['BV', 'Santander'], cliente: { nome: 'MARIA SOUZA', cpf: '52998224725', nasc: '1990-05-12', mae: 'ANA SOUZA', tel: '5516988887777', email: 'maria@email.com', profissao: 'Enfermeira', empresa: 'Hospital X', renda: 6500, tempo: '4 anos', cep: '14800000', endereco: 'RUA A', numero: '100', bairro: 'CENTRO', cidade: 'ARARAQUARA', cnh: true }, veiculo: { descricao: 'Honda Civic LXR 2016', placa: 'EBR5A86', renavam: '01234567890', chassi: '9BWZZZ377VT004251', km: 98000, cor: 'Prata' } }, { ok: true, protocolo: 'FIN-998877', bancos: [{ banco: 'BV', status: 'Em análise' }, { banco: 'Santander', status: 'Em análise' }] }],
    ['situacao', 'Consultar situação', { protocolo: 'FIN-998877', proposta: { id: 41 } }, { ok: true, bancos: [{ banco: 'BV', status: 'Aprovada', parcela: 1689.9, mensagem: 'Aprovado com 30% de entrada' }, { banco: 'Santander', status: 'Pendência', mensagem: 'Enviar comprovante de renda' }] }]
  ], FIN_ROTAS);
}

/* =================== fotos dos veículos (reduzidas) =================== */
const fotosDe = c => (c?.files || []).filter(f => f.cat === 'Foto' && f.fileId);
async function fotoReduzida(fileId, lado = 900, q = 0.78) {
  const b = await FileDB.get(fileId); if (!b) return null;
  const img = await createImageBitmap(b); const r = Math.min(1, lado / Math.max(img.width, img.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(img.width * r); cv.height = Math.round(img.height * r);
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', q);
}

/* =================== Site da Loja =================== */
/* ===== 4.8.9: 10 modelos de site ===== */
const SITE_MODELOS = [
  { n: 'Clássico', d: 'Faixa colorida no topo e cartões brancos', bg: '#f1f5f9', hd: 'grad', cd: '#fff', lay: 'grid' },
  { n: 'Premium escuro', d: 'Fundo preto, elegante e centralizado', bg: '#0b0b0d', hd: '#0b0b0d', cd: '#18181c', lay: 'grid', esc: 1 },
  { n: 'Minimalista', d: 'Branco, limpo, muito espaço', bg: '#fff', hd: '#fff', cd: '#fff', lay: 'grid', borda: 1 },
  { n: 'Esportivo', d: 'Diagonais, letras itálicas e fortes', bg: '#e5e7eb', hd: 'diag', cd: '#fff', lay: 'grid' },
  { n: 'Vitrine', d: 'Foto grande do carro em destaque no topo', bg: '#f1f5f9', hd: 'hero', cd: '#fff', lay: 'grid', alto: 1 },
  { n: 'Lista', d: 'Um carro por linha, foto grande ao lado', bg: '#f1f5f9', hd: 'cor', cd: '#fff', lay: 'list' },
  { n: 'Editorial', d: 'Estilo revista, letras com serifa', bg: '#f6f1e7', hd: '#f6f1e7', cd: '#fffdf8', lay: 'grid', borda: 1 },
  { n: 'Neon', d: 'Escuro com brilho na cor da loja', bg: '#05060a', hd: 'neon', cd: '#0d0f17', lay: 'grid', esc: 1 },
  { n: 'Suave', d: 'Cantos arredondados e tons claros', bg: 'claro', hd: 'claro2', cd: '#fff', lay: 'grid', red: 1 },
  { n: 'Catálogo', d: 'Muitos carros por tela, topo fixo', bg: '#f1f5f9', hd: '#0f172a', cd: '#fff', lay: 'dense' },
];
const SITE_CSS = {
  2: `body{background:#0b0b0d;color:#e5e7eb}header{background:#0b0b0d;border-bottom:1px solid #222;padding:60px 20px 90px;text-align:center}.marca{justify-content:center;flex-direction:column}header h1{letter-spacing:.22em;text-transform:uppercase;font-weight:300}header p{color:var(--c);opacity:1;letter-spacing:.06em}.bar{justify-content:center}.busca{background:#16161a;box-shadow:none;border:1px solid #26262c}.busca input{background:#0b0b0d;border-color:#2a2a30;color:#fff}.card{background:#141418;box-shadow:none;border:1px solid #232329}.card:hover{border-color:var(--c)}.card h3{color:#fff;font-weight:500;letter-spacing:.02em}.card small{color:#9ca3af}.info div{background:#141418;border:1px solid #232329;color:#d1d5db}footer{color:#555}.lg{background:transparent;box-shadow:none}dialog{background:#141418;color:#e5e7eb}.dg input{background:#0b0b0d;border-color:#333;color:#fff}`,
  3: `body{background:#fff;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif}header{background:#fff;color:#111;padding:26px 20px;border-bottom:1px solid #eee}header .w{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}header h1{font-size:24px;font-weight:600;letter-spacing:-.3px}header p{color:#6b7280;font-size:14px;opacity:1}.bar{margin:0}.bar a{color:#111;border-color:#e5e7eb}.bar a.wpp{color:#fff}main{margin-top:34px}.busca{box-shadow:none;border-radius:0;padding:0 0 22px}.busca input{border:0;border-bottom:2px solid #111;border-radius:0;font-size:18px;padding:10px 0}.grade{gap:34px 22px}.card{box-shadow:none;border-radius:0;background:transparent}.card .ft{border-radius:6px}.card .ct{padding:12px 0 0}.card b{color:#111;font-weight:600;font-size:18px}.card:hover{transform:none;box-shadow:none}.card:hover .ft{opacity:.88}.info div{background:#fafafa;border-radius:0}.info h4{color:#111}.lg{box-shadow:none;padding:0;background:none;max-height:56px}`,
  4: `body{background:#e5e7eb}header{background:linear-gradient(115deg,#111 0 58%,var(--c) 58%);clip-path:polygon(0 0,100% 0,100% 84%,0 100%);padding-bottom:100px}header h1{text-transform:uppercase;font-style:italic;font-weight:900;font-family:"Arial Black",Arial,sans-serif;letter-spacing:-1px}header p{text-transform:uppercase;letter-spacing:.16em;font-size:13px;font-weight:700}.bar a{border-radius:3px;transform:skew(-10deg)}.busca{border-radius:4px}.card{border-radius:4px;border-bottom:4px solid var(--c)}.card .ft{clip-path:polygon(0 0,100% 0,100% 88%,0 100%)}.card h3{text-transform:uppercase;font-style:italic;font-weight:800;letter-spacing:-.2px}.card b{font-style:italic;font-weight:900}.info div{border-radius:4px;border-left:4px solid var(--c)}.info h4{text-transform:uppercase;font-style:italic}`,
  5: `header{background:linear-gradient(90deg,rgba(2,6,23,.94),rgba(2,6,23,.55) 55%,rgba(2,6,23,.15)),var(--hero,linear-gradient(120deg,var(--c),#0f172a)) center/cover no-repeat;min-height:460px;display:flex;align-items:center;padding:60px 20px 110px}header .w{width:100%}header h1{font-size:clamp(34px,6vw,60px)}.destq{display:inline-flex;gap:10px;align-items:center;margin-top:22px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(6px);padding:10px 16px;border-radius:12px;cursor:pointer;color:#fff}.destq b{color:#fff;font-size:18px}.grade{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}.card .ft{aspect-ratio:16/10}`,
  6: `header{background:var(--c)}.grade{grid-template-columns:1fr;gap:14px}.card{flex-direction:row}.card .ft{width:min(42%,380px);aspect-ratio:auto;min-height:200px;flex-shrink:0}.card .ct{padding:22px 26px;justify-content:center}.card h3{font-size:21px}.card b{font-size:27px;margin-top:12px}.card .ct::after{content:"Ver fotos e detalhes →";color:var(--c);font-weight:700;font-size:14px;margin-top:8px}@media(max-width:640px){.card{flex-direction:column}.card .ft{width:100%;aspect-ratio:4/3}}`,
  7: `body{background:#f6f1e7;color:#1c1917;font-family:Georgia,"Times New Roman",serif}header{background:#f6f1e7;color:#1c1917;text-align:center;border-bottom:3px double #1c1917;padding:44px 20px 30px}.marca{flex-direction:column;justify-content:center}header h1{font-size:clamp(36px,6vw,64px);font-weight:400;font-style:italic}header p{font-variant:small-caps;letter-spacing:.12em;opacity:1;color:#78716c}.bar{justify-content:center}.bar a{color:#1c1917;border-color:#1c1917;border-radius:0}.bar a.wpp{color:#fff}main{margin-top:34px}.busca{box-shadow:none;background:transparent;padding:0}.busca input{background:#fffdf8;border-color:#d6d3d1;border-radius:0}.card{border-radius:0;box-shadow:none;background:#fffdf8;border:1px solid #e7e0d2}.card h3{font-weight:400;font-size:19px}.card b{color:#1c1917;font-weight:400;font-style:italic}.info div{border-radius:0;background:#fffdf8;border:1px solid #e7e0d2}.info h4{font-variant:small-caps;color:#1c1917;font-weight:400;font-size:18px}.lg{box-shadow:none}.dg button{font-family:Georgia,serif;border-radius:0}`,
  8: `body{background:#05060a;color:#e2e8f0}header{background:radial-gradient(circle at 18% 0,color-mix(in srgb,var(--c) 50%,transparent),transparent 58%),radial-gradient(circle at 90% 100%,color-mix(in srgb,var(--c) 25%,transparent),transparent 50%),#05060a}header h1{text-shadow:0 0 26px var(--c)}.busca{background:#0d0f17;border:1px solid color-mix(in srgb,var(--c) 40%,#1e293b);box-shadow:0 0 34px color-mix(in srgb,var(--c) 20%,transparent)}.busca input{background:#05060a;border-color:#1e293b;color:#fff}.card{background:#0d0f17;border:1px solid #1e293b;box-shadow:none}.card:hover{border-color:var(--c);box-shadow:0 0 0 1px var(--c),0 0 32px color-mix(in srgb,var(--c) 38%,transparent)}.card h3{color:#fff}.card small{color:#94a3b8}.card b{text-shadow:0 0 14px color-mix(in srgb,var(--c) 60%,transparent)}.info div{background:#0d0f17;border:1px solid #1e293b}dialog{background:#0d0f17;color:#e2e8f0}.dg input{background:#05060a;color:#fff;border-color:#1e293b}.lg{background:transparent;box-shadow:none}`,
  9: `body{background:color-mix(in srgb,var(--c) 7%,#fff)}header{background:color-mix(in srgb,var(--c) 20%,#fff);color:#1f2937;border-radius:0 0 44px 44px}header p{color:#4b5563;opacity:1}.bar a{color:#1f2937;border-color:color-mix(in srgb,var(--c) 40%,#fff);background:#fff}.bar a.wpp{color:#fff}.busca{border-radius:999px;padding:8px}.busca input{border-radius:999px;border:0;background:color-mix(in srgb,var(--c) 7%,#fff)}.card{border-radius:26px}.card .ft{margin:10px 10px 0;border-radius:18px}.card b{background:color-mix(in srgb,var(--c) 14%,#fff);padding:4px 14px;border-radius:999px;align-self:flex-start;font-size:18px}.info div{border-radius:26px}.dg button{border-radius:999px}`,
  10: `body{font-size:14px}header{position:sticky;top:0;z-index:5;padding:12px 20px;background:#0f172a}header .w{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}header h1{font-size:20px}header p{display:none}.marca{gap:12px}.bar{margin:0}.lg{max-height:44px;padding:4px 8px;border-radius:8px}main{margin-top:18px}.busca{position:sticky;top:72px;z-index:4}.grade{grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}.card{border-radius:10px}.card .ct{padding:8px 10px 10px}.card h3{font-size:13.5px}.card small{font-size:12px}.card b{font-size:16px}`,
};
function siteMini(i) {
  const m = SITE_MODELOS[i], c = siteCfg().cor || '#0f766e';
  const bg = m.bg === 'claro' ? `color-mix(in srgb,${c} 8%,#fff)` : m.bg;
  const hd = { grad: `linear-gradient(120deg,${c},#0f172a)`, diag: `linear-gradient(115deg,#111 0 58%,${c} 58%)`, hero: `linear-gradient(90deg,#0f172a,#0f172a99),linear-gradient(120deg,${c},#334155)`, cor: c, neon: `radial-gradient(circle at 20% 0,${c},#05060a 70%)`, claro2: `color-mix(in srgb,${c} 22%,#fff)` }[m.hd] || m.hd;
  const n = m.lay === 'dense' ? 10 : m.lay === 'list' ? 3 : 6;
  return `<div class="smini lay-${m.lay} ${m.esc ? 'esc' : ''} ${m.borda ? 'borda' : ''} ${m.red ? 'red' : ''}" style="--b:${bg};--h:${hd};--k:${m.cd};--c:${c}"><i class="h ${m.alto ? 'alto' : ''}"></i><div class="g">${'<span><em></em><u></u></span>'.repeat(n)}</div></div>`;
}
function siteEscolherModelo(i) { siteCfg().modelo = i + 1; save(); ui.sitePrev = 1; render(); setTimeout(() => $('sitePrev')?.scrollIntoView({ behavior: 'smooth' }), 50); }
function siteModelosHTML() {
  const at = (siteCfg().modelo || 1) - 1;
  return `<div class="panel"><div class="row"><h3 style="margin:0">Modelo do site</h3><small class="muted">Escolha um modelo — a pré-visualização mostra como fica com os seus carros, a sua logo e a sua cor.</small></div>
  <div class="smodelos">${SITE_MODELOS.map((m, i) => `<button type="button" class="smod ${i === at ? 'on' : ''}" onclick="siteEscolherModelo(${i})">${siteMini(i)}<b>${i + 1}. ${m.n}</b><small>${m.d}</small>${i === at ? '<span class="sel">✓ Em uso</span>' : ''}</button>`).join('')}</div></div>`;
}
(function () {
  const st = document.createElement('style');
  st.textContent = `.smodelos{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:12px}
@media(max-width:1100px){.smodelos{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:640px){.smodelos{grid-template-columns:repeat(2,minmax(0,1fr))}}
.smod{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:3px;padding:8px;border:1.5px solid var(--line);border-radius:14px;background:var(--panel);position:relative;transition:border-color .15s,box-shadow .15s}
.smod,.smod:hover,.smod.on,.smod.on:hover{background:var(--panel)!important;color:inherit!important;filter:none!important;text-decoration:none!important}.smod:hover{border-color:var(--ax)}.smod.on{border-color:var(--ax);box-shadow:0 0 0 2px var(--ax)}
.smod b{font-size:13px;margin-top:4px;color:var(--text,inherit)}.smod small{font-size:11.5px;color:var(--muted);line-height:1.3}
.smod .sel{position:absolute;top:12px;right:12px;background:var(--ax);color:var(--ax-txt);font:800 10.5px/1 Montserrat,sans-serif;padding:4px 7px;border-radius:999px}
.smini{aspect-ratio:16/10;border-radius:9px;overflow:hidden;background:var(--b);border:1px solid rgba(0,0,0,.08);display:flex;flex-direction:column}
.smini .h{display:block;height:28%;background:var(--h)}.smini .h.alto{height:46%}
.smini .g{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:5px 7px;align-content:start}
.smini .g span{background:var(--k);border-radius:3px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.smini .g em{display:block;height:15px;background:#cbd5e1}.smini .g u{display:block;height:3px;width:60%;margin:3px;background:var(--c);border-radius:2px}
.smini.esc .g em{background:#2a2d36}.smini.borda .g span{box-shadow:none;border:1px solid rgba(0,0,0,.08)}.smini.red .g span{border-radius:7px}
.smini.lay-list .g{grid-template-columns:1fr}.smini.lay-list .g span{flex-direction:row;height:15px}.smini.lay-list .g em{width:38%;height:100%}
.smini.lay-dense .g{grid-template-columns:repeat(5,1fr);gap:3px}.smini.lay-dense .g em{height:10px}.smini.lay-dense .h{height:14%}`;
  document.head.appendChild(st);
})();

const siteCfg = () => { const L = loja(); return (P_().site ||= { titulo: data.settings.storeName || 'Minha Loja', slogan: 'Seminovos com procedência e garantia', cor: '#0f766e', sobre: '', whatsapp: L.phone || '', instagram: '', endereco: [L.address, L.number, L.district, L.city && L.city + (L.uf ? '/' + L.uf : '')].filter(Boolean).join(', '), horario: 'Segunda a sexta, 8h às 18h • Sábado, 8h às 13h', mostrarPreco: true, ocultos: [], destaques: [], leadsUrl: '' }); };
const siteCarros = () => estoqueVenda().filter(c => !(siteCfg().ocultos || []).includes(c.id));
async function siteGerar({ previa = false } = {}) {
  const S = siteCfg(), C = siteCarros(), W = soTel(S.whatsapp);
  const carros = [];
  for (const c of C) {
    const F = fotosDe(c).slice(0, previa ? 1 : 8), fotos = [];
    for (const f of F) { try { const u = await Promise.race([fotoReduzida(f.fileId, previa ? 480 : 1000, previa ? 0.6 : 0.78), new Promise(ok => setTimeout(() => ok(null), 10000))]); if (u) fotos.push(u); } catch { } }
    carros.push({ id: c.id, nome: c.name, preco: S.mostrarPreco && c.price ? money(c.price) : '', km: c.km ? Number(c.km).toLocaleString('pt-BR') + ' km' : '', cor: c.color || '', placaFinal: c.plate ? 'Final ' + String(c.plate).slice(-1) : '', destaque: (S.destaques || []).includes(c.id), fotos, desc: c.anuncio?.descricao || '' });
  }
  carros.sort((a, b) => b.destaque - a.destaque);
  const MOD = Math.min(10, Math.max(1, +S.modelo || 1)), heroC = carros.find(c => c.destaque && c.fotos[0]) || carros.find(c => c.fotos[0]);
  const cfg = { titulo: S.titulo, slogan: S.slogan, cor: S.cor, sobre: S.sobre, w: W, insta: S.instagram.replace(/^@/, ''), end: S.endereco, horario: S.horario, leadsUrl: S.leadsUrl, gerado: new Date().toLocaleDateString('pt-BR') };
  const E = s => String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(S.titulo)} — Veículos</title><meta name="description" content="${E(S.slogan)}">${S.logo ? `<link rel="icon" href="${S.logo}">` : ''}
<style>:root{--c:${E(S.cor)}}*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f1f5f9}
header{background:linear-gradient(120deg,var(--c),#0f172a);color:#fff;padding:44px 20px 70px}.w{max-width:1140px;margin:0 auto}
.marca{display:flex;align-items:center;gap:18px;flex-wrap:wrap}.lg{max-height:84px;max-width:240px;object-fit:contain;background:#fff;padding:8px 12px;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.18)}
header h1{margin:0;font-size:clamp(28px,5vw,44px);letter-spacing:-.5px}header p{margin:6px 0 0;opacity:.85;font-size:17px}
.bar{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}.bar a{color:#fff;text-decoration:none;border:1px solid rgba(255,255,255,.35);padding:8px 14px;border-radius:999px;font-weight:600;font-size:14px}
.bar a.wpp{background:#25d366;border-color:#25d366}
main{margin-top:-44px;padding:0 16px 40px}.busca{background:#fff;border-radius:14px;padding:12px;display:flex;gap:10px;box-shadow:0 10px 30px rgba(15,23,42,.08);margin-bottom:18px}
.busca input{flex:1;border:1px solid #e2e8f0;border-radius:10px;padding:11px 14px;font:inherit}
.grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.card{background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,.06);display:flex;flex-direction:column;cursor:pointer;transition:transform .15s,box-shadow .15s}
.card:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(15,23,42,.12)}.card .ft{aspect-ratio:4/3;background:#cbd5e1 center/cover no-repeat;position:relative}
.card .ft em{position:absolute;top:10px;left:10px;background:#f59e0b;color:#111;font-style:normal;font-weight:700;font-size:12px;padding:3px 9px;border-radius:999px}
.card .ct{padding:12px 14px 14px;display:flex;flex-direction:column;gap:4px;flex:1}.card h3{margin:0;font-size:16px}.card small{color:#64748b}.card b{font-size:20px;color:var(--c);margin-top:auto}
.vazio{text-align:center;color:#64748b;padding:40px}
.info{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:30px}.info div{background:#fff;border-radius:14px;padding:16px 18px}.info h4{margin:0 0 6px;color:var(--c)}
footer{text-align:center;color:#94a3b8;font-size:12px;padding:20px}
.flut{position:fixed;right:18px;bottom:18px;background:#25d366;color:#fff;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-size:28px;text-decoration:none;box-shadow:0 10px 25px rgba(0,0,0,.25)}
dialog{border:0;border-radius:16px;padding:0;max-width:880px;width:94vw}dialog::backdrop{background:rgba(2,6,23,.6)}
.dg{display:grid;grid-template-columns:1.3fr 1fr}.dg .gal{background:#0f172a;display:flex;flex-direction:column}.dg .gal img{width:100%;aspect-ratio:4/3;object-fit:cover}
.dg .th{display:flex;gap:4px;padding:4px;overflow-x:auto}.dg .th img{width:64px;height:48px;object-fit:cover;cursor:pointer;opacity:.7;border-radius:4px}.dg .th img:hover{opacity:1}
.dg .tx{padding:20px}.dg .tx h2{margin:0 0 4px}.dg .tx b{font-size:26px;color:var(--c)}.dg form{display:grid;gap:8px;margin-top:14px}.dg input{border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;font:inherit}
.dg button{border:0;border-radius:10px;padding:12px;font:700 15px system-ui;background:#25d366;color:#fff;cursor:pointer}.fx{position:absolute;top:10px;right:12px;background:rgba(255,255,255,.9);border:0;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer}
@media(max-width:720px){.dg{grid-template-columns:1fr}}
${SITE_CSS[MOD] || ''}</style></head><body>
<header class="m${MOD}"${MOD === 5 && heroC ? ` style="--hero:url(${heroC.fotos[0]})"` : ''}><div class="w"><div class="marca">${S.logo ? `<img class="lg" src="${S.logo}" alt="${E(S.titulo)}">` : ''}<div><h1>${E(S.titulo)}</h1><p>${E(S.slogan)}</p></div></div><div class="bar">${W ? `<a class="wpp" href="https://wa.me/${W}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${cfg.insta ? `<a href="https://instagram.com/${E(cfg.insta)}" target="_blank" rel="noopener">Instagram</a>` : ''}<a href="#estoque">${carros.length} veículos</a></div>${MOD === 5 && heroC ? `<div class="destq" onclick="abrir(${heroC.id})"><span>⭐ Destaque</span><b>${E(heroC.nome)}</b>${heroC.preco ? `<span>${E(heroC.preco)}</span>` : ''}</div>` : ''}</div></header>
<main class="w" id="estoque"><div class="busca"><input id="q" placeholder="Buscar marca, modelo, cor…" oninput="filtrar()"></div><div class="grade" id="g"></div>
<div class="info">${S.sobre ? `<div><h4>Sobre a loja</h4>${E(S.sobre)}</div>` : ''}${S.endereco ? `<div><h4>Endereço</h4>${E(S.endereco)}</div>` : ''}${S.horario ? `<div><h4>Horário</h4>${E(S.horario)}</div>` : ''}</div></main>
<footer>${E(S.titulo)} • estoque atualizado em ${cfg.gerado}</footer>${W ? `<a class="flut" href="https://wa.me/${W}" target="_blank" rel="noopener" aria-label="WhatsApp">💬</a>` : ''}
<dialog id="d"></dialog>
<script>const CFG=${JSON.stringify(cfg).replace(/</g, '\\u003c')},CARROS=${JSON.stringify(carros).replace(/</g, '\\u003c')};
const e=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function filtrar(){const q=document.getElementById('q').value.toLowerCase(),L=CARROS.filter(c=>(c.nome+' '+c.cor).toLowerCase().includes(q));
document.getElementById('g').innerHTML=L.map(c=>'<div class="card" onclick="abrir('+c.id+')"><div class="ft" style="background-image:url('+(c.fotos[0]||'')+')">'+(c.destaque?'<em>Destaque</em>':'')+'</div><div class="ct"><h3>'+e(c.nome)+'</h3><small>'+[c.km,c.cor,c.placaFinal].filter(Boolean).map(e).join(' • ')+'</small><b>'+(c.preco||'Consulte')+'</b></div></div>').join('')||'<div class="vazio">Nenhum veículo encontrado.</div>'}
function abrir(id){const c=CARROS.find(x=>x.id===id),d=document.getElementById('d');
d.innerHTML='<div class="dg"><div class="gal"><img id="fg" src="'+(c.fotos[0]||'')+'"><div class="th">'+c.fotos.map(f=>'<img src="'+f+'" onclick="document.getElementById(\\'fg\\').src=this.src">').join('')+'</div></div><div class="tx"><h2>'+e(c.nome)+'</h2><small>'+[c.km,c.cor,c.placaFinal].filter(Boolean).map(e).join(' • ')+'</small><p><b>'+(c.preco||'Consulte')+'</b></p>'+(c.desc?'<p style="white-space:pre-wrap">'+e(c.desc)+'</p>':'')+'<form onsubmit="return enviar(event,'+c.id+')"><input name="n" placeholder="Seu nome" required><input name="t" placeholder="Seu WhatsApp" required inputmode="tel"><button>Tenho interesse</button></form></div></div><button class="fx" onclick="document.getElementById(\\'d\\').close()">×</button>';d.showModal()}
function enviar(ev,id){ev.preventDefault();const c=CARROS.find(x=>x.id===id),f=ev.target,n=f.n.value,t=f.t.value;
if(CFG.leadsUrl)fetch(CFG.leadsUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({origem:'Site da loja',nome:n,telefone:t,veiculo:c.nome,veiculo_id:c.id})}).catch(()=>{});
if(CFG.w)window.open('https://wa.me/'+CFG.w+'?text='+encodeURIComponent('Olá! Sou '+n+' e tenho interesse no '+c.nome+(c.preco?' ('+c.preco+')':'')+'. Meu WhatsApp: '+t),'_blank');
f.innerHTML='<p style="color:#059669;font-weight:700">Obrigado! Já vamos falar com você.</p>';return false}
filtrar();</script></body></html>`;
}
function vSite() {
  const S = siteCfg(), C = estoqueVenda(), ocultos = new Set(S.ocultos || []), dest = new Set(S.destaques || []);
  return `<div class="pm-pg"><div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/site.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">Site da Loja</h2><p class="muted" style="margin:0">O AutoX monta o site com o estoque, as fotos e o botão de WhatsApp. Gere o arquivo e publique na hospedagem da loja (ou entregue ao seu integrador). Sempre que o estoque mudar, gere de novo.</p></div></div></div>
  ${siteModelosHTML()}
  <div class="duas-col"><form class="panel" onsubmit="event.preventDefault();siteSalvar(this)"><h3 style="margin-top:0">Dados do site</h3><div class="g12">
    <label class="s8">Nome da loja<input name="titulo" value="${esc(S.titulo)}"></label><label class="s4">Cor principal<input name="cor" type="color" value="${esc(S.cor)}" style="height:42px;padding:3px"></label>
    <div class="s12 site-logo"><span class="sl-lbl">Logo da loja</span><div class="sl-box">${S.logo ? `<img src="${S.logo}" alt="Logo">` : '<span>Sem logo</span>'}</div><div class="sl-acts"><label class="secondary btnlike sm" style="margin:0;cursor:pointer">🖼 ${S.logo ? 'Trocar logo' : 'Inserir logo'}<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onchange="siteLogo(this)"></label>${S.logo ? '<button type="button" class="secondary sm" onclick="siteLogo(null)">Remover</button>' : ''}<small class="muted">PNG com fundo transparente fica melhor. Aparece no topo do site, ao lado do nome.</small></div></div>
    <label class="s12">Frase de destaque<input name="slogan" value="${esc(S.slogan)}"></label>
    <label class="s6">WhatsApp da loja<input name="whatsapp" value="${esc(S.whatsapp)}" inputmode="tel"></label><label class="s6">Instagram<input name="instagram" value="${esc(S.instagram)}" placeholder="@sualoja"></label>
    <label class="s12">Endereço<input name="endereco" value="${esc(S.endereco)}"></label><label class="s12">Horário<input name="horario" value="${esc(S.horario)}"></label>
    <label class="s12">Sobre a loja<textarea name="sobre" rows="3">${esc(S.sobre)}</textarea></label>
    <label class="s12" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="mostrarPreco" style="width:auto;margin:0" ${S.mostrarPreco ? 'checked' : ''}> Mostrar os preços no site</label>
    <label class="s12">Endereço para receber os contatos do site (opcional, do seu integrador)<input name="leadsUrl" value="${esc(S.leadsUrl || '')}" placeholder="https://… — sem isso, o contato vai direto para o WhatsApp"></label></div>
    <div class="row" style="gap:8px;justify-content:flex-start;margin-top:10px"><button>Salvar</button><button type="button" class="secondary" onclick="sitePrevia()">👁 Pré-visualizar</button><button type="button" class="secondary" onclick="siteBaixar()">⬇ Gerar site (.html)</button></div></form>
  <div class="panel"><h3 style="margin-top:0">Veículos no site <small class="muted">(${C.length - [...ocultos].filter(id => C.some(c => c.id === id)).length} de ${C.length})</small></h3>
    ${C.length ? `<div class="site-lista">${C.map(c => `<div class="site-it ${ocultos.has(c.id) ? 'off' : ''}"><label><input type="checkbox" ${ocultos.has(c.id) ? '' : 'checked'} onchange="siteToggle('ocultos',${c.id},!this.checked)"> <b>${esc(c.name)}</b></label><small>${c.price ? money(c.price) : 'sem preço'} • ${fotosDe(c).length} foto(s)</small><label class="dest"><input type="checkbox" ${dest.has(c.id) ? 'checked' : ''} onchange="siteToggle('destaques',${c.id},this.checked)"> ⭐ Destaque</label></div>`).join('')}</div>` : '<p class="muted">Nenhum veículo disponível no estoque.</p>'}
    <p class="muted" style="font-size:12.5px">Veículos vendidos saem sozinhos na próxima geração. Veículos sem foto aparecem com fundo cinza.</p></div></div>
  <div class="panel" id="sitePrev" style="display:${ui.sitePrev ? '' : 'none'}"><div class="row"><h3 style="margin:0">Pré-visualização</h3><button class="secondary sm" onclick="ui.sitePrev=null;render()">Fechar</button></div><iframe id="siteFrame" sandbox="allow-scripts allow-popups" style="width:100%;height:640px;border:1px solid var(--line);border-radius:12px;margin-top:10px;background:#fff"></iframe></div></div>`;
}
function siteSalvar(f) { const v = Object.fromEntries(new FormData(f)); Object.assign(siteCfg(), { titulo: v.titulo.trim(), cor: v.cor, slogan: v.slogan.trim(), whatsapp: v.whatsapp.trim(), instagram: v.instagram.trim(), endereco: v.endereco.trim(), horario: v.horario.trim(), sobre: v.sobre.trim(), mostrarPreco: !!v.mostrarPreco, leadsUrl: v.leadsUrl.trim() }); save(); toast('Dados do site salvos.'); render(); }
async function siteLogo(inp) {
  const S = siteCfg();
  if (!inp) { if (!confirm('Remover a logo do site?')) return; delete S.logo; save(); render(); return; }
  const f = inp.files?.[0]; if (!f) return;
  try {
    const url = await new Promise((ok, err) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = err; r.readAsDataURL(f); });
    const img = await new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => err(new Error('Imagem inválida')); i.src = url; });
    const k = Math.min(1, 480 / Math.max(img.naturalWidth || 480, img.naturalHeight || 480));
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round((img.naturalWidth || 480) * k)); cv.height = Math.max(1, Math.round((img.naturalHeight || 480) * k));
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    S.logo = cv.toDataURL('image/png'); save(); toast('Logo inserida no site.'); render();
  } catch (e) { alert('Não foi possível usar esta imagem: ' + e.message); }
}
function siteToggle(k, id, on) { const S = siteCfg(), L = new Set(S[k] || []); on ? L.add(id) : L.delete(id); S[k] = [...L]; save(); }
async function sitePrevia() { ui.sitePrev = 1; render(); $('sitePrev')?.scrollIntoView({ behavior: 'smooth' }); }
let _sitePrevCache = { k: '', h: '' }, _sitePrevJob = null;
function sitePrevChave() {
  try { return JSON.stringify(siteCfg()) + '|' + data.cars.map(c => [c.id, c.status, c.price || c.preco, (c.files || []).length, c.km, c.color].join(',')).join(';') + '|' + data.sales.length; } catch { return String(Date.now()); }
}
async function siteCarregarPrevia() {
  const fr = $('siteFrame'); if (!fr) return;
  const k = sitePrevChave();
  if (_sitePrevCache.k === k && _sitePrevCache.h) { if (fr.srcdoc !== _sitePrevCache.h) fr.srcdoc = _sitePrevCache.h; return; }
  fr.srcdoc = '<p style="font:16px system-ui;padding:30px;color:#64748b">Montando o site com as fotos…</p>';
  if (!_sitePrevJob || _sitePrevJob.k !== k) _sitePrevJob = { k, p: siteGerar({ previa: true }) };
  const job = _sitePrevJob;
  try {
    const h = await job.p;
    _sitePrevCache = { k, h };
    const atual = $('siteFrame'); if (atual && sitePrevChave() === k) atual.srcdoc = h;
  } catch (e) {
    console.error('Pré-visualização do site:', e);
    const atual = $('siteFrame'); if (atual) atual.srcdoc = `<div style="font:15px system-ui;padding:30px;color:#b91c1c">Não foi possível montar a pré-visualização.<br><small style="color:#64748b">${esc(e?.message || String(e))}</small></div>`;
  } finally { if (_sitePrevJob === job) _sitePrevJob = null; }
}
async function siteBaixar() {
  toast('Gerando o site com as fotos…');
  const html = await siteGerar(), nome = (siteCfg().titulo || 'site').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase() + '.html';
  const o = await salvarArquivo(nome, new TextEncoder().encode(html), [{ name: 'Página web', extensions: ['html'] }]);
  if (o?.ok) { siteCfg().geradoEm = Date.now(); save(); toast('Site gerado. Publique este arquivo na hospedagem da loja.'); }
}

/* =================== Integrador de anúncios =================== */
const PORTAIS = [['olx', 'OLX'], ['webmotors', 'Webmotors'], ['icarros', 'iCarros'], ['mercadolivre', 'Mercado Livre'], ['instagram', 'Instagram'], ['facebook', 'Facebook Marketplace'], ['mobiauto', 'Mobiauto'], ['usadosbr', 'UsadosBR'], ['site', 'Site da loja']];
const ANUN_ROTAS = { status: '/status', publicar: '/anuncios/publicar', remover: '/anuncios/remover', situacao: '/anuncios/situacao', leads: '/anuncios/leads' };
const ANUN_NOMES = { status: 'Testar conexão', publicar: 'Publicar / atualizar anúncio', remover: 'Remover anúncio', situacao: 'Situação dos anúncios', leads: 'Buscar leads dos portais' };
const anunCfg = () => { const A = (P_().anun2 ||= { portais: PORTAIS.map(([k]) => k), v: 2 }); if (A.v !== 2) { A.portais = [...new Set([...A.portais, 'mercadolivre', 'instagram', 'site'])]; A.v = 2; } return A; };
const portaisInteg = L => L.filter(k => k !== 'site');   // o Site da loja é gerado pelo próprio AutoX
const anuncio = c => (c.anuncio ||= { titulo: '', descricao: '', portais: {} });
function anunTitulo(c) { return anuncio(c).titulo || c.name; }
function anunDesc(c) { return anuncio(c).descricao || `${c.name}${c.km ? ', ' + Number(c.km).toLocaleString('pt-BR') + ' km' : ''}${c.color ? ', cor ' + c.color : ''}. Veículo revisado, com procedência. Aceitamos troca e financiamos. ${data.settings.storeName || ''}`; }
function vAnun() {
  const prov = provNome('anun'), C = estoqueVenda(), sel = new Set(ui.anunSel || []), A = anunCfg();
  const vendidosAnunciados = data.cars.filter(c => saleOf(c) && Object.values(c.anuncio?.portais || {}).some(p => p.status === 'Publicado'));
  const chip = (c, k, n) => { const p = k === 'site' ? ((siteCfg().ocultos || []).includes(c.id) ? null : { status: 'Publicado', msg: 'aparece no site na próxima geração' }) : c.anuncio?.portais?.[k]; return `<span class="an-chip ${p ? (p.status === 'Publicado' ? 'ok' : p.status === 'Erro' ? 'erro' : 'pend') : ''}" title="${esc(n + ': ' + (p ? p.status + (p.msg ? ' — ' + p.msg : '') : 'não anunciado'))}">${esc(k === 'site' ? 'Site' : k === 'mercadolivre' ? 'M. Livre' : n.split(' ')[0])}</span>`; };
  return `<div class="pm-pg"><div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/anuncios.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">Integrador de anúncios</h2><p class="muted" style="margin:0">Publique, atualize e remova os veículos dos portais de uma vez, pela integradora de anúncios que a loja contratar. Os contatos dos portais entram no CRM.</p></div><span class="dstatus ${prov ? 'on' : ''}">${prov ? '● Integradora ativa' : '● Pronto para integração'}</span></div>
    <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-start;flex-wrap:wrap">${can('config') ? `<button class="secondary sm" onclick="provConfig('anun','Integradora de anúncios','Cole aqui o endereço e a chave da integradora que publica nos portais (OLX, Webmotors, iCarros e outros). Cada portal precisa estar contratado na integradora.',ANUN_ROTAS,ANUN_NOMES)">⚙ ${prov ? 'Configurar integradora' : 'Conectar integradora'}</button><button class="secondary sm" onclick="anunPortais()">Portais da loja</button>` : ''}${prov ? '<button class="secondary sm" onclick="anunLeads()">⬇ Trazer leads dos portais</button><button class="secondary sm" onclick="anunSituacao()">↻ Atualizar situação</button>' : ''}<button class="secondary sm" onclick="anunFeed()">⬇ Feed do estoque (JSON)</button><button class="secondary sm" onclick="anunFormato()">{ } Formato dos dados</button></div></div>
  ${vendidosAnunciados.length ? `<div class="promalert"><span>⚠ <b>${vendidosAnunciados.length}</b> veículo(s) vendido(s) ainda anunciado(s): ${vendidosAnunciados.map(c => esc(c.name)).join(', ')}</span>${prov ? `<button class="sm" onclick="anunRemover([${vendidosAnunciados.map(c => c.id).join(',')}])">Remover dos portais</button>` : ''}</div>` : ''}
  <div class="panel"><div class="row" style="gap:8px;justify-content:flex-start;flex-wrap:wrap;margin-bottom:10px"><b>Portais:</b> ${PORTAIS.filter(([k]) => A.portais.includes(k)).map(([, n]) => `<span class="tag">${n}</span>`).join(' ') || '<span class="muted">nenhum escolhido</span>'}<span class="grow"></span>
    <button class="sm" ${sel.size && (prov || A.portais.includes('site')) ? '' : 'disabled title="' + (prov ? 'Marque os veículos' : 'Conecte a integradora') + '"'} onclick="anunPublicar([...(ui.anunSel||[])])">📣 Publicar / atualizar (${sel.size})</button><button class="sm secondary" ${sel.size && (prov || A.portais.includes('site')) ? '' : 'disabled'} onclick="anunRemover([...(ui.anunSel||[])])">Remover (${sel.size})</button></div>
  ${C.length ? table([`<input type="checkbox" ${sel.size === C.length ? 'checked' : ''} onchange="ui.anunSel=this.checked?estoqueVenda().map(c=>c.id):[];render()">`, 'Veículo', 'Preço', 'Fotos', 'Portais', ''], C.map(c => [`<input type="checkbox" ${sel.has(c.id) ? 'checked' : ''} onchange="const s=new Set(ui.anunSel||[]);this.checked?s.add(${c.id}):s.delete(${c.id});ui.anunSel=[...s];render()">`, `<b>${esc(anunTitulo(c))}</b>${c.plate ? `<div class="muted" style="font-size:12px">${esc(c.plate)}</div>` : ''}`, c.price ? money(c.price) : '<span class="red">sem preço</span>', fotosDe(c).length || '<span class="red">0</span>', PORTAIS.filter(([k]) => A.portais.includes(k)).map(([k, n]) => chip(c, k, n)).join(' '), `<button class="sm secondary" onclick="anunEditar(${c.id})">✎ Anúncio</button>`])) : '<p class="muted">Nenhum veículo disponível no estoque.</p>'}</div></div>`;
}
function anunPortais() {
  const A = anunCfg();
  modal('Portais da loja', `<p class="muted" style="margin-top:0">Marque os portais em que a loja anuncia. Os portais são publicados pela integradora contratada; o <b>Site da loja</b> é gerado pelo próprio AutoX (módulo Site da Loja).</p><div class="fin-bancos">${PORTAIS.map(([k, n]) => `<label><input type="checkbox" name="p_${k}" ${A.portais.includes(k) ? 'checked' : ''}> ${n}</label>`).join('')}</div>`, v => { A.portais = PORTAIS.map(([k]) => k).filter(k => v['p_' + k]); save(); setTimeout(render, 20); });
}
function anunEditar(id) {
  const c = car(id), a = anuncio(c);
  modal('Anúncio — ' + esc(c.name), `<label>Título<input name="titulo" value="${esc(a.titulo || c.name)}" maxlength="90"></label><label>Descrição<textarea name="descricao" id="anDesc" rows="7">${esc(anunDesc(c))}</textarea></label>
    ${iaPronta() ? `<button type="button" class="secondary sm" onclick="anunIA(${c.id})">🤖 Escrever descrição com IA</button>` : '<p class="muted" style="font-size:12.5px">Configure a IA (módulo IA SDR) para escrever descrições automaticamente.</p>'}
    <p class="muted" style="font-size:12.5px">${fotosDe(c).length} foto(s) do veículo vão junto. O preço e a quilometragem vêm da ficha do veículo.</p>`, v => { a.titulo = v.titulo.trim(); a.descricao = v.descricao.trim(); save(); setTimeout(render, 20); }, { wide: true });
}
async function anunIA(id) {
  const c = car(id), t = $('anDesc'); t.value = '🤖 Escrevendo…'; t.disabled = true;
  try { t.value = await iaChamar('Você escreve anúncios de veículos seminovos para portais brasileiros (OLX, Webmotors). Escreva em português, até 700 caracteres, tom profissional e atrativo, destaque pontos fortes, sem inventar itens que não foram informados, e termine convidando para contato. Não use emojis em excesso.', [{ role: 'user', content: `Veículo: ${c.name}\nKm: ${c.km || 'não informado'}\nCor: ${c.color || 'não informada'}\nPreço: ${c.price ? money(c.price) : 'consulte'}\nObservações da loja: ${c.obs || c.notes || ''}\nLoja: ${data.settings.storeName || ''}` }], { max: 500 }); }
  catch (e) { t.value = anunDesc(c); alert(e.message); }
  t.disabled = false;
}
async function anunVeiculo(c) {
  const fotos = [];
  for (const f of fotosDe(c).slice(0, 15)) { try { const u = await fotoReduzida(f.fileId, 1280, 0.82); if (u) fotos.push(u.split(',')[1]); } catch { } }
  return { id: c.id, titulo: anunTitulo(c), descricao: anunDesc(c), placa: c.plate || '', renavam: c.parties?.renavam || '', chassi: c.parties?.chassi || '', modelo: c.name, km: Number(c.km) || 0, cor: c.color || '', preco: Number(c.price) || 0, fotos_base64: fotos };
}
async function anunPublicar(ids) {
  const A = anunCfg(); if (!A.portais.length) return alert('Escolha os portais da loja primeiro.');
  const C = ids.map(car).filter(Boolean), P = portaisInteg(A.portais); if (!C.length || !confirm(`Publicar/atualizar ${C.length} veículo(s) em ${A.portais.length} portal(is)?`)) return;
  if (A.portais.includes('site')) { const S = siteCfg(); S.ocultos = (S.ocultos || []).filter(id => !C.some(c => c.id === id)); }
  let ok = 0, falha = 0;
  if (P.length) for (const c of C) {
    toast(`Enviando ${c.name}…`);
    try {
      const j = await provPedir('anun', 'publicar', { portais: P, veiculo: await anunVeiculo(c) }, ANUN_ROTAS);
      const a = anuncio(c); for (const k of P) { const r = (j.portais || []).find(p => p.portal === k); a.portais[k] = { status: r ? (r.status || 'Publicado') : 'Enviado', url: r?.url || '', msg: r?.mensagem || '', em: Date.now() }; }
      a.atualizado = Date.now(); ok++;
    } catch (e) { const a = anuncio(c); for (const k of P) a.portais[k] = { status: 'Erro', msg: e.message, em: Date.now() }; falha++; }
  }
  save(); render(); alert(`Anúncios: ${P.length ? ok + ' enviado(s) aos portais' : 'nenhum portal externo escolhido'}${falha ? `, ${falha} com erro (passe o mouse no portal em vermelho para ver o motivo)` : ''}.${A.portais.includes('site') ? '\nSite da loja: os veículos entram na próxima vez que você gerar o site.' : ''}`);
}
async function anunRemover(ids) {
  const C = ids.map(car).filter(Boolean); if (!C.length || !confirm(`Remover ${C.length} veículo(s) dos portais?`)) return;
  if (anunCfg().portais.includes('site')) { const S = siteCfg(); S.ocultos = [...new Set([...(S.ocultos || []), ...C.map(c => c.id)])]; }
  if (provNome('anun')) for (const c of C) {
    try { await provPedir('anun', 'remover', { veiculo: { id: c.id, placa: c.plate || '' }, portais: portaisInteg(Object.keys(c.anuncio?.portais || {})) }, ANUN_ROTAS); for (const p of Object.values(anuncio(c).portais)) { p.status = 'Removido'; p.em = Date.now(); } }
    catch (e) { alert(c.name + ': ' + e.message); }
  }
  save(); render(); toast('Anúncios removidos.');
}
async function anunSituacao() {
  try {
    const j = await provPedir('anun', 'situacao', { veiculos: estoqueVenda().map(c => ({ id: c.id, placa: c.plate || '' })) }, ANUN_ROTAS);
    for (const v of j.veiculos || []) { const c = car(v.id) || data.cars.find(x => x.plate && x.plate === v.placa); if (!c) continue; for (const p of v.portais || []) anuncio(c).portais[p.portal] = { status: p.status, url: p.url || '', msg: p.mensagem || '', em: Date.now() }; }
    save(); render(); toast('Situação dos anúncios atualizada.');
  } catch (e) { alert(e.message); }
}
async function anunLeads() {
  try {
    const j = await provPedir('anun', 'leads', { desde: P_().anunDesde || 0 }, ANUN_ROTAS); let n = 0;
    for (const x of j.leads || []) {
      if (x.id && data.leads.some(l => l.ext === x.id)) continue;
      const c = car(x.veiculo_id) || data.cars.find(k => k.plate && k.plate === x.placa);
      const nome = PORTAIS.find(([k]) => k === x.portal)?.[1] || x.portal || 'Outro', orig = ORIGENS.find(o => o.toLowerCase().startsWith(String(nome).toLowerCase().split(' ')[0])) || 'Outro';
      const l = leadNovo({ nome: x.nome || 'Contato do portal', tel: soTel(x.telefone), email: x.email || '', origem: orig, carro: c?.id || null, obs: x.mensagem || '', ext: x.id || '' });
      if (x.mensagem && l.tel) l.msgs.push({ id: uid(), de: 'cliente', txt: x.mensagem, em: Date.now() });
      leadHist(l, 'Lead do portal ' + nome); n++;
    }
    if (j.cursor != null) P_().anunDesde = j.cursor; save(); toast(n ? `${n} lead(s) novo(s) no CRM.` : 'Nenhum lead novo.'); if (n) render();
  } catch (e) { alert(e.message); }
}
async function anunFeed() {
  const S = data.settings, feed = { loja: { nome: S.storeName, cnpj: soDig(loja().cnpj || ''), telefone: loja().phone || '', cidade: loja().city || '', uf: loja().uf || '' }, gerado_em: new Date().toISOString(), veiculos: estoqueVenda().map(c => ({ id: c.id, titulo: anunTitulo(c), descricao: anunDesc(c), modelo: c.name, placa: c.plate || '', km: Number(c.km) || 0, cor: c.color || '', preco: Number(c.price) || 0, fotos: fotosDe(c).length })) };
  const o = await salvarArquivo('estoque-feed.json', new TextEncoder().encode(JSON.stringify(feed, null, 2)), [{ name: 'JSON', extensions: ['json'] }]);
  if (o?.ok) toast('Feed do estoque salvo.');
}
function anunFormato() {
  provFormato('Formato da integração de anúncios', [
    ['status', 'Testar conexão', { teste: true }, { ok: true, mensagem: 'Integradora no ar', portais: ['olx', 'webmotors', 'icarros'] }],
    ['publicar', 'Publicar ou atualizar um veículo', { portais: ['olx', 'webmotors'], veiculo: { id: 12, titulo: 'Honda Civic LXR 2016', descricao: '…', placa: 'EBR5A86', renavam: '01234567890', chassi: '9BWZZZ377VT004251', modelo: 'Honda Civic LXR 2016', km: 98000, cor: 'Prata', preco: 74900, fotos_base64: ['<jpeg em base64>'] } }, { ok: true, portais: [{ portal: 'olx', status: 'Publicado', url: 'https://…' }, { portal: 'webmotors', status: 'Em análise' }] }],
    ['remover', 'Remover dos portais', { veiculo: { id: 12, placa: 'EBR5A86' }, portais: ['olx', 'webmotors'] }, { ok: true }],
    ['situacao', 'Situação dos anúncios', { veiculos: [{ id: 12, placa: 'EBR5A86' }] }, { ok: true, veiculos: [{ id: 12, portais: [{ portal: 'olx', status: 'Publicado', url: 'https://…' }] }] }],
    ['leads', 'Leads recebidos nos portais', { desde: 0 }, { ok: true, cursor: 1797480000000, leads: [{ id: 'LD-1', portal: 'olx', nome: 'João', telefone: '16988887777', email: '', veiculo_id: 12, placa: 'EBR5A86', mensagem: 'Ainda está disponível?' }] }]
  ], ANUN_ROTAS);
}

/* =================== páginas =================== */
const _render46 = window.render;
window.render = function () {
  if (data) { data.leads ||= []; data.financiamentos ||= []; }
  _render46();
  if (!me) return;
  const V = { [CRM]: vCrm, [WPP]: vWpp, [SDR]: vSdr, [FIN]: vFin, [SITE]: vSite, [ANUN]: vAnun, [ECV]: vEcv, [SEG]: vSeg }[page];
  if (V && liberado(page)) {
    document.body.classList.remove('portalpage'); $('content').innerHTML = bannerLic() + V();
    if (page === WPP) { const b = $('wppMsgs'); if (b) b.scrollTop = b.scrollHeight; }
    if (page === SITE && ui.sitePrev) siteCarregarPrevia();
    loadThumbs && loadThumbs();
  }
  if (page === 'Dashboard') { dashSegundaLinha(); if (typeof marcarPlano === 'function') marcarPlano(); }
};
(function () {
  const st = document.createElement('style');
  st.textContent = `.modsrow2{margin-top:-8px}
.pm-pg .panel{margin-bottom:16px}
.pm-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}
.pm-kpis .kpi{background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.pm-kpis .kpi small{display:block;color:var(--muted,#64748b);font-size:12px;font-weight:600}
.pm-kpis .kpi b{display:block;font-size:24px;margin-top:2px}.pm-kpis .kpi i{font-style:normal;font-size:12px;color:var(--muted,#64748b)}.pm-kpis .kpi.alerta b{color:#dc2626}
.crm-quadro{display:grid;grid-template-columns:repeat(7,minmax(170px,1fr));gap:10px;overflow-x:auto;margin-top:12px;padding-bottom:6px}
.crm-col{background:var(--soft,#f1f5f9);border-radius:12px;padding:8px;min-height:240px;transition:background .15s}.crm-col.sobre{background:#dbeafe}
.crm-colh{display:flex;justify-content:space-between;align-items:center;padding:4px 6px 8px;border-bottom:3px solid;margin-bottom:8px;font-size:13px}.crm-colh span{background:#fff;border-radius:999px;padding:0 8px;font-size:12px;font-weight:700}
.crm-card{background:var(--card,#fff);border:1px solid var(--line);border-radius:10px;padding:9px 10px;margin-bottom:8px;cursor:pointer;font-size:13px;box-shadow:0 1px 3px rgba(15,23,42,.06)}.crm-card:hover{border-color:#2563eb}
.crm-car{color:#334155;margin-top:3px;font-size:12.5px}.crm-meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:5px;font-size:11.5px;color:var(--muted,#64748b)}
.crm-prox{margin-top:6px;font-size:11.5px;background:#eff6ff;color:var(--axlink);border-radius:6px;padding:3px 6px}.crm-prox.atr{background:#fee2e2;color:#b91c1c}.crm-vazio{color:#94a3b8;text-align:center;padding:10px}
.lead-hist{max-height:220px;overflow:auto;border-left:3px solid var(--line);padding-left:10px}.lead-hist>div{margin-bottom:8px}
.wpp{display:grid;grid-template-columns:300px 1fr;gap:0;padding:0!important;overflow:hidden;min-height:560px}
.wpp-lista{border-right:1px solid var(--line);overflow:auto;max-height:640px}.wpp-lista input{margin:10px;width:calc(100% - 20px)}
.wpp-it{display:block;width:100%;text-align:left;background:none!important;border:0!important;border-bottom:1px solid var(--line)!important;border-radius:0!important;padding:10px 14px!important;color:inherit!important;box-shadow:none!important;position:relative}
.wpp-it.on{background:#eff6ff!important}.wpp-it small{display:block;color:var(--muted,#64748b);font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wpp-it em{position:absolute;right:12px;top:12px;background:#25d366;color:#fff;font-style:normal;border-radius:999px;padding:0 7px;font-size:12px}
.wpp-chat{display:flex;flex-direction:column;background:#efeae2}.wpp-cab{display:flex;gap:8px;align-items:center;padding:10px 14px;background:var(--card,#fff);border-bottom:1px solid var(--line)}.wpp-cab small{display:block;color:var(--muted,#64748b)}
.wpp-ia{display:flex;gap:4px;align-items:center;font-size:13px;margin:0}.wpp-ia input{width:auto;margin:0}
.wpp-msgs{flex:1;overflow:auto;padding:14px;max-height:430px;min-height:260px;background:#efeae2;border-radius:8px}
.wpp-m{max-width:72%;margin-bottom:8px;padding:7px 10px;border-radius:10px;background:#fff;box-shadow:0 1px 1px rgba(0,0,0,.08);font-size:14px}.wpp-m small{display:block;font-size:10.5px;color:#667781;text-align:right;margin-top:2px}
.wpp-m.loja{margin-left:auto;background:#d9fdd3}
.wpp-modelos{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px;background:var(--card,#fff);border-top:1px solid var(--line)}
.wpp-mod{background:var(--soft,#f1f5f9)!important;color:inherit!important;border:1px solid var(--line)!important;border-radius:999px!important;padding:4px 11px!important;font-size:12.5px;box-shadow:none!important}.wpp-mod.ia{background:#ede9fe!important;color:#5b21b6!important}
.wpp-env{display:flex;gap:8px;padding:10px 12px;background:var(--card,#fff)}.wpp-env textarea{flex:1;resize:none;margin:0}
.wpp-vazio{margin:auto;text-align:center;color:var(--muted,#64748b)}.wpp-vazio img{width:90px;border-radius:18px;opacity:.85}
.duas-col{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}.duas-col>.panel{margin-bottom:0}
.sdr-teste .wpp-msgs{max-height:380px}
.fin-res{display:grid;grid-template-columns:200px 1fr;gap:16px;align-items:start;margin-top:12px}.fin-res>div:first-child{background:var(--soft,#f1f5f9);border-radius:12px;padding:14px}.fin-res b{display:block;font-size:24px}.fin-res small{display:block}
.fin-bancos{display:flex;flex-wrap:wrap;gap:8px 16px;margin:6px 0 12px}.fin-bancos label{display:flex;gap:6px;align-items:center;margin:0;font-weight:500}.fin-bancos input{width:auto;margin:0}
.fin-b{display:inline-block;border:1.5px solid;border-radius:999px;padding:0 7px;font-size:11.5px;font-weight:700;margin:1px}
.site-lista{max-height:470px;overflow:auto}.site-it{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:8px 4px;border-bottom:1px solid var(--line)}.site-it.off{opacity:.5}
.site-it label{display:flex;gap:6px;align-items:center;margin:0;font-weight:500}.site-it input{width:auto;margin:0}.site-it small{color:var(--muted,#64748b)}.site-it .dest{grid-row:1/3;grid-column:2;font-size:12.5px}
.an-chip{display:inline-block;border-radius:6px;padding:1px 7px;font-size:11.5px;font-weight:700;background:#f1f5f9;color:#94a3b8;margin:1px}.an-chip.ok{background:#dcfce7;color:#166534}.an-chip.pend{background:#fef3c7;color:#92400e}.an-chip.erro{background:#fee2e2;color:#b91c1c}
@media(max-width:1000px){.duas-col,.wpp,.fin-res{grid-template-columns:1fr}.wpp-lista{max-height:220px;border-right:0;border-bottom:1px solid var(--line)}}`;
  document.head.appendChild(st);
})();

/* =================== Seguro — integração com as seguradoras =================== */
const SEG = 'Seguro';
{ const G = groups['COMERCIAL'], i = G.findIndex(([p]) => p === FIN); G.splice(i < 0 ? G.length : i + 1, 0, [SEG, '🛡']); }
for (const k of ['vendedor']) if (PAGINAS[k]) PAGINAS[k].push(SEG);
PLANO_MODULO[SEG] = 'pro';
MOD_INFO[SEG] = ['seguro', 'Cote o seguro do carro para o comprador em várias seguradoras, envie a proposta e guarde a apólice, sem sair do sistema.'];
const SEG_ROTAS = { status: '/status', cotar: '/seguro/cotacao', proposta: '/seguro/proposta', situacao: '/seguro/situacao', apolice: '/seguro/apolice' };
const SEG_NOMES = { status: 'Testar conexão', cotar: 'Cotar nas seguradoras', proposta: 'Enviar proposta', situacao: 'Situação da proposta', apolice: 'Baixar apólice' };
const SEGURADORAS = ['Porto Seguro', 'Azul Seguros', 'Allianz', 'Bradesco Seguros', 'HDI', 'Yelum (Liberty)', 'Mapfre', 'Tokio Marine', 'Suhai', 'Itaú Seguros'];
const SEG_ST = { 'Cotado': '#64748b', 'Proposta enviada': '#0d9488', 'Em análise': '#7c3aed', 'Emitida': '#059669', 'Recusada': '#b91c1c', 'Cancelada': '#94a3b8' };
const segList = () => (data.settings.segList ||= []);
function segNovo(base = {}) { const l = lead(base.leadId), c = car(base.carro ?? l?.carro); ui.segF = { carro: c?.id || null, leadId: l?.id || null, nome: l?.nome || '', cpf: '', nasc: '', sexo: '', civil: '', cep: '', tel: fmtTel(l?.tel) || '', email: l?.email || '', uso: 'Particular', garagem: 'Casa e trabalho', jovem: 'Não', fipe: c?.price ? fmtMoneyIn(c.price) : '', franquia: 'Normal', rcfDm: '100.000,00', rcfDc: '100.000,00', app: '10.000,00', assist: 'Sim', reserva: '7 dias', vidros: 'Sim' }; ui.segAba = 'cotar'; ui.segOfertas = null; go(SEG); }
function vSeg() {
  const prov = provNome('seg'), aba = ui.segAba || 'cotar';
  const topo = `<div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/seguro.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">Seguro</h2><p class="muted" style="margin:0">Cote o seguro do carro vendido em várias seguradoras de uma vez, envie a proposta do cliente e guarde a apólice${prov ? ' — pela integradora <b>' + esc(prov) + '</b>' : ''}.</p></div><span class="dstatus ${prov ? 'on' : ''}">${prov ? '● Seguradoras conectadas' : '● Pronto para integração'}</span></div>
    <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-start;flex-wrap:wrap">${can('config') ? `<button class="secondary sm" onclick="provConfig('seg','Integração com seguradoras','Cole aqui o endereço e a chave do multicálculo ou da corretora parceira que cota nas seguradoras (ou de uma seguradora específica).',SEG_ROTAS,SEG_NOMES)">⚙ ${prov ? 'Configurar integração' : 'Conectar seguradoras'}</button>` : ''}<button class="secondary sm" onclick="segFormato()">{ } Formato dos dados</button></div></div>`;
  const abas = `<div class="rnv-abas"><button class="${aba === 'cotar' ? 'on' : ''}" onclick="ui.segAba='cotar';render()">🧮 Cotação</button><button class="${aba === 'lista' ? 'on' : ''}" onclick="ui.segAba='lista';render()">📋 Propostas e apólices (${segList().filter(x => !['Cancelada', 'Recusada'].includes(x.status)).length})</button></div>`;
  return `<div class="pm-pg">${topo}<div class="panel">${abas}<div class="ecrv-caixa" style="border-radius:0 10px 10px 10px">${aba === 'cotar' ? segCotarHtml() : segListaHtml()}</div></div></div>`;
}
function segCotarHtml() {
  const F = ui.segF ||= {}, prov = provNome('seg'), O = ui.segOfertas;
  const f = (n, l, x = '', st = '') => `<label style="${st}">${l}<input name="${n}" value="${esc(F[n] || '')}" ${x}></label>`;
  const sel = (n, l, ops, st = '') => `<label style="${st}">${l}<select name="${n}">${ops.map(o => `<option ${o === F[n] ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  return `<form id="segF" class="ecrv-form" onsubmit="event.preventDefault();segCotar()" oninput="ui.segF={...ui.segF,...Object.fromEntries(new FormData(this))}">
    <div class="ef-row"><label style="flex:2 1 320px">Veículo<select name="carro" onchange="const c=car(this.value);ui.segF={...ui.segF,carro:Number(this.value)||null,fipe:c&&c.price?fmtMoneyIn(c.price):''};render()"><option value="">— escolha —</option>${data.cars.map(c => `<option value="${c.id}" ${c.id === Number(F.carro) ? 'selected' : ''}>${esc(carroRotulo(c))}${saleOf(c) ? ' (vendido)' : ''}</option>`).join('')}</select></label>${f('fipe', 'Valor do veículo (FIPE)', MONA)}</div>
    <fieldset class="ef-comprador"><legend>*** Segurado (condutor principal) ***</legend>
      <div class="ef-row">${f('nome', 'Nome', 'required', 'flex:2 1 260px')}${f('cpf', 'CPF', 'required onblur="this.value=fmtDoc(this.value)"')}${f('nasc', 'Nascimento', 'type="date"')}${sel('sexo', 'Sexo', ['', 'Feminino', 'Masculino'])}${sel('civil', 'Estado civil', ['', 'Solteiro(a)', 'Casado(a) / união estável', 'Divorciado(a)', 'Viúvo(a)'])}</div>
      <div class="ef-row">${f('cep', 'CEP onde o carro dorme', 'required inputmode="numeric"')}${f('tel', 'Celular')}${f('email', 'E-mail', 'type="email"')}</div>
      <div class="ef-row">${sel('uso', 'Uso', ['Particular', 'Aplicativo / táxi', 'Comercial'])}${sel('garagem', 'Garagem', ['Casa e trabalho', 'Só em casa', 'Só no trabalho', 'Não tem garagem'])}${sel('jovem', 'Condutor de 18 a 25 anos?', ['Não', 'Sim'])}</div></fieldset>
    <fieldset class="ef-comprador" style="margin-top:12px"><legend>*** Coberturas ***</legend>
      <div class="ef-row">${sel('franquia', 'Franquia', ['Normal', 'Reduzida', 'Majorada'])}${f('rcfDm', 'Danos materiais a terceiros', MONA)}${f('rcfDc', 'Danos corporais a terceiros', MONA)}${f('app', 'Acidentes pessoais (APP)', MONA)}</div>
      <div class="ef-row">${sel('assist', 'Assistência 24h', ['Sim', 'Não'])}${sel('reserva', 'Carro reserva', ['Não', '7 dias', '15 dias', '30 dias'])}${sel('vidros', 'Vidros, faróis e lanternas', ['Sim', 'Não'])}</div></fieldset>
    <div class="ef-botoes"><button ${prov ? '' : 'disabled title="Conecte as seguradoras primeiro"'}>🛡 Cotar nas seguradoras</button><button type="button" class="secondary" onclick="segManual()">Registrar cotação feita por fora</button><button type="button" class="secondary" onclick="ui.segF=null;ui.segOfertas=null;render()">Limpar</button></div></form>
    ${O ? (O.length ? `<h3 class="ecrv-sub">Ofertas</h3>${table(['Seguradora', 'Prêmio anual', 'Parcelamento', 'Franquia', 'Observação', ''], O.map((o, i) => [`<b>${esc(o.seguradora)}</b>`, `<b>${money(Number(o.premio || 0))}</b>`, esc(o.parcelas || ''), o.franquia ? money(Number(o.franquia)) : '—', esc(o.observacao || ''), `<button class="sm" onclick="segContratar(${i})">Enviar proposta</button>`]))}` : '<p class="muted">Nenhuma seguradora devolveu oferta para este perfil.</p>') : ''}`;
}
function segDados() { const F = ui.segF, c = car(F.carro); return { veiculo: c ? { descricao: c.name, placa: c.plate || '', chassi: c.parties?.chassi || '', renavam: c.parties?.renavam || '', km: Number(c.km) || 0, cor: c.color || '' } : null, valor_veiculo: num(F.fipe) || 0, segurado: { nome: F.nome, cpf: soDig(F.cpf), nascimento: F.nasc, sexo: F.sexo, estado_civil: F.civil, cep: soDig(F.cep), telefone: soTel(F.tel), email: F.email }, perfil: { uso: F.uso, garagem: F.garagem, condutor_jovem: F.jovem === 'Sim' }, coberturas: { franquia: F.franquia, rcf_danos_materiais: num(F.rcfDm) || 0, rcf_danos_corporais: num(F.rcfDc) || 0, app: num(F.app) || 0, assistencia_24h: F.assist === 'Sim', carro_reserva: F.reserva, vidros: F.vidros === 'Sim' } }; }
async function segCotar() {
  if (!ui.segF?.carro) return alert('Escolha o veículo.');
  toast('Cotando nas seguradoras…');
  try { const j = await provPedir('seg', 'cotar', segDados(), SEG_ROTAS); ui.segOfertas = (j.ofertas || []).sort((a, b) => Number(a.premio) - Number(b.premio)); ui.segCot = j.cotacao || ''; }
  catch (e) { alert('Não foi possível cotar.\n\n' + e.message); }
  render();
}
function segRegistrar(o, status, extra = {}) {
  const F = ui.segF, r = { id: String(uid()), criado: Date.now(), por: me?.nome || '', carro: Number(F.carro) || null, leadId: F.leadId || null, segurado: F.nome, cpf: F.cpf, seguradora: o.seguradora, premio: Number(o.premio) || 0, parcelas: o.parcelas || '', franquia: Number(o.franquia) || 0, status, cotacao: ui.segCot || '', ...extra };
  segList().unshift(r); const l = lead(r.leadId); if (l) leadHist(l, `Seguro ${r.seguradora}: ${status} (${money(r.premio)})`); return r;
}
async function segContratar(i) {
  const o = ui.segOfertas[i]; if (!confirm(`Enviar a proposta de ${ui.segF.nome} para ${o.seguradora} (${money(Number(o.premio))} por ano)?`)) return;
  try { const j = await provPedir('seg', 'proposta', { ...segDados(), cotacao: ui.segCot || '', oferta: o }, SEG_ROTAS); segRegistrar(o, 'Proposta enviada', { proposta: j.proposta || j.protocolo || '' }); save(); ui.segAba = 'lista'; toast('Proposta enviada para ' + o.seguradora + '.'); render(); }
  catch (e) { alert('A seguradora não recebeu a proposta.\n\n' + e.message); }
}
function segManual() {
  if (!ui.segF?.carro || !ui.segF?.nome) return alert('Escolha o veículo e informe o nome do segurado.');
  modal('Cotação feita por fora', `<div class="g12"><label class="s6">Seguradora<select name="seguradora">${SEGURADORAS.map(x => `<option>${x}</option>`).join('')}<option>Outra</option></select></label><label class="s6">Prêmio anual<input name="premio" ${MONA} required></label><label class="s6">Parcelamento<input name="parcelas" placeholder="Ex.: 10x sem juros"></label><label class="s6">Franquia<input name="franquia" ${MONA}></label></div>`, v => { segRegistrar({ seguradora: v.seguradora, premio: num(v.premio), parcelas: v.parcelas, franquia: num(v.franquia) }, 'Cotado'); save(); ui.segAba = 'lista'; setTimeout(render, 20); });
}
function segListaHtml() {
  const L = segList(), prov = provNome('seg');
  if (!L.length) return '<p class="muted" style="margin:0">Nenhuma cotação ou proposta ainda.</p>';
  return table(['Data', 'Segurado', 'Veículo', 'Seguradora', 'Prêmio', 'Situação', ''], L.slice(0, 200).map(r => [fdate(new Date(r.criado).toISOString().slice(0, 10)), `<b>${esc(r.segurado)}</b>`, esc(car(r.carro)?.name || '—'), esc(r.seguradora), money(r.premio), `<span class="tag" style="background:${SEG_ST[r.status] || '#64748b'};color:#fff">${esc(r.status)}</span>${r.apolice ? `<div class="muted" style="font-size:12px">Apólice ${esc(r.apolice)}${r.vigencia ? ' • até ' + fdate(r.vigencia) : ''}</div>` : ''}`,
    `${prov && r.proposta && !['Emitida', 'Cancelada', 'Recusada'].includes(r.status) ? `<button class="sm secondary" onclick="segSituacao('${r.id}')">↻ Situação</button> ` : ''}${prov && r.status === 'Emitida' && !r.apoliceAnexada ? `<button class="sm" onclick="segApolice('${r.id}')">📄 Apólice</button> ` : ''}${!prov ? `<select onchange="const r=segList().find(x=>x.id==='${r.id}');r.status=this.value;if(this.value==='Emitida'){r.apolice=prompt('Número da apólice:',r.apolice||'')||r.apolice}save();render()">${Object.keys(SEG_ST).map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select>` : ''}`]));
}
async function segSituacao(id) {
  const r = segList().find(x => x.id === id); if (!r) return;
  try { const j = await provPedir('seg', 'situacao', { proposta: r.proposta }, SEG_ROTAS); if (SEG_ST[j.status]) r.status = j.status; if (j.apolice) r.apolice = j.apolice; if (j.vigencia_fim) r.vigencia = j.vigencia_fim; if (Number(j.premio) > 0) r.premio = Number(j.premio); save(); toast('Situação: ' + r.status); render(); }
  catch (e) { alert(e.message); }
}
async function segApolice(id) {
  const r = segList().find(x => x.id === id); if (!r) return;
  try { const j = await provPedir('seg', 'apolice', { proposta: r.proposta, apolice: r.apolice }, SEG_ROTAS); const pdf = await ecrvPdf(j); if (!pdf) throw new Error(j.mensagem || 'A seguradora não devolveu a apólice.');
    const c = car(r.carro); if (c) { const ref = await storeFile(new File([pdf], `Apólice ${r.seguradora} ${c.plate || ''}.pdf`, { type: 'application/pdf' })); c.files.push({ id: uid(), cat: 'Outro documento', note: 'Apólice de seguro ' + r.seguradora + (r.apolice ? ' nº ' + r.apolice : ''), ...ref }); }
    r.apoliceAnexada = true; save(); window.api.openBytes(`Apólice ${r.seguradora}.pdf`, pdf); toast('Apólice anexada na ficha do veículo.'); render(); }
  catch (e) { alert(e.message); }
}
function segFormato() {
  const d = { veiculo: { descricao: 'Honda Civic LXR 2016', placa: 'EBR5A86', chassi: '9BWZZZ377VT004251', renavam: '01234567890', km: 98000, cor: 'Prata' }, valor_veiculo: 74900, segurado: { nome: 'MARIA SOUZA', cpf: '52998224725', nascimento: '1990-05-12', sexo: 'Feminino', estado_civil: 'Casado(a) / união estável', cep: '14800000', telefone: '5516988887777', email: 'maria@email.com' }, perfil: { uso: 'Particular', garagem: 'Casa e trabalho', condutor_jovem: false }, coberturas: { franquia: 'Normal', rcf_danos_materiais: 100000, rcf_danos_corporais: 100000, app: 10000, assistencia_24h: true, carro_reserva: '7 dias', vidros: true } };
  provFormato('Formato da integração com seguradoras', [
    ['status', 'Testar conexão', { teste: true }, { ok: true, mensagem: 'Multicálculo no ar' }],
    ['cotar', 'Cotar nas seguradoras', d, { ok: true, cotacao: 'COT-551', ofertas: [{ seguradora: 'Porto Seguro', premio: 3890.5, parcelas: '10x sem juros', franquia: 4200, observacao: '' }, { seguradora: 'Azul Seguros', premio: 3410, parcelas: '6x sem juros', franquia: 4800 }] }],
    ['proposta', 'Enviar proposta', { ...d, cotacao: 'COT-551', oferta: { seguradora: 'Azul Seguros', premio: 3410 } }, { ok: true, proposta: 'PROP-9981' }],
    ['situacao', 'Situação da proposta', { proposta: 'PROP-9981' }, { ok: true, status: 'Emitida', apolice: '0531.88.776', vigencia_fim: '2027-12-20', premio: 3410 }],
    ['apolice', 'Baixar apólice', { proposta: 'PROP-9981', apolice: '0531.88.776' }, { ok: true, pdf_base64: '<apólice em base64>' }]
  ], SEG_ROTAS);
}

/* =================== ECV — Empresa Credenciada de Vistoria =================== */
const ECV = 'ECV Vistorias';
{ const G = groups['DOCUMENTAÇÃO'], i = G.findIndex(([p]) => p === RENAVE); G.splice(i < 0 ? G.length : i + 1, 0, [ECV, '🔍']); }
for (const k of ['vendedor', 'auxiliar']) if (PAGINAS[k]) PAGINAS[k].push(ECV);
PLANO_MODULO[ECV] = 'pro';
MOD_INFO[ECV] = ['ecv', 'Agende a vistoria na ECV (Empresa Credenciada de Vistoria), acompanhe o resultado e guarde o laudo na ficha do veículo.'];
const ECV_ROTAS = { status: '/status', horarios: '/vistorias/horarios', agendar: '/vistorias/agendar', consultar: '/vistorias/consultar', laudo: '/vistorias/laudo', cancelar: '/vistorias/cancelar' };
const ECV_NOMES = { status: 'Testar conexão', horarios: 'Horários disponíveis', agendar: 'Agendar vistoria', consultar: 'Situação da vistoria', laudo: 'Baixar laudo', cancelar: 'Cancelar agendamento' };
const ECV_TIPOS = ['Transferência de propriedade', 'Vistoria cautelar', 'Laudo cautelar completo', 'Vistoria de entrada no estoque', 'Mudança de característica', 'Outra'];
const ECV_ST = { 'Agendada': '#0d9488', 'Realizada': '#7c3aed', 'Aprovada': '#059669', 'Aprovada com apontamentos': '#d97706', 'Reprovada': '#b91c1c', 'Cancelada': '#94a3b8' };
const ecvList = () => (data.settings.ecvList ||= []);
function ecvEscolher(id) { const c = car(id), p = c?.parties || {}; ui.ecvF = { carro: c?.id || null, placa: c?.plate || '', renavam: p.renavam || '', chassi: p.chassi || '', tipo: ui.ecvF?.tipo || ECV_TIPOS[0], data: ui.ecvF?.data || '', hora: ui.ecvF?.hora || '', nome: p.seller?.name || '', doc: p.seller?.doc || '', tel: p.seller?.phone || '', obs: '' }; render(); }
function vEcv() {
  const prov = provNome('ecv'), F = ui.ecvF ||= { placa: '', renavam: '', chassi: '', tipo: ECV_TIPOS[0], data: '', hora: '', nome: '', doc: '', tel: '', obs: '', carro: null }, V = ecvList();
  const f = (n, l, x = '') => `<label class="ef-${n}">${l}<input name="${n}" value="${esc(F[n] || '')}" ${x}></label>`;
  return `<div class="pm-pg ecrvpg"><div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/ecv.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">ECV — Empresa Credenciada de Vistoria</h2><p class="muted" style="margin:0">Agende a vistoria de transferência ou o laudo cautelar na ECV que a loja usa, acompanhe o resultado e guarde o laudo na ficha do veículo.</p></div><span class="dstatus ${prov ? 'on' : ''}">${prov ? '● ECV conectada' : '● Pronto para integração'}</span></div>
    <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-start;flex-wrap:wrap">${can('config') ? `<button class="secondary sm" onclick="provConfig('ecv','Integração com a ECV','Cole aqui o endereço da API e a chave fornecidos pela ECV (ou pelo sistema que ela usa para agendamentos e laudos).',ECV_ROTAS,ECV_NOMES)">⚙ ${prov ? 'Configurar ECV' : 'Conectar ECV'}</button>` : ''}${prov ? '<button class="secondary sm" onclick="ecvTestar()">Testar conexão</button>' : ''}<button class="secondary sm" onclick="ecvFormato()">{ } Formato dos dados</button></div></div>
  <div class="panel"><h3 style="margin-top:0">Agendar vistoria</h3><form id="ecvF" class="ecrv-form ecrv-caixa" onsubmit="event.preventDefault();ecvAgendar()" oninput="ui.ecvF={...ui.ecvF,...Object.fromEntries(new FormData(this))}">
    <div class="ef-row"><label class="ef-placa">Placa<input name="placa" value="${esc(F.placa)}" required maxlength="8" style="text-transform:uppercase" onchange="const c=data.cars.find(x=>placaFmt(x.plate)===placaFmt(this.value));if(c)ecvEscolher(c.id)"></label>${ecrvLupa('ecvEscolher')}${f('renavam', 'Renavam', 'inputmode="numeric" maxlength="11"')}${f('chassi', 'Chassi', 'maxlength="17" style="text-transform:uppercase"')}</div>
    <div class="ef-row"><label style="flex:2 1 260px">Tipo de vistoria<select name="tipo">${ECV_TIPOS.map(t => `<option ${t === F.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${f('data', 'Data desejada', 'type="date" required')}${f('hora', 'Horário', 'type="time"')}${prov ? '<button type="button" class="secondary sm" style="align-self:flex-end" onclick="ecvHorarios()">Ver horários</button>' : ''}</div>
    <fieldset class="ef-comprador"><legend>*** Proprietário / quem leva o veículo ***</legend><div class="ef-row">${f('nome', 'Nome')}${f('doc', 'CPF/CNPJ', 'onblur="this.value=fmtDoc(this.value)"')}${f('tel', 'Telefone')}</div></fieldset>
    <div class="ef-row" style="margin-top:10px">${f('obs', 'Observações')}</div>
    <div class="ef-botoes"><button ${prov ? '' : 'disabled title="Conecte a ECV primeiro"'}>📅 Agendar na ECV</button><button type="button" class="secondary" onclick="ecvRegistrarManual()">Registrar sem integração</button><button type="button" class="secondary" onclick="ui.ecvF=null;render()">Limpar campos</button></div></form></div>
  <div class="panel"><h3 style="margin-top:0">Vistorias</h3>${V.length ? table(['Data', 'Placa', 'Tipo', 'Protocolo', 'Situação', ''], V.slice(0, 150).map(v => [`${fdate(v.data)}${v.hora ? ' ' + esc(v.hora) : ''}`, `<b>${esc(v.placa)}</b>`, esc(v.tipo), esc(v.protocolo || '—'), `<span class="tag" style="background:${ECV_ST[v.status] || '#64748b'};color:#fff">${esc(v.status)}</span>${v.apontamentos ? `<div class="muted" style="font-size:12px">${esc(v.apontamentos)}</div>` : ''}`,
      `${prov && v.protocolo && !['Cancelada'].includes(v.status) ? `<button class="sm secondary" onclick="ecvConsultar('${v.id}')">↻ Situação</button> ` : ''}${prov && v.protocolo && ['Aprovada', 'Aprovada com apontamentos', 'Reprovada', 'Realizada'].includes(v.status) ? `<button class="sm" onclick="ecvLaudo('${v.id}')">📄 Laudo</button> ` : ''}${!prov ? `<select onchange="ecvMudar('${v.id}',this.value)">${Object.keys(ECV_ST).map(st => `<option ${st === v.status ? 'selected' : ''}>${st}</option>`).join('')}</select>` : ''}${v.status === 'Agendada' ? ` <button class="sm ghost" style="color:#b91c1c" onclick="ecvCancelar('${v.id}')">Cancelar</button>` : ''}`])) : '<p class="muted" style="margin:0">Nenhuma vistoria agendada ainda.</p>'}</div></div>`;
}
function ecvNova(j = {}) {
  const F = ui.ecvF, v = { id: String(uid()), criado: Date.now(), por: me?.nome || '', carro: F.carro || data.cars.find(c => placaFmt(c.plate) === placaFmt(F.placa))?.id || null, placa: placaFmt(F.placa), renavam: soDig(F.renavam), chassi: String(F.chassi || '').toUpperCase(), tipo: F.tipo, data: j.data || F.data, hora: j.hora || F.hora, nome: F.nome, doc: F.doc, tel: F.tel, obs: F.obs, protocolo: j.protocolo || '', status: 'Agendada', local: j.local || '' };
  ecvList().unshift(v);
  data.agenda ||= []; data.agenda.push({ id: uid(), criado: Date.now(), t: 'Vistoria ECV — ' + v.placa + (v.local ? ' (' + v.local + ')' : ''), tipo: 'Vistoria', d: v.data, h: v.hora || '', resp: me?.nome || '', car: v.carro, lemb: 60, obs: v.tipo + (v.protocolo ? ' • protocolo ' + v.protocolo : ''), avisado: '' });
  return v;
}
async function ecvAgendar() {
  const F = ui.ecvF; if (!F.data) return alert('Escolha a data da vistoria.');
  try { const j = await provPedir('ecv', 'agendar', { veiculo: { placa: placaFmt(F.placa), renavam: soDig(F.renavam), chassi: String(F.chassi || '').toUpperCase() }, tipo: F.tipo, data: F.data, hora: F.hora, proprietario: { nome: F.nome, cpf_cnpj: soDig(F.doc), telefone: soTel(F.tel) }, observacoes: F.obs }, ECV_ROTAS);
    const v = ecvNova(j); save(); ui.ecvF = null; toast('Vistoria agendada na ECV' + (v.protocolo ? ' — protocolo ' + v.protocolo : '') + '. Também foi para a Agenda.'); render(); }
  catch (e) { alert('A ECV não confirmou o agendamento.\n\n' + e.message); }
}
function ecvRegistrarManual() { const F = ui.ecvF; if (!placaFmt(F.placa) || !F.data) return alert('Informe a placa e a data.'); ecvNova(); save(); ui.ecvF = null; toast('Vistoria registrada e colocada na Agenda.'); render(); }
function ecvMudar(id, st) { const v = ecvList().find(x => x.id === id); if (!v) return; v.status = st; save(); render(); }
async function ecvHorarios() {
  const F = ui.ecvF; try { const j = await provPedir('ecv', 'horarios', { data: F.data || today(), tipo: F.tipo }, ECV_ROTAS); const H = j.horarios || [];
    if (!H.length) return alert('Sem horários disponíveis nesta data.'); const e = prompt('Horários livres em ' + fdate(F.data || today()) + ':\n' + H.join('  ') + '\n\nDigite o horário escolhido:', H[0]); if (e) { ui.ecvF.hora = e; ui.ecvF.data ||= today(); render(); } }
  catch (e) { alert(e.message); }
}
async function ecvConsultar(id) {
  const v = ecvList().find(x => x.id === id); if (!v) return;
  try { const j = await provPedir('ecv', 'consultar', { protocolo: v.protocolo }, ECV_ROTAS); if (ECV_ST[j.status]) v.status = j.status; if (j.apontamentos) v.apontamentos = j.apontamentos; if (j.data) v.data = j.data; save(); toast('Situação: ' + v.status); render(); }
  catch (e) { alert(e.message); }
}
async function ecvLaudo(id) {
  const v = ecvList().find(x => x.id === id); if (!v) return;
  try { const j = await provPedir('ecv', 'laudo', { protocolo: v.protocolo }, ECV_ROTAS); const pdf = await ecrvPdf(j); if (!pdf) throw new Error(j.mensagem || 'A ECV não devolveu o laudo.');
    const c = car(v.carro); if (c && !v.laudoAnexado) { const ref = await storeFile(new File([pdf], `Laudo ECV ${v.placa}.pdf`, { type: 'application/pdf' })); c.files.push({ id: uid(), cat: 'Laudo', note: v.tipo + (v.protocolo ? ' • ' + v.protocolo : ''), ...ref }); v.laudoAnexado = true; save(); toast('Laudo anexado na ficha do veículo.'); }
    window.api.openBytes(`Laudo ECV ${v.placa}.pdf`, pdf); render(); }
  catch (e) { alert(e.message); }
}
async function ecvCancelar(id) {
  const v = ecvList().find(x => x.id === id); if (!v || !confirm('Cancelar a vistoria de ' + v.placa + '?')) return;
  if (provNome('ecv') && v.protocolo) { try { await provPedir('ecv', 'cancelar', { protocolo: v.protocolo }, ECV_ROTAS); } catch (e) { return alert(e.message); } }
  v.status = 'Cancelada'; save(); render();
}
async function ecvTestar() { try { const j = await provPedir('ecv', 'status', { teste: true }, ECV_ROTAS); alert('Conexão com a ECV OK.' + (j.mensagem ? '\n\n' + j.mensagem : '')); } catch (e) { alert('Não foi possível conectar à ECV.\n\n' + e.message); } }
function ecvFormato() {
  provFormato('Formato da integração com a ECV', [
    ['status', 'Testar conexão', { teste: true }, { ok: true, mensagem: 'ECV no ar' }],
    ['horarios', 'Horários disponíveis', { data: '2027-01-12', tipo: 'Transferência de propriedade' }, { ok: true, horarios: ['08:00', '09:30', '14:00'] }],
    ['agendar', 'Agendar vistoria', { veiculo: { placa: 'EBR5A86', renavam: '01234567890', chassi: '9BWZZZ377VT004251' }, tipo: 'Transferência de propriedade', data: '2027-01-12', hora: '09:30', proprietario: { nome: 'JOSE VENDEDOR', cpf_cnpj: '52998224725', telefone: '5516999990000' }, observacoes: '' }, { ok: true, protocolo: 'ECV-77881', data: '2027-01-12', hora: '09:30', local: 'Unidade Centro' }],
    ['consultar', 'Situação da vistoria', { protocolo: 'ECV-77881' }, { ok: true, status: 'Aprovada com apontamentos', apontamentos: 'Para-brisa trincado' }],
    ['laudo', 'Baixar laudo', { protocolo: 'ECV-77881' }, { ok: true, pdf_base64: '<laudo em base64>' }],
    ['cancelar', 'Cancelar agendamento', { protocolo: 'ECV-77881' }, { ok: true }]
  ], ECV_ROTAS);
}

/* =================== Pesquisa de Débitos: integração com o banco =================== */
const DEB_ROTAS = { status: '/status', consultar: '/debitos/consultar', pagar: '/debitos/pagamento', comprovante: '/debitos/comprovante' };
const DEB_NOMES = { status: 'Testar conexão', consultar: 'Consultar débitos', pagar: 'Gerar pagamento', comprovante: 'Consultar pagamento / comprovante' };
const debHist = () => (data.settings.debHist ||= []);
function debEscolher(id) { const c = car(id); ui.debF = { placa: c?.plate || '', renavam: c?.parties?.renavam || '', doc: c?.parties?.seller?.doc || '', uf: loja().uf || 'SP', carro: c?.id || null }; ui.debRes = null; render(); }
function vDebApi() {
  const prov = provNome('deb'), F = ui.debF ||= { placa: '', renavam: '', doc: '', uf: loja().uf || 'SP', carro: null }, R = ui.debRes, sel = new Set(ui.debSel || []);
  const itens = R?.debitos || [], total = itens.filter(d => sel.has(d.id)).reduce((a, d) => a + Number(d.valor || 0), 0);
  return `<div class="pm-pg"><div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/debitos.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">Pesquisa de Débitos — integração com o banco</h2><p class="muted" style="margin:0">Consulte IPVA, licenciamento, multas e taxas pela API do banco ou da integradora contratada pela loja, gere o pagamento (Pix ou boleto) e guarde o comprovante na ficha do veículo.</p></div>${tokensSelo('debito')}<span class="dstatus ${prov ? 'on' : ''}">${prov ? '● Banco conectado' : '● Pronto para integração'}</span></div>
    <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-start;flex-wrap:wrap">${can('config') ? `<button class="secondary sm" onclick="provConfig('deb','Banco / integradora de débitos','Cole aqui o endereço da API e a chave fornecidos pelo banco (ex.: Banco Rendimento) ou pela integradora de débitos veiculares que a loja contratar.',DEB_ROTAS,DEB_NOMES)">⚙ ${prov ? 'Configurar banco' : 'Conectar banco'}</button>` : ''}${prov ? '<button class="secondary sm" onclick="debTestar()">Testar conexão</button>' : ''}<button class="secondary sm" onclick="debFormato()">{ } Formato dos dados</button></div></div>
  <div class="panel"><form id="debF" class="ecrv-form ecrv-caixa" onsubmit="event.preventDefault();debConsultar()" oninput="ui.debF={...ui.debF,...Object.fromEntries(new FormData(this))}">
    <div class="ef-row"><label class="ef-placa">Placa<input name="placa" value="${esc(F.placa)}" maxlength="8" style="text-transform:uppercase" onchange="const c=data.cars.find(x=>placaFmt(x.plate)===placaFmt(this.value));if(c)debEscolher(c.id)"></label>${ecrvLupa('debEscolher')}<label>Renavam<input name="renavam" value="${esc(F.renavam)}" inputmode="numeric" maxlength="11"></label><label>CPF/CNPJ do proprietário (opcional)<input name="doc" value="${esc(F.doc)}" onblur="this.value=fmtDoc(this.value)"></label><label style="flex:0 0 80px">UF<input name="uf" value="${esc(F.uf)}" maxlength="2" style="text-transform:uppercase"></label></div>
    <div class="ef-botoes"><button ${prov ? '' : 'disabled title="Conecte o banco primeiro"'}>🔍 Consultar débitos</button><button type="button" class="secondary" onclick="ui.debF=null;ui.debRes=null;ui.debSel=[];render()">Limpar</button></div></form>
  ${R?._erro ? `<div class="msg erro" style="margin-top:12px">${esc(R._erro)}</div>` : ''}
  ${R && !R._erro ? `<div style="margin-top:14px">${itens.length ? table([`<input type="checkbox" ${sel.size === itens.length ? 'checked' : ''} onchange="ui.debSel=this.checked?ui.debRes.debitos.map(d=>d.id):[];render()">`, 'Tipo', 'Descrição', 'Vencimento', 'Valor', 'Situação'], itens.map(d => [`<input type="checkbox" ${sel.has(d.id) ? 'checked' : ''} ${d.pago ? 'disabled' : ''} onchange="const s=new Set(ui.debSel||[]);this.checked?s.add('${esc(d.id)}'):s.delete('${esc(d.id)}');ui.debSel=[...s];render()">`, `<b>${esc(d.tipo || '')}</b>`, esc(d.descricao || ''), d.vencimento ? fdate(d.vencimento) : '—', money(Number(d.valor || 0)), d.pago ? '<span class="tag ok">Pago</span>' : '<span class="tag bad">Em aberto</span>']))
      + `<div class="row" style="margin-top:10px;gap:10px;justify-content:flex-start;flex-wrap:wrap"><b>Selecionado: ${money(total)}</b> <span class="muted">de ${money(itens.filter(d => !d.pago).reduce((a, d) => a + Number(d.valor || 0), 0))} em aberto</span><span class="grow"></span><button ${sel.size ? '' : 'disabled'} onclick="debPagar('pix')">Pagar com Pix</button><button class="secondary" ${sel.size ? '' : 'disabled'} onclick="debPagar('boleto')">Gerar boleto</button>${car(F.carro) ? `<button class="secondary" onclick="debAnotar()">Guardar na ficha do veículo</button>` : ''}</div>` : '<p class="muted">✓ Nenhum débito encontrado para este veículo.</p>'}</div>` : ''}
  ${ui.debPag ? `<div class="panel" style="margin-top:14px;border:2px solid #059669"><h3 style="margin-top:0">Pagamento gerado ${ui.debPag.valor ? '— ' + money(Number(ui.debPag.valor)) : ''}</h3>${ui.debPag.pix ? `<label>Pix copia e cola<textarea rows="3" readonly onclick="this.select()">${esc(ui.debPag.pix)}</textarea></label><button class="sm" onclick="navigator.clipboard.writeText(ui.debPag.pix);toast('Pix copiado.')">Copiar Pix</button>` : ''}${ui.debPag.linha ? `<label>Linha digitável<input readonly value="${esc(ui.debPag.linha)}" onclick="this.select()"></label>` : ''}${ui.debPag.temPdf ? ' <button class="sm secondary" onclick="ecrvAbrirPdf&&ecrvAbrirPdf(\'debitos\')">Abrir boleto (PDF)</button>' : ''}<button class="sm secondary" onclick="debComprovante()">↻ Ver se foi pago / comprovante</button></div>` : ''}</div>
  <div class="panel"><h3 style="margin-top:0">Histórico</h3>${debHist().length ? table(['Data', 'Placa', 'Operação', 'Valor', 'Por'], debHist().slice(0, 100).map(h => [ftime(h.em), `<b>${esc(h.placa || '')}</b>`, esc(h.op), h.valor != null ? money(h.valor) : '—', esc(h.por || '')])) : '<p class="muted" style="margin:0">Nenhuma consulta ainda.</p>'}</div></div>`;
}
function debReg(o) { const H = debHist(); H.unshift({ em: Date.now(), por: me?.nome || '', ...o }); H.length = Math.min(H.length, 1000); save(); }
async function debConsultar(semToken) {   // semToken: atualização automática depois de um pagamento confirmado (não cobra de novo)
  const F = ui.debF; if (!placaFmt(F.placa) && !soDig(F.renavam)) return alert('Informe a placa ou o Renavam.');
  ui.debPag = null; ui.debSel = [];
  // cada consulta ao banco usa 1 token de Pesquisa de Débitos; se a consulta falhar, o token volta
  const consulta = () => provPedir('deb', 'consultar', { veiculo: { placa: placaFmt(F.placa), renavam: soDig(F.renavam), uf: String(F.uf || '').toUpperCase() }, proprietario: { cpf_cnpj: soDig(F.doc) } }, DEB_ROTAS);
  try { const j = semToken ? await consulta() : await comToken('debito', 'deb-' + (placaFmt(F.placa) || soDig(F.renavam)) + '-' + Date.now().toString(36), consulta);
    ui.debRes = { debitos: (j.debitos || []).map((d, i) => ({ ...d, id: String(d.id ?? i) })) }; ui.debSel = ui.debRes.debitos.filter(d => !d.pago).map(d => d.id);
    debReg({ op: 'Consulta (' + ui.debRes.debitos.length + ' débito(s))', placa: placaFmt(F.placa), valor: ui.debRes.debitos.filter(d => !d.pago).reduce((a, d) => a + Number(d.valor || 0), 0) }); }
  catch (e) { ui.debRes = { _erro: e.message }; }
  render();
}
async function debPagar(forma) {
  const F = ui.debF, D = ui.debRes.debitos.filter(d => (ui.debSel || []).includes(d.id)), total = D.reduce((a, d) => a + Number(d.valor || 0), 0);
  if (!confirm(`Gerar ${forma === 'pix' ? 'Pix' : 'boleto'} de ${money(total)} para ${D.length} débito(s) de ${placaFmt(F.placa)}?`)) return;
  try { const j = await provPedir('deb', 'pagar', { forma, veiculo: { placa: placaFmt(F.placa), renavam: soDig(F.renavam), uf: String(F.uf || '').toUpperCase() }, debitos: D.map(d => d.id), valor: total }, DEB_ROTAS);
    const pdf = await ecrvPdf(j).catch(() => null); if (pdf) ECRV_PDFS.debitos = { nome: `Débitos ${placaFmt(F.placa)}.pdf`, bytes: pdf, nota: 'Boleto de débitos ' + placaFmt(F.placa) };
    ui.debPag = { id: j.id || j.pagamento_id || '', pix: j.pix_copia_cola || '', linha: j.linha_digitavel || '', valor: j.valor || total, temPdf: !!pdf };
    debReg({ op: forma === 'pix' ? 'Pix gerado' : 'Boleto gerado', placa: placaFmt(F.placa), valor: total }); }
  catch (e) { alert('Não foi possível gerar o pagamento.\n\n' + e.message); }
  render();
}
async function debComprovante() {
  try { const j = await provPedir('deb', 'comprovante', { pagamento_id: ui.debPag?.id || '' }, DEB_ROTAS);
    if (j.pago) { const pdf = await ecrvPdf(j).catch(() => null); const c = car(ui.debF?.carro);
      if (pdf && c) { const ref = await storeFile(new File([pdf], `Comprovante débitos ${placaFmt(ui.debF.placa)}.pdf`, { type: 'application/pdf' })); c.files.push({ id: uid(), cat: 'Comprovante de pagamento', note: 'Débitos pagos pelo banco', ...ref }); }
      debReg({ op: 'Pagamento confirmado', placa: placaFmt(ui.debF?.placa), valor: Number(j.valor || ui.debPag?.valor || 0) }); alert('Pagamento confirmado pelo banco.' + (pdf && c ? '\nComprovante anexado na ficha do veículo.' : '')); ui.debPag = null; debConsultar(true); }
    else alert('O banco ainda não confirmou o pagamento.' + (j.mensagem ? '\n\n' + j.mensagem : ''));
  } catch (e) { alert(e.message); }
}
function debAnotar() {
  const c = car(ui.debF?.carro), D = ui.debRes?.debitos || []; if (!c) return;
  c.debitosBanco = { em: Date.now(), itens: D.map(d => ({ tipo: d.tipo, descricao: d.descricao, valor: Number(d.valor || 0), vencimento: d.vencimento || '', pago: !!d.pago })) };
  const aberto = D.filter(d => !d.pago).reduce((a, d) => a + Number(d.valor || 0), 0);
  if (aberto > 0 && confirm(`Lançar ${money(aberto)} de débitos em aberto como despesa do veículo ${c.name}?`)) c.expenses.push({ id: uid(), date: today(), desc: 'Débitos (IPVA/licenciamento/multas) — consulta no banco', value: aberto, cat: 'Documentação', sup: '' });
  save(); toast('Débitos guardados na ficha do veículo.');
}
async function debTestar() { try { const j = await provPedir('deb', 'status', { teste: true }, DEB_ROTAS); alert('Conexão com o banco OK.' + (j.mensagem ? '\n\n' + j.mensagem : '')); } catch (e) { alert('Não foi possível conectar ao banco.\n\n' + e.message); } }
function debFormato() {
  provFormato('Formato da integração de débitos', [
    ['status', 'Testar conexão', { teste: true }, { ok: true, mensagem: 'API de débitos no ar' }],
    ['consultar', 'Consultar débitos do veículo', { veiculo: { placa: 'EBR5A86', renavam: '01234567890', uf: 'SP' }, proprietario: { cpf_cnpj: '52998224725' } }, { ok: true, debitos: [{ id: 'IPVA-2027-1', tipo: 'IPVA', descricao: 'IPVA 2027 — cota única', vencimento: '2027-01-15', valor: 2380.5, pago: false }, { id: 'LIC-2027', tipo: 'Licenciamento', descricao: 'Licenciamento 2027', vencimento: '2027-07-31', valor: 160.22, pago: false }, { id: 'MUL-889', tipo: 'Multa', descricao: 'Excesso de velocidade — AIT 889', vencimento: '2027-02-10', valor: 130.16, pago: false }] }],
    ['pagar', 'Gerar pagamento', { forma: 'pix', veiculo: { placa: 'EBR5A86', renavam: '01234567890', uf: 'SP' }, debitos: ['IPVA-2027-1', 'MUL-889'], valor: 2510.66 }, { ok: true, id: 'PG-123', valor: 2510.66, pix_copia_cola: '000201…', linha_digitavel: '', pdf_base64: '<boleto em base64, opcional>' }],
    ['comprovante', 'Ver se foi pago', { pagamento_id: 'PG-123' }, { ok: true, pago: true, valor: 2510.66, pdf_base64: '<comprovante em base64>' }]
  ], DEB_ROTAS);
}
// na Pesquisa de Débitos: só a integração com o banco (4.8.3: o site do banco saiu do sistema)
const _render46d = window.render;
window.render = function () {
  _render46d();
  if (!me || page !== DEB || !liberado(DEB)) return;
  document.body.classList.remove('portalpage');
  document.querySelectorAll('.portalbox').forEach(b => b.classList.remove('on'));
  $('content').innerHTML = bannerLic() + vDebApi();
};
