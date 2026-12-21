/* ============================================================================
   AutoX 4.9 — Integrador de Anúncios (Fase 1: telas + automação, hub simulado)
   O app NUNCA fala com os portais: fala só com o "servidor de anúncios" (hub).
   Sem hub configurado (ou na prévia), as respostas do hub são simuladas.
   ============================================================================ */
const AN_PORTAIS = [
  { k: 'olx', n: 'OLX', vias: ['direto', 'integradora'], direto: 'oauth', cor: '#6e0ad6' },
  { k: 'mercadolivre', n: 'Mercado Livre', vias: ['direto', 'integradora'], direto: 'oauth', cor: '#f5c400', tel2: true },
  { k: 'webmotors', n: 'Webmotors', vias: ['direto', 'integradora'], direto: 'chave', cor: '#e11d48' },
  { k: 'instagram', n: 'Instagram', vias: ['direto'], direto: 'oauth', cor: '#d62976' },
  { k: 'icarros', n: 'iCarros', vias: ['integradora'], cor: '#0ea5e9' },
  { k: 'mobiauto', n: 'Mobiauto', vias: ['integradora'], cor: '#2563eb' },
  { k: 'usadosbr', n: 'UsadosBR', vias: ['integradora'], cor: '#16a34a' },
  { k: 'facebook', n: 'Facebook Marketplace', vias: ['integradora'], cor: '#1877f2' },
];
const AN_ROTAS = { conectar: '/portais/conectar', desconectar: '/portais/desconectar', publicar: '/anuncios/publicar', remover: '/anuncios/remover', situacao: '/anuncios/situacao', leads: '/anuncios/leads' };
const AN_ATIVOS = ['Publicado', 'Em análise', 'Sincronizando'];

/* ---------- configuração ---------- */
function anInt() {
  const S = data.settings, I = (S.anunInt ||= { portais: {}, extras: [], auto: { vendeu: true, salvou: true, desfeita: true, leads: true, minFotos: 6 }, hist: [], siteNoClique: true });
  I.portais ||= {}; I.extras ||= []; I.hist ||= []; I.auto ||= {};
  if (!I.migrado) {   // compatibilidade: portais escolhidos na versão anterior passam a "via integradora"
    I.migrado = 1;
    const antigos = (P_().anun2?.portais || []).filter(k => k !== 'site');
    if (P_().anun?.url) for (const k of antigos) if (anPortal(k)) I.portais[k] ||= { conectado: true, via: anPortal(k).vias.includes('integradora') ? 'integradora' : 'direto', conta: 'Integradora (configuração anterior)', padrao: true, em: Date.now() };
    if (P_().anun2 && !(P_().anun2.portais || []).includes('site')) I.siteNoClique = false;
  }
  return I;
}
const anPortal = k => AN_PORTAIS.find(p => p.k === k) || (data.settings.anunInt?.extras || []).find(p => p.k === k);
const anTodos = () => [...AN_PORTAIS, ...anInt().extras];
const anConectados = () => anTodos().filter(p => anInt().portais[p.k]?.conectado);
const anPadrao = () => anConectados().filter(p => anInt().portais[p.k].padrao !== false).map(p => p.k);
const anNome = k => k === 'site' ? 'Site da loja' : (anPortal(k)?.n || k);
const anHubCfg = () => { const H = P_().anunHub; if (H?.url) return H; const O = P_().anun; return O?.url ? O : null; };
const anSimulado = () => window.api?.previa === true || !!window.__previa || !anHubCfg();
function anHist(tipo, txt, carId) {
  const I = anInt(); I.hist.unshift({ id: uid(), em: Date.now(), tipo, txt, car: carId || null, quem: me?.name || '' });
  if (I.hist.length > 600) I.hist.length = 600;
}

/* ---------- cliente do hub ---------- */
async function anHub(op, corpo) {
  if (anSimulado()) return anHubSim(op, corpo);
  const H = anHubCfg(), L = loja();
  const h = { [H.cabecalho || 'Authorization']: (H.prefixo ?? 'Bearer ') + (H.token || '') };
  const rota = (H.rotas && H.rotas[op]) || AN_ROTAS[op];
  const r = await window.api.httpPost(H.url.replace(/\/+$/, '') + rota, { origem: 'AutoX', versao: (typeof VERSAO !== 'undefined' ? VERSAO : '4.9'), operacao: op, loja: { nome: data.settings.storeName || L.razao || '', cnpj: soDig(L.cnpj || ''), telefone: soTel(L.phone || ''), telefone2: soTel(L.phone2 || '') }, ...corpo }, h);
  let j = null; try { j = JSON.parse(r.text || ''); } catch { }
  if (!r.ok) throw new Error((j && (j.mensagem || j.erro)) || (r.status ? `O servidor de anúncios respondeu com erro (código ${r.status}).` : 'Sem conexão com o servidor de anúncios. Verifique a internet.'));
  if (j && j.ok === false) throw new Error(j.mensagem || 'O servidor de anúncios recusou o pedido.');
  return j || {};
}
/* respostas simuladas (prévia / sem servidor configurado) */
const _anSimEstado = {};
async function anHubSim(op, c) {
  await new Promise(ok => setTimeout(ok, 350 + Math.random() * 900));
  if (op === 'conectar') return { ok: true, conta: c.via === 'integradora' ? 'Integradora da loja (simulação)' : (data.settings.storeName || 'Conta da loja') + ' (simulação)' };
  if (op === 'desconectar' || op === 'remover') return { ok: true };
  if (op === 'publicar') {
    const v = c.veiculo;
    return {
      ok: true, portais: c.portais.map(p => {
        if (!v.preco) return { portal: p, status: 'Erro', mensagem: 'O anúncio precisa de preço.' };
        if (!v.fotos_base64.length) return { portal: p, status: 'Erro', mensagem: 'O portal exige pelo menos 1 foto.' };
        if (p === 'mercadolivre' && !soTel(loja().phone2 || '')) return { portal: p, status: 'Erro', mensagem: 'O Mercado Livre exige um segundo telefone da loja (Portais › Mercado Livre › Ajustar).' };
        const k = v.id + ':' + p, analise = ['webmotors', 'icarros'].includes(p) && !c.atualizacao && !_anSimEstado[k];
        _anSimEstado[k] = analise ? 'analise' : 'ok';
        return { portal: p, status: analise ? 'Em análise' : 'Publicado', url: `https://exemplo.autox/${p}/${v.id}` };
      })
    };
  }
  if (op === 'situacao') return { ok: true, veiculos: c.veiculos.map(v => { const car_ = car(v.id); return { id: v.id, portais: Object.entries(car_?.anuncio?.portais || {}).filter(([k, p]) => k !== 'site' && p.status === 'Em análise').map(([k]) => ({ portal: k, status: 'Publicado', url: `https://exemplo.autox/${k}/${v.id}` })) }; }) };
  if (op === 'leads') {
    const pub = estoqueVenda().filter(x => Object.entries(x.anuncio?.portais || {}).some(([k, p]) => k !== 'site' && p.status === 'Publicado'));
    if (!pub.length || (c.auto && Math.random() > .3)) return { ok: true, cursor: Date.now(), leads: [] };
    const x = pub[Math.floor(Math.random() * pub.length)], ps = Object.entries(x.anuncio.portais).filter(([k, p]) => k !== 'site' && p.status === 'Publicado').map(([k]) => k);
    const nomes = ['Carlos Mendes', 'Juliana Rocha', 'Rafael Lima', 'Patrícia Souza', 'Marcos Vieira', 'Aline Duarte'], msgs = ['Ainda está disponível?', 'Aceita troca?', 'Qual o menor valor à vista?', 'Consigo financiar sem entrada?', 'Posso ver amanhã de manhã?'];
    return { ok: true, cursor: Date.now(), leads: [{ id: 'SIM-' + uid(), portal: ps[Math.floor(Math.random() * ps.length)], nome: nomes[Math.floor(Math.random() * nomes.length)], telefone: '1699' + String(Math.floor(1e7 * Math.random())).padStart(7, '0'), email: '', veiculo_id: x.id, placa: x.plate || '', mensagem: msgs[Math.floor(Math.random() * msgs.length)] }] };
  }
  return { ok: true };
}

/* ---------- veículo ---------- */
function anChecklist(c) {
  const min = +anInt().auto.minFotos || 0, nf = fotosDe(c).length, b = [], w = [];
  if (!(Number(c.price) > 0)) b.push('Sem preço');
  if (!nf) b.push('Sem fotos'); else if (nf < min) w.push(`${nf} de ${min} fotos`);
  if (!c.km) w.push('Sem km'); if (!c.color) w.push('Sem cor');
  return { b, w, ok: !b.length };
}
function anFP(c) { return JSON.stringify([anunTitulo(c), anunDesc(c), Number(c.price) || 0, Number(c.km) || 0, c.color || '', fotosDe(c).map(f => f.fileId)]); }
function anSnap(c) { return { titulo: anunTitulo(c), preco: Number(c.price) || 0, km: Number(c.km) || 0, cor: c.color || '', fotos: fotosDe(c).length, desc: anunDesc(c) }; }
function anMudancas(a, b) {
  if (!a) return 'dados do anúncio';
  const m = [];
  if (a.preco !== b.preco) m.push(`preço ${money(a.preco)} → ${money(b.preco)}`);
  if (a.km !== b.km) m.push(`km ${a.km.toLocaleString('pt-BR')} → ${b.km.toLocaleString('pt-BR')}`);
  if (a.cor !== b.cor) m.push(`cor ${a.cor || '—'} → ${b.cor || '—'}`);
  if (a.fotos !== b.fotos) m.push(`fotos ${a.fotos} → ${b.fotos}`);
  if (a.titulo !== b.titulo) m.push('título');
  if (a.desc !== b.desc) m.push('descrição');
  return m.join(', ') || 'dados do anúncio';
}
const anAtivos = c => Object.entries(c.anuncio?.portais || {}).filter(([k, p]) => k !== 'site' && AN_ATIVOS.includes(p.status)).map(([k]) => k);
const anNoSite = c => !(siteCfg().ocultos || []).includes(c.id) && !!c.anuncio?.siteOn;

/* ---------- publicar / remover ---------- */
let _anFotosCache = new Map();
async function anVeiculoPayload(c) {
  const ids = fotosDe(c).slice(0, 15).map(f => f.fileId), k = c.id + '|' + ids.join(',');
  let fotos = _anFotosCache.get(k);
  if (!fotos) { fotos = []; for (const id of ids) { try { const u = await fotoReduzida(id, 1280, 0.82); if (u) fotos.push(u.split(',')[1]); } catch { } } _anFotosCache.set(k, fotos); if (_anFotosCache.size > 40) _anFotosCache.delete(_anFotosCache.keys().next().value); }
  return { id: c.id, titulo: anunTitulo(c), descricao: anunDesc(c), placa: c.plate || '', renavam: c.parties?.renavam || c.renavam || '', chassi: c.parties?.chassi || c.chassi || '', modelo: c.name, km: Number(c.km) || 0, cor: c.color || '', preco: Number(c.price) || 0, fotos_base64: fotos };
}
/* publica um veículo em vários portais, um pedido por portal (cada um "acende" quando responde) */
async function anEnviar(c, portais, { atualizacao = false, aoResponder } = {}) {
  const a = anuncio(c), veiculo = await anVeiculoPayload(c), res = {};
  for (const k of portais) a.portais[k] = { ...(a.portais[k] || {}), status: 'Sincronizando', msg: '', em: Date.now() };
  await Promise.all(portais.map(async k => {
    let r;
    try { const j = await anHub('publicar', { portais: [k], atualizacao, veiculo }); r = (j.portais || []).find(p => p.portal === k) || { portal: k, status: 'Publicado' }; }
    catch (e) { r = { portal: k, status: 'Erro', mensagem: e.message }; }
    a.portais[k] = { status: r.status || 'Publicado', url: r.url || a.portais[k]?.url || '', msg: r.mensagem || '', em: Date.now() };
    res[k] = a.portais[k]; aoResponder?.(k, a.portais[k]);
  }));
  const ok = portais.filter(k => AN_ATIVOS.includes(res[k].status));
  if (ok.length) { a.fp = anFP(c); a.snap = anSnap(c); a.atualizado = Date.now(); }
  for (const k of portais.filter(k => res[k].status === 'Erro')) anHist('erro', `${c.name}: ${anNome(k)} recusou — ${res[k].msg}`, c.id);
  return res;
}
async function anTirar(c, portais) {
  const a = anuncio(c); if (!portais.length) return true;
  try { await anHub('remover', { veiculo: { id: c.id, placa: c.plate || '' }, portais }); }
  catch (e) { anHist('erro', `${c.name}: não foi possível remover — ${e.message}`, c.id); return false; }
  for (const k of portais) if (a.portais[k]) { a.portais[k].status = 'Removido'; a.portais[k].em = Date.now(); }
  return true;
}
function anSite(c, ligar) {
  const S = siteCfg(), a = anuncio(c);
  S.ocultos = ligar ? (S.ocultos || []).filter(id => id !== c.id) : [...new Set([...(S.ocultos || []), c.id])];
  a.siteOn = !!ligar;
}

/* 1 clique: publica nos portais padrão; com "escolher", abre a escolha de portais */
async function anPublicar1(id) { const c = car(id); if (c) await anPublicarVarios([c.id], null); }
async function anPublicarVarios(ids, portaisEscolhidos) {
  const I = anInt(), C = ids.map(car).filter(Boolean);
  const P = portaisEscolhidos ? portaisEscolhidos.filter(k => k !== 'site') : anPadrao();
  const comSite = portaisEscolhidos ? portaisEscolhidos.includes('site') : I.siteNoClique !== false;
  if (!P.length && !comSite) return alert('Nenhum portal conectado para publicar. Vá na aba "Portais" e conecte pelo menos um.');
  const bloq = C.filter(c => !anChecklist(c).ok);
  const vai = C.filter(c => anChecklist(c).ok);
  if (!vai.length) return alert('Nenhum veículo pronto para anunciar:\n' + bloq.map(c => `• ${c.name}: ${anChecklist(c).b.join(', ')}`).join('\n'));
  /* janela de progresso */
  const linhas = vai.map(c => `<div class="anp-car"><b>${esc(c.name)}</b><div class="anp-ps">${[...P, ...(comSite ? ['site'] : [])].map(k => `<span class="anp-p" id="anp-${c.id}-${k}"><i class="anp-dot"></i>${esc(anNome(k))}</span>`).join('')}</div></div>`).join('');
  modal('📣 Publicando anúncios', `${anSimulado() ? '<p class="an-sim">Modo demonstração: nada é enviado de verdade aos portais.</p>' : ''}<div class="anp">${linhas}</div>${bloq.length ? `<p class="muted" style="font-size:12.5px">Ficaram de fora (sem preço ou sem fotos): ${bloq.map(c => esc(c.name)).join(', ')}</p>` : ''}<p class="muted" id="anpFim" style="font-size:13px">Enviando…</p>`, null, { wide: true });
  const acender = (cid, k, p) => { const el = document.getElementById(`anp-${cid}-${k}`); if (el) { el.className = 'anp-p ' + (p.status === 'Publicado' ? 'ok' : p.status === 'Erro' ? 'erro' : 'pend'); el.title = p.msg || p.status; el.querySelector('.anp-dot').textContent = p.status === 'Publicado' ? '✓' : p.status === 'Erro' ? '!' : '…'; } };
  let ok = 0, erro = 0;
  for (const c of vai) {
    const a = anuncio(c), novo = !anAtivos(c).length;
    if (comSite) { anSite(c, true); a.portais.site = { status: 'Publicado', msg: 'Entra no site na próxima geração', em: Date.now() }; acender(c.id, 'site', a.portais.site); }
    if (P.length) {
      const r = await anEnviar(c, P, { atualizacao: !novo, aoResponder: (k, p) => acender(c.id, k, p) });
      const bons = P.filter(k => AN_ATIVOS.includes(r[k].status)); ok += bons.length; erro += P.length - bons.length;
      if (bons.length) anHist(novo ? 'publicacao' : 'atualizacao', `${c.name}: ${novo ? 'publicado' : 'atualizado'} em ${bons.map(anNome).join(', ')}`, c.id);
    } else anHist('publicacao', `${c.name}: incluído no site da loja`, c.id);
    a.tiradoPorVenda = null;
  }
  save();
  const fim = document.getElementById('anpFim'); if (fim) fim.innerHTML = `<b>Pronto.</b> ${ok} envio(s) com sucesso${erro ? `, <span style="color:#b91c1c">${erro} com erro</span> — passe o mouse no portal em vermelho para ver o motivo` : ''}.${comSite ? ' O site da loja mostra os veículos na próxima vez que você gerar o site.' : ''} <button type="button" class="sm" style="margin-left:8px" onclick="dlg.close();render()">Fechar</button>`;
  render();
}
function anPublicarEscolher(ids) {
  const C = ids.map(car).filter(Boolean); if (!C.length) return alert('Marque os veículos na lista.');
  const cons = anConectados(), I = anInt();
  modal(`Publicar ${C.length} veículo(s)`, `<p class="muted" style="margin-top:0">Escolha em quais portais publicar:</p><div class="an-escolha">${cons.map(p => `<label><input type="checkbox" name="p_${p.k}" ${I.portais[p.k].padrao !== false ? 'checked' : ''}> ${esc(p.n)}</label>`).join('')}<label><input type="checkbox" name="p_site" ${I.siteNoClique !== false ? 'checked' : ''}> Site da loja</label></div>${cons.length ? '' : '<p class="muted">Nenhum portal conectado ainda — só o site da loja está disponível.</p>'}`,
    v => { const ps = Object.keys(v).filter(k => k.startsWith('p_') && v[k]).map(k => k.slice(2)); if (!ps.length) { alert('Escolha pelo menos um portal.'); return false; } setTimeout(() => anPublicarVarios(C.map(c => c.id), ps), 30); }, { ok: '📣 Publicar' });
}
async function anRemoverVarios(ids) {
  const C = ids.map(car).filter(Boolean).filter(c => anAtivos(c).length || anNoSite(c)); if (!C.length) return alert('Nenhum dos veículos marcados está anunciado.');
  if (!confirm(`Tirar ${C.length} veículo(s) de todos os portais?`)) return;
  for (const c of C) { const ps = anAtivos(c); if (await anTirar(c, ps)) { if (anNoSite(c)) { anSite(c, false); if (anuncio(c).portais.site) anuncio(c).portais.site.status = 'Removido'; } anHist('remocao', `${c.name}: removido de ${[...ps.map(anNome), ...(c.anuncio.siteOn === false ? ['site da loja'] : [])].join(', ') || 'site da loja'}`, c.id); } }
  ui.anunSel = []; save(); render(); toast('Anúncios removidos.');
}

/* ---------- automação (envolve o save) ---------- */
let _anAutoT = null, _anAutoTrava = false;
const _saveAn = window.save;
window.save = function () { const r = _saveAn.apply(this, arguments); if (!_anAutoTrava && typeof booted !== 'undefined' && booted && liberado(ANUN)) { clearTimeout(_anAutoT); _anAutoT = setTimeout(anAuto, 700); } return r; };
async function anAuto() {
  if (_anAutoTrava || !data?.cars) return; const I = anInt(), A = I.auto; _anAutoTrava = true;
  let mexeu = false;
  try {
    for (const c of data.cars) {
      const a = c.anuncio; if (!a) continue;
      const ativos = anAtivos(c), vendido = !!saleOf(c) || c.status === 'Vendido';
      if (vendido && A.vendeu !== false && (ativos.length || anNoSite(c))) {
        if (await anTirar(c, ativos)) {
          a.tiradoPorVenda = [...ativos, ...(anNoSite(c) ? ['site'] : [])];
          if (anNoSite(c)) { anSite(c, false); a.siteOn = false; if (a.portais.site) a.portais.site.status = 'Removido'; }
          anHist('venda', `${c.name}: vendido — saiu de ${a.tiradoPorVenda.map(anNome).join(', ')}`, c.id); toast(`🚗 Vendido: ${c.name} saiu de ${a.tiradoPorVenda.length} portal(is)`); mexeu = true;
        }
      } else if (!vendido && a.tiradoPorVenda?.length && A.desfeita !== false) {
        const volta = a.tiradoPorVenda.filter(k => k === 'site' || anInt().portais[k]?.conectado), ps = volta.filter(k => k !== 'site');
        if (volta.includes('site')) { anSite(c, true); a.portais.site = { status: 'Publicado', msg: 'Entra no site na próxima geração', em: Date.now() }; }
        if (ps.length) await anEnviar(c, ps, { atualizacao: true });
        a.tiradoPorVenda = null; anHist('publicacao', `${c.name}: venda desfeita — voltou para ${volta.map(anNome).join(', ') || 'nenhum portal'}`, c.id); toast(`↺ ${c.name} voltou a ser anunciado`); mexeu = true;
      } else if (!vendido && ativos.length && A.salvou !== false && a.fp && anFP(c) !== a.fp) {
        const antes = a.snap, depois = anSnap(c);
        const r = await anEnviar(c, ativos, { atualizacao: true });
        const bons = ativos.filter(k => AN_ATIVOS.includes(r[k].status)), mud = anMudancas(antes, depois);
        if (bons.length) { anHist('atualizacao', `${c.name}: ${mud} — sincronizado em ${bons.map(anNome).join(', ')}`, c.id); toast(`↻ ${c.name}: ${mud.split(',')[0]} sincronizado em ${bons.length} portal(is)`); }
        mexeu = true;
      }
    }
    if (mexeu) { _saveAn(); if (page === ANUN) render(); }
  } catch (e) { console.error('Automação de anúncios:', e); }
  finally { _anAutoTrava = false; }
}

/* ---------- leads e situação ---------- */
async function anBuscarLeads(auto = false) {
  const I = anInt();
  try {
    const j = await anHub('leads', { desde: I.leadsDesde || 0, auto }); let n = 0;
    for (const x of j.leads || []) {
      if (x.id && data.leads.some(l => l.ext === x.id)) continue;
      const c = car(x.veiculo_id) || data.cars.find(k => k.plate && k.plate === x.placa);
      const nome = anNome(x.portal), orig = ORIGENS.find(o => o.toLowerCase().startsWith(String(nome).toLowerCase().split(' ')[0])) || (x.portal === 'instagram' || x.portal === 'facebook' ? 'Facebook / Instagram' : 'Outro');
      const l = leadNovo({ nome: x.nome || 'Contato do portal', tel: soTel(x.telefone), email: x.email || '', origem: orig, carro: c?.id || null, obs: x.mensagem || '', ext: x.id || '' });
      l.portal = x.portal; if (x.mensagem) l.msgs.push({ id: uid(), de: 'cliente', txt: x.mensagem, em: Date.now() });
      leadHist(l, 'Lead do portal ' + nome); anHist('lead', `Novo contato de ${x.nome || 'cliente'} pelo ${nome}${c ? ' — ' + c.name : ''}`, c?.id); n++;
    }
    if (j.cursor != null) I.leadsDesde = j.cursor;
    if (n || !auto) { save(); if (n) toast(`📩 ${n} contato(s) novo(s) dos portais no CRM`); else toast('Nenhum contato novo nos portais.'); if (page === ANUN || page === CRM) render(); }
  } catch (e) { if (!auto) alert(e.message); }
}
async function anSituacao(auto = false) {
  const C = estoqueVenda().filter(c => anAtivos(c).length); if (!C.length) { if (!auto) toast('Nenhum veículo anunciado.'); return; }
  try {
    const j = await anHub('situacao', { veiculos: C.map(c => ({ id: c.id, placa: c.plate || '' })) }); let n = 0;
    for (const v of j.veiculos || []) { const c = car(v.id) || data.cars.find(x => x.plate && x.plate === v.placa); if (!c) continue; for (const p of v.portais || []) { const o = anuncio(c).portais[p.portal]; if (!o || o.status !== p.status) n++; anuncio(c).portais[p.portal] = { ...(o || {}), status: p.status, url: p.url || o?.url || '', msg: p.mensagem || '', em: Date.now() }; } }
    if (n || !auto) { save(); if (page === ANUN) render(); if (!auto) toast('Situação dos anúncios atualizada.'); }
  } catch (e) { if (!auto) alert(e.message); }
}
setInterval(() => {
  try { if (!booted || !data || !liberado(ANUN)) return; const A = anInt().auto; if (A.leads !== false) anBuscarLeads(true); anSituacao(true); } catch { }
}, 10 * 60 * 1000);

/* ---------- conexão dos portais ---------- */
function anConectar(k) {
  const p = anPortal(k), I = anInt(), st = I.portais[k] || {}, via0 = st.via || p.vias[0];
  const opc = p.vias.map(v => `<label class="an-via"><input type="radio" name="via" value="${v}" ${v === via0 ? 'checked' : ''} onchange="anViaTroca(this.value)"> <span><b>${v === 'direto' ? 'Direto com a conta da loja' : 'Pela integradora'}</b><small>${v === 'direto' ? (p.direto === 'chave' ? 'Informe o código do anunciante e a chave de API do Cockpit Webmotors.' : `Você entra na conta da loja no site do ${esc(p.n)} e autoriza o AutoX. A senha fica só no portal.`) : 'Os anúncios passam pela integradora que a loja já contrata.'}</small></span></label>`).join('');
  modal(`${st.conectado ? 'Ajustar' : 'Conectar'} ${esc(p.n)}`, `${anSimulado() ? '<p class="an-sim">Modo demonstração: a conexão é simulada.</p>' : ''}
    <div class="an-vias">${opc}</div>
    <div id="anViaDireto" style="display:${via0 === 'direto' ? '' : 'none'}">${p.direto === 'chave' ? `<div class="an-2"><label>Código do anunciante<input name="codigo" autocomplete="off"></label><label>Chave de API<input name="chave" type="password" autocomplete="off"></label></div>` : ''}</div>
    <div id="anViaInteg" style="display:${via0 === 'integradora' ? '' : 'none'}"><div class="an-2"><label>Endereço da integradora<input name="iurl" placeholder="https://…" autocomplete="off"></label><label>Chave da integradora<input name="ichave" type="password" autocomplete="off"></label></div></div>
    ${p.tel2 ? `<label>Segundo telefone da loja <small class="muted">(o Mercado Livre exige para concessionárias)</small><input name="tel2" value="${esc(loja().phone2 || '')}" placeholder="(16) 99999-9999"></label>` : ''}
    <label class="an-chk"><input type="checkbox" name="padrao" ${st.padrao !== false ? 'checked' : ''}> Incluir no <b>Publicar com 1 clique</b></label>
    <p class="muted" style="font-size:12px">${st.conectado ? `Conectado${st.conta ? ' como <b>' + esc(st.conta) + '</b>' : ''} desde ${new Date(st.em || Date.now()).toLocaleDateString('pt-BR')}. ` : ''}Senhas, códigos e chaves vão direto para o servidor de anúncios do AutoX e não ficam guardados neste computador.</p>
    ${st.conectado ? `<button type="button" class="secondary sm" style="color:#b91c1c" onclick="anDesconectar('${k}')">Desconectar ${esc(p.n)}</button>` : ''}`,
    (v, form) => { anSalvarConexao(k, v, form); return false; }, { ok: st.conectado ? 'Salvar' : 'Conectar' });
}
function anViaTroca(v) { $('anViaDireto').style.display = v === 'direto' ? '' : 'none'; $('anViaInteg').style.display = v === 'integradora' ? '' : 'none'; }
async function anSalvarConexao(k, v, form) {
  const p = anPortal(k), I = anInt(), st = I.portais[k] || {}, via = v.via || p.vias[0];
  if (p.tel2 && v.tel2 !== undefined) loja().phone2 = v.tel2.trim();
  const precisa = !st.conectado || st.via !== via || (via === 'direto' && p.direto === 'chave' && (v.codigo || v.chave)) || (via === 'integradora' && (v.iurl || v.ichave));
  if (!precisa) { I.portais[k] = { ...st, padrao: !!v.padrao }; save(); dlg.close(); render(); return; }
  let credenciais;
  if (via === 'direto' && p.direto === 'chave') { if (!v.codigo?.trim() || !v.chave?.trim()) return alert('Informe o código do anunciante e a chave de API.'); credenciais = { codigo_anunciante: v.codigo.trim(), chave_api: v.chave.trim() }; }
  if (via === 'integradora') { if (!v.iurl?.trim() || !v.ichave?.trim()) return alert('Informe o endereço e a chave da integradora.'); credenciais = { endereco: v.iurl.trim(), chave: v.ichave.trim() }; }
  const bt = form.querySelector('button:not([type=button])'); if (bt) { bt.disabled = true; bt.textContent = 'Conectando…'; }
  try {
    const j = await anHub('conectar', { portal: k, via, ...(credenciais ? { credenciais } : {}) });
    if (j.auth_url) { window.open(j.auth_url, '_blank'); alert(`Abrimos o site do ${p.n} no navegador.\nEntre com a conta da loja e autorize o AutoX. Depois volte aqui — a conexão aparece em alguns segundos.`); }
    I.portais[k] = { conectado: !j.auth_url || !!j.conta, aguardando: !!j.auth_url && !j.conta, via, conta: j.conta || '', padrao: !!v.padrao, em: Date.now() };
    anHist('conexao', `${p.n} ${j.auth_url && !j.conta ? 'aguardando autorização' : 'conectado'} (${via === 'direto' ? 'direto' : 'pela integradora'})${j.conta ? ' — ' + j.conta : ''}`);
    save(); dlg.close(); render(); toast(`${p.n} conectado.`);
  } catch (e) { alert(e.message); if (bt) { bt.disabled = false; bt.textContent = 'Conectar'; } }
}
async function anDesconectar(k) {
  const p = anPortal(k); if (!confirm(`Desconectar ${p.n}? Os anúncios que estão lá continuam no ar até você removê-los.`)) return;
  try { await anHub('desconectar', { portal: k }); } catch (e) { if (!confirm(e.message + '\n\nDesconectar só neste sistema mesmo assim?')) return; }
  delete anInt().portais[k]; anHist('conexao', `${p.n} desconectado`); save(); dlg.close(); render();
}
function anMaisPortal() {
  modal('Adicionar portal (via integradora)', `<p class="muted" style="margin-top:0">Para portais que ainda não têm conexão direta. A integradora contratada pela loja publica nele.</p><label>Nome do portal<input name="n" required placeholder="Ex.: Kavak, Autoline, Chaves na Mão"></label>`, v => {
    const n = v.n.trim(); if (!n) return false; const k = 'x_' + n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (anPortal(k)) { alert('Esse portal já está na lista.'); return false; }
    anInt().extras.push({ k, n, vias: ['integradora'], cor: '#64748b', extra: true }); setTimeout(() => anConectar(k), 50);
  });
}
function anTirarExtra(k) { if (!confirm('Tirar este portal da lista?')) return; const I = anInt(); I.extras = I.extras.filter(p => p.k !== k); delete I.portais[k]; save(); render(); }
function anServidor() {
  const H = P_().anunHub || {};
  modal('Servidor de anúncios', `<p class="muted" style="margin-top:0">Endereço e chave do servidor de anúncios do AutoX. É ele que conversa com os portais — este computador nunca fala direto com eles.</p>
    <label>Endereço<input name="url" value="${esc(H.url || '')}" placeholder="https://….supabase.co/functions/v1/ax-anuncios"></label><label>Chave da loja<input name="token" type="password" value="${esc(H.token || '')}" autocomplete="off"></label>
    <p class="muted" style="font-size:12px">Deixe em branco para usar o <b>modo demonstração</b> (nada é enviado aos portais).</p>`, v => {
    const url = v.url.trim(); if (url && !/^https:\/\//i.test(url)) { alert('O endereço precisa começar com https://'); return false; }
    if (url) P_().anunHub = { url, token: v.token.trim() }; else delete P_().anunHub; toast(url ? 'Servidor de anúncios salvo.' : 'Modo demonstração ligado.');
  });
}

/* ---------- tela ---------- */
function anChip(c, k) {
  const p = c.anuncio?.portais?.[k], s = p?.status;
  const cls = !p || s === 'Removido' ? '' : s === 'Publicado' ? 'ok' : s === 'Erro' ? 'erro' : 'pend';
  const tip = !p ? 'Não anunciado' : `${s}${p.msg ? ' — ' + p.msg : ''}${p.em ? ' • ' + new Date(p.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''}`;
  const lbl = esc(anNome(k).replace(' Marketplace', '').replace('Site da loja', 'Site'));
  return p?.url && s === 'Publicado' && !/exemplo\.autox/.test(p.url) ? `<a class="an-chip ${cls}" href="${esc(p.url)}" target="_blank" title="${esc(tip)}">${lbl}</a>` : `<span class="an-chip ${cls}" title="${esc(tip)}">${lbl}</span>`;
}
function vAnun() {
  const I = anInt(), tab = ui.anTab || 'estoque', C = estoqueVenda(), cons = anConectados();
  const noAr = C.filter(c => anAtivos(c).length || anNoSite(c)).length, pend = C.filter(c => !anChecklist(c).ok || Object.values(c.anuncio?.portais || {}).some(p => p.status === 'Erro')).length;
  const leadsP = (data.leads || []).filter(l => l.portal || /^(OLX|Webmotors|iCarros|Mercado Livre|Facebook \/ Instagram)$/.test(l.origem)).length;
  const vendidos = data.cars.filter(c => (saleOf(c) || c.status === 'Vendido') && anAtivos(c).length);
  const tabs = [['estoque', '🚗 Estoque'], ['portais', '🔌 Portais'], ['auto', '⚙️ Automação'], ['hist', '🕘 Histórico']];
  const corpo = { estoque: anTabEstoque, portais: anTabPortais, auto: anTabAuto, hist: anTabHist }[tab]();
  return `<div class="pm-pg an-pg"><div class="panel dhead"><div class="row" style="align-items:flex-start;gap:14px"><img class="ecrv-ico" src="img/mod/anuncios.jpg" alt=""><div style="flex:1"><h2 style="margin:0 0 4px">Integrador de anúncios</h2><p class="muted" style="margin:0">Conecte cada portal uma vez e publique o estoque em todos com 1 clique. Vendeu, sai de todos; mudou a ficha, os portais são atualizados.</p></div>
    <div class="an-srv ${anSimulado() ? 'sim' : 'on'}">${anSimulado() ? '● Modo demonstração' : '● Servidor conectado'}${can('config') ? ' <button class="secondary sm" onclick="anServidor()">Servidor</button>' : ''}</div></div></div>
  ${anSimulado() && !window.__previa ? '<div class="an-sim" style="margin:0 0 12px">O servidor de anúncios ainda não foi configurado: tudo funciona em <b>modo demonstração</b> e nada é enviado aos portais.</div>' : ''}
  <div class="pm-kpis"><div class="kpi"><small>Veículos no ar</small><b>${noAr}<span class="an-de"> / ${C.length}</span></b><i>do estoque à venda</i></div><div class="kpi"><small>Portais conectados</small><b>${cons.length}</b><i>${cons.map(p => esc(p.n)).join(', ') || 'nenhum ainda'}</i></div><div class="kpi ${pend ? 'alerta' : ''}"><small>Com pendência</small><b>${pend}</b><i>sem preço, sem foto ou com erro</i></div><div class="kpi"><small>Contatos dos portais</small><b>${leadsP}</b><i>no CRM</i></div></div>
  ${vendidos.length ? `<div class="promalert"><span>⚠ <b>${vendidos.length}</b> veículo(s) vendido(s) ainda no ar: ${vendidos.map(c => esc(c.name)).join(', ')}</span><button class="sm" onclick="anRemoverVarios([${vendidos.map(c => c.id).join(',')}])">Tirar dos portais</button></div>` : ''}
  <div class="an-tabs">${tabs.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" onclick="ui.anTab='${k}';render()">${n}</button>`).join('')}</div>
  ${corpo}</div>`;
}
function anTabEstoque() {
  const I = anInt(), f = ui.anFiltro || 'todos', sel = new Set(ui.anunSel || []), cons = anConectados();
  const colunas = [...cons.map(p => p.k), 'site'];
  let C = estoqueVenda();
  const conta = { todos: C.length, noar: C.filter(c => anAtivos(c).length || anNoSite(c)).length, nao: C.filter(c => !anAtivos(c).length && !anNoSite(c)).length, pend: C.filter(c => !anChecklist(c).ok || Object.values(c.anuncio?.portais || {}).some(p => p.status === 'Erro')).length };
  if (f === 'noar') C = C.filter(c => anAtivos(c).length || anNoSite(c)); else if (f === 'nao') C = C.filter(c => !anAtivos(c).length && !anNoSite(c)); else if (f === 'pend') C = C.filter(c => !anChecklist(c).ok || Object.values(c.anuncio?.portais || {}).some(p => p.status === 'Erro'));
  const filtros = [['todos', 'Todos'], ['noar', 'No ar'], ['nao', 'Não anunciados'], ['pend', 'Com pendência']];
  const linhas = C.map(c => {
    const ck = anChecklist(c), fot = fotosDe(c)[0];
    const lista = ck.ok && !ck.w.length ? '<span class="an-ok">✓ Pronto</span>' : [...ck.b.map(t => `<span class="an-bl">⛔ ${t}</span>`), ...ck.w.map(t => `<span class="an-av">⚠ ${t}</span>`)].join('');
    return `<tr class="${sel.has(c.id) ? 'sel' : ''}"><td><input type="checkbox" ${sel.has(c.id) ? 'checked' : ''} onchange="const s=new Set(ui.anunSel||[]);this.checked?s.add(${c.id}):s.delete(${c.id});ui.anunSel=[...s];render()"></td>
      <td><div class="an-mini">${fot ? `<img data-fid="${fot.fileId}" alt="">` : '<span>sem foto</span>'}</div></td>
      <td><b>${esc(anunTitulo(c))}</b><br>${c.plate ? `<span class="an-placa">${esc(c.plate)}</span>` : '<small class="muted">sem placa</small>'}</td>
      <td style="white-space:nowrap">${c.price ? money(c.price) : '<span class="muted">—</span>'}</td>
      <td><div class="an-ck">${lista}</div></td>
      <td><div class="an-chips">${colunas.map(k => anChip(c, k)).join('')}</div></td>
      <td style="white-space:nowrap;text-align:right"><button class="sm" ${ck.ok ? '' : `disabled title="${esc(ck.b.join(', '))}"`} onclick="anPublicar1(${c.id})">📣 Publicar</button> <button class="secondary sm" title="Título e descrição do anúncio" onclick="anunEditar(${c.id})">✎</button> ${anAtivos(c).length || anNoSite(c) ? `<button class="secondary sm" title="Tirar de todos os portais" onclick="anRemoverVarios([${c.id}])">🗑</button>` : ''}</td></tr>`;
  }).join('');
  setTimeout(() => { try { loadThumbs(); } catch { } }, 0);
  return `<div class="panel"><div class="row an-bar"><div class="an-filtros">${filtros.map(([k, n]) => `<button class="${f === k ? 'on' : ''}" onclick="ui.anFiltro='${k}';render()">${n} <i>${conta[k]}</i></button>`).join('')}</div><span class="grow"></span>
    ${sel.size ? `<span class="muted" style="font-size:13px">${sel.size} marcado(s)</span><button class="sm" onclick="anPublicarEscolher([...(ui.anunSel||[])])">📣 Publicar marcados…</button><button class="secondary sm" onclick="anRemoverVarios([...(ui.anunSel||[])])">🗑 Remover marcados</button>` : `<button class="secondary sm" onclick="anSituacao()">↻ Atualizar situação</button>`}</div>
    ${!cons.length ? `<div class="an-vazio">Nenhum portal conectado ainda. <button class="sm" onclick="ui.anTab='portais';render()">Conectar portais</button> — enquanto isso, o botão Publicar coloca os veículos no site da loja.</div>` : ''}
    ${C.length ? `<div class="tablewrap"><table class="an-tab"><thead><tr><th><input type="checkbox" ${sel.size && C.every(c => sel.has(c.id)) ? 'checked' : ''} onchange="ui.anunSel=this.checked?[${C.map(c => c.id).join(',')}]:[];render()"></th><th></th><th>Veículo</th><th>Preço</th><th>Pronto para anunciar?</th><th>Portais</th><th></th></tr></thead><tbody>${linhas}</tbody></table></div>` : '<p class="muted">Nenhum veículo neste filtro.</p>'}
    <p class="muted" style="font-size:12px;margin:10px 0 0">📣 <b>Publicar</b> envia para os portais marcados como "1 clique" (${[...anPadrao().map(anNome), ...(I.siteNoClique !== false ? ['Site da loja'] : [])].join(', ') || 'nenhum'}). Verde: no ar • amarelo: em análise ou sincronizando • vermelho: erro (passe o mouse para ver o motivo).</p></div>`;
}
function anTabPortais() {
  const I = anInt();
  const card = p => {
    const st = I.portais[p.k] || {}, on = st.conectado, ag = st.aguardando;
    const nAr = estoqueVenda().filter(c => AN_ATIVOS.includes(c.anuncio?.portais?.[p.k]?.status)).length;
    return `<div class="an-pcard ${on ? 'on' : ''}"><div class="an-plogo" style="--pc:${p.cor || '#64748b'}">${esc(p.n.split(' ').map(w => w[0]).join('').slice(0, 2))}</div><div class="an-pinfo"><b>${esc(p.n)}</b>
      <span class="an-pst ${on ? 'ok' : ag ? 'pend' : ''}">${on ? '● Conectado' : ag ? '● Aguardando autorização' : '○ Não conectado'}</span>
      <small>${on ? `${st.via === 'integradora' ? 'Pela integradora' : 'Direto'}${st.conta ? ' • ' + esc(st.conta) : ''}${st.padrao !== false ? ' • no 1 clique' : ''} • ${nAr} no ar` : p.vias.map(v => v === 'direto' ? 'conexão direta' : 'via integradora').join(' ou ')}</small></div>
      <div class="an-pact">${can('config') ? `<button class="${on ? 'secondary ' : ''}sm" onclick="anConectar('${p.k}')">${on ? 'Ajustar' : 'Conectar'}</button>${p.extra && !on ? `<button class="secondary sm" title="Tirar da lista" onclick="anTirarExtra('${p.k}')">×</button>` : ''}` : ''}</div></div>`;
  };
  const S = siteCfg();
  return `<div class="an-pgrid">${AN_PORTAIS.map(card).join('')}${I.extras.map(card).join('')}
    <div class="an-pcard on"><div class="an-plogo" style="--pc:var(--ax);color:var(--ax-txt)">🌐</div><div class="an-pinfo"><b>Site da loja</b><span class="an-pst ok">● Interno do AutoX</span><small>${estoqueVenda().filter(anNoSite).length} no site${S.geradoEm ? ' • gerado em ' + new Date(S.geradoEm).toLocaleDateString('pt-BR') : ''}</small></div>
      <div class="an-pact"><label class="an-chk" style="margin:0"><input type="checkbox" ${I.siteNoClique !== false ? 'checked' : ''} onchange="anInt().siteNoClique=this.checked;save();render()"> no 1 clique</label><button class="secondary sm" onclick="go(SITE)">Abrir</button></div></div>
    ${can('config') ? `<button class="an-pcard an-mais" onclick="anMaisPortal()"><span>＋</span><b>Mais portais</b><small>via integradora</small></button>` : ''}</div>
    <p class="muted" style="font-size:12.5px;margin-top:12px">OLX, Mercado Livre, Webmotors e Instagram conectam direto com a conta da loja. iCarros, Mobiauto, UsadosBR e Facebook Marketplace passam pela integradora da loja até a conexão direta ser liberada.</p>`;
}
function anTabAuto() {
  const A = anInt().auto, pode = can('config');
  const sw = (k, t, d) => `<label class="an-sw"><input type="checkbox" ${A[k] !== false ? 'checked' : ''} ${pode ? '' : 'disabled'} onchange="anInt().auto.${k}=this.checked;save();render()"><i></i><span><b>${t}</b><small>${d}</small></span></label>`;
  return `<div class="panel"><h3 style="margin-top:0">Automação</h3><div class="an-sws">
    ${sw('vendeu', 'Vendeu → tirar de todos os portais', 'Ao registrar a venda, o veículo sai de todos os portais e do site.')}
    ${sw('salvou', 'Salvou a ficha → atualizar os portais', 'Mudou preço, fotos, km, cor, título ou descrição: os portais onde ele está recebem a atualização.')}
    ${sw('desfeita', 'Venda desfeita → voltar a anunciar', 'Se a venda for excluída, o veículo volta para os mesmos portais em que estava.')}
    ${sw('leads', 'Trazer os contatos dos portais para o CRM', 'A cada 10 minutos, os interessados que chamaram nos portais entram no CRM, já ligados ao veículo.')}</div>
    <label class="an-min">Mínimo de fotos recomendado <input type="number" min="0" max="30" value="${+A.minFotos || 0}" ${pode ? '' : 'disabled'} onchange="anInt().auto.minFotos=Math.max(0,Math.min(30,+this.value||0));save();render()"><small class="muted">Menos fotos que isso aparece como aviso (sem foto nenhuma não publica).</small></label>
    <div class="row" style="justify-content:flex-start;gap:8px;margin-top:14px"><button class="secondary sm" onclick="anBuscarLeads()">📩 Buscar contatos agora</button><button class="secondary sm" onclick="anSituacao()">↻ Atualizar situação agora</button></div></div>`;
}
function anTabHist() {
  const I = anInt(), f = ui.anHistF || '', ic = { publicacao: '📣', atualizacao: '↻', remocao: '🗑', venda: '🚗', conexao: '🔌', lead: '📩', erro: '⛔' };
  const H = I.hist.filter(h => !f || h.tipo === f).slice(0, 300);
  const tipos = [['', 'Tudo'], ['publicacao', 'Publicações'], ['atualizacao', 'Atualizações'], ['remocao', 'Remoções'], ['venda', 'Vendas'], ['conexao', 'Conexões'], ['lead', 'Contatos'], ['erro', 'Erros']];
  return `<div class="panel"><div class="row an-bar"><div class="an-filtros">${tipos.map(([k, n]) => `<button class="${f === k ? 'on' : ''}" onclick="ui.anHistF='${k}';render()">${n}</button>`).join('')}</div><span class="grow"></span>${can('config') && I.hist.length ? '<button class="secondary sm" onclick="if(confirm(\'Apagar todo o histórico de anúncios?\')){anInt().hist=[];save();render()}">Limpar</button>' : ''}</div>
    ${H.length ? `<div class="an-hist">${H.map(h => `<div class="an-h ${h.tipo}"><span class="an-hi">${ic[h.tipo] || '•'}</span><div><b>${esc(h.txt)}</b><small>${new Date(h.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}${h.quem ? ' • ' + esc(h.quem) : ''}</small></div></div>`).join('')}</div>` : '<p class="muted">Nada registrado ainda.</p>'}</div>`;
}

(function () {
  const st = document.createElement('style');
  st.textContent = `.an-srv{font-size:12.5px;font-weight:700;display:flex;align-items:center;gap:8px;white-space:nowrap}.an-srv.sim{color:#b45309}.an-srv.on{color:#15803d}
.an-sim{background:#fef3c7;color:#92400e;border:1px solid #fde68a;border-radius:10px;padding:8px 12px;font-size:13px}
body.dark .an-sim{background:#3a2a06;color:#fcd34d;border-color:#5b4208}
.an-de{font-size:14px;color:var(--muted);font-weight:600}
.an-tabs{display:flex;gap:6px;margin:4px 0 12px;flex-wrap:wrap}.an-tabs button{background:var(--panel)!important;color:inherit!important;border:1.5px solid var(--line)!important;border-radius:999px!important;padding:8px 16px;font-weight:700}
.an-tabs button:hover{border-color:var(--ax)!important}.an-tabs button.on,.an-tabs button.on:hover{background:var(--ax)!important;color:var(--ax-txt)!important;border-color:var(--ax)!important}
.an-bar{gap:8px;flex-wrap:wrap;margin-bottom:10px}.an-filtros{display:flex;gap:6px;flex-wrap:wrap}.an-filtros button{background:transparent!important;color:inherit!important;border:1px solid var(--line)!important;border-radius:8px!important;padding:5px 11px;font-size:13px;font-weight:600;min-height:0}
.an-filtros button i{font-style:normal;color:var(--muted);margin-left:3px}.an-filtros button.on{border-color:var(--ax)!important;box-shadow:inset 0 -2px 0 var(--ax)}
.an-tab td{vertical-align:middle}.an-tab tr.sel td{background:color-mix(in srgb,var(--ax) 9%,transparent)}
.an-mini{width:74px;height:52px;border-radius:8px;overflow:hidden;background:var(--soft);display:grid;place-items:center}.an-mini img{width:100%;height:100%;object-fit:cover}.an-mini span{font-size:10.5px;color:var(--muted)}
.an-ck{display:flex;flex-wrap:wrap;gap:4px;max-width:230px}.an-ck span{font-size:11.5px;font-weight:700;border-radius:6px;padding:2px 7px;white-space:nowrap}
.an-ok{background:#dcfce7;color:#166534}.an-bl{background:#fee2e2;color:#b91c1c}.an-av{background:#fef3c7;color:#92400e}
.an-chips{display:flex;flex-wrap:wrap;gap:3px;max-width:300px}a.an-chip{text-decoration:none}
body.dark .an-ok,body.dark .an-chip.ok{background:#14532d;color:#bbf7d0}body.dark .an-bl,body.dark .an-chip.erro{background:#5b1414;color:#fecaca}body.dark .an-av,body.dark .an-chip.pend{background:#4a3507;color:#fde68a}body.dark .an-chip{background:#25282d;color:#8b93a1}
.an-vazio{background:var(--soft);border-radius:10px;padding:10px 12px;font-size:13.5px;margin-bottom:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.anp{display:flex;flex-direction:column;gap:10px;margin:6px 0 10px}.anp-car{border:1px solid var(--line);border-radius:12px;padding:10px 12px}.anp-ps{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.anp-p{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:4px 10px 4px 5px;font-size:12.5px;font-weight:700;color:var(--muted);transition:all .25s}
.anp-dot{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11px;background:var(--soft);border:2px solid var(--line);border-top-color:var(--ax);animation:anGira .8s linear infinite}
.anp-p.ok{border-color:#22c55e;color:#15803d;background:#f0fdf4}.anp-p.ok .anp-dot{animation:none;background:#22c55e;border-color:#22c55e;color:#fff}
.anp-p.pend{border-color:#f59e0b;color:#92400e;background:#fffbeb}.anp-p.pend .anp-dot{animation:none;background:#f59e0b;border-color:#f59e0b;color:#fff}
.anp-p.erro{border-color:#ef4444;color:#b91c1c;background:#fef2f2}.anp-p.erro .anp-dot{animation:none;background:#ef4444;border-color:#ef4444;color:#fff}
body.dark .anp-p.ok{background:#052e16}body.dark .anp-p.pend{background:#2d1f04}body.dark .anp-p.erro{background:#2d0a0a}
@keyframes anGira{to{transform:rotate(360deg)}}
.an-pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.an-pcard{display:flex;align-items:center;gap:12px;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.an-pcard.on{border-color:color-mix(in srgb,var(--ax) 60%,var(--line))}
.an-plogo{width:44px;height:44px;border-radius:12px;background:var(--pc);color:#fff;display:grid;place-items:center;font:800 15px Montserrat,sans-serif;flex-shrink:0}
.an-pinfo{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.an-pinfo small{color:var(--muted);font-size:12px}.an-pst{font-size:12px;font-weight:700;color:var(--muted)}.an-pst.ok{color:#15803d}.an-pst.pend{color:#b45309}
.an-pact{display:flex;gap:6px;align-items:center}
.an-mais{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:1.5px dashed var(--line);border-radius:14px;padding:12px;min-height:70px;color:var(--muted)}.an-mais:hover{border-color:var(--ax);color:inherit}.an-mais span{font-size:22px;line-height:1}
.an-vias{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}.an-via{display:flex;gap:10px;align-items:flex-start;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;margin:0}
.an-via:has(input:checked){border-color:var(--ax);background:color-mix(in srgb,var(--ax) 8%,transparent)}.an-via input{width:auto;margin-top:3px}.an-via span{display:flex;flex-direction:column}.an-via small{color:var(--muted);font-weight:400}
.an-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.an-chk{display:flex!important;align-items:center;gap:8px;font-weight:500}.an-chk input{width:auto;margin:0}
.an-escolha{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.an-escolha label{display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:0}.an-escolha input{width:auto;margin:0}
.an-sws{display:flex;flex-direction:column;gap:10px}.an-sw{display:flex;align-items:flex-start;gap:12px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer;margin:0}
.an-sw input{display:none}.an-sw i{width:40px;height:22px;border-radius:999px;background:#cbd5e1;position:relative;flex-shrink:0;transition:.2s;margin-top:2px}.an-sw i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.an-sw input:checked+i{background:var(--ax)}.an-sw input:checked+i::after{left:21px}.an-sw span{display:flex;flex-direction:column}.an-sw small{color:var(--muted);font-weight:400;font-size:12.5px}
.an-min{display:flex!important;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px}.an-min input{width:80px}.an-min small{flex-basis:100%}
.an-hist{display:flex;flex-direction:column}.an-h{display:flex;gap:12px;padding:9px 4px;border-bottom:1px solid var(--line)}.an-h div{display:flex;flex-direction:column}.an-h small{color:var(--muted);font-size:12px}.an-hi{width:28px;text-align:center;font-size:17px}.an-h.erro b{color:#b91c1c}
@media(max-width:700px){.an-2,.an-escolha{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
})();
