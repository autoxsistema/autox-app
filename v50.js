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
  function desenhar() {
    let el = document.getElementById('axAtualiza');
    const mostrar = E.estado === 'pronta' || E.estado === 'baixando' || E.estado === 'instalando';
    if (!mostrar || ui.atualizaFechado === E.versao + E.estado) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'axAtualiza'; document.body.appendChild(el); }
    const servidor = NET && NET.modo === 'servidor';
    el.innerHTML = E.estado === 'baixando'
      ? `<b>⬇ Baixando a versão ${esc(E.versao || '')}</b><span>${E.progresso ? E.progresso + '% · ' : ''}o sistema continua funcionando normalmente.</span><button class="secondary sm" onclick="ui.atualizaFechado='${esc(E.versao + E.estado)}';this.parentNode.remove()">Ocultar</button>`
      : E.estado === 'instalando'
        ? `<b>🔄 Instalando a versão ${esc(E.versao || '')}…</b><span>O AutoX fecha e abre sozinho em alguns segundos.</span>`
        : `<b>✨ Nova versão ${esc(E.versao || '')} pronta</b><span>${E.notas ? esc(E.notas) + '<br>' : ''}${servidor ? 'Sem clicar, ela é instalada sozinha esta madrugada.' : 'Sem clicar, ela é instalada quando você fechar o programa.'}</span>
           <div class="row" style="gap:6px;justify-content:flex-end"><button class="secondary sm" onclick="ui.atualizaFechado='${esc(E.versao + E.estado)}';this.closest('#axAtualiza').remove()">Depois</button><button class="sm" onclick="atualizarAgora()">Atualizar agora</button></div>`;
  }
  window.atualizarAgora = async function () {
    const servidor = NET && NET.modo === 'servidor';
    if (!confirm(servidor ? 'Atualizar agora? Este é o computador servidor: os outros computadores da loja ficam sem acesso por cerca de 1 minuto, enquanto o AutoX reinicia.' : 'Atualizar agora? O AutoX fecha e abre sozinho em alguns segundos.')) return;
    const ok = await window.api.atualizacaoInstalar();
    if (!ok) alert('Não foi possível iniciar a atualização agora. Ela será instalada automaticamente mais tarde.');
  };
  window.api.onAtualizacao(e => { E = e || {}; desenhar(); });
  window.api.atualizacaoEstado().then(e => { E = e || {}; desenhar(); }).catch(() => { });
  const st = document.createElement('style');
  st.textContent = `#axAtualiza{position:fixed;right:18px;bottom:18px;z-index:9999;max-width:360px;background:var(--panel,#fff);border:1px solid var(--line,#ddd);border-left:4px solid var(--ax,#B9FA32);border-radius:12px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.18);display:flex;flex-direction:column;gap:6px;font-size:13.5px}
#axAtualiza b{font-size:14px}#axAtualiza span{color:var(--muted,#666)}`;
  document.head.appendChild(st);
})();
