/* v55 — Loja de tokens: o lojista escolhe um pacote (os mesmos do Painel de Licenças), paga por Pix e
   avisa "Já paguei". O suporte aprova no Painel e os tokens entram com validade contando da aprovação. */
(function () {
  const ST = { aguardando: ['Aguardando pagamento', 'warn'], informado: ['Pagamento informado — em conferência', 'warn'], aprovado: ['Aprovado', 'ok'], recusado: ['Recusado', 'bad'], cancelado: ['Cancelado', ''] };
  const tkApi = (acao, extra = {}) => apiJ('/api/tokens/loja', { method: 'POST', body: { acao, ...extra } });
  let L = null, foco = null, timer = null, aberto = null;
  const porToken = p => money(p.preco / p.tokens).replace(/\s/g, ' ');
  const atualizarSaldo = r => { if (r && r.tokens) { ui.tokens = r.tokens; } };

  window.comprarTokens = async function (tipo) {
    foco = tipo || null;
    try { L = await tkApi('loja'); } catch (e) { return alert(e.message); }
    C = L; Cem = Date.now(); atualizarSaldo(L); desenhar();
  };
  function desenhar() {
    const adm = can('config'), grupos = {};
    for (const p of L.pacotes) (grupos[p.tipo] ||= []).push(p);
    const ordem = Object.keys(grupos).sort((a, b) => (b === foco) - (a === foco));
    const saldoDe = t => t === 'doc' ? (L.tokens?.saldo?.crlv ?? L.saldo?.doc ?? 0) : (L.tokens?.saldo?.[t] ?? L.saldo?.[t] ?? 0);
    const venc = t => { const v = L.tokens?.venc?.[t === 'doc' ? 'crlv' : t]; return v ? ` · ${v.qtd} vencem em ${fdate(v.em)}` : ''; };
    const abertos = L.pedidos.filter(p => ['aguardando', 'informado'].includes(p.status));
    const hist = L.pedidos.filter(p => !['aguardando', 'informado'].includes(p.status)).slice(0, 5);
    const linhaPed = p => `<div class="pendrow"><span class="grow"><b>${p.tokens} tokens de ${esc(L.nomes[p.tipo] || p.tipo)}</b> • ${money(p.valor)}<br><small>Pedido #${p.id} • ${fdate(String(p.criado_em).slice(0, 10))}${p.motivo ? ' • ' + esc(p.motivo) : ''}</small></span>${tag(...(ST[p.status] || [p.status, '']))}
      ${adm && p.status === 'aguardando' && p.pacote_id ? `<button class="sm" onclick="tkPedir(${p.pacote_id})">Pagar</button><button class="sm secondary" onclick="tkCancelar(${p.id})">Cancelar</button>` : ''}</div>`;
    modal('🎟 Comprar tokens', `<p style="margin-top:0" class="muted">1 token = 1 uso. <b>Os tokens valem ${L.validade} dias a partir da aprovação da compra</b>; a loja usa primeiro os que vencem antes. ${adm ? 'Escolha um pacote e pague com Pix.' : 'Só o administrador da loja pode comprar.'}</p>
      ${abertos.length ? `<h3>Pedidos em andamento</h3>${abertos.map(linhaPed).join('')}` : ''}
      ${!ordem.length ? '<p class="muted">Nenhum pacote disponível para o seu plano no momento. Fale com o suporte do AutoX.</p>' : ''}
      ${!L.pix && ordem.length ? '<p class="muted"><b>O pagamento por Pix ainda não foi configurado pelo suporte do AutoX.</b></p>' : ''}
      ${ordem.map(t => `<div class="tkgrp"><div class="tkgrp-h"><b>${esc(L.nomes[t] || t)}</b><small class="muted">saldo: ${saldoDe(t)}${venc(t)}</small></div>
        <div class="tkpacs">${grupos[t].map(p => `<button type="button" class="tkpac" ${adm && L.pix ? `onclick="tkPedir(${p.id})"` : 'disabled'}><b>${p.tokens} tokens</b><span>${money(p.preco)}</span><small>${porToken(p)} por token</small></button>`).join('')}</div></div>`).join('')}
      ${hist.length ? `<details style="margin-top:12px"><summary class="muted">Compras anteriores</summary>${hist.map(linhaPed).join('')}</details>` : ''}`);
  }
  window.tkPedir = async function (pacote) {
    let q; try { q = await tkApi('pedir', { pacote }); } catch (e) { return alert(e.message); }
    aberto = q.pedido.id;
    const qr = qrcode(0, 'M'); qr.addData(q.pix); qr.make();
    modal('Pagamento dos tokens', `<div class="pixbox"><div class="qr">${qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true })}</div><div>
      <p style="margin-top:0"><b style="font-size:22px">${money(q.pedido.valor)}</b><br><small>${q.pedido.tokens} tokens de ${esc(q.nome)} • pedido #${q.pedido.id}</small></p>
      <p><small>Recebedor:</small> <b>${esc(q.recebedor)}</b><br><small>Identificação: <span class="mono">${esc(q.referencia)}</span></small></p>
      <p>Abra o app do seu banco, escolha <b>Pix › Ler QR Code</b> ou use o <b>Pix copia e cola</b>.</p>
      <textarea rows="3" readonly onclick="this.select()">${esc(q.pix)}</textarea>
      <div class="row" style="justify-content:flex-start;margin-top:8px"><button type="button" onclick="navigator.clipboard.writeText(${JSON.stringify(q.pix).replace(/"/g, '&quot;')}).then(()=>toast('Código Pix copiado.'))">Copiar código Pix</button>
      <button type="button" class="secondary" onclick="tkPaguei(${q.pedido.id})" ${q.pedido.status === 'informado' ? 'disabled' : ''}>Já paguei</button>
      <button type="button" class="secondary" onclick="comprarTokens()">Voltar</button></div>
      <p class="muted" id="tkSt">${q.pedido.status === 'informado' ? '<b>Recebemos seu aviso.</b> Os tokens entram assim que o pagamento for conferido.' : 'Depois de pagar, clique em "Já paguei". Os tokens entram assim que o pagamento for conferido.'}</p></div></div>`);
    vigiar();
  };
  window.tkPaguei = async function (id) {
    try { await tkApi('paguei', { pedido: id }); $('tkSt').innerHTML = '<b>Recebemos seu aviso.</b> Os tokens entram assim que o pagamento for conferido — você pode fechar esta janela.'; toast('Aviso de pagamento enviado.'); vigiar(); } catch (e) { alert(e.message); }
  };
  window.tkCancelar = async function (id) {
    if (!confirm('Cancelar este pedido de tokens?')) return;
    try { await tkApi('cancelar', { pedido: id }); comprarTokens(foco); } catch (e) { alert(e.message); }
  };
  // confere a cada 8 s se o pedido foi aprovado; para sozinho em 30 min
  function vigiar() {
    clearInterval(timer); const ate = Date.now() + 30 * 6e4;
    timer = setInterval(async () => {
      if (Date.now() > ate) return clearInterval(timer);
      try {
        const r = await tkApi('loja'); L = r; atualizarSaldo(r);
        const p = r.pedidos.find(x => x.id === aberto);
        if (p && p.status === 'aprovado') {
          clearInterval(timer);
          if ($('tkSt')) $('tkSt').innerHTML = '<b class="green">✓ Pagamento confirmado. Os tokens já estão disponíveis.</b>';
          toast(`${p.tokens} tokens de ${L.nomes[p.tipo] || p.tipo} adicionados.`); C = r; Cem = Date.now(); try { render(); } catch { }
        } else if (p && p.status === 'recusado') { clearInterval(timer); if ($('tkSt')) $('tkSt').innerHTML = `<b class="red">Pagamento não confirmado.</b> ${esc(p.motivo || 'Fale com o suporte do AutoX.')}`; }
      } catch { }
    }, 8000);
  }
  // botão "Comprar" ao lado do saldo de tokens das telas (ATPV-e, CRLV-e, Pesquisas, NF, Débitos)
  if (typeof tokensSelo === 'function') {
    const _sel = tokensSelo, MAPA = { crlv: 'doc', atpv: 'doc' };
    tokensSelo = function (tipo) {
      const h = _sel(tipo);
      return h && can('config') && ui.tokens && ui.tokens.origem !== 'avaliacao' ? h + `<button type="button" class="secondary sm" onclick="comprarTokens('${MAPA[tipo] || tipo}')">Comprar</button>` : h;
    };
  }
  /* ---------- "Meus tokens" (Configurações › Licença e assinatura) e faixa no Dashboard ---------- */
  const NOME_MOV = { crlv: 'CRLV-e', atpv: 'ATPV-e', doc: 'ATPV-e ou CRLV-e', pesquisa: 'Pesquisas', nf: 'NF-e', debito: 'Débitos', ia: 'IA SDR' };
  const MOTIVO = { uso: 'Uso', devolucao: 'Devolvido', pacote: 'Compra', plano: 'Plano do mês', ajuste: 'Ajuste', expirado: 'Venceu', migracao: 'Saldo anterior' };
  let C = null, Cem = 0, Ccarregando = false;
  const diasAte = d => Math.ceil((new Date(d) - Date.now()) / 864e5);
  function carregarC(forcar) {
    if (Ccarregando || (!forcar && C && Date.now() - Cem < 5 * 6e4)) return;
    Ccarregando = true;
    tkApi('loja').then(r => { C = r; L = r; Cem = Date.now(); atualizarSaldo(r); }).catch(e => { C = { erro: e.message }; Cem = Date.now(); })
      .finally(() => { Ccarregando = false; if (page === 'Dashboard' || page === 'Configurações') try { render(); } catch { } });
  }
  window.tkRecarregar = () => carregarC(true);
  const saldoT = t => t === 'doc' ? (C.saldo?.doc ?? C.saldo?.crlv ?? 0) : (C.saldo?.[t] ?? 0);
  const proxVenc = t => (C.lotes || []).find(l => l.tipo === t);
  function alertas() {
    if (!C || C.erro) return [];
    const a = [];
    for (const t of C.tipos || []) {
      const n = saldoT(t), v = proxVenc(t), nome = C.nomes[t] || t;
      if (n <= 0) a.push(`sem tokens de ${nome}`);
      else if (n <= 3) a.push(`só ${n} token(s) de ${nome}`);
      if (v && diasAte(v.expira_em) <= 7) a.push(`${v.restante} de ${nome} vencem em ${fdate(String(v.expira_em).slice(0, 10))}`);
    }
    return a;
  }
  function meusTokensHTML() {
    if (!C) { carregarC(); return '<p class="muted">Carregando os tokens…</p>'; }
    if (C.erro) return `<p class="muted">${esc(C.erro)}</p>`;
    const tipos = C.tipos || [];
    const cards = tipos.map(t => { const n = saldoT(t), v = proxVenc(t), d = v ? diasAte(v.expira_em) : null;
      return `<div class="tkcard ${n <= 0 ? 'zero' : n <= 3 ? 'pouco' : ''}"><small>${esc(C.nomes[t] || t)}</small><b>${n}</b><span>${v ? `${v.restante} vence${v.restante === 1 ? '' : 'm'} em ${fdate(String(v.expira_em).slice(0, 10))}${d <= 7 ? ' ⚠' : ''}` : n > 0 ? '' : 'sem saldo'}</span></div>`; }).join('');
    const lotes = (C.lotes || []).map(l => `<tr><td>${esc(C.nomes[l.tipo] || NOME_MOV[l.tipo] || l.tipo)}</td><td>${fdate(String(l.criado_em).slice(0, 10))}</td><td class="num">${l.restante} de ${l.qtd}</td><td>${fdate(String(l.expira_em).slice(0, 10))} <small class="muted">(${diasAte(l.expira_em)} dias)</small></td></tr>`).join('');
    const movs = (C.movimentos || []).slice(0, 15).map(m => `<tr><td>${new Date(m.criado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(MOTIVO[m.motivo] || m.motivo)}</td><td>${esc(NOME_MOV[m.tipo] || m.tipo)}${m.ref && m.motivo !== 'uso' ? `<br><small class="muted">${esc(m.ref)}</small>` : ''}</td><td class="num" style="color:${m.quantidade < 0 ? 'var(--red,#dc2626)' : 'var(--green,#059669)'}">${m.quantidade > 0 ? '+' : ''}${m.quantidade}</td><td>${esc(m.usuario && m.usuario !== 'sistema' ? m.usuario : '')}</td></tr>`).join('');
    return `<div class="tkcards">${cards || '<p class="muted">Nenhum tipo de token no seu plano.</p>'}</div>
      <p class="muted" style="font-size:12px;margin:8px 0 0">1 token = 1 uso. ATPV-e ou CRLV-e é um saldo só. Cada compra vale ${C.validade} dias; o sistema usa primeiro os tokens que vencem antes.</p>
      <div class="row" style="justify-content:flex-start;gap:8px;margin-top:10px"><button class="sm" onclick="comprarTokens()">🎟 Comprar tokens</button><button class="sm secondary" onclick="tkRecarregar()">Atualizar</button></div>
      ${lotes ? `<details style="margin-top:10px"><summary class="muted">Validade de cada compra</summary><div class="tablewrap"><table class="tktab"><thead><tr><th>Tipo</th><th>Compra</th><th class="num">Restam</th><th>Vence em</th></tr></thead><tbody>${lotes}</tbody></table></div></details>` : ''}
      ${movs ? `<details style="margin-top:6px"><summary class="muted">Últimos usos e compras</summary><div class="tablewrap"><table class="tktab"><thead><tr><th>Quando</th><th>O quê</th><th>Tipo</th><th class="num">Qtd.</th><th>Usuário</th></tr></thead><tbody>${movs}</tbody></table></div></details>` : ''}`;
  }
  function faixaDash() {
    if (!C) { carregarC(); return ''; }
    if (C.erro || !(C.tipos || []).length) return '';
    const a = alertas();
    const chips = C.tipos.map(t => { const n = saldoT(t); return `<span class="tkchip ${n <= 0 ? 'zero' : n <= 3 ? 'pouco' : ''}">${esc(C.nomes[t] || t)} <b>${n}</b></span>`; }).join('');
    return `<div class="tkfaixa ${a.length ? 'alerta' : ''}"><span class="tkfaixa-t">🎟 Tokens</span>${chips}${a.length ? `<span class="tkfaixa-a">⚠ ${esc(a.slice(0, 2).join(' · '))}</span>` : ''}<span style="flex:1"></span><button class="sm secondary" onclick="abrirAssinatura()">Ver detalhes</button><button class="sm" onclick="comprarTokens()">Comprar</button></div>`;
  }
  const _r = window.render;
  window.render = function () {
    const x = _r.apply(this, arguments);
    try {
      const adm = can('config'), assin = NET?.lic?.chave || (ui.tokens && ui.tokens.origem === 'assinatura');
      const p = document.getElementById('licPanel');
      if (p && adm && assin) {
        let box = document.getElementById('axTkLoja');
        if (!box) { p.insertAdjacentHTML('beforeend', '<div id="axTkLoja" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line,#e5e7eb)"></div>'); box = document.getElementById('axTkLoja'); }
        box.innerHTML = '<h3 style="margin:0 0 8px">🎟 Meus tokens</h3>' + meusTokensHTML();
      } else if (p && adm) {   // avaliação: mostra as cortesias e explica como comprar
        let box = document.getElementById('axTkLoja');
        if (!box) { p.insertAdjacentHTML('beforeend', '<div id="axTkLoja" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line,#e5e7eb)"></div>'); box = document.getElementById('axTkLoja'); }
        const T = ui.tokens; if (!T && typeof tokensCarregar === 'function') tokensCarregar();
        const cort = T && T.saldo ? [['crlv', 'ATPV-e ou CRLV-e'], ['pesquisa', 'Pesquisas e-CRV'], ['nf', 'Emissão de NF'], ['debito', 'Pesquisa de Débitos']].map(([k, n]) => `<div class="tkcard ${(T.saldo[k] || 0) <= 0 ? 'zero' : ''}"><small>${n}</small><b>${T.saldo[k] || 0}</b><span>cortesia da avaliação</span></div>`).join('') : '';
        box.innerHTML = `<h3 style="margin:0 0 8px">🎟 Meus tokens</h3>${cort ? `<div class="tkcards">${cort}</div>` : ''}
          <p class="muted" style="margin:10px 0 0"><b>Ative a chave da assinatura</b> (acima) para comprar tokens. Depois de ativar, aparecem aqui o saldo da loja, a validade de cada compra e o botão <b>Comprar tokens</b>.</p>`;
      }
      if (page === 'Dashboard' && adm && assin) { const c = document.getElementById('content'); if (c && !document.getElementById('axTkFaixa')) { const h = faixaDash(); if (h) c.insertAdjacentHTML('afterbegin', `<div id="axTkFaixa">${h}</div>`); } }
    } catch { }
    return x;
  };
  const st = document.createElement('style');
  st.textContent = `.tkgrp{margin-top:14px}.tkgrp-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px}
.tkpacs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.tkpac{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border-radius:12px;border:1px solid var(--line,#ddd);background:var(--panel,#fff);color:inherit;cursor:pointer;text-align:left;font:inherit}
.tkpac:hover:not([disabled]){border-color:var(--ax,#B9FA32);box-shadow:0 0 0 2px color-mix(in srgb,var(--ax,#B9FA32) 35%,transparent)}
.tkcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.tkcard{border:1px solid var(--line,#e5e7eb);border-top:3px solid var(--ax,#B9FA32);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
.tkcard small{color:var(--muted,#666)}.tkcard b{font-size:24px;line-height:1.1}.tkcard span{font-size:12px;color:var(--muted,#666);min-height:15px}
.tkcard.pouco{border-top-color:#d97706}.tkcard.zero{border-top-color:#dc2626}.tkcard.zero b{color:#dc2626}
.tktab{width:100%;font-size:13px}.tktab td,.tktab th{padding:6px 8px}
.tkfaixa{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 14px;margin-bottom:14px;border:1px solid var(--line,#e5e7eb);border-radius:12px;background:var(--panel,#fff)}
.tkfaixa.alerta{border-color:#d97706;background:color-mix(in srgb,#d97706 8%,var(--panel,#fff))}
.tkfaixa-t{font-weight:700}.tkfaixa-a{color:#b45309;font-size:13px;font-weight:600}
.tkchip{font-size:13px;padding:3px 10px;border-radius:99px;background:color-mix(in srgb,var(--ax,#B9FA32) 18%,transparent)}
.tkchip.pouco{background:color-mix(in srgb,#d97706 18%,transparent)}.tkchip.zero{background:color-mix(in srgb,#dc2626 15%,transparent);color:#b91c1c}
.tkpac b{font-size:16px}.tkpac span{font-size:18px;font-weight:700}.tkpac small{color:var(--muted,#666)}.tkpac[disabled]{cursor:default;opacity:.75}`;
  document.head.appendChild(st);
})();
