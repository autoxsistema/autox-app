/* AutoX — ajustes de tela do app do celular (carregado depois das telas do sistema). */
(function () {
  if (!window.api?.movel) return;
  document.body.classList.add('movel');

  /* ---- primeira vez: conectar à loja (código ou QR code) ---- */
  window.gateModo = function (msg = '') { gateRemoto(msg); };
  window.gateRemoto = function (msg = '', codigo = '') {
    gate(`<h2>Conectar à loja</h2><p class="muted" style="margin-top:0">Leia o QR code ou digite o código que aparece no computador servidor da loja, em <b>Configurações › Acesso remoto</b>.</p>${msg ? gateErro(msg) : ''}
    <button type="button" class="mv-qrbtn" onclick="mvLerQR()"><span>📷</span><b>Ler QR code</b><small>Use a câmera do celular</small></button>
    <div class="mv-ou"><span>ou digite o código</span></div>
    <form onsubmit="event.preventDefault();conectarRemoto(this)"><label>Código de acesso<input name="codigo" required placeholder="AX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" value="${esc(codigo)}" style="font-family:monospace;letter-spacing:1px;text-transform:uppercase" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <button style="width:100%">Conectar</button></form>
    <p class="muted" style="font-size:12px">O computador servidor da loja precisa estar ligado, com internet e com o acesso remoto ativado (bolinhas verdes ao lado do relógio). Os dados continuam guardados no computador da loja.</p>`);
  };
  window.mvLerQR = async function () {
    const c = await window.lerQRCode(); if (!c) return;
    gateRemoto('', c); const f = $('gate').querySelector('form'); conectarRemoto(f);
  };
  // o app de celular faz parte do plano Pro
  const _gateLogin = window.gateLogin;
  window.gateLogin = function () {
    const NIV = { essencial: 1, pro: 2, premium: 3, off: 99 }, NOME = { essencial: 'Start', pro: 'Pro', premium: 'Premium' }, exige = NET.celularExige || 'pro';   // plano exigido vem dos módulos por plano
    if (NET.plano && (NIV[NET.plano] || 1) < (NIV[exige] || 2)) {
      gate(`<div style="text-align:center"><div style="font-size:46px;margin:4px 0 6px">🔒</div><span class="bloqtag">${exige === 'off' ? 'Indisponível' : 'Plano ' + (NOME[exige] || 'Pro')}</span><h2 style="margin:12px 0 6px">App de celular</h2>
        <p class="muted">${exige === 'off' ? 'O app de celular está temporariamente indisponível.' : `O app de celular faz parte do <b>AutoX ${NOME[exige] || 'Pro'}</b>. A loja <b>${esc(NET.loja || '')}</b> está no plano <b>${NOME[NET.plano] || 'Start'}</b>.`}</p>
        <p class="muted" style="font-size:13px">O acesso de fora da loja continua liberado pelo computador (AutoX instalado em outro computador). Para usar no celular, fale com o suporte do AutoX: quando o plano mudar, o app libera sozinho.</p>
        <div class="row" style="justify-content:center;gap:8px;margin-top:14px"><button onclick="iniciar()">Tentar de novo</button><button class="secondary" onclick="trocarModo()">Desconectar</button></div></div>`);
      return;
    }
    return _gateLogin.apply(this, arguments);
  };
  window.trocarModo = async function () {
    if (!confirm('Desconectar este celular da loja?\nNenhum dado da loja é apagado.')) return;
    await window.api.resetCfg(); NET.token = ''; sessionStorage.removeItem('ax-token'); location.reload();
  };

  /* ---- menu lateral vira menu de abrir/fechar ---- */
  const topo = document.createElement('div'); topo.id = 'mvTopo';
  topo.innerHTML = `<button id="mvMenuBtn" aria-label="Menu"><i></i><i></i><i></i></button><div class="mv-titulo"><small id="mvLoja"></small><b id="mvPag"></b></div><span id="mvStatusSlot"></span>`;
  document.body.prepend(topo);
  const fundo = document.createElement('div'); fundo.id = 'mvFundo'; document.body.appendChild(fundo);
  const alternar = abrir => document.body.classList.toggle('mv-menu', abrir);
  $('mvMenuBtn').onclick = () => alternar(!document.body.classList.contains('mv-menu'));
  fundo.onclick = () => alternar(false);
  const st = document.getElementById('mvStatus'); if (st) $('mvStatusSlot').appendChild(st);
  new MutationObserver(() => { const s = document.getElementById('mvStatus'); if (s && s.parentNode !== $('mvStatusSlot')) $('mvStatusSlot').appendChild(s); }).observe(document.body, { childList: true });

  const _go = window.go;
  window.go = function (p, extra) { alternar(false); const r = _go(p, extra); window.scrollTo(0, 0); return r; };
  const _render = window.render;
  window.render = function () {
    _render();
    if ($('mvPag')) $('mvPag').textContent = $('heading')?.textContent || '';
    if ($('mvLoja')) $('mvLoja').textContent = $('storeLine')?.textContent || '';
    if (page === 'Pesquisa de Débitos') {
      document.body.classList.remove('portalpage');
      $('content').innerHTML = `<div class="panel" style="text-align:center;padding:36px 20px"><div style="font-size:42px">🖥️</div><h2>Disponível no computador</h2><p class="muted">A Pesquisa de Débitos abre o site do Banco Rendimento dentro do sistema, o que só é possível no computador da loja.</p></div>`;
    }
    // tabelas largas: rolam de lado sem quebrar a tela
    document.querySelectorAll('#content table').forEach(t => { if (!t.parentElement.classList.contains('mv-rola')) { const w = document.createElement('div'); w.className = 'mv-rola'; t.parentNode.insertBefore(w, t); w.appendChild(t); } });
  };

  /* ---- documentos para imprimir (contrato, recibos…) abrem numa tela própria ---- */
  window.printDoc = function (title, body) {
    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:14px/1.7 Georgia,serif;max-width:720px;margin:20px auto;color:#111;padding:0 16px}h1{font-size:19px;text-align:center;margin-bottom:24px}.sig{margin-top:60px;text-align:center}.sig div{border-top:1px solid #111;width:260px;max-width:90%;margin:0 auto;padding-top:4px}.demo{font:12px system-ui;color:#b91c1c;text-align:center;border:1px dashed #b91c1c;padding:6px;margin-bottom:20px}table{border-collapse:collapse;width:100%}td{border:1px solid #999;padding:6px 8px}.noprint{display:none}</style></head><body>${body}</body></html>`;
    const d = document.createElement('div'); d.className = 'mv-visor';
    d.innerHTML = `<div class="mv-visor-bar"><b></b><button class="secondary sm" data-c>Compartilhar</button><button class="sm" data-x>Fechar</button></div><iframe></iframe>`;
    d.querySelector('b').textContent = title; d.querySelector('iframe').srcdoc = html;
    d.querySelector('[data-x]').onclick = () => d.remove();
    d.querySelector('[data-c]').onclick = () => window.api.saveBytes((title || 'documento').replace(/[^\w\- ]+/g, '') + '.html', new TextEncoder().encode(html));
    document.body.appendChild(d);
  };
})();
