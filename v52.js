/* ===== 5.0.3: aviso de erros, resumo de uso e botão de suporte =====
   Erros da tela e páginas visitadas vão para o computador servidor, que junta tudo e envia ao Painel de Licenças
   a cada 15 minutos (ax-telemetria). Nunca são enviados dados de veículos, clientes ou vendas: só a mensagem do
   erro, a página em que aconteceu, a versão e contagens (quantos carros, quantas vendas…). */
(function () {
  const fila = [], paginas = {};
  let ultimaPagina = '';
  function guardar(msg, pilha) {
    msg = String(msg || '').slice(0, 400);
    if (!msg || /ResizeObserver loop|Script error\.?$/i.test(msg)) return;
    const k = msg + '|' + String(pilha || '').split('\n')[1];
    const x = fila.find(e => e.k === k);
    if (x) x.vezes++; else if (fila.length < 20) fila.push({ k, mensagem: msg, pilha: String(pilha || '').slice(0, 1800), pagina: typeof page !== 'undefined' ? String(page) : '', vezes: 1 });
  }
  window.addEventListener('error', e => guardar(e.message, e.error && e.error.stack));
  window.addEventListener('unhandledrejection', e => { const r = e.reason; guardar(r && r.message || String(r), r && r.stack); });
  const _render52 = window.render;
  window.render = function () {
    try { if (typeof me !== 'undefined' && me && typeof page !== 'undefined' && page !== ultimaPagina) { ultimaPagina = page; paginas[page] = (paginas[page] || 0) + 1; } } catch { }
    return _render52.apply(this, arguments);
  };
  async function enviar() {
    if (!fila.length && !Object.keys(paginas).length) return;
    if (typeof NET === 'undefined' || !NET.url) return;
    const erros = fila.splice(0).map(({ k, ...e }) => e), pg = { ...paginas };
    for (const k of Object.keys(paginas)) delete paginas[k];
    try { await apiJ('/api/telemetria', { method: 'POST', body: { erros, paginas: pg } }); }
    catch { fila.push(...erros.slice(0, 20 - fila.length).map(e => ({ k: e.mensagem, ...e }))); }
  }
  setInterval(enviar, 60e3);
  window.addEventListener('beforeunload', () => { try { enviar(); } catch { } });
})();

/* ---------- suporte: WhatsApp e acesso remoto pelo E-System Remote Access ---------- */
const SUPORTE_WPP = '5516997042323';
const ESYSTEM_DOWNLOAD = 'https://github.com/patrickptkk9-hub/E-System-Remote-Access/releases/download/ultima-versao/E-System-Remote-Access-Setup.exe';
function suporteTexto(extra) {
  const loja = (NET.lic && (NET.lic.cliente || NET.lic.nome)) || (data.settings && data.settings.storeName) || '';
  const versao = (NET.info && NET.info.versao) || '';
  return `Olá! Preciso de ajuda com o AutoX.${loja ? '\nLoja: ' + loja : ''}${me ? '\nUsuário: ' + me.nome : ''}${versao ? '\nVersão: ' + versao : ''}${extra ? '\n' + extra : ''}`;
}
function suporteWhats(extra) { window.open('https://wa.me/' + SUPORTE_WPP + '?text=' + encodeURIComponent(suporteTexto(extra)), '_blank'); }
async function suporteAbrir() {
  const temRemoto = window.api && window.api.suporteRemoto;
  const d = modal('Suporte AutoX', `<p style="margin-top:0">Fale com a equipe do AutoX pelo WhatsApp. Se for preciso, o suporte acessa este computador pelo <b>E-System Remote Access</b>, só com a sua autorização.</p>
    <div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:8px"><button type="button" onclick="suporteWhats()">💬 Chamar no WhatsApp</button>${temRemoto ? '<button type="button" class="secondary" onclick="suporteRemoto()">🖥 Acesso remoto</button>' : ''}</div>
    <div id="supRemoto" style="margin-top:14px"></div>
    <p class="muted" style="font-size:12.5px;margin-bottom:0">WhatsApp do suporte: +55 (16) 99704-2323</p>`);
  return d;
}
async function suporteRemoto() {
  const box = $('supRemoto'); if (!box) return;
  box.innerHTML = '<p class="muted">Abrindo o acesso remoto…</p>';
  const r = await window.api.suporteRemoto(true);
  if (!$('supRemoto')) return;
  if (!r.instalado) {
    box.innerHTML = `<div class="panel" style="margin:0"><b>O acesso remoto ainda não está instalado neste computador.</b><p class="muted" style="margin:6px 0 10px">Baixe e instale o E-System Remote Access (o Windows pede permissão de administrador). Depois clique de novo em Acesso remoto.</p><button type="button" onclick="window.open('${ESYSTEM_DOWNLOAD}','_blank')">⬇ Baixar o E-System Remote Access</button></div>`;
    return;
  }
  if (!r.id) {
    box.innerHTML = `<div class="panel" style="margin:0"><b>O E-System foi aberto.</b><p class="muted" style="margin:6px 0 10px">Passe para o suporte o <b>ID</b> e a <b>senha</b> que aparecem na tela dele.</p><button type="button" onclick="suporteWhats('Abri o acesso remoto (E-System).')">💬 Avisar o suporte no WhatsApp</button></div>`;
    return;
  }
  box.innerHTML = `<div class="panel" style="margin:0"><b>Acesso remoto pronto</b><div class="infogrid" style="margin:10px 0"><div><small>ID</small><b class="mono" style="font-size:20px">${esc(r.id)}</b></div><div><small>Senha</small><b class="mono" style="font-size:20px">${esc(r.senha || '—')}</b></div></div>
    <p class="muted" style="margin:0 0 10px">Passe o ID e a senha só para o suporte do AutoX. A senha muda sempre que o E-System gera uma nova.</p>
    <button type="button" id="supEnviar">💬 Enviar ID e senha ao suporte pelo WhatsApp</button></div>`;
  $('supEnviar').onclick = () => suporteWhats(`Acesso remoto (E-System) — ID: ${r.id}${r.senha ? ' • Senha: ' + r.senha : ''}`);
}
(function () {
  const colocar = () => {
    const ub = $('userbox'); if (!ub || $('btSuporte')) return;
    ub.insertAdjacentHTML('beforebegin', `<button id="btSuporte" class="secondary" style="margin:8px 12px;width:calc(100% - 24px)" onclick="suporteAbrir()">💬 Suporte</button>`);
  };
  const _r = window.render; window.render = function () { const x = _r.apply(this, arguments); try { colocar(); } catch { } return x; };
})();
