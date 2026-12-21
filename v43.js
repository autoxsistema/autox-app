/* ===== 4.3: lembrete de backup a cada 15 dias ===== */
const BACKUP_DIAS = 15;
function backupDias() {
  const s = data.settings;
  if (!s.backupDesde) { s.backupDesde = Date.now(); save(); }
  return Math.floor((Date.now() - (s.lastBackup || s.backupDesde)) / 864e5);
}
const backupAtrasado = () => backupDias() >= BACKUP_DIAS;
function backupTexto() {
  const d = backupDias(), s = data.settings;
  return s.lastBackup ? `o último backup foi feito há ${d} dia(s), em ${fdate(new Date(s.lastBackup).toISOString().slice(0, 10))}` : `nenhum backup foi feito ainda (${d} dia(s) de uso)`;
}

const _render43 = window.render;
window.render = function () {
  _render43();
  if (!me || page !== 'Dashboard' || !can('config') || !backupAtrasado()) return;
  const alvo = $('content').querySelector('.hero') || $('content').firstElementChild;
  alvo?.insertAdjacentHTML('beforebegin', `<div class="promalert bkalert"><span>💾 <b>Backup:</b> ${backupTexto()}. Faça um backup a cada ${BACKUP_DIAS} dias e guarde a cópia fora deste computador (pen drive ou nuvem).</span><button class="sm" onclick="dbBackup()">Fazer backup agora</button></div>`);
};

// aviso ao entrar e uma vez por dia (notificação do Windows) enquanto estiver atrasado
setInterval(() => {
  try {
    if (!booted || !me || !can('config') || !backupAtrasado()) return;
    const k = 'ax-backup-aviso', h = today(); if (localStorage.getItem(k) === h) return;
    localStorage.setItem(k, h);
    const txt = backupTexto().replace(/^./, c => c.toUpperCase()) + '. Faça um backup agora.';
    toast('💾 ' + txt);
    const n = new Notification('AutoX • Lembrete de backup', { body: txt }); n.onclick = () => { window.focus(); go('Configurações'); };
  } catch { }
}, 15000);

(function () {
  const st = document.createElement('style');
  st.textContent = `.promalert.bkalert{background:#fffbeb;border-color:#fcd34d;color:#78350f;margin-bottom:14px}.promalert.bkalert b{color:#92400e}
aside nav button{white-space:nowrap}`;
  document.head.appendChild(st);
})();
