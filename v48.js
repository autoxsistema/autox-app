/* ===== 4.8: AutoX — nova identidade visual (cores #121416, var(--ax), #C6CBD0, #FFFFFF). Tema claro é o padrão; o escuro continua no botão Tema. ===== */
(function () {
  const css = document.createElement('style'); css.id = 'autoxTema';
  css.textContent = `@font-face{font-family:Montserrat;src:url('fonts/Montserrat.ttf') format('truetype');font-weight:100 900;font-display:swap}
:root{--ax:#B9FA32;--ax-txt:#121416}
body{--ax-escuro:color-mix(in srgb,var(--ax) 45%,#121416);--axlink:var(--ax-escuro);--field:#ffffff;background:#eef0f2;color:#121416;--panel:#ffffff;--line:#dde1e5;--muted:#6b7280;--blue:#121416;--soft:#f3f4f6;--s1:#121416;--s2:var(--ax);--grid:#e5e7eb}
body.dark{--axlink:color-mix(in srgb,var(--ax) 80%,#fff);--field:#121416;background:#0f1113;color:#eef0f2;--panel:#181b1e;--line:#2a2f34;--muted:#8b939b;--soft:#1f2327;--blue:var(--ax);--s1:var(--ax);--s2:#C6CBD0;--grid:#25292d}
body,button,input,select,textarea{font-family:Montserrat,"Segoe UI",system-ui,sans-serif}
aside{background:#0b0c0e!important;color:#C6CBD0!important;border-right:1px solid #1d2125}
aside small,nav small{color:#5f676f!important}
nav button{color:#C6CBD0!important;border-radius:9px!important;font-size:13px!important;letter-spacing:-.15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
nav button:hover{background:#1a1d20!important;color:#fff!important}
nav button.active,nav button.active:hover{background:var(--ax)!important;color:var(--ax-txt)!important;font-weight:700!important}
nav .badge{background:var(--ax)!important;color:var(--ax-txt)!important}
.logo{display:block!important;height:58px;background:url('img/autox-logo-auto.png') left center/contain no-repeat;margin:0 4px;position:relative}
.logo::after{content:'';position:absolute;inset:0;background:var(--ax);-webkit-mask:url('img/autox-logo-x.png') left center/contain no-repeat;mask:url('img/autox-logo-x.png') left center/contain no-repeat}
.logo>*{display:none!important}
.brand{color:#6f777f!important;text-align:left!important;margin-left:6px!important;letter-spacing:2.4px!important}
button,.btnlike{background:var(--ax);color:var(--ax-txt);font-weight:700}
button:hover,.btnlike:hover{filter:brightness(1.05)}
button.secondary,.btnlike.secondary{background:var(--panel);color:inherit;filter:none}
button.danger,.btnlike.danger,button.red{background:#ef4444;color:#fff}
.tabs button{background:none!important;color:var(--muted)}
.tabs button.on{color:var(--txtax,#121416)!important;border-color:var(--ax)!important}
body.dark .tabs button.on{color:var(--ax)!important}
.chips button.on,.pills span.on{background:var(--ax)!important;color:var(--ax-txt)!important;border-color:var(--ax)!important}
.bar i{background:var(--ax)!important}
.carlink:hover{color:var(--ax-escuro)}body.dark .carlink:hover{color:var(--ax)}
a{color:inherit}
input:focus,select:focus,textarea:focus{outline:none;border-color:var(--ax)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--ax) 20%,transparent)}
input,select,textarea{border-color:var(--line)!important}
.tile,.panel{border-radius:14px}
body.dark dialog{background:#181b1e;border-color:#2a2f34}
th{letter-spacing:.8px}
/* login */
#gate,#gate.glogin{background:radial-gradient(1200px 700px at 18% 20%,#1c2024,#0b0c0e 70%)!important}
#gate.glogin::before{background:radial-gradient(600px 400px at 80% 90%,color-mix(in srgb,var(--ax) 12%,transparent),transparent 70%),radial-gradient(500px 360px at 70% 15%,rgba(198,203,208,.08),transparent 70%)!important}
.gl-brand img{display:none!important}
.gl-brand b,.gl-brand small{display:none!important}
.gl-brand{height:64px;width:300px;background:url('img/autox-logo.png') left center/contain no-repeat}
.gl-brand::after{content:"GESTÃO INTELIGENTE PARA REVENDAS";position:relative;top:48px;left:0;font-size:10.5px;letter-spacing:3px;color:#8b939b;font-weight:600;white-space:nowrap}
.gl-show h1 em{background:none!important;-webkit-background-clip:initial!important;background-clip:initial!important;color:var(--ax)!important}
.gl-hello{color:var(--ax)!important}
.gl-card{background:rgba(24,27,30,.78)!important;border-color:#2a2f34!important}
.gl-inp{background:#121416!important;border-color:#2f353b!important}
.gl-inp:focus-within{border-color:var(--ax)!important;box-shadow:0 0 0 4px color-mix(in srgb,var(--ax) 16%,transparent)!important}.gl-inp:focus-within>svg{color:var(--ax)!important}
.gl-inp input:-webkit-autofill{-webkit-box-shadow:0 0 0 40px #121416 inset!important}
.gl-btn{background:var(--ax)!important;color:var(--ax-txt)!important;box-shadow:0 10px 30px color-mix(in srgb,var(--ax) 18%,transparent)!important}
#gate input[type=checkbox]{accent-color:var(--ax)}
/* dashboard */
.hero{background:linear-gradient(110deg,#121416 0%,#1b1f23 60%,#121416 100%)!important;border:1px solid #23282d;position:relative;overflow:hidden}
.hero::after{content:"";position:absolute;right:-40px;top:-40px;width:460px;height:240px;background:repeating-linear-gradient(-62deg,transparent 0 26px,color-mix(in srgb,var(--ax) 9%,transparent) 26px 30px);pointer-events:none}
.hero>*{position:relative;z-index:1}
.hero button.ghost{border-color:#3a4148!important;background:transparent!important;color:#fff!important}
.hero button.ghost:first-of-type{background:var(--ax)!important;color:var(--ax-txt)!important;border-color:var(--ax)!important}
/* cards com cores variadas */
.tile:not(.ptile){background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 10%,var(--panel)),var(--panel) 65%)!important;border-top:4px solid var(--tc)!important}
.tile:not(.ptile):nth-child(6n+1){--tc:#84cc16!important}.tile:not(.ptile):nth-child(6n+2){--tc:#14b8a6!important}.tile:not(.ptile):nth-child(6n+3){--tc:#f59e0b!important}
.tile:not(.ptile):nth-child(6n+4){--tc:#8b5cf6!important}.tile:not(.ptile):nth-child(6n+5){--tc:#f43f5e!important}.tile:not(.ptile):nth-child(6n+6){--tc:#0ea5e9!important}
.tile:not(.ptile)>small:first-child{color:color-mix(in srgb,var(--tc) 72%,#121416)!important;font-weight:700}
body.dark .tile:not(.ptile)>small:first-child{color:color-mix(in srgb,var(--tc) 80%,#ffffff)!important}
.kpi{--card:var(--panel)}
.licbar.info{background:color-mix(in srgb,var(--ax) 8%,transparent)!important;color:inherit!important;border:1px solid color-mix(in srgb,var(--ax) 35%,transparent)}
body:not(.dark) .licbar.info{background:color-mix(in srgb,var(--ax) 12%,#fff)!important;border-color:color-mix(in srgb,var(--ax) 55%,#fff)}
.licbar.info button,.licbar.info .btnlike{background:var(--ax)!important;color:var(--ax-txt)!important}
button.on,.escolha.on{background:var(--ax)!important;color:var(--ax-txt)!important;border-color:var(--ax)!important}
.tabs button.on{background:none!important}
.rkbar{background:var(--ax)!important}.rktrack{background:color-mix(in srgb,var(--ax) 8%,transparent)!important}
span.tag:not(.ok):not(.warn):not(.bad):not(.cold):not(.purple){background:color-mix(in srgb,var(--ax) 14%,transparent);color:var(--ax-escuro)}body.dark span.tag:not(.ok):not(.warn):not(.bad):not(.cold):not(.purple){color:color-mix(in srgb,var(--ax) 60%,#fff)}
body.dark .debaviso,body.dark .warnbox,body.dark .nfamb{background:#22201a!important;color:#f3e3b3!important;border-color:#5c4b1f!important}
body.dark .nfamb.prod{background:color-mix(in srgb,var(--ax) 8%,transparent)!important;color:color-mix(in srgb,var(--ax) 35%,#fff)!important;border-color:color-mix(in srgb,var(--ax) 40%,transparent)!important}
body.dark .wpp-chat,body.dark .wpp-msgs{background:#101214!important}body.dark .wpp-m{background:#1f2327!important;color:#eef0f2}
body.dark form.wpp-env{background:var(--panel)!important}
body.dark label.on{background:color-mix(in srgb,var(--ax) 10%,transparent)!important}
body.dark .ecrv-bloco{background:var(--soft)!important}
body.dark .an-chip{background:#1f2327!important;color:#C6CBD0}body.dark .an-chip.ok{background:color-mix(in srgb,var(--ax) 16%,transparent)!important;color:color-mix(in srgb,var(--ax) 60%,#fff)}
.desp{--y:var(--ax)}
.chips button.on{background:var(--ax)!important;color:var(--ax-txt)!important;border-color:var(--ax)!important}
.proc:hover{border-color:var(--ax)!important}
.dlogo{color:var(--ax)!important;background:#121416!important}
.attach,body.dark .attach{color:var(--ax-escuro)!important}
body{--card:var(--panel)}
body.dark .crm-car{color:#C6CBD0!important}body.dark .crm-colh span{background:#2a2f34!important;color:#eef0f2}
.crm-card:hover{border-color:var(--ax)!important}.crm-col.sobre{background:color-mix(in srgb,var(--ax) 12%,transparent)!important}
body.dark .crm-prox{background:color-mix(in srgb,var(--ax) 10%,transparent)!important;color:color-mix(in srgb,var(--ax) 60%,#fff)!important}body.dark .crm-prox.atr{background:rgba(239,68,68,.15)!important;color:#fca5a5!important}
#content .panel{border-top:3px solid color-mix(in srgb,var(--ax) 55%,var(--line))!important}

/* placas Mercosul maiores */
.placa-ms,.muted .placa-ms{font-size:1.28em!important;min-width:6.2em!important}
.placa-ms b{padding:2px 8px 3px!important;letter-spacing:.1em!important}
h2 .placa-ms,h3 .placa-ms{font-size:.8em!important}
/* menu lateral: sublinhado verde no item sob o mouse */
nav button:not(.active):hover{text-decoration:underline!important;text-decoration-color:var(--ax)!important;text-decoration-thickness:2px!important;text-underline-offset:6px!important}
/* ícones dos módulos um pouco menores */
.modsrow{max-width:1060px;margin-left:auto!important;margin-right:auto!important}
.modbtn{background:var(--panel)!important}
.modbtn img{transform:none!important}
/* tela de entrada */
#gate.glogin{background:#0a0b0d!important}
#gate.glogin::before{display:none!important}
.gl2{width:100%!important;align-self:stretch;flex:1 1 auto;display:grid!important;grid-template-columns:1.15fr .85fr;min-height:100vh;max-width:none!important;padding:0!important;gap:0!important}
.gl2 .gl-show{position:relative;padding:58px 0 0 70px!important;overflow:hidden;background:none!important;border:0!important;min-height:100vh}
.gl2 .gl-show::before,.gl2 .gl-show::after{display:none!important}
.gl2 .gl-show h1{font:800 clamp(34px,4vw,58px)/1.08 Montserrat,"Segoe UI",sans-serif!important;color:#fff!important;margin:0!important;letter-spacing:-1px;position:relative;z-index:2}
.gl2 .gl-show h1 em{color:var(--ax)!important;font-style:normal;background:none!important;-webkit-text-fill-color:var(--ax)!important}
.gl2 .gl-carro{filter:hue-rotate(var(--ax-hue,0deg)) saturate(var(--ax-sat,1));-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 22%),linear-gradient(to left,transparent 0,#000 18%);-webkit-mask-composite:source-in;mask-composite:intersect;position:absolute;left:0;bottom:0;width:min(96%,980px);max-height:80vh;object-fit:contain;object-position:left bottom;z-index:1;pointer-events:none}
.gl2 .gl-side{display:flex!important;flex-direction:column;justify-content:center;align-items:center;padding:40px 48px!important;background:none!important}
.gl2 .gl-card{background:transparent!important;border:0!important;box-shadow:none!important;width:min(460px,100%)!important;padding:0!important;backdrop-filter:none!important}
.gl2 .gl-logo{display:block;width:92%;max-width:420px;margin:0 auto 30px}
.axlogo{aspect-ratio:530/114;position:relative;background:url('img/autox-logo-branco-auto.png') center/contain no-repeat}
.axlogo::after{content:'';position:absolute;inset:0;background:var(--ax);-webkit-mask:url('img/autox-logo-branco-x.png') center/contain no-repeat;mask:url('img/autox-logo-branco-x.png') center/contain no-repeat}
.gl2 .gl-hello{text-align:center;color:#8b939b!important;font-size:12.5px!important;letter-spacing:.4px;margin:0 0 18px!important;text-transform:none!important}
.gl2 .gl-lb{color:#C6CBD0!important}
.gl2 .gl-inp{border-radius:14px!important;min-height:54px;background:#0f1113!important;border:1px solid #3a3f45!important}
.gl2 .gl-inp input{color:#fff!important;font-size:15px!important}
.gl2 .gl-btn{min-height:56px;border-radius:14px!important;font-size:18px!important;font-weight:800!important;margin-top:8px}
.gl2 .gl-srv,.gl2 .gl-ver,.gl2 .gl-row{color:#8b939b!important}
.gl2 .gl-srv a{color:var(--ax)!important}
.gl2 .primacesso{background:color-mix(in srgb,var(--ax) 7%,transparent)!important;border:1px solid color-mix(in srgb,var(--ax) 30%,transparent)!important;color:#e5e7eb!important}
.gl2 .gl-chk input:checked+span{background:var(--ax)!important;border-color:var(--ax)!important;color:var(--ax-txt)!important}
@media(max-width:1000px){.gl2{grid-template-columns:1fr}.gl2 .gl-show{display:none!important}}
`;
  document.head.appendChild(css);
  })();

/* ===== 4.8.3: ícones do painel centralizados, mais por linha e com o nome em texto maior ===== */
const MOD_NOMES = { 'Estoque de veículos': 'Estoque', 'Avaliações / Entrada': 'Avaliações / Entrada', 'Emissão de NF': 'Emissão de NF', 'Financiamentos': 'Financiamentos', 'Configurações': 'Configurações', 'Pesquisa de Débitos': 'Pesquisa de Débitos' };
const modNome = p => {
  const r = MOD_NOMES[p] || (typeof rotulo === 'function' ? rotulo(p) : p);
  return /ATPV/.test(r) ? 'ATPV-e' : /CRLV/.test(r) ? 'Impressão CRLV‑e' : /E-?CRV|Pesquisas Detran/.test(r) ? 'Pesquisas E‑CRV' : /^ECV/.test(r) ? 'ECV' : /An[uú]ncios/.test(r) ? 'Anúncios' : /Nota Fiscal|NF/.test(r) ? 'Emissão de NF' : r;
};
function dashSegundaLinha() {
  const hero = $('content').querySelector('.hero'); if (!hero) return;
  hero.querySelectorAll('.ecrvbtn').forEach(b => b.remove());
  const r1 = $('content').querySelector('.modsrow'); if (!r1 || r1.classList.contains('modsgrid')) return;
  const qp = typeof avisosProm === 'function' ? avisosProm() : { venc: [], prox: [] }, np = qp.venc.length + qp.prox.length;
  const badge = p => p === 'Promissórias' && np ? np : p === CRM && leadsAtrasados() ? leadsAtrasados() : 0;
  const btn = ([p, k]) => `<button type="button" class="modbtn modx" onclick="go('${p}')" title="${esc(rotulo(p))}" aria-label="${esc(rotulo(p))}"><img src="img/mod2/${k}.jpg" alt=""><span${/^(Financiamentos|Configurações)$/.test(modNome(p)) ? ' class="longo"' : ''}>${esc(modNome(p)).replace('Financiamentos', 'Financia&shy;mentos').replace('Configurações', 'Configu&shy;rações')}</span>${badge(p) ? `<em>${badge(p)}</em>` : ''}</button>`;
  const L1 = MODS.filter(([, p]) => p !== DESP && p !== 'Pesquisa de Débitos' && p !== 'Configurações').map(([k, p]) => [p, k]);
  const iNf = L1.findIndex(([p]) => /NF/.test(p)); L1.splice(iNf < 0 ? L1.length : iNf + 1, 0, [FIN, 'financiamento'], [SEG, 'seguro']);
  L1.push(['Configurações', 'config']);
  const L2 = [[DESP, 'despachante'], ['Pesquisa de Débitos', 'debitos'], ...ECRV_MODS.map(([p, , k]) => [p, k]), [RENAVE, 'renave'], [ECV, 'ecv'], ...PREMIUM_MODS.filter(([p]) => p !== FIN).map(([p, k]) => [p, k])];
  const itens = [...L1, ...L2].filter(([p]) => podePagina(p));
  r1.classList.add('modsgrid'); r1.style.setProperty('--n', Math.ceil(itens.length / 2));   // duas linhas equilibradas e centralizadas
  r1.innerHTML = itens.map(btn).join('');
}
(function () {
  const st = document.createElement('style'); st.id = 'autoxMods';
  st.textContent = `
#content .modsrow.modsgrid{display:flex!important;flex-wrap:wrap;justify-content:center;gap:10px;max-width:calc(var(--n) * 104px + (var(--n) - 1) * 10px)!important;margin:14px auto 6px!important}
#content .modbtn.modx{width:clamp(70px,calc((100% - (var(--n) - 1) * 10px) / var(--n)),104px);container-type:inline-size;height:auto;aspect-ratio:1/1.06!important;box-shadow:0 2px 6px rgba(15,23,42,.12);display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;padding:8px 3px 0!important;background:rgb(239,246,253)!important;border:1px solid var(--line)!important;border-radius:13px!important;overflow:hidden}
body.dark #content .modbtn.modx{border-color:#2a2f34!important}
#content .modbtn.modx img{width:min(56px,54cqi)!important;height:min(56px,54cqi)!important;object-fit:contain;transform:none!important;flex:none}
#content .modbtn.modx span{display:block;margin-top:6px;color:#121416;font:700 clamp(11.5px,12.9cqi,13.4px)/1.12 Montserrat,"Segoe UI",sans-serif;letter-spacing:-.45px;text-align:center}
#content .modbtn.modx span.longo{font-size:clamp(11px,11.6cqi,12px);letter-spacing:-.5px}
#content .modbtn.modx:hover{border-color:var(--ax)!important;box-shadow:0 10px 22px rgba(15,23,42,.22),0 0 0 1px var(--ax)}
#content .modbtn.modx.bloq span{color:#6b7280}`;
  document.head.appendChild(st);
})();

/* ===== 4.8.4: plano contratado embaixo do logo AutoX no menu lateral ===== */
function axPlanoMenu() {
  const brand = document.querySelector('aside .brand'); if (!brand || typeof planoNome !== 'function') return;
  let el = document.getElementById('axPlano');
  if (!el) { el = document.createElement('div'); el.id = 'axPlano'; brand.before(el); }
  const av = typeof emAvaliacao === 'function' && emAvaliacao();
  const html = `<b class="${planoAtual()}">PLANO ${esc(planoNome().toUpperCase())}</b>${av ? '<i>em avaliação</i>' : ''}`;
  if (el.innerHTML !== html) el.innerHTML = html;
}
const _render48p = window.render;
window.render = function () { _render48p(); try { axPlanoMenu(); } catch { } };
(function () {
  const st = document.createElement('style');
  st.textContent = `#axPlano{display:flex;align-items:center;gap:8px;margin:2px 0 8px 8px;white-space:nowrap}
#axPlano b{padding:3px 10px;border-radius:999px;font:800 10.5px/1.4 Montserrat,"Segoe UI",sans-serif;letter-spacing:1.4px;background:var(--ax);color:var(--ax-txt)}
#axPlano b.essencial{background:#C6CBD0}
#axPlano i{font:600 11px Montserrat,"Segoe UI",sans-serif;font-style:normal;color:#8b939b}`;
  document.head.appendChild(st);
})();

/* ===== 4.8.5: tema personalizado — a loja escolhe a cor de destaque (tudo o que é verde-lima, inclusive o X do logo) ===== */
const AX_PADRAO = '#B9FA32';
const AX_CORES = [['Verde-lima (padrão)', '#B9FA32'], ['Amarelo', '#FACC15'], ['Dourado', '#E0B03A'], ['Laranja', '#FB923C'], ['Vermelho', '#EF4444'], ['Rosa', '#EC4899'], ['Roxo', '#A855F7'], ['Azul', '#3B82F6'], ['Ciano', '#22D3EE'], ['Verde', '#22C55E'], ['Prata', '#C6CBD0']];
const axHex = c => /^#[0-9a-f]{6}$/i.test(String(c || '')) ? String(c).toUpperCase() : AX_PADRAO;
function axHsl(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const sat = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, sat, l];
}
function axAplicarCor(cor) {
  const hex = axHex(cor), R = document.documentElement.style;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  R.setProperty('--ax', hex);
  R.setProperty('--ax-txt', lum > 0.55 ? '#121416' : '#ffffff');      // texto sobre a cor: escuro ou branco, o que for mais legível
  const [h0, s0] = axHsl(AX_PADRAO), [h1, s1] = axHsl(hex);
  R.setProperty('--ax-hue', Math.round(h1 - h0) + 'deg');              // traços da foto do carro na tela de entrada
  R.setProperty('--ax-sat', Math.max(0, Math.min(1.4, s1 / s0)).toFixed(2));
  window.__axCor = hex;
  try { localStorage.setItem('ax-cor', hex); } catch { }
}
const axCorLoja = () => axHex(typeof data !== 'undefined' && data && data.settings && data.settings.axCor);
try { axAplicarCor(localStorage.getItem('ax-cor') || AX_PADRAO); } catch { axAplicarCor(AX_PADRAO); }
function axSalvarCor(cor) {
  if (typeof can === 'function' && !can('config')) return toast('Só quem administra a loja pode mudar a cor do sistema.');
  data.settings.axCor = axHex(cor); axAplicarCor(cor); save(); render();
  toast(axHex(cor) === AX_PADRAO ? 'Cor padrão do AutoX restaurada.' : 'Cor do sistema atualizada para todos os computadores da loja.');
}
function axTema(modo) { const escuro = document.body.classList.contains('dark'); if ((modo === 'escuro') !== escuro) toggleTheme(); render(); }
function axPainelTema() {
  const cor = axCorLoja(), escuro = document.body.classList.contains('dark'), pode = typeof can !== 'function' || can('config');
  const pers = cor !== AX_PADRAO;
  return `<div class="axtema">
    <div class="axt-modos"><button class="${!escuro ? 'on' : ''}" onclick="axTema('claro')">☀ Claro</button><button class="${escuro ? 'on' : ''}" onclick="axTema('escuro')">☾ Escuro</button><button class="${pers ? 'on' : ''}" onclick="document.querySelector('.axt-cores').scrollIntoView({block:'nearest'})">🎨 Personalizado</button></div>
    <div class="axt-cores"><b>Cor do sistema</b><p class="muted">Troca todo o verde-lima do AutoX — botões, menu, destaques e o X do logo — pela cor da sua loja. Vale para todos os computadores e celulares da loja.</p>
      <div class="axt-sw">${AX_CORES.map(([n, c]) => `<button title="${n}" class="${c === cor ? 'on' : ''}" style="--c:${c}" ${pode ? `onclick="axSalvarCor('${c}')"` : 'disabled'}></button>`).join('')}
        <label class="axt-outra" title="Escolher outra cor"><input type="color" value="${cor}" ${pode ? `onchange="axSalvarCor(this.value)"` : 'disabled'}><span>Outra cor…</span></label></div>
      <div class="axt-prev"><span class="axt-chip">Botão</span><span class="axt-logo logo"></span><code>${cor}</code>${pers && pode ? `<button class="secondary sm" onclick="axSalvarCor('${AX_PADRAO}')">Restaurar padrão</button>` : ''}</div>
      ${pode ? '' : '<p class="muted">Só quem administra a loja pode mudar a cor.</p>'}
    </div></div>`;
}
function axAbrirTema(ev) {
  ev && ev.stopPropagation();
  let pop = document.getElementById('axTemaPop');
  if (pop) { pop.remove(); return; }
  pop = document.createElement('div'); pop.id = 'axTemaPop'; pop.innerHTML = axPainelTema(); document.body.appendChild(pop);
  const r = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : { right: innerWidth - 20, bottom: 80 };
  pop.style.top = (r.bottom + 8) + 'px'; pop.style.right = Math.max(12, innerWidth - r.right) + 'px';
  setTimeout(() => document.addEventListener('click', function f(e) { if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('click', f); } }), 0);
}
const _render48t = window.render;
window.render = function () {
  _render48t();
  try {
    if (axCorLoja() !== window.__axCor && typeof booted !== 'undefined' && booted) axAplicarCor(axCorLoja());
    document.querySelectorAll('button[onclick="toggleTheme()"]').forEach(b => {
      if (/Alternar tema/.test(b.textContent)) b.outerHTML = axPainelTema();
      else b.setAttribute('onclick', 'axAbrirTema(event)');
    });
    const pop = document.getElementById('axTemaPop'); if (pop) pop.innerHTML = axPainelTema();
  } catch (e) { console.error(e); }
};
(function () {
  const st = document.createElement('style');
  st.textContent = `#axTemaPop{position:fixed;z-index:9000;width:min(420px,92vw);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;box-shadow:0 24px 60px rgba(0,0,0,.28)}
.axt-modos{display:flex;gap:6px;flex-wrap:wrap}.axt-modos button{flex:1;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:6px;background:var(--soft)!important;color:inherit!important;border:1px solid var(--line)!important;font-weight:700}
.axt-modos button.on{background:var(--ax)!important;color:var(--ax-txt)!important;border-color:var(--ax)!important}
.axt-cores{margin-top:14px}.axt-cores p{margin:4px 0 10px;font-size:12.5px}
.axt-sw{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.axt-sw>button{width:30px;height:30px;min-width:0;padding:0!important;border-radius:50%!important;background:var(--c)!important;border:2px solid var(--panel)!important;box-shadow:0 0 0 1px var(--line);cursor:pointer}
.axt-sw>button.on{box-shadow:0 0 0 2px var(--panel),0 0 0 4px var(--c)}
.axt-outra{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;cursor:pointer}.axt-outra input{width:32px;height:32px;padding:0;border:0;background:none;cursor:pointer}
.axt-prev{display:flex;align-items:center;gap:12px;margin-top:12px;flex-wrap:wrap}.axt-chip{background:var(--ax);color:var(--ax-txt);font-weight:700;border-radius:9px;padding:6px 12px;font-size:12.5px}
.axt-logo.logo{width:130px;height:30px;margin:0;background-color:#121416;border-radius:8px;background-origin:content-box;padding:4px 8px}
.axt-logo.logo::after{inset:4px 8px}
.axt-prev code{font-size:12px;color:var(--muted)}
.panel .axtema{margin-top:6px;max-width:560px}`;
  document.head.appendChild(st);
})();

/* ===== 4.8.5: saudação fixa no centro do topo de todas as telas (data + "Olá, usuário") ===== */
function axSaudacao() {
  const hd = document.querySelector('main header') || document.querySelector('header'); if (!hd) return;
  let el = document.getElementById('axSaud');
  if (!el) { el = document.createElement('div'); el.id = 'axSaud'; hd.appendChild(el); }
  const dia = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase();
  const nome = String((typeof me !== 'undefined' && me && (me.nome || me.login)) || '').trim().split(/\s+/)[0] || '';
  const prim = nome ? nome.charAt(0).toUpperCase() + nome.slice(1).toLowerCase() : '';
  const html = `<small>${esc(dia)}</small><b>Olá${prim ? ', <span>' + esc(prim) + '</span>' : ''}</b>`;
  if (el.innerHTML !== html) el.innerHTML = html;
  // em telas estreitas ou com título comprido, some para não ficar por cima do título nem dos botões
  el.style.visibility = 'hidden';
  requestAnimationFrame(() => {
    const t = hd.firstElementChild, bt = hd.querySelector('.row'), r = el.getBoundingClientRect();
    const tr = t ? Math.max(...[...t.children].map(c => { const g = document.createRange(); g.selectNodeContents(c); return g.getBoundingClientRect().right; })) : 0;
    const bl = bt ? bt.getBoundingClientRect().left : innerWidth;
    el.style.visibility = (tr + 16 < r.left && r.right + 16 < bl) ? 'visible' : 'hidden';
  });
}
const _render48s = window.render;
window.render = function () { _render48s(); try { axSaudacao(); } catch { } };
setInterval(() => { try { axSaudacao(); } catch { } }, 60000);   // troca a data à meia-noite
(function () {
  const st = document.createElement('style');
  st.textContent = `main header{position:relative}
#axSaud{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;white-space:nowrap}
#axSaud small{display:block;font:700 11.5px/1.3 Montserrat,"Segoe UI",sans-serif;letter-spacing:2.2px;color:var(--muted)}
#axSaud b{display:block;font:800 22px/1.25 Montserrat,"Segoe UI",sans-serif;letter-spacing:-.3px}
#axSaud b span{color:var(--axlink)}
@media(max-width:1100px){#axSaud{display:none}}`;
  document.head.appendChild(st);
})();

/* ===== 4.8.6: telas com 7 ou mais cards (Financeiro etc.) ficam em linhas de 4, para os valores caberem ===== */
(function () {
  const st = document.createElement('style');
  st.textContent = `.cards:not(.seven):has(> .tile:nth-child(7)){grid-template-columns:repeat(4,minmax(0,1fr))!important}
@media(max-width:900px){.cards:not(.seven):has(> .tile:nth-child(7)){grid-template-columns:repeat(2,minmax(0,1fr))!important}}
.cards .tile strong{overflow-wrap:anywhere}`;
  document.head.appendChild(st);
})();

/* ===== 4.8.7 ===== */
(function () {
  const st = document.createElement('style');
  st.textContent = `nav.avnav button:not(.on):hover{background:var(--soft)!important;color:inherit!important;text-decoration:none!important;border-color:var(--line)!important}
nav.avnav button:hover{text-decoration:none!important}
nav.avnav button.on:hover{text-decoration:none!important;background:color-mix(in srgb,var(--ax) 30%,#fff)!important;color:#121416!important;border-color:var(--ax)!important}
nav.avnav button:not(.on):hover{border-color:var(--ax)!important;box-shadow:0 0 0 1px var(--ax)}
.site-logo{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center}.site-logo .sl-lbl{grid-column:1/-1;font-size:13px}
.site-logo .sl-box{width:150px;height:84px;border:1px dashed var(--line);border-radius:12px;display:grid;place-items:center;background:repeating-conic-gradient(#f1f5f9 0 25%,#fff 0 50%) 0 0/16px 16px;overflow:hidden}
.site-logo .sl-box img{max-width:92%;max-height:80%;object-fit:contain}.site-logo .sl-box span{font-size:12px;color:var(--muted)}
.site-logo .sl-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.site-logo .sl-acts small{flex-basis:100%}
.mdl dd:has(.placa-ms){overflow:visible;display:flex;justify-content:flex-end;align-items:center}
.mdl .placa-ms{font-size:1em}`;
  document.head.appendChild(st);
})();
/* Agenda: tipo livre (lista sugerida + digitação) */
(function () {
  new MutationObserver(() => {
    document.querySelectorAll('select[name="tipo"]').forEach(sel => {
      if (!sel.closest('#dlg') || ![...sel.options].some(o => o.value === 'Test drive')) return;
      const inp = document.createElement('input');
      inp.name = 'tipo'; inp.setAttribute('list', 'axAgTipos'); inp.autocomplete = 'off';
      inp.placeholder = 'Escolha ou digite'; inp.value = sel.value; inp.className = sel.className;
      let dl = document.getElementById('axAgTipos');
      if (!dl) { dl = document.createElement('datalist'); dl.id = 'axAgTipos'; document.body.appendChild(dl); }
      dl.innerHTML = [...sel.options].map(o => `<option value="${esc(o.value)}"></option>`).join('');
      inp.addEventListener('focus', () => { inp.dataset.v = inp.value; inp.value = ''; if (inp.showPicker) try { inp.showPicker(); } catch { } });
      inp.addEventListener('blur', () => { if (!inp.value.trim()) inp.value = inp.dataset.v || 'Outro'; });
      sel.replaceWith(inp);
    });
  }).observe(document.body, { childList: true, subtree: true });
})();
/* Arquivo: miniatura da primeira página dos PDFs */
const _axPdfCache = {};
async function arqPdfThumbs() {
  const els = [...document.querySelectorAll('.arqpdf[data-pdf]')];
  if (!els.length) return;
  let pdfjs; try { pdfjs = await carregarPdfjs(); } catch { return; }
  for (const el of els) {
    const id = el.dataset.pdf;
    try {
      if (!_axPdfCache[id]) {
        const b = await FileDB.get(id); if (!b) continue;
        const doc = await pdfjs.getDocument({ data: new Uint8Array(await b.arrayBuffer()), isEvalSupported: false }).promise;
        const pg = await doc.getPage(1), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 360 / v0.width });
        const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
        const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
        await pg.render({ canvasContext: ctx, viewport: vp }).promise;
        _axPdfCache[id] = cv.toDataURL('image/jpeg', .85); doc.destroy();
      }
      if (!el.isConnected) continue;
      const img = document.createElement('img'); img.className = 'pdfprev'; img.alt = ''; img.src = _axPdfCache[id];
      el.replaceWith(img);
    } catch (e) { }
  }
}
