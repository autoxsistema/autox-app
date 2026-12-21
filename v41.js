/* ===== 4.1: acesso remoto (fora da loja) ===== */
const bolinhas = cor => `<span class="bol3 ${cor}"><i></i><i></i><i></i></span>`;
let remotoVer = false;

const _vConfRede41 = window.vConfRede;
window.vConfRede = function () {
  return `<div class="panel" id="remotoPanel" style="margin-bottom:16px"><h2>🌐 Acesso remoto (fora da loja)</h2><div id="remotoBox"><p class="muted">Carregando…</p></div></div>` + _vConfRede41();
};
const _carregarConfRede41 = window.carregarConfRede;
window.carregarConfRede = async function () { remotoPreencher(); return _carregarConfRede41(); };

async function remotoPreencher(st) {
  const box = $('remotoBox'); if (!box || !window.api?.ponteInfo) return;
  st = st || await window.api.ponteInfo();
  if (st.modo === 'remoto') {
    box.innerHTML = `<div class="remst">${bolinhas(st.loja ? 'verde' : 'vermelha')}<div><b>${st.loja ? 'Conectado à loja pela internet' : 'A loja não está respondendo'}</b><small>${st.loja ? (st.nomeLoja ? esc(st.nomeLoja) + ' • ' : '') + 'os dados ficam no computador servidor da loja' : 'O computador servidor precisa estar ligado e com internet.'}</small></div></div>
      <div class="row" style="gap:8px;margin-top:12px;justify-content:flex-start"><button class="secondary" onclick="trocarModo()">Desconectar / trocar a forma de acesso</button></div>`;
    return;
  }
  if (st.modo !== 'servidor') { box.innerHTML = `<p class="muted" style="margin:0">O acesso remoto é ligado no computador <b>servidor</b> da loja. Este computador acessa pela rede local.</p>`; return; }
  if (!can('config')) { box.innerHTML = `<p class="muted" style="margin:0">Somente o administrador configura o acesso remoto.</p>`; return; }
  const on = st.ativo, net = st.internet === 'conectado';
  const cor = !on ? 'cinza' : net ? 'verde' : 'vermelha';
  const cod = st.codigo || '';
  const codMostrar = remotoVer ? cod : cod.replace(/(?<=^A[XG]-.{4}-).+$/, m => m.replace(/[A-Z0-9]/g, '•'));
  let qr = '';
  if (on && remotoVer && typeof qrcode === 'function') { const q = qrcode(0, 'M'); q.addData('AUTOX:' + cod); q.make(); qr = `<div class="remqr">${q.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}<small>Para o app do celular${typeof planoAtual === 'function' && planoAtual() === 'essencial' ? ' (plano Pro)' : ''}</small></div>`; }
  box.innerHTML = `<div class="remst">${bolinhas(cor)}<div><b>${!on ? 'Acesso remoto desativado' : net ? 'Acesso remoto disponível' : 'Sem internet neste computador'}</b><small>${!on ? 'Ative para usar o sistema de casa, de outro lugar ou pelo celular.' : net ? 'Fica sempre ligado junto com o servidor. As bolinhas ficam verdes ao lado do relógio enquanto a loja estiver acessível de fora.' : 'Enquanto estiver sem internet, as bolinhas ficam vermelhas e o acesso de fora não funciona. A rede local continua normal.'}</small></div>
    <span class="grow"></span>${on ? `<span class="tag ok">Sempre ativado</span>` : `<button onclick="remotoAtivar(true)">Ativar acesso remoto</button>`}</div>
    ${on ? `<div class="remcod"><div class="grow"><small>Código de acesso da loja</small><b class="mono" id="remCod">${esc(codMostrar)}</b>
      <div class="row" style="gap:6px;justify-content:flex-start;margin-top:8px"><button class="secondary sm" onclick="remotoVer=!remotoVer;remotoPreencher()">${remotoVer ? 'Esconder' : 'Mostrar'}</button><button class="secondary sm" onclick="navigator.clipboard.writeText('${esc(cod)}');toast('Código copiado.')">Copiar</button><button class="secondary sm" onclick="remotoNovo()">Gerar novo código</button></div>
      <ol class="muted remsteps"><li>No computador de fora da loja, instale o AutoX.</li><li>Na primeira tela escolha <b>Acessar de fora da loja (acesso remoto)</b> e digite este código.</li><li>Entre com o usuário e a senha de sempre.</li></ol>
      <p class="muted" style="font-size:12px;margin:0">🔒 Os dados continuam guardados só neste computador e passam pela internet criptografados. Só entra quem tiver o código <b>e</b> um usuário com senha. Gere um código novo se alguém que tinha acesso sair da loja.</p></div>${qr}</div>` : ''}`;
}
async function remotoAtivar(on) {
  try { remotoPreencher(await window.api.ponteConfig({ ativo: on })); toast(on ? 'Acesso remoto ativado.' : 'Acesso remoto desativado.'); } catch (e) { alert(e.message); }
}
async function remotoNovo() {
  if (!confirm('Gerar um novo código de acesso?\n\nO código atual deixa de funcionar na hora: os computadores e celulares que acessam de fora vão precisar do código novo.')) return;
  try { remotoVer = true; remotoPreencher(await window.api.ponteConfig({ novoCodigo: true })); toast('Novo código gerado.'); } catch (e) { alert(e.message); }
}
if (window.api?.onPonte) window.api.onPonte(st => {
  remotoPreencher(st);
  // fora da loja: quando a loja volta a responder, reconecta sozinho
  if (st.modo === 'remoto' && st.loja && !booted && $('gate')?.style.display !== 'none' && /Não foi possível conectar/.test($('gate').textContent)) iniciar();
  if (st.modo === 'remoto' && booted) setOnline(!!st.loja);
});

(function () {
  const st = document.createElement('style');
  st.textContent = `.bol3{display:inline-flex;gap:4px;flex:none}.bol3 i{width:12px;height:12px;border-radius:50%;display:block;box-shadow:inset 0 -2px 0 rgba(0,0,0,.18)}
.bol3.verde i{background:#22c55e}.bol3.vermelha i{background:#ef4444}.bol3.cinza i{background:#94a3b8}
.remst{display:flex;align-items:center;gap:14px}.remst b{display:block}.remst small{color:var(--muted,#64748b);font-size:12.5px}
.remcod{display:flex;gap:18px;margin-top:14px;border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--soft)}
.remcod #remCod{display:block;font-size:20px;letter-spacing:1.5px;margin-top:2px}
.remsteps{font-size:13px;margin:12px 0 10px;padding-left:18px;line-height:1.6}
.remqr{text-align:center;width:160px;flex:none}.remqr svg{width:150px;height:150px;background:#fff;border-radius:8px}.remqr small{color:var(--muted,#64748b)}`;
  document.head.appendChild(st);
})();
