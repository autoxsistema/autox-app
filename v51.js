/* ===== 5.0.1: backup automático na nuvem (Configurações › Banco de dados, no computador servidor) ===== */
const NUV = { e: null };
const nuvApi = () => window.api && window.api.nuvemEstado ? window.api : null;
const nuvData = s => s ? new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
const nuvChaveHtml = c => `<p class="mono" style="font-size:18px;letter-spacing:1px;background:#f1f5f9;color:#111;border-radius:10px;padding:12px;text-align:center;word-break:break-all;margin:10px 0">${esc(c)}</p>`;

async function renderNuvem() {
  const box = $('nuvemBox'); if (!box) return;
  const api = nuvApi();
  if (!api) { box.innerHTML = ''; return; }
  let e; try { e = NUV.e = await api.nuvemEstado(); } catch { return; }
  if (!$('nuvemBox')) return;
  // o backup da nuvem também conta como "último backup" para o lembrete da tela inicial
  if (e.ultimo && (!data.settings.lastBackup || Date.parse(e.ultimo.em) > data.settings.lastBackup)) { data.settings.lastBackup = Date.parse(e.ultimo.em); save(); }
  if (!e.servidor) { box.innerHTML = `<p class="muted" style="margin:0">☁ O backup na nuvem é configurado no computador servidor da loja.</p>`; return; }
  const prog = e.rodando ? `<div style="margin:10px 0"><small>${esc(e.progresso?.txt || 'Trabalhando…')}</small><div style="height:8px;background:#e5e7eb;border-radius:9px;overflow:hidden;margin-top:4px"><div style="height:100%;width:${e.progresso?.pct || 5}%;background:#84cc16"></div></div></div>` : '';
  if (!e.ativo) {
    box.innerHTML = `<h3 style="margin:0 0 6px">☁ Backup automático na nuvem</h3>
      <p class="muted" style="margin-top:0">Uma vez por dia o AutoX guarda uma cópia do banco da loja na nuvem, <b>criptografada neste computador</b> com uma chave de recuperação que só a loja tem. Se este computador quebrar, for roubado ou pegar vírus, os dados voltam num computador novo.</p>
      <button onclick="nuvemAtivar()">Ativar backup na nuvem</button>`;
    return;
  }
  const u = e.ultimo, er = e.erro && (!u || Date.parse(e.erro.em) > Date.parse(u.em)) ? e.erro : null;
  box.innerHTML = `<div class="row"><h3 style="margin:0">☁ Backup automático na nuvem</h3>${tag(er ? 'Com problema' : u ? 'Ativo' : 'Aguardando o primeiro', er ? 'bad' : u ? 'ok' : 'cold')}</div>
    <div class="infogrid" style="margin:10px 0"><div><small>Último backup</small><b>${u ? nuvData(u.em) : 'ainda não feito'}</b></div><div><small>Tamanho enviado</small><b>${u ? fsize(u.bytes) : '—'}</b></div><div><small>Frequência</small><b>1 vez por dia</b></div></div>
    ${er ? `<p class="red" style="margin:6px 0">Última tentativa (${nuvData(er.em)}): ${esc(er.msg)}</p>` : ''}${prog}
    <div class="row" style="justify-content:flex-start;flex-wrap:wrap"><button ${e.rodando ? 'disabled' : ''} onclick="nuvemAgora()">Fazer backup agora</button><button class="secondary" ${e.rodando ? 'disabled' : ''} onclick="nuvemRestaurar()">Restaurar da nuvem</button><button class="secondary" onclick="nuvemVerChave()">Ver chave de recuperação</button><button class="secondary" onclick="nuvemDesligar()">Desligar</button></div>`;
}

async function nuvemAtivar() {
  modal('Ativar backup na nuvem', `<p style="margin-top:0">O AutoX vai criar uma <b>chave de recuperação</b>. Ela embaralha o backup antes de sair deste computador: nem o AutoX consegue abrir o conteúdo.</p>
    <p><b>Guarde a chave fora deste computador</b> (anote em papel, salve no celular ou no e-mail do dono). Sem ela, não dá para restaurar o backup num computador novo.</p>`, () => {
    nuvApi().nuvemAtivar(NET.token).then(r => {
      if (!r.ok) return alert(r.error);
      nuvemMostrarChave(r.chave, true); renderNuvem();
    }); return true;
  }, { ok: 'Criar a chave e ativar' });
}
function nuvemMostrarChave(chave, nova) {
  const d = modal('Chave de recuperação do backup', `<p style="margin-top:0">${nova ? 'Backup na nuvem ativado. ' : ''}Esta é a chave que abre os backups desta loja:</p>${nuvemChaveHtml(chave)}
    <p class="muted">Anote e guarde num lugar seguro, fora deste computador. Ela é pedida para restaurar o backup num computador novo. Não mande para ninguém que não seja da loja.</p>
    <div class="row" style="justify-content:flex-start"><button type="button" id="nuvCopiar">Copiar a chave</button><button type="button" class="secondary" onclick="dlg.close()">${nova ? 'Já guardei a chave' : 'Fechar'}</button></div>`);
  d.querySelector('#nuvCopiar').onclick = () => { navigator.clipboard.writeText(chave); toast('Chave copiada.'); };
}
const nuvemChaveHtml = nuvChaveHtml;
async function nuvemVerChave() {
  const r = await nuvApi().nuvemChave(NET.token);
  if (!r.ok) return alert(r.error);
  if (!r.chave) return alert('Este computador não tem chave de recuperação salva.');
  nuvemMostrarChave(r.chave, false);
}
async function nuvemAgora() {
  toast('Fazendo o backup na nuvem…');
  const r = await nuvApi().nuvemAgora(NET.token);
  if (r.ok) toast('Backup na nuvem concluído.'); else alert('O backup na nuvem não foi concluído: ' + r.error);
  renderNuvem();
}
async function nuvemDesligar() {
  if (!confirm('Desligar o backup automático na nuvem?\nOs backups já guardados continuam lá, e a chave de recuperação continua salva neste computador.')) return;
  const r = await nuvApi().nuvemDesativar(NET.token); if (!r.ok) alert(r.error); renderNuvem();
}
async function nuvemRestaurar() {
  if (NET.modo !== 'servidor') return alert('A restauração é feita no computador servidor.');
  const r = await nuvApi().nuvemListar(NET.token);
  if (!r.ok) return alert(r.error);
  if (!r.backups.length) return alert('Ainda não há backups desta loja na nuvem.');
  const temChave = NUV.e && NUV.e.temChave;
  modal('Restaurar da nuvem', `<p style="margin-top:0">Escolha o backup. <b>Todos os dados atuais deste servidor serão substituídos</b> pelos do backup. Uma cópia do banco atual fica guardada na pasta do banco.</p>
    <div style="display:grid;gap:6px;margin:10px 0">${r.backups.map((b, i) => `<label class="chk"><input type="radio" name="id" value="${Number(b.id)}" ${i ? '' : 'checked'}> ${nuvData(b.concluido_em)} — ${fsize(b.bytes)}${b.computador ? ` <small class="muted">(${esc(b.computador)})</small>` : ''}</label>`).join('')}</div>
    <label>Chave de recuperação${temChave ? ' (deixe em branco para usar a chave salva neste computador)' : ''}<input name="chave" ${temChave ? '' : 'required'} placeholder="BK-XXXX-XXXX-…" autocomplete="off" style="font-family:monospace;text-transform:uppercase"></label>`, v => {
    if (!confirm('Substituir TODOS os dados deste servidor pelo backup escolhido?\nOs outros computadores precisarão entrar de novo.')) return false;
    toast('Baixando e restaurando o backup…');
    nuvApi().nuvemRestaurar(NET.token, Number(v.id), v.chave || '').then(x => { if (!x.ok) alert('Não foi possível restaurar: ' + x.error); });
    return true;
  }, { ok: 'Restaurar este backup' });
}

// painel dentro de Configurações › Banco de dados
const _carregarConfRede51 = window.carregarConfRede;
window.carregarConfRede = function () {
  const r = _carregarConfRede51.apply(this, arguments);
  const info = $('dbInfo');
  if (info && !$('nuvemBox')) info.closest('.panel').insertAdjacentHTML('beforeend', `<div id="nuvemBox" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line,#e5e7eb)"></div>`);
  renderNuvem();
  return r;
};
if (nuvApi() && window.api.onNuvem) window.api.onNuvem(() => { if ($('nuvemBox') && !$('dlg').open) renderNuvem(); });
