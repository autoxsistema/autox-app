/* ===== 4.4: planos AutoX Start, Pro e Premium (o id interno do Start continua 'essencial') =====
   O plano vem da licença (assinada pelo servidor de licenças). Módulos fora do plano aparecem com cadeado. */
const PLANOS_AG = { essencial: { nome: 'Start', nivel: 1 }, pro: { nome: 'Pro', nivel: 2 }, premium: { nome: 'Premium', nivel: 3 }, black: { nome: 'Black', nivel: 4 } };
// módulos que exigem plano acima do Start (o que não está aqui faz parte do Start)
const PLANO_MODULO = { [DESP]: 'pro', [ATPV]: 'pro', [CRLV]: 'pro', [ECRV]: 'pro', 'Pesquisa de Débitos': 'pro' };
const MOD_INFO = {
  [DESP]: ['despachante', 'Envie os dados da venda ou da transferência direto para o sistema do despachante, sem redigitar nada.'],
  [ATPV]: ['atpv', 'Registre a intenção de venda no e-CRV e gere a ATPV-e para o comprador assinar, com os dados da venda já preenchidos.'],
  [CRLV]: ['crlv', 'Consulte o licenciamento e imprima o CRLV-e em PDF direto do e-CRV, e anexe na ficha do veículo.'],
  [ECRV]: ['ecrv', 'Pesquise o veículo no Detran: cadastro, débitos, restrições, gravame e comunicação de venda.'],
  'Pesquisa de Débitos': ['debitos', 'Consulte os débitos do veículo (IPVA, licenciamento e multas) direto pela integração com o banco.']
};
const planoAtual = () => { const p = (NET.lic && NET.lic.plano) || NET.plano; return PLANOS_AG[p] ? p : 'essencial'; };
const planoNome = (p = planoAtual()) => PLANOS_AG[p].nome;
const liberado = pg => !PLANO_MODULO[pg] || PLANOS_AG[planoAtual()].nivel >= PLANOS_AG[PLANO_MODULO[pg]].nivel;
const emAvaliacao = () => NET.lic && NET.lic.modo === 'avaliacao';

function vBloqueado(pg) {
  const [img, txt] = MOD_INFO[pg] || ['config', ''];
  const req = planoNome(PLANO_MODULO[pg]);
  return `<div class="panel bloqpg"><div class="bloqimg"><img src="img/mod/${img}.jpg" alt=""><span>🔒</span></div>
    <div><span class="bloqtag">Plano ${req}</span><h2>${esc(rotulo(pg))}</h2><p>${txt}</p>
    <p class="muted">Este módulo faz parte do <b>AutoX ${req}</b>. Sua loja está no plano <b>${planoNome()}</b>.<br>Para liberar, fale com o suporte e mude de plano: o módulo é liberado sozinho, sem reinstalar e sem perder nenhum dado.</p>
    <div class="row" style="gap:8px;justify-content:flex-start">${can('config') ? `<button onclick="abrirAssinatura()">Ver minha licença e plano</button>` : ''}<button class="secondary" onclick="go('Dashboard')">Voltar ao painel</button></div></div></div>`;
}
function marcarPlano() {
  // nome do plano na marca do menu lateral
  const lt = document.querySelector('aside .logotxt span'); if (lt && lt.textContent !== planoNome()) lt.textContent = planoNome();
  document.title = 'AutoX ' + planoNome();
  // cadeados no menu
  document.querySelectorAll('#nav button').forEach(b => {
    const pg = Object.keys(PLANO_MODULO).find(p => b.textContent.includes(rotulo(p)));
    b.classList.toggle('bloq', !!pg && !liberado(pg));
    const t = b.firstChild; if (pg && !liberado(pg) && t && t.nodeType === 3 && !t.textContent.startsWith('🔒')) t.textContent = t.textContent.replace(/^\S+/, '🔒');
  });
  // textos fixos com o nome do produto acompanham o plano
  if (planoAtual() !== 'essencial') {
    const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (n.textContent.includes('AutoX Essencial')) n.textContent = n.textContent.replace(/AutoX Essencial/g, 'AutoX ' + planoNome());
  }
  // cadeados nos botões com imagem do painel
  document.querySelectorAll('#content .modbtn, #content .agbtn').forEach(b => {
    const m = (b.getAttribute('onclick') || '').match(/go\('([^']+)'\)/); const pg = m && m[1];
    const bloq = !!pg && !!PLANO_MODULO[pg] && !liberado(pg);
    b.classList.toggle('bloq', bloq);
    if (bloq && !b.querySelector('.lockico')) { b.insertAdjacentHTML('beforeend', `<span class="lockico">🔒</span>`); b.title = rotulo(pg) + ' — plano ' + planoNome(PLANO_MODULO[pg]); }
  });
}
const _render44 = window.render;
window.render = function () {
  _render44();
  if (!me) return;
  if (PLANO_MODULO[page] && !liberado(page)) { document.body.classList.remove('portalpage'); $('content').innerHTML = bannerLic() + vBloqueado(page); }
  marcarPlano();
};
// licença e plano em Configurações
const _licRender44 = window.renderLic;
window.renderLic = async function () { await _licRender44.apply(this, arguments); planoNaLicenca(); };
function planoNaLicenca() {
  const b = $('licBox'); if (!b || b.querySelector('.planobox')) return;
  const pl = planoAtual();
  b.insertAdjacentHTML('afterbegin', `<div class="planobox"><small>Plano</small><b>AutoX ${planoNome(pl)}</b>${emAvaliacao() ? '<span class="tag">avaliação: todos os módulos liberados</span>' : ''}
    <div class="planomods"><span class="ok">✓ Acesso remoto pelo computador</span>${Object.keys(PLANO_MODULO).map(p => `<span class="${liberado(p) ? 'ok' : 'no'}">${liberado(p) ? '✓' : '🔒'} ${esc(rotulo(p))}</span>`).join('')}<span class="${PLANOS_AG[pl].nivel >= 2 ? 'ok' : 'no'}">${PLANOS_AG[pl].nivel >= 2 ? '✓' : '🔒'} App de celular</span></div></div>`);
}
setInterval(() => { if (booted && page === 'Configurações') planoNaLicenca(); }, 1500);

(function () {
  const st = document.createElement('style');
  st.textContent = `#nav button.bloq{opacity:.6}
#content .modbtn.bloq,#content .agbtn.bloq{position:relative}
#content .modbtn.bloq img,#content .agbtn.bloq img{filter:grayscale(.85) brightness(.6)}
.lockico{position:absolute;top:50%;left:50%;transform:translate(-50%,-60%);font-size:22px;text-shadow:0 2px 6px rgba(0,0,0,.6);pointer-events:none}
.bloqpg{display:flex;gap:28px;align-items:center;padding:28px!important;max-width:920px}
.bloqimg{position:relative;flex:none}.bloqimg img{width:180px;height:180px;border-radius:24px;filter:grayscale(.6) brightness(.75);box-shadow:0 14px 30px rgba(0,0,0,.25)}
.bloqimg span{position:absolute;inset:0;display:grid;place-items:center;font-size:54px;text-shadow:0 4px 12px rgba(0,0,0,.5)}
.bloqpg h2{font-size:26px;margin:8px 0 8px}.bloqpg p{line-height:1.6}
.bloqtag{display:inline-block;background:linear-gradient(90deg,#2563eb,#10b981);color:#fff;font-weight:800;font-size:12px;letter-spacing:.5px;padding:4px 10px;border-radius:999px;text-transform:uppercase}
.planobox{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:12px;background:var(--soft)}
.planobox small{display:block;opacity:.7;font-size:12px}.planobox>b{font-size:18px;margin-right:8px}
.planomods{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.planomods span{font-size:12px;padding:3px 9px;border-radius:999px;background:#dcfce7;color:#166534}.planomods span.no{background:#e2e8f0;color:#475569}
@media (max-width:820px){.bloqpg{flex-direction:column;text-align:center}.bloqpg .row{justify-content:center!important}}`;
  document.head.appendChild(st);
})();
