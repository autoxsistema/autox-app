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
    atualizarSaldo(L); desenhar();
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
          toast(`${p.tokens} tokens de ${L.nomes[p.tipo] || p.tipo} adicionados.`); try { render(); } catch { }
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
  // botão no quadro "Licença e assinatura"
  const _r = window.render;
  window.render = function () {
    const x = _r.apply(this, arguments);
    try { const p = document.getElementById('licPanel'); if (p && can('config') && !document.getElementById('axTkLoja')) p.insertAdjacentHTML('beforeend', `<div id="axTkLoja" class="row" style="justify-content:flex-start;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#e5e7eb)"><span class="muted">Tokens de ATPV-e ou CRLV-e, pesquisas, NF-e e IA SDR</span><button class="sm" onclick="comprarTokens()">🎟 Comprar tokens</button></div>`); } catch { }
    return x;
  };
  const st = document.createElement('style');
  st.textContent = `.tkgrp{margin-top:14px}.tkgrp-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:8px}
.tkpacs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.tkpac{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border-radius:12px;border:1px solid var(--line,#ddd);background:var(--panel,#fff);color:inherit;cursor:pointer;text-align:left;font:inherit}
.tkpac:hover:not([disabled]){border-color:var(--ax,#B9FA32);box-shadow:0 0 0 2px color-mix(in srgb,var(--ax,#B9FA32) 35%,transparent)}
.tkpac b{font-size:16px}.tkpac span{font-size:18px;font-weight:700}.tkpac small{color:var(--muted,#666)}.tkpac[disabled]{cursor:default;opacity:.75}`;
  document.head.appendChild(st);
})();
