/* ===== 5.0: módulos por plano definidos no Painel de Licenças =====
   O mapa { módulo: plano } vem dentro da licença assinada (NET.lic.modulos). Mudou no painel, a loja recebe na
   próxima verificação da licença (a cada 6 horas ou em Configurações › Licença › Verificar agora), sem reinstalar.
   Sem o mapa (avaliação ou licença antiga) valem os planos padrão definidos nos módulos anteriores. */
(function () {
  const PAGINA = {};   // chave do módulo → nome da página
  for (const [k, p] of MODS) PAGINA[k] = p;
  for (const [p, , k] of ECRV_MODS) PAGINA[k] = p;
  for (const [p, k] of PREMIUM_MODS) PAGINA[k] = p;
  Object.assign(PAGINA, { despachante: DESP, debitos: 'Pesquisa de Débitos', renave: RENAVE, ecv: ECV, seguro: SEG, financiamento: FIN });
  delete PAGINA.config;   // Configurações nunca fica bloqueada
  PLANOS_AG.off = { nome: 'indisponível', nivel: 99 };
  const PADRAO = { ...PLANO_MODULO };
  let aplicado = '';
  function aplicar() {
    const md = NET.lic && NET.lic.modulos && typeof NET.lic.modulos === 'object' ? NET.lic.modulos : null;
    const assin = md ? JSON.stringify(md) : '';
    if (assin === aplicado) return;
    aplicado = assin;
    for (const k of Object.keys(PLANO_MODULO)) delete PLANO_MODULO[k];
    Object.assign(PLANO_MODULO, PADRAO);
    if (!md) return;
    for (const [k, plano] of Object.entries(md)) {
      const pg = PAGINA[k]; if (!pg || !PLANOS_AG[plano]) continue;
      if (plano === 'essencial') delete PLANO_MODULO[pg]; else PLANO_MODULO[pg] = plano;
    }
  }
  window.modulosAplicar = aplicar;
  const _render50 = window.render;
  window.render = function () { try { aplicar(); } catch { } return _render50.apply(this, arguments); };
  // módulo desligado no painel: a tela de bloqueio não oferece troca de plano
  const _vBloq = window.vBloqueado;
  if (typeof _vBloq === 'function') window.vBloqueado = function (pg) {
    if (PLANO_MODULO[pg] !== 'off') return _vBloq(pg);
    return `<div class="panel bloqpg"><div><span class="bloqtag">Indisponível</span><h2>${esc(rotulo(pg))}</h2><p class="muted">Este módulo está temporariamente indisponível. Fale com o suporte do AutoX.</p>
      <div class="row" style="gap:8px;justify-content:flex-start"><button class="secondary" onclick="go('Dashboard')">Voltar ao painel</button></div></div></div>`;
  };
})();

/* ===== 5.0: atualização automática =====
   O programa (atualizador.js) baixa e confere a versão nova sozinho. Aqui só aparece o aviso com "Atualizar agora".
   Sem clicar: o computador servidor instala de madrugada e os terminais instalam ao fechar o programa. */
(function () {
  if (!window.api || !window.api.atualizacaoEstado) return;
  let E = {};
  let tela = false;   // 5.0.2: tela de progresso de 0 a 100% enquanto atualiza
  function desenhar() {
    let el = document.getElementById('axAtualiza');
    const mostrar = E.estado === 'pronta' || E.estado === 'baixando' || E.estado === 'instalando';
    if (!mostrar || tela || ui.atualizaFechado === E.versao + E.estado) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'axAtualiza'; document.body.appendChild(el); }
    const servidor = NET && NET.modo === 'servidor';
    el.innerHTML = E.estado === 'baixando'
      ? `<b>⬇ Baixando a versão ${esc(E.versao || '')}</b><span>${E.progresso ? E.progresso + '% · ' : ''}o sistema continua funcionando normalmente.</span><div class="row" style="gap:6px;justify-content:flex-end"><button class="secondary sm" onclick="ui.atualizaFechado='${esc(E.versao + E.estado)}';this.closest('#axAtualiza').remove()">Ocultar</button><button class="sm" onclick="atualizarAgora()">Atualizar agora</button></div>`
      : E.estado === 'instalando'
        ? `<b>🔄 Instalando a versão ${esc(E.versao || '')}…</b><span>O AutoX fecha e abre sozinho em alguns segundos.</span>`
        : `<b>✨ Nova versão ${esc(E.versao || '')} pronta</b><span>${E.notas ? esc(E.notas) + '<br>' : ''}${servidor ? 'Sem clicar, ela é instalada sozinha esta madrugada.' : 'Sem clicar, ela é instalada quando você fechar o programa.'}</span>
           <div class="row" style="gap:6px;justify-content:flex-end"><button class="secondary sm" onclick="ui.atualizaFechado='${esc(E.versao + E.estado)}';this.closest('#axAtualiza').remove()">Depois</button><button class="sm" onclick="atualizarAgora()">Atualizar agora</button></div>`;
  }
  function desenharTela() {
    let o = document.getElementById('axAtuTela');
    if (!tela) { if (o) o.remove(); return; }
    if (!o) {
      o = document.createElement('div'); o.id = 'axAtuTela';
      o.innerHTML = `<div class="cx"><img src="img/autox-logo-branco.png" alt="AutoX"><h2>Atualizando o AutoX</h2><p class="v"></p><div class="barra"><i></i></div><div class="ln"><span class="f"></span><b class="p"></b></div><p class="obs">Não desligue o computador. O AutoX reinicia sozinho quando terminar.</p></div>`;
      document.body.appendChild(o);
    }
    const g = E.geral ?? (E.estado === 'baixando' ? Math.round((E.progresso || 0) * 0.85) : 0);
    o.querySelector('.v').textContent = E.versao ? `Versão ${E.versao}` : '';
    o.querySelector('.barra i').style.width = g + '%';
    o.querySelector('.p').textContent = g + '%';
    o.querySelector('.f').textContent = E.fase || (E.estado === 'baixando' ? 'Baixando a atualização…' : 'Preparando…');
  }
  window.atualizarAgora = async function () {
    const servidor = NET && NET.modo === 'servidor';
    if (servidor && !confirm('Atualizar agora? Este é o computador servidor: os outros computadores da loja ficam sem acesso por cerca de 1 minuto, enquanto o AutoX reinicia.')) return;
    tela = true; E = { ...E, geral: E.estado === 'pronta' ? 0 : E.geral, fase: 'Preparando…', erroAgora: null }; desenharTela();
    const ok = await window.api.atualizacaoInstalar();
    if (!ok) { tela = false; desenharTela(); alert('Não foi possível atualizar agora' + (E.erroAgora ? ': ' + E.erroAgora : '.') + '\nA atualização será instalada automaticamente mais tarde.'); }
  };
  window.api.onAtualizacao(e => { E = e || {}; desenhar(); if (tela) desenharTela(); });
  // 5.0.4: botão "Procurar atualizações" em Configurações (no quadro da licença)
  window.procurarAtualizacao = async function (bt) {
    bt.disabled = true; bt.textContent = 'Procurando…';
    try {
      const e = await window.api.atualizacaoVerificar(); E = e || E; desenhar();
      if (E.estado === 'atualizado') alert('Você já está na versão mais nova (' + (E.versaoAtual || '') + ').');
      else if (E.estado === 'erro') alert(E.erro || 'Não foi possível procurar agora. Confira a internet e tente de novo.');
      else if (E.estado === 'pronta' || E.estado === 'baixando') { ui.atualizaFechado = ''; desenhar(); }
    } catch (x) { alert('Não foi possível procurar agora: ' + x.message); }
    bt.disabled = false; bt.textContent = 'Procurar atualizações';
  };
  const _rAtu = window.render;
  window.render = function () {
    const x = _rAtu.apply(this, arguments);
    try {
      const p = document.getElementById('licPanel');
      if (p && !document.getElementById('axVerAtu')) p.insertAdjacentHTML('beforeend', `<div id="axVerAtu" class="row" style="justify-content:flex-start;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#e5e7eb)"><span class="muted">AutoX versão <b>${esc(E.versaoAtual || '')}</b></span><button class="secondary sm" onclick="procurarAtualizacao(this)">Procurar atualizações</button></div>`);
    } catch { }
    return x;
  };
  window.api.atualizacaoEstado().then(e => { E = e || {}; desenhar(); }).catch(() => { });
  const st = document.createElement('style');
  st.textContent = `#axAtualiza{position:fixed;right:18px;bottom:18px;z-index:9999;max-width:360px;background:var(--panel,#fff);border:1px solid var(--line,#ddd);border-left:4px solid var(--ax,#B9FA32);border-radius:12px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.18);display:flex;flex-direction:column;gap:6px;font-size:13.5px}
#axAtualiza b{font-size:14px}#axAtualiza span{color:var(--muted,#666)}
#axAtuTela{position:fixed;inset:0;z-index:100000;background:rgba(5,6,7,.92);backdrop-filter:blur(6px);display:grid;place-items:center;color:#fff}
#axAtuTela .cx{width:min(460px,88vw);text-align:center}
#axAtuTela img{height:44px;margin-bottom:22px}
#axAtuTela h2{margin:0;font-size:24px;color:#fff}
#axAtuTela .v{margin:6px 0 22px;color:#9aa0a6}
#axAtuTela .barra{height:12px;border-radius:99px;background:#24272b;overflow:hidden}
#axAtuTela .barra i{display:block;height:100%;width:0;background:#b8f02f;border-radius:99px;transition:width .3s ease}
#axAtuTela .ln{display:flex;justify-content:space-between;gap:12px;margin-top:10px;font-size:14px;color:#c4c8cd}
#axAtuTela .ln b{color:#b8f02f;font-size:16px}
#axAtuTela .obs{margin-top:26px;font-size:13px;color:#7d848b}
@media (prefers-reduced-motion:reduce){#axAtuTela .barra i{transition:none}}`;
  document.head.appendChild(st);
})();
