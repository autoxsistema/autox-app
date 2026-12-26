/* ================= AutoX — rede local, login, perfis, licença ================= */
const NET = { url: '', token: '', rev: 0, online: true, lic: null, equipe: [], modo: '', loja: '', cfg: null };
let me = null;
const PERFIL_NOME = { admin: 'Administrador', vendedor: 'Vendedor', auxiliar: 'Auxiliar' };
const PERFIL_DESC = {
  admin: 'Acesso total: custos, financeiro, exclusões, usuários, backup e assinatura.',
  vendedor: 'Estoque com preços de venda (sem custos), clientes, avaliações, vistorias, as próprias vendas e despachante.',
  auxiliar: 'Cadastro de veículos e despesas, clientes, avaliações, vistorias e despachante. Sem vendas e financeiro.'
};
const PAGINAS = {
  admin: null,
  vendedor: ['Dashboard', 'Avaliações', 'Estoque de veículos', 'Clientes', 'Vistorias', 'Vendas', 'Patrick Despachante'],
  auxiliar: ['Dashboard', 'Avaliações', 'Estoque de veículos', 'Clientes', 'Vistorias', 'Patrick Despachante']
};
function podePagina(p) { if (!me) return false; const L = PAGINAS[me.perfil]; return !L || L.includes(p); }
function can(k) {
  if (!me) return false; const p = me.perfil;
  switch (k) {
    case 'custos': return p !== 'vendedor';
    case 'vendas': return p !== 'auxiliar';
    case 'editarVeiculo': return p !== 'vendedor';
    case 'excluirAnexo': return p !== 'vendedor';
    default: return p === 'admin'; // excluir, aprovar, config, financeiro
  }
}
// Esconde colunas de tabela conforme o perfil
function tableHide(ocultas, cond, head, rows, right = []) {
  if (!cond) return table(head, rows, right);
  const idx = head.map((h, i) => ocultas.includes(h) ? i : -1).filter(i => i >= 0);
  const keep = (_, i) => !idx.includes(i);
  const map = head.map((_, i) => i).filter(i => !idx.includes(i));
  return table(head.filter(keep), rows.map(r => r.filter(keep)), right.map(i => map.indexOf(i)).filter(i => i >= 0));
}

/* ---------- comunicação com o servidor ---------- */
function erroRede() { const e = new Error('Sem conexão com o servidor do AutoX (' + NET.url.replace(/^https?:\/\//, '') + '). Confira se o computador servidor está ligado e na mesma rede.'); e.rede = true; return e; }
async function req(path, { method = 'GET', body, raw, headers = {} } = {}) {
  let r;
  try {
    r = await fetch(NET.url + path, { method, headers: { ...(NET.token ? { Authorization: 'Bearer ' + NET.token } : {}), ...(body !== undefined && !raw ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: raw ? body : body !== undefined ? JSON.stringify(body) : undefined });
  } catch { setOnline(false); throw erroRede(); }
  if (r.headers.get('X-Ponte') === 'offline') { setOnline(false); let j = null; try { j = await r.json(); } catch {} throw Object.assign(new Error((j && j.erro) || 'O servidor da loja está desligado ou sem internet.'), { status: 503 }); }
  setOnline(true);
  if (r.ok) return r;
  let j = null; try { j = await r.json(); } catch {}
  const e = new Error((j && j.erro) || 'Erro ' + r.status + ' no servidor.'); e.status = r.status; e.dados = j;
  if (r.status === 401 && me && !/\/api\/(login|setup|me\/senha)/.test(path)) sessaoEncerrada(e.message);
  if (r.status === 402 && j) { NET.lic = { ...(NET.lic || {}), somenteLeitura: true, mensagem: j.erro }; }
  throw e;
}
const apiJ = async (path, o) => (await req(path, o)).json();
async function apiBytes(path) {
  const r = await req(path);
  return { buf: await r.arrayBuffer(), nome: decodeURIComponent(r.headers.get('X-Arquivo-Nome') || 'arquivo'), tipo: decodeURIComponent(r.headers.get('X-Arquivo-Tipo') || '') };
}
function setOnline(v) { if (NET.online === v) return; NET.online = v; const b = $('netbar'); if (b) { b.style.display = v ? 'none' : 'block'; if (NET.modo === 'remoto') b.textContent = '⚠ O servidor da loja está desligado ou sem internet (bolinhas vermelhas). Tentando reconectar… As alterações feitas agora serão enviadas quando a loja voltar.'; } renderUserbox(); }

/* ---------- arquivos anexados: ficam no banco do servidor ---------- */
const FileDB = {
  async put(id, file) { await req('/api/arquivos', { method: 'POST', raw: true, body: await file.arrayBuffer(), headers: { 'X-Arquivo-Id': id, 'X-Arquivo-Nome': encodeURIComponent(file.name), 'X-Arquivo-Tipo': encodeURIComponent(file.type || '') } }); },
  async get(id) { const r = await apiBytes('/api/arquivos/' + id); return new Blob([r.buf], { type: r.tipo }); },
  async del(id) { try { await req('/api/arquivos/' + id, { method: 'DELETE' }); } catch {} }
};
async function openFile(id) { try { const r = await apiBytes('/api/arquivos/' + id); const o = await window.api.openBytes(r.nome, new Uint8Array(r.buf)); if (!o.ok) alert(o.error || 'Não foi possível abrir o arquivo.'); } catch (e) { alert(e.message); } }
async function saveFileAs(id) { try { const r = await apiBytes('/api/arquivos/' + id); const o = await window.api.saveBytes(r.nome, new Uint8Array(r.buf)); if (o.ok) toast('Cópia salva.'); } catch (e) { alert(e.message); } }
async function storeFile(file) { if (file.size > 50 * 1024 * 1024) throw new Error('Arquivo acima de 50 MB.'); const id = 'f' + uid(); await FileDB.put(id, file); return { fileId: id, name: file.name, size: file.size, type: file.type, at: Date.now() }; }

/* ---------- sincronização dos registros entre os computadores ---------- */
const COLS = ['cars', 'sales', 'evaluations', 'inspections', 'clients', 'agenda', 'despesas', 'leads', 'financiamentos', 'desp.processes', 'desp.atpv', 'desp.crlv', 'desp.quotes', 'desp.notifs'];
const colGet = c => c.startsWith('desp.') ? (data.desp[c.slice(5)] ||= []) : (data[c] ||= []);
function localJson(c, id) {
  if (c === 'settings') return JSON.stringify(data.settings);
  const x = colGet(c).find(r => String(r.id) === String(id)); return x ? JSON.stringify(x) : undefined;
}
function snapshot() {
  const m = new Map();
  for (const c of COLS) for (const x of colGet(c)) if (x && x.id != null) m.set(c + '|' + x.id, JSON.stringify(x));
  if (can('config')) m.set('settings|main', JSON.stringify(data.settings));
  return m;
}
function aplicar(c, id, v) {
  if (c === 'settings') { if (v) data.settings = v; return; }
  const arr = colGet(c), i = arr.findIndex(r => String(r.id) === String(id));
  if (v == null) { if (i >= 0) arr.splice(i, 1); } else if (i >= 0) arr[i] = v; else arr.push(v);
}
function montar(d) {
  const o = { cars: d.cars, sales: d.sales, evaluations: d.evaluations, inspections: d.inspections, clients: d.clients, agenda: d.agenda || [], despesas: d.despesas || [], leads: d.leads || [], financiamentos: d.financiamentos || [], desp: {}, settings: d.settings || undefined };
  for (const k of ['processes', 'atpv', 'crlv', 'quotes', 'notifs']) o.desp[k] = d['desp.' + k] || [];
  for (const x of o.desp.notifs) if (x.id == null) x.id = uid();
  return o;
}
let synced = new Map(), syncT = null, syncing = false, syncAgain = false;
function save() { if (!booted) return; clearTimeout(syncT); syncT = setTimeout(enviar, 120); }
async function enviar() {
  if (!booted || !NET.token) return;
  if (syncing) { syncAgain = true; return; }
  const cur = snapshot(), up = [], del = [], sent = new Map();
  for (const [k, v] of cur) if (synced.get(k) !== v) { const i = k.indexOf('|'); up.push({ c: k.slice(0, i), id: k.slice(i + 1), v: JSON.parse(v) }); sent.set(k, v); }
  for (const k of synced.keys()) if (!cur.has(k)) { const i = k.indexOf('|'); del.push({ c: k.slice(0, i), id: k.slice(i + 1) }); }
  if (!up.length && !del.length) return;
  syncing = true;
  try {
    const r = await apiJ('/api/sync', { method: 'POST', body: { up, del } });
    let mudou = false;
    for (const s of r.saved) {
      const k = s.c + '|' + s.id;
      if (s.v == null) { synced.delete(k); continue; }
      const j = JSON.stringify(s.v);
      if (j !== sent.get(k) && localJson(s.c, s.id) === sent.get(k)) { aplicar(s.c, s.id, s.v); mudou = true; }
      synced.set(k, j);
    }
    if (r.rejected.length) {
      for (const x of r.rejected) { aplicar(x.c, x.id, x.v); const k = x.c + '|' + x.id; if (x.v == null) synced.delete(k); else synced.set(k, JSON.stringify(x.v)); }
      mudou = true; alert('Algumas alterações não foram salvas:\n' + [...new Set(r.rejected.map(x => x.erro))].join('\n'));
    }
    if (mudou) { data = migrate(data); bgRender(); }
  } catch (e) {
    if (e.rede) { setTimeout(enviar, 4000); }
    else if (e.status === 402) { alert(e.message + '\n\nA alteração não foi salva.'); await recarregar(); }
    else if (e.status !== 401) { alert('Não foi possível salvar: ' + e.message); }
  } finally {
    syncing = false;
    if (syncAgain) { syncAgain = false; enviar(); }
  }
}
async function puxar() {
  if (!NET.token || !booted || syncing) return;
  try {
    const r = await apiJ('/api/mudancas?desde=' + NET.rev);
    const antes = JSON.stringify(NET.lic); NET.lic = r.licenca;
    const aplicados = [];
    for (const ch of r.changes) {
      const k = ch.c + '|' + ch.id, loc = localJson(ch.c, ch.id);
      if (loc !== undefined && synced.has(k) && loc !== synced.get(k)) continue; // edição local ainda não enviada
      const j = ch.v == null ? undefined : JSON.stringify(ch.v);
      if (j === loc) { if (j !== undefined) synced.set(k, j); continue; }
      aplicar(ch.c, ch.id, ch.v); aplicados.push(ch);
    }
    NET.rev = r.rev;
    if (aplicados.length) {
      data = migrate(data);
      for (const ch of aplicados) { const k = ch.c + '|' + ch.id, loc = localJson(ch.c, ch.id); if (loc === undefined) synced.delete(k); else synced.set(k, loc); }
      bgRender();
    } else if (antes !== JSON.stringify(NET.lic)) bgRender();
  } catch {}
}
async function recarregar() {
  const r = await apiJ('/api/dados');
  NET.rev = r.rev; NET.equipe = r.equipe || []; NET.lic = r.licenca;
  data = migrate(montar(r.data)); synced = snapshot();
  render();
}

/* ---------- telas de acesso ---------- */
function gate(html) {
  let g = $('gate'); if (!g) { g = document.createElement('div'); g.id = 'gate'; document.body.appendChild(g); }
  g.innerHTML = `<div class="gatecard"><div class="gatelogo"><img src="logo.png" alt=""><div><b>AutoX <span>${({ pro: 'Pro', premium: 'Premium', black: 'Black' })[NET.plano] || 'Start'}</span></b><small>GESTÃO PARA REVENDAS</small></div></div>${html}</div><p class="gatever">Versão ${esc(NET.cfg?.versao || '')} • ${esc(NET.cfg?.computador || '')}</p>`;
  g.classList.remove('glogin'); g.style.display = 'grid'; const f = g.querySelector('input:not([type=hidden])'); if (f) f.focus();
}
function fecharGate() { const g = $('gate'); if (g) g.style.display = 'none'; }
const gateErro = m => `<p class="gateerr">${esc(m)}</p>`;

async function iniciar() {
  if (!window.api) { gate('<p>Abra o AutoX pelo programa instalado no computador.</p>'); return; }
  gate('<p class="muted">Conectando…</p>');
  const c = NET.cfg = await window.api.getCfg();
  if (!c.cfg) return gateModo();
  NET.url = c.url; NET.modo = c.cfg.modo;
  if (c.erro) return gateSemServidor(c.erro);
  let ping;
  try { ping = await apiJ('/api/ping'); } catch (e) { return gateSemServidor(e.message); }
  if (ping.app !== 'autox') return gateSemServidor('O endereço informado não é um servidor do AutoX.');
  NET.loja = ping.loja || ''; NET.senhaPadrao = !!ping.senhaPadrao; NET.plano = ping.plano || NET.plano; NET.celularExige = ping.celular || NET.celularExige;
  if (ping.precisaAdmin) return gateAdmin();
  const t = sessionStorage.getItem('ax-token');
  if (t) { NET.token = t; try { const r = await apiJ('/api/me'); return entrar(r.usuario); } catch { NET.token = ''; sessionStorage.removeItem('ax-token'); } }
  gateLogin();
}
function gateModo(msg = '') {
  gate(`<h2>Como este computador vai funcionar?</h2>${msg ? gateErro(msg) : ''}
  <div class="modos">
   <button class="modo" onclick="escolherServidor()"><b>🖥 Este computador é o servidor da loja</b><small>Guarda o banco de dados com todos os cadastros e arquivos. Escolha no computador principal, que fica ligado durante o expediente.</small></button>
   <button class="modo" onclick="gateTerminal()"><b>🔗 Conectar a um servidor da rede</b><small>Para os demais computadores da loja. Eles acessam o mesmo banco do servidor.</small></button>
   <button class="modo" onclick="gateRemoto()"><b>🌐 Acessar de fora da loja (acesso remoto)</b><small>Para usar em casa ou em outro lugar, pela internet. Precisa do código de acesso que aparece no servidor, em Configurações › Acesso remoto.</small></button>
  </div>`);
}
function gateRemoto(msg = '', codigo = '') {
  gate(`<h2>Acesso remoto</h2><p class="muted">Digite o código de acesso da loja. Ele aparece no computador servidor, em <b>Configurações › Acesso remoto</b>.</p>${msg ? gateErro(msg) : ''}
  <form onsubmit="event.preventDefault();conectarRemoto(this)"><label>Código de acesso<input name="codigo" required placeholder="AX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" value="${esc(codigo)}" style="font-family:monospace;letter-spacing:1px;text-transform:uppercase" autocomplete="off" spellcheck="false"></label>
  <div class="row"><button type="button" class="secondary" onclick="gateModo()">Voltar</button><button>Conectar</button></div></form>
  <p class="muted" style="font-size:12px">Os dados continuam guardados só no computador da loja e passam pela internet criptografados. O servidor precisa estar ligado (bolinhas verdes ao lado do relógio).</p>`);
}
async function conectarRemoto(f) {
  const b = f.querySelector('button:not(.secondary)'); b.disabled = true; b.textContent = 'Conectando à loja…';
  try { await window.api.setCfg({ modo: 'remoto', codigo: f.codigo.value }); iniciar(); } catch (e) { gateRemoto(e.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, ''), f.codigo.value); }
}
async function escolherServidor() {
  if (!confirm('Usar ESTE computador como servidor da loja?\n\nO banco de dados com todos os cadastros e arquivos ficará aqui. Ele precisa estar ligado para os outros computadores acessarem o sistema.\n\nNo primeiro uso, o Windows pode pedir para liberar o programa no Firewall: permita em redes privadas.')) return;
  try { await window.api.setCfg({ modo: 'servidor' }); iniciar(); } catch (e) { gateModo(e.message); }
}
async function gateTerminal(msg = '') {
  gate(`<h2>Conectar a um servidor</h2><p class="muted">Procurando servidores do AutoX na rede…</p>${msg ? gateErro(msg) : ''}<div id="achados"></div>
  <form onsubmit="event.preventDefault();conectarEm(this.ip.value)"><label>Ou digite o endereço do servidor<input name="ip" placeholder="Ex.: 192.168.0.10" required></label><div class="row"><button type="button" class="secondary" onclick="gateModo()">Voltar</button><button>Conectar</button></div></form>
  <p class="muted" style="font-size:12px">O endereço aparece no computador servidor, em Configurações › Rede local.</p>`);
  const L = await window.api.procurarServidores();
  const a = $('achados'); if (!a) return;
  a.previousElementSibling.textContent = L.length ? 'Servidores encontrados:' : 'Nenhum servidor encontrado automaticamente.';
  a.innerHTML = L.map(s => `<button class="modo" onclick="conectarEm('${esc(s.url)}')"><b>${esc(s.loja || 'AutoX')}</b><small>${esc(s.computador)} • ${esc(s.url.replace('http://', ''))}</small></button>`).join('');
}
async function conectarEm(url) {
  try { await window.api.setCfg({ modo: 'terminal', servidor: url }); iniciar(); } catch (e) { gateTerminal(e.message); }
}
function gateSemServidor(msg) {
  gate(`<h2>Não foi possível conectar</h2>${gateErro(msg)}<p class="muted">${NET.modo === 'servidor' ? 'Este computador está configurado como servidor.' : NET.modo === 'remoto' ? '🌐 Acesso remoto. O computador servidor da loja precisa estar ligado e com internet (bolinhas verdes ao lado do relógio).' : 'Servidor configurado: ' + esc(NET.url.replace('http://', ''))}</p>
  <div class="row"><button class="secondary" onclick="trocarModo()">Trocar servidor / modo</button><button onclick="iniciar()">Tentar novamente</button></div>`);
}
async function trocarModo() { if (!confirm('Trocar a forma como este computador se conecta?\nNenhum dado é apagado.')) return; await window.api.resetCfg(); NET.token = ''; sessionStorage.removeItem('ax-token'); iniciar(); }
function gateAdmin(msg = '') {
  gate(`<h2>Primeiro acesso: crie o administrador</h2><p class="muted">O administrador tem acesso total e cadastra os demais usuários (vendedores e auxiliares).</p>${msg ? gateErro(msg) : ''}
  <form onsubmit="event.preventDefault();criarAdmin(this)"><label>Nome<input name="nome" required autocomplete="name"></label><label>Login (sem espaços)<input name="login" required autocomplete="username" pattern="[A-Za-z0-9._\\-]{3,30}"></label>
  <label>E-mail (para recuperar a senha)<input name="email" type="email" required autocomplete="email"></label>
  <div class="grid2"><label>Senha (mín. 6)<input name="senha" type="password" required minlength="6" autocomplete="new-password"></label><label>Repita a senha<input name="senha2" type="password" required minlength="6" autocomplete="new-password"></label></div><button style="width:100%">Criar administrador e entrar</button></form>`);
}
async function criarAdmin(f) {
  if (f.senha.value !== f.senha2.value) return gateAdmin('As senhas não conferem.');
  try { const r = await apiJ('/api/setup', { method: 'POST', body: { nome: f.nome.value, login: f.login.value, email: f.email.value, senha: f.senha.value } }); NET.token = r.token; entrar(r.usuario); }
  catch (e) { gateAdmin(e.message); }
}
const GL_MODS = ['avaliacoes', 'estoque', 'clientes', 'vistorias', 'vendas', 'promissorias', 'financeiro', 'arquivo', 'nf', 'despachante', 'debitos', 'agenda'];
const glIco = { user: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>', lock: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>', eye: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>' };
function gateLogin(msg = '', loginDigitado = '') {
  let g = $('gate'); if (!g) { g = document.createElement('div'); g.id = 'gate'; document.body.appendChild(g); }
  const lembrar = localStorage.getItem('ax-lembrar') !== '0';
  const login = loginDigitado || (NET.senhaPadrao ? 'Admin' : (lembrar ? localStorage.getItem('ax-ultimo-login') : '')) || '';
  g.innerHTML = `<div class="gl gl2">
  <section class="gl-show">
    <h1>Sua revenda inteira,<br><em>num só lugar.</em></h1>
    <img class="gl-carro" src="img/login-carro.jpg" alt="">
  </section>
  <section class="gl-side"><div class="gl-card">
    <div class="gl-logo axlogo" role="img" aria-label="AutoX"></div>
    <div class="gl-hello">${NET.loja ? esc(NET.loja) : 'Bem-vindo de volta'} • AutoX ${({ pro: 'Pro', premium: 'Premium', black: 'Black' })[NET.plano] || 'Start'}</div>
    ${msg ? gateErro(msg) : ''}
    <form onsubmit="event.preventDefault();fazerLogin(this)">
      <label class="gl-lb">Usuário</label>
      <div class="gl-inp">${glIco.user}<input name="login" required autocomplete="username" spellcheck="false" value="${esc(login)}"></div>
      <label class="gl-lb">Senha</label>
      <div class="gl-inp">${glIco.lock}<input name="senha" type="password" required autocomplete="current-password" onkeyup="glCaps(event)" onkeydown="glCaps(event)"><button type="button" class="gl-eye" title="Mostrar senha" onclick="const i=this.previousElementSibling;i.type=i.type==='password'?'text':'password';i.focus()">${glIco.eye}</button></div>
      <div class="gl-row"><label class="gl-chk"><input type="checkbox" name="lembrar" ${lembrar ? 'checked' : ''}><span></span>Lembrar meu usuário</label><span class="gl-caps" id="glCaps">Caps Lock desligado</span></div>
      <button class="gl-btn">Entrar <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
    </form>
    <div style="text-align:center;margin-top:12px"><a href="#" class="gl-esq" style="color:#b8f02f;font-size:13px;font-weight:600" onclick="gateEsqueci('',document.querySelector('#gate input[name=login]').value);return false">Esqueci minha senha</a></div>
    <div style="text-align:center;margin-top:10px;font-size:11.5px;opacity:.7"><a href="https://www.autoxsistema.com.br/termos.html" target="_blank" style="color:inherit">Termos de uso</a> · <a href="https://www.autoxsistema.com.br/privacidade.html" target="_blank" style="color:inherit">Política de privacidade</a></div>
    ${NET.senhaPadrao ? `<div class="primacesso"><i>🔑</i><div><b>Primeiro acesso</b><br>Usuário <code>Admin</code> &nbsp;•&nbsp; Senha <code>Admin123</code><br><small>Troque a senha depois em Configurações › Usuários.</small></div></div>` : ''}
    <div class="gl-srv"><span class="dot"></span>${NET.modo === 'servidor' ? 'Este computador é o servidor da loja' : NET.modo === 'remoto' ? '🌐 Acesso remoto pela internet' : 'Servidor: ' + esc(NET.url.replace('http://', ''))} • <a href="#" onclick="trocarModo();return false">trocar</a></div>
  </div><div class="gl-ver">AutoX • versão ${esc(NET.cfg?.versao || '')}${NET.cfg?.computador ? ' • ' + esc(NET.cfg.computador) : ''}</div></section></div>`;
  g.classList.add('glogin'); g.style.display = 'block';
  const li = g.querySelector('input[name=login]'), si = g.querySelector('input[name=senha]');
  (li.value ? si : li).focus();
}
function glCaps(e) {
  const on = e.getModifierState && e.getModifierState('CapsLock'), el = $('glCaps'); if (!el) return;
  el.textContent = on ? '⚠ Caps Lock ligado' : 'Caps Lock desligado'; el.classList.toggle('on', !!on);
}
async function fazerLogin(f) {
  const b = f.querySelector('.gl-btn') || f.querySelector('button'); b.disabled = true; b.textContent = 'Entrando…';
  const lembrar = !f.lembrar || f.lembrar.checked;
  try {
    const r = await apiJ('/api/login', { method: 'POST', body: { login: f.login.value, senha: f.senha.value } }); NET.token = r.token;
    localStorage.setItem('ax-lembrar', lembrar ? '1' : '0');
    if (lembrar) localStorage.setItem('ax-ultimo-login', f.login.value.trim().toLowerCase()); else localStorage.removeItem('ax-ultimo-login');
    entrar(r.usuario);
  }
  catch (e) { gateLogin(e.message, f.login.value); }
}
let ciclos = null;
// 5.0: quem ainda usa a senha inicial (Admin123) troca antes de entrar no sistema
function gateTrocarSenha(usuario, msg = '') {
  gate(`<h2>Crie uma senha nova</h2><p class="muted" style="margin-top:0">Por segurança, a senha inicial <b>Admin123</b> precisa ser trocada antes de usar o AutoX. Ela é conhecida por qualquer pessoa e dá acesso a todos os dados da loja.</p>${msg ? gateErro(msg) : ''}
   <form onsubmit="event.preventDefault();salvarSenhaNova(this)"><label>Nova senha<input name="nova" type="password" required minlength="6" autocomplete="new-password"></label>
   <label>Repita a nova senha<input name="conf" type="password" required minlength="6" autocomplete="new-password"></label>
   <p class="muted" style="font-size:12px;margin:4px 0 10px">Use ao menos 6 caracteres, de preferência misturando letras e números. Anote num lugar seguro.</p>
   <button style="width:100%">Salvar e entrar</button></form>`);
  window.__trocaUsuario = usuario;
}
async function salvarSenhaNova(f) {
  const nova = f.nova.value, conf = f.conf.value;
  if (nova !== conf) return gateTrocarSenha(window.__trocaUsuario, 'As duas senhas não são iguais.');
  try { await apiJ('/api/me/senha', { method: 'POST', body: { atual: 'Admin123', nova } }); }
  catch (e) { return gateTrocarSenha(window.__trocaUsuario, e.message); }
  NET.senhaPadrao = false; entrar({ ...window.__trocaUsuario, trocarSenha: false });
}
// 5.0: e-mail do usuário (usado para recuperar a senha)
function gateEmail(usuario, msg = '') {
  window.__emailUsuario = usuario;
  gate(`<h2>Cadastre seu e-mail</h2><p class="muted" style="margin-top:0">Se você esquecer a senha, o AutoX manda para este e-mail um código para criar uma senha nova.</p>${msg ? gateErro(msg) : ''}
   <form onsubmit="event.preventDefault();salvarEmail(this)"><label>Seu e-mail<input name="email" type="email" required autocomplete="email"></label>
   <button style="width:100%">Salvar e entrar</button></form>
   <p style="text-align:center;margin:10px 0 0"><a href="#" style="font-size:12px" onclick="entrar({...window.__emailUsuario,emailDepois:true});return false">Fazer isso depois</a></p>`);
}
async function salvarEmail(f) {
  try { const r = await apiJ('/api/me/email', { method: 'POST', body: { email: f.email.value } }); entrar({ ...window.__emailUsuario, ...r.usuario, faltaEmail: false }); }
  catch (e) { gateEmail(window.__emailUsuario, e.message); }
}
// 5.0: esqueci minha senha — código por e-mail ou código gerado pelo suporte do AutoX
function gateEsqueci(msg = '', login = '') {
  gate(`<h2>Esqueci minha senha</h2><p class="muted" style="margin-top:0">Informe seu usuário. Vamos mandar um código de 6 números para o e-mail cadastrado nele.</p>${msg ? gateErro(msg) : ''}
   <form onsubmit="event.preventDefault();pedirCodigo(this)"><label>Usuário<input name="login" required autocomplete="username" spellcheck="false" value="${esc(login)}"></label>
   <div class="row"><button type="button" class="secondary" onclick="gateLogin('',this.form.login.value)">Voltar</button><button>Enviar código</button></div></form>
   <p class="muted" style="font-size:12px;margin-top:14px">Sem e-mail cadastrado? Peça ao administrador da loja para redefinir sua senha em Configurações › Usuários, ou peça um código ao suporte do AutoX e <a href="#" onclick="gateSuporte('',document.querySelector('#gate input[name=login]').value);return false">digite o código do suporte</a>.</p>`);
}
async function pedirCodigo(f) {
  const b = f.querySelector('button:not(.secondary)'); b.disabled = true; b.textContent = 'Enviando…';
  try { const r = await apiJ('/api/senha/esqueci', { method: 'POST', body: { login: f.login.value } }); gateCodigo(f.login.value, r.destino); }
  catch (e) { gateEsqueci(e.message, f.login.value); }
}
function gateCodigo(login, destino, msg = '') {
  gate(`<h2>Digite o código</h2><p class="muted" style="margin-top:0">Enviamos um código para <b>${esc(destino)}</b>. Ele vale por 15 minutos. Não chegou? Olhe a caixa de spam.</p>${msg ? gateErro(msg) : ''}
   <form onsubmit="event.preventDefault();redefinirSenha(this,'codigo')"><input type="hidden" name="login" value="${esc(login)}"><input type="hidden" name="destino" value="${esc(destino)}">
   <label>Código de 6 números<input name="codigo" required inputmode="numeric" maxlength="7" autocomplete="one-time-code" style="font-size:22px;letter-spacing:6px;text-align:center"></label>
   <div class="grid2"><label>Nova senha<input name="nova" type="password" required minlength="6" autocomplete="new-password"></label><label>Repita a nova senha<input name="conf" type="password" required minlength="6" autocomplete="new-password"></label></div>
   <div class="row"><button type="button" class="secondary" onclick="gateEsqueci('','${esc(login)}')">Pedir outro código</button><button>Salvar senha</button></div></form>`);
}
function gateSuporte(msg = '', login = '') {
  gate(`<h2>Código do suporte</h2><p class="muted" style="margin-top:0">Use o código de 8 letras e números que o suporte do AutoX passou para a sua loja. Ele vale uma vez só.</p>${msg ? gateErro(msg) : ''}
   <form onsubmit="event.preventDefault();redefinirSenha(this,'suporte')"><label>Usuário que vai ganhar a senha nova<input name="login" required spellcheck="false" value="${esc(login)}"></label>
   <label>Código do suporte<input name="codigo" required placeholder="ABCD-1234" style="font-family:monospace;letter-spacing:2px;text-transform:uppercase" autocomplete="off"></label>
   <div class="grid2"><label>Nova senha<input name="nova" type="password" required minlength="6" autocomplete="new-password"></label><label>Repita a nova senha<input name="conf" type="password" required minlength="6" autocomplete="new-password"></label></div>
   <div class="row"><button type="button" class="secondary" onclick="gateLogin('',this.form.login.value)">Voltar</button><button>Salvar senha</button></div></form>`);
}
async function redefinirSenha(f, tipo) {
  const volta = m => tipo === 'codigo' ? gateCodigo(f.login.value, f.destino.value, m) : gateSuporte(m, f.login.value);
  if (f.nova.value !== f.conf.value) return volta('As duas senhas não são iguais.');
  const b = f.querySelector('button:not(.secondary)'); b.disabled = true; b.textContent = 'Salvando…';
  try { await apiJ('/api/senha/' + tipo, { method: 'POST', body: { login: f.login.value, codigo: f.codigo.value, nova: f.nova.value } }); }
  catch (e) { return volta(e.message); }
  gateLogin('', f.login.value); toast('Senha nova salva. Entre com ela.');
}
async function entrar(usuario) {
  if (usuario && usuario.trocarSenha) { NET.token && sessionStorage.setItem('ax-token', NET.token); return gateTrocarSenha(usuario); }
  if (usuario && usuario.faltaEmail && !usuario.emailDepois) { NET.token && sessionStorage.setItem('ax-token', NET.token); return gateEmail(usuario); }
  me = usuario; sessionStorage.setItem('ax-token', NET.token);
  try { const r = await apiJ('/api/dados'); NET.rev = r.rev; NET.equipe = r.equipe || []; NET.lic = r.licenca; data = migrate(montar(r.data)); synced = snapshot(); }
  catch (e) { return gateSemServidor(e.message); }
  booted = true; fecharGate();
  document.querySelectorAll('[data-admin]').forEach(el => el.style.display = can('config') ? '' : 'none');
  go('Dashboard');
  if (!ciclos) { ciclos = setInterval(puxar, 3000); setInterval(() => { if (NET.token && me) renderUserbox(); }, 60000); }
  autoFipeStock(false, true);
  setTimeout(avisoMensalidade, 800);
}
function sessaoEncerrada(msg) { if (!me) return; me = null; booted = false; NET.token = ''; sessionStorage.removeItem('ax-token'); try { dlg.close(); } catch {} gateLogin(msg || 'Sua sessão terminou. Entre novamente.'); }
async function sair() {
  if (!confirm('Sair do AutoX?')) return;
  await enviar(); try { await req('/api/logout', { method: 'POST' }); } catch {}
  sessionStorage.removeItem('ax-token'); location.reload();
}

/* ---------- usuário logado (menu lateral) ---------- */
function renderUserbox() {
  const b = $('userbox'); if (!b || !me) return;
  const ini = me.nome.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  b.innerHTML = `<div class="ubox"><span class="uav">${esc(ini)}</span><div class="grow"><b>${esc(me.nome)}</b><small>${PERFIL_NOME[me.perfil]}</small></div></div>
  <div class="unet"><i class="${NET.online ? 'on' : 'off'}"></i>${NET.online ? (NET.modo === 'servidor' ? 'Servidor (este computador)' : NET.modo === 'remoto' ? '🌐 Acesso remoto • loja conectada' : 'Conectado ao servidor') : NET.modo === 'remoto' ? 'Loja desligada ou sem internet' : 'Sem conexão com o servidor'}</div>
  <div class="row" style="gap:6px;margin-top:8px"><button class="ghost sm" onclick="minhaSenha()">Minha senha</button><button class="ghost sm" onclick="sair()">Sair</button></div>`;
}
function minhaSenha() {
  modal('Minha senha', `<p class="muted" style="margin-top:0">${esc(me.nome)} • ${esc(me.login)} • ${PERFIL_NOME[me.perfil]}</p><label>Senha atual<input name="atual" type="password" required autocomplete="current-password"></label><div class="grid2"><label>Nova senha (mín. 6)<input name="nova" type="password" required minlength="6" autocomplete="new-password"></label><label>Repita a nova senha<input name="nova2" type="password" required minlength="6" autocomplete="new-password"></label></div>`, (v) => {
    if (v.nova !== v.nova2) { alert('As novas senhas não conferem.'); return false; }
    apiJ('/api/me/senha', { method: 'POST', body: { atual: v.atual, nova: v.nova } }).then(() => toast('Senha alterada.')).catch(e => alert(e.message));
  }, { ok: 'Alterar senha' });
}

/* ---------- avisos (licença e conexão) ---------- */
function bannerLic() {
  const l = NET.lic; let h = '';
  if (l && l.somenteLeitura) h += `<div class="licbar bad"><b>🔒 Somente leitura.</b> ${esc(l.mensagem)} ${can('config') ? `<button class="sm" onclick="abrirAssinatura()">Resolver agora</button>` : '<span>Fale com o administrador.</span>'}</div>`;
  else if (l && l.aviso && can('config')) h += `<div class="licbar warn">💳 ${esc(l.mensagem)} <button class="secondary sm" onclick="abrirAssinatura()">Pagar mensalidade</button></div>`;
  else if (l && l.modo === 'avaliacao' && can('config')) h += `<div class="licbar info">⏳ ${esc(l.mensagem)} <button class="secondary sm" onclick="abrirAssinatura()">Ativar assinatura</button></div>`;
  return h;
}
function abrirAssinatura() { try { dlg.close(); } catch {} go('Configurações'); setTimeout(() => $('licPanel')?.scrollIntoView({ behavior: 'smooth' }), 100); }

/* ---------- painéis iniciais por perfil ---------- */
function vDash() { return me && me.perfil === 'vendedor' ? vDashVendedor() : me && me.perfil === 'auxiliar' ? vDashAuxiliar() : vDashAdmin(); }
function painelProcessos() {
  const open = procs().filter(p => !['Concluído', 'Cancelado'].includes(p.status)), pend = pendingDocs();
  return `<div class="two" style="grid-template-columns:1fr 1fr"><div class="panel"><div class="row"><h2 style="margin:0">Processos em andamento no despachante</h2><button class="secondary sm" onclick="go('${DESP}',{dtab:'processos',dst:'',dq:''})">Ver todos</button></div>
  ${open.slice(0, 6).map(p => `<div class="proc" onclick="procDetail(${p.id})">${plateB(p.plate)}<span class="grow"><b>${esc(p.service)}</b><br><small>${num6(p.num)} • ${esc(p.client)}</small></span>${tag(p.status)}</div>`).join('') || '<p class="muted">Nenhum processo em andamento.</p>'}</div>
  <div class="panel pendbox"><h2 style="margin:0">⚠ Documentos pendentes (${pend.length})</h2>${pend.slice(0, 6).map(({ p, d }) => `<div class="pendrow">${plateB(p.plate)}<span class="grow">${esc(d.name)}<br><small>${num6(p.num)} • ${esc(p.service)}</small></span>${attachInput(p.id, d.id)}</div>`).join('') || '<p class="muted">Nenhum documento pendente.</p>'}</div></div>`;
}
function vDashVendedor() {
  const st = stockCars(), mk = today().slice(0, 7), S = data.sales, SM = S.filter(s => s.date.slice(0, 7) === mk), rec = sum(S, s => s.price - s.received);
  const disp = st.filter(c => c.status === 'Disponível');
  return `<div class="hero row"><div><h1>Olá, ${esc(me.nome.split(' ')[0])} 👋</h1><p>Estoque disponível, suas vendas e documentação.</p></div><div class="shortcuts"><button class="ghost" onclick="newSale()">↗ Registrar venda</button><button class="ghost" onclick="newEval()">⚖ Nova avaliação</button><button class="yellow" onclick="go('${DESP}',{dtab:'processos'});newProcess()">▧ Solicitar documentação</button></div></div>`
    + tiles([['Disponíveis para venda', disp.length, `${st.filter(c => c.status === 'Reservado').length} reservado(s) • ${st.filter(c => c.status === 'Em preparação').length} em preparação`, `go('Estoque de veículos')`], ['Minhas vendas no mês', money(sum(SM, s => s.price)), SM.length + ' venda(s)', `go('Vendas')`], ['A receber das minhas vendas', money(rec), S.filter(s => s.received < s.price).length + ' venda(s) com saldo'], ['Tempo médio de estoque', (st.length ? Math.round(sum(st, daysIn) / st.length) : 0) + ' dias']])
    + `<div class="panel"><div class="row"><h2 style="margin:0">Estoque disponível</h2><button class="secondary sm" onclick="go('Estoque de veículos')">Ver estoque</button></div>${table(['Veículo', 'Preço de venda', 'Tabela FIPE', 'Dias', 'Status', ''], [...st].sort((a, b) => daysIn(b) - daysIn(a)).slice(0, 10).map(c => [`<a href="#" class="carlink" onclick="carDetail(${c.id});return false">${esc(c.name)}</a><br><small>${esc(c.plate)}${c.km ? ' • ' + km(c.km) : ''}</small>`, `<b>${money(c.price)}</b>`, c.fipe ? money(c.fipe.valor) : '—', daysIn(c), tag(c.status), c.status !== 'Vendido' ? `<button class="sm" onclick="newSale(${c.id})">Vender</button>` : '']), [1, 2, 3])}</div>`
    + `<div class="panel" style="margin-top:16px"><h2>Minhas últimas vendas</h2>${table(['Data', 'Veículo / cliente', 'Venda', 'A receber'], [...S].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map(s => [fdate(s.date), `<b>${esc(car(s.car)?.name || '—')}</b><br><small>${esc(s.customer)}</small>`, money(s.price), s.price - s.received > 0 ? `<b class="red">${money(s.price - s.received)}</b>` : tag('Quitada')]), [2, 3])}</div>`
    + `<div style="margin-top:16px">${painelProcessos()}</div>`;
}
function vDashAuxiliar() {
  const st = stockCars(), semV = st.filter(c => !lastInsp(c.id)), pend = pendingDocs(), open = procs().filter(p => !['Concluído', 'Cancelado'].includes(p.status));
  return `<div class="hero row"><div><h1>Olá, ${esc(me.nome.split(' ')[0])} 👋</h1><p>Cadastro de veículos, vistorias e documentação.</p></div><div class="shortcuts"><button class="ghost" onclick="editCar()">+ Cadastrar veículo</button><button class="ghost" onclick="go('Vistorias')">✓ Nova vistoria</button><button class="yellow" onclick="go('${DESP}',{dtab:'processos'});newProcess()">▧ Solicitar documentação</button></div></div>`
    + tiles([['Veículos em estoque', st.length, `${st.filter(c => c.status === 'Em preparação').length} em preparação`, `go('Estoque de veículos')`], ['Sem vistoria', semV.length, 'no estoque atual', `go('Vistorias')`], ['Documentos pendentes', pend.length, 'no despachante', `go('${DESP}')`], ['Processos em andamento', open.length, 'no despachante', `go('${DESP}',{dtab:'processos'})`]])
    + (semV.length ? `<div class="panel" style="margin-bottom:16px"><h2>Veículos sem vistoria</h2>${table(['Veículo', 'Entrada', 'Status', ''], semV.map(c => [`<b>${esc(c.name)}</b><br><small>${esc(c.plate)}</small>`, fdate(c.entry), tag(c.status), `<button class="sm" onclick="go('Vistorias',{vistCar:${c.id}})">Vistoriar</button>`]))}</div>` : '')
    + painelProcessos();
}

/* ---------- Configurações: usuários, rede, banco, licença ---------- */
function vConfRede() {
  return `<div class="panel" id="usersPanel" style="margin-bottom:16px"><div class="row"><h2 style="margin:0">👥 Usuários</h2><button onclick="userModal()">+ Novo usuário</button></div><div id="usersList"><p class="muted">Carregando…</p></div>
  <div class="infogrid" style="margin-top:12px">${Object.keys(PERFIL_NOME).map(p => `<div><small>${PERFIL_NOME[p]}</small><span style="font-size:12px">${PERFIL_DESC[p]}</span></div>`).join('')}</div></div>
  <div class="two" style="margin-bottom:16px"><div class="panel" id="licPanel"><h2>💳 Licença e assinatura</h2><div id="licBox"><p class="muted">Carregando…</p></div></div>
  <div class="panel"><h2>🌐 Rede local</h2><div id="redeBox"><p class="muted">Carregando…</p></div></div></div>`;
}
async function carregarConfRede() {
  if (!can('config')) return;
  apiJ('/api/usuarios').then(r => { if ($('usersList')) $('usersList').innerHTML = usersTable(r.usuarios); }).catch(e => { if ($('usersList')) $('usersList').innerHTML = gateErro(e.message); });
  apiJ('/api/info').then(r => { const i = r.info; NET.info = i;
    if ($('redeBox')) $('redeBox').innerHTML = NET.modo === 'servidor'
      ? `<p style="margin-top:0">${tag('Este computador é o servidor', 'ok')}</p><p>Nos outros computadores da loja, instale o AutoX, escolha <b>Conectar a um servidor da rede</b> e selecione este servidor (ele aparece sozinho) ou digite o endereço:</p>${i.enderecos.map(a => `<p class="mono" style="font-size:15px;margin:4px 0"><b>${esc(a.ip)}</b>${i.porta !== 38710 ? ':' + i.porta : ''} <small>(${esc(a.interface)})</small></p>`).join('') || '<p class="red">Nenhuma rede encontrada neste computador.</p>'}<p class="muted">Computador: ${esc(i.computador)} • porta ${i.porta} • ${i.sessoes} usuário(s) conectado(s).<br>Se os outros computadores não encontrarem o servidor, libere o "AutoX" no Firewall do Windows para redes privadas.</p>`
      : `<p style="margin-top:0">${tag('Terminal', 'cold')} conectado ao servidor <b class="mono">${esc(NET.url.replace('http://', ''))}</b> (${esc(i.computador)}).</p><p class="muted">Os dados e arquivos ficam no computador servidor. Backup e restauração completa são feitos por lá.</p><button class="secondary" onclick="trocarModo()">Trocar servidor</button>`;
    if ($('dbInfo')) $('dbInfo').innerHTML = `<div><small>Banco de dados (no servidor)</small><b style="word-break:break-all;font-size:12px">${esc(i.path)}</b></div><div><small>Tamanho</small><b>${fsize(i.size)}</b></div><div><small>Arquivos anexados</small><b>${i.files} (${fsize(i.filesBytes)})</b></div><div><small>Veículos / vendas / clientes</small><b>${data.cars.length} / ${data.sales.length} / ${data.clients.length}</b></div>`;
  }).catch(() => {});
  renderLic();
}
function usersTable(L) {
  return table(['Usuário', 'Login', 'Perfil', 'Situação', 'Último acesso', ''], L.map(u => [`<b>${esc(u.nome)}</b>${u.id === me.id ? ' <small>(você)</small>' : ''}`, `<span class="mono">${esc(u.login)}</span>${u.email ? `<br><small>${esc(u.email)}</small>` : '<br><small class="red">sem e-mail</small>'}`, tag(PERFIL_NOME[u.perfil], u.perfil === 'admin' ? 'purple' : u.perfil === 'vendedor' ? 'cold' : ''), tag(u.ativo ? 'Ativo' : 'Desativado', u.ativo ? 'ok' : 'bad'), u.ultimo_acesso ? ftime(u.ultimo_acesso) : '—', `<button class="secondary sm" onclick='userModal(${JSON.stringify(u).replace(/'/g, '&#39;')})'>Editar</button>`]));
}
function userModal(u) {
  const ed = !!u;
  modal(ed ? 'Editar usuário' : 'Novo usuário', `<div class="grid2">${input('nome', 'Nome', u?.nome || '')}${ed ? `<label>Login<input value="${esc(u.login)}" disabled></label>` : input('login', 'Login (sem espaços)', '', 'text', 'pattern="[A-Za-z0-9._\\-]{3,30}" autocomplete="off"')}</div>
  <label>E-mail (para recuperar a senha)<input name="email" type="email" required autocomplete="off" value="${esc(u?.email || '')}"></label>
  ${select('perfil', 'Perfil', Object.entries(PERFIL_NOME), u?.perfil || 'vendedor')}<p class="muted" id="perfDesc" style="margin-top:-4px">${PERFIL_DESC[u?.perfil || 'vendedor']}</p>
  <div class="grid2"><label>${ed ? 'Nova senha (deixe em branco para manter)' : 'Senha (mín. 6)'}<input name="senha" type="password" ${ed ? '' : 'required'} minlength="6" autocomplete="new-password"></label><label>Repita a senha<input name="senha2" type="password" ${ed ? '' : 'required'} minlength="6" autocomplete="new-password"></label></div>
  ${ed ? `<label class="chk"><input type="checkbox" name="ativo" ${u.ativo ? 'checked' : ''}> Usuário ativo (pode entrar no sistema)</label>` : ''}`, (v, f) => {
    if (v.senha !== v.senha2) { alert('As senhas não conferem.'); return false; }
    const body = { nome: v.nome, email: v.email, perfil: v.perfil, ...(v.senha ? { senha: v.senha } : {}) };
    (ed ? apiJ('/api/usuarios/' + u.id, { method: 'PUT', body: { ...body, ativo: !!f.ativo?.checked } }) : apiJ('/api/usuarios', { method: 'POST', body: { ...body, login: v.login } }))
      .then(r => { toast(ed ? 'Usuário atualizado.' : 'Usuário criado.'); if (ed && u.id === me.id) { me = { ...me, ...r.usuario }; renderUserbox(); } apiJ('/api/dados').then(d => { NET.equipe = d.equipe; }); carregarConfRede(); })
      .catch(e => alert(e.message));
  }, { ok: ed ? 'Salvar' : 'Criar usuário' });
  const f = $('dlg').querySelector('form'); f.perfil.onchange = () => { $('perfDesc').textContent = PERFIL_DESC[f.perfil.value]; };
}
async function dbInfo() { carregarConfRede(); }
async function dbBackup() {
  try { toast('Gerando o backup no servidor…'); const r = await apiBytes('/api/backup'); const o = await window.api.saveBytes(`autox-backup-${today()}.db`, new Uint8Array(r.buf), [{ name: 'Banco de dados AutoX', extensions: ['db'] }]); if (o.ok) { data.settings.lastBackup = Date.now(); save(); toast('Backup salvo em ' + o.path); render(); } }
  catch (e) { alert('Não foi possível gerar o backup: ' + e.message); }
}
async function dbRestore() {
  if (NET.modo !== 'servidor') return alert('A restauração é feita no computador servidor (Configurações › Banco de dados, no servidor).');
  if (!confirm('Restaurar um backup substitui TODOS os dados atuais do servidor pelos do arquivo escolhido.\nOs outros computadores precisarão entrar de novo.\nUma cópia do banco atual será guardada na pasta do banco.\nContinuar?')) return;
  const r = await window.api.restore(); if (!r.ok && r.error) alert(r.error);
}

/* ---------- Licença e mensalidade (modelo CF Pay) ---------- */
async function renderLic() {
  const b = $('licBox'); if (!b) return;
  let l = NET.lic; try { l = NET.lic = (await apiJ('/api/licenca')).licenca; } catch {}
  if (!$('licBox')) return;
  const fd = s => s ? fdate(s) : '—';
  $('licBox').innerHTML = `<p style="margin-top:0">${tag(l.label, l.tom)} ${l.cliente ? `<b>${esc(l.cliente)}</b>` : ''}</p>${l.mensagem ? `<p class="${l.somenteLeitura ? 'red' : 'muted'}">${esc(l.mensagem)}</p>` : ''}
  ${l.chave ? `<div class="infogrid" style="margin-bottom:10px"><div><small>Chave</small><b class="mono">${esc(l.chave.slice(0, 10))}•••••</b></div><div><small>Pago até</small><b>${fd(l.pagoAte)}</b></div><div><small>Carência</small><b>${l.carencia} dias</b></div><div><small>Última verificação</small><b>${l.verificadaEm ? ftime(l.verificadaEm) : '—'}</b></div></div>${l.erro ? `<p class="warnbox">Última verificação falhou: ${esc(l.erro)}</p>` : ''}` : ''}
  <form class="row" style="align-items:flex-end;justify-content:flex-start" onsubmit="event.preventDefault();ativarLic(this.chave.value)"><label style="margin:0;flex:1;min-width:240px">${l.chave ? 'Trocar a chave' : 'Chave da assinatura'}<input name="chave" placeholder="AX-XXXXX-XXXXX-XXXXX-XXXXX" style="text-transform:uppercase;max-width:none!important" required></label><button>Ativar</button>${l.chave ? '<button type="button" class="secondary" onclick="verificarLic()">↻ Verificar agora</button>' : ''}</form>
  <div id="cobrBox" style="margin-top:12px"></div>
  <p class="muted" style="font-size:12px">A licença é validada pelo computador servidor da loja, que precisa de internet ao menos a cada poucos dias. Com a mensalidade atrasada, depois da carência o sistema entra em somente leitura: consulta, impressão e backup continuam liberados e nada é apagado.</p>`;
  if (l.chave) carregarCobrancas();
}
async function ativarLic(chave) { try { toast('Ativando…'); const r = await apiJ('/api/licenca/ativar', { method: 'POST', body: { chave } }); NET.lic = r.licenca; toast('Licença ativada.'); render(); } catch (e) { alert(e.message); } }
async function verificarLic() { try { const r = await apiJ('/api/licenca/verificar', { method: 'POST' }); NET.lic = r.licenca; toast('Licença verificada.'); render(); } catch (e) { alert(e.message); } }
async function cobr(acao, extra = {}) { return (await apiJ('/api/licenca/cobranca', { method: 'POST', body: { acao, ...extra } })).data; }
async function carregarCobrancas() {
  const b = $('cobrBox'); if (!b) return;
  try {
    const d = await cobr('abertas');
    if (!$('cobrBox')) return;
    $('cobrBox').innerHTML = d.cobrancas.length ? `<h3 style="margin-top:0">Mensalidades em aberto</h3>${d.cobrancas.map(c => `<div class="pendrow"><span class="grow"><b>${money(c.valor)}</b> • vence ${fdate(c.vencimento)}<br><small>${esc(c.descricao)}</small></span>${tag(c.status === 'vencido' ? 'Vencida' : 'Em aberto', c.status === 'vencido' ? 'bad' : 'warn')} <button class="sm" onclick='pagarPix(${JSON.stringify(c.id)})'>Pagar com Pix</button></div>`).join('')}` : `<p class="muted">Nenhuma mensalidade em aberto. A cobrança aparece aqui ${d.antecedencia} dias antes do vencimento.</p>`;
  } catch (e) { if ($('cobrBox')) $('cobrBox').innerHTML = `<p class="muted">Mensalidades: ${esc(e.message)}</p>`; }
}
let pixTimer = null;
async function pagarPix(id) {
  let q; try { q = await cobr('qrcode', { id }); } catch (e) { return alert(e.message); }
  cobr('evento', { id, evento: 'qr_aberto' }).catch(() => {});
  const qr = qrcode(0, 'M'); qr.addData(q.pix); qr.make();
  modal('Mensalidade do AutoX', `<div class="pixbox"><div class="qr">${qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true })}</div><div><p style="margin-top:0"><b style="font-size:22px">${money(q.valor)}</b><br><small>vencimento ${fdate(q.vencimento)} • ${esc(q.descricao)}</small></p><p><small>Recebedor:</small> <b>${esc(q.recebedor)}</b>${q.referencia ? `<br><small>Identificação: <span class="mono">${esc(q.referencia)}</span></small>` : ''}</p>
  <p>Abra o app do seu banco, escolha <b>Pix › Ler QR Code</b> ou use o <b>Pix copia e cola</b>.</p><textarea rows="3" readonly onclick="this.select()">${esc(q.pix)}</textarea><div class="row" style="justify-content:flex-start;margin-top:8px"><button type="button" onclick="navigator.clipboard.writeText(${JSON.stringify(q.pix).replace(/"/g, '&quot;')}).then(()=>toast('Código Pix copiado.'))">Copiar código Pix</button><button type="button" class="secondary" onclick='jaPaguei(${JSON.stringify(id)})'>Já paguei</button></div>
  <p class="muted" id="pixSt">${q.confirmacao === 'manual' ? 'Depois de pagar, clique em "Já paguei". A liberação acontece assim que o pagamento for confirmado.' : 'Aguardando o pagamento…'}</p></div></div>`);
  clearInterval(pixTimer);
  pixTimer = setInterval(async () => {
    if (!$('dlg').open || !$('pixSt')) return clearInterval(pixTimer);
    try { const s = await cobr('status', { id }); if (s.status === 'pago') { clearInterval(pixTimer); $('pixSt').innerHTML = '<b class="green">✓ Pagamento confirmado. Obrigado!</b>'; toast('Mensalidade paga.'); setTimeout(async () => { await verificarLic().catch(() => {}); }, 1500); } } catch {}
  }, 6000);
}
async function jaPaguei(id) { try { await cobr('informar', { id }); $('pixSt').innerHTML = '<b>Recebemos seu aviso.</b> A licença é renovada assim que o pagamento for confirmado.'; toast('Aviso de pagamento enviado.'); } catch (e) { alert(e.message); } }
// Aviso automático da mensalidade ao entrar (como no CF Despachante): uma vez por dia, só para o administrador.
async function avisoMensalidade() {
  const l = NET.lic; if (!me || !can('config') || !l || !l.aviso || !l.chave) return;
  const k = 'ax-aviso-' + today(); if (localStorage.getItem(k)) return;
  let d; try { d = await cobr('abertas'); } catch { return; }
  const c = d.cobrancas[0]; if (!c) return;
  localStorage.setItem(k, '1'); cobr('evento', { id: c.id, evento: 'aviso_exibido' }).catch(() => {});
  modal('Mensalidade do AutoX', `<p style="margin-top:0">${esc(l.mensagem)}</p><div class="pendrow"><span class="grow"><b>${money(c.valor)}</b> • vence ${fdate(c.vencimento)}</span>${tag(c.status === 'vencido' ? 'Vencida' : 'Em aberto', c.status === 'vencido' ? 'bad' : 'warn')}</div>
  <div class="row" style="margin-top:14px"><button class="secondary" onclick='cobr("evento",{id:${JSON.stringify(c.id)},evento:"adiado"}).catch(()=>{});dlg.close()'>Lembrar depois</button><button onclick='pagarPix(${JSON.stringify(c.id)})'>Pagar agora com Pix</button></div>`);
}
