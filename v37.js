/* ===== 3.7: botões com imagem, Agenda, Entrada/Saída na ficha, pesquisas e Despesas da loja ===== */
const ROTULO = { 'Avaliações': 'Avaliações / Entrada', [DESP]: 'Despachante' };
const rotulo = p => ROTULO[p] || p;
// RENAVE sai do menu; Agenda entra logo abaixo do Dashboard
groups['DOCUMENTAÇÃO'] = groups['DOCUMENTAÇÃO'].filter(([p]) => p !== 'RENAVE');
['vendedor', 'auxiliar'].forEach(k => { if (PAGINAS[k]) { PAGINAS[k] = PAGINAS[k].filter(p => p !== 'RENAVE'); PAGINAS[k].push('Agenda'); } });
groups['GESTÃO DA LOJA'].splice(1, 0, ['Agenda', '🗓']);
TAGC.ok.push('Concluído'); TAGC.bad.push('Atrasado');

const MODS = [['avaliacoes', 'Avaliações'], ['estoque', 'Estoque de veículos'], ['clientes', 'Clientes'], ['vistorias', 'Vistorias'], ['vendas', 'Vendas'], ['promissorias', 'Promissórias'], ['financeiro', 'Financeiro'], ['arquivo', 'Arquivo'], ['nf', 'Emissão de NF'], ['despachante', DESP], ['debitos', 'Pesquisa de Débitos'], ['config', 'Configurações']];
const filtroTexto = t => norm(String(t || '')).replace(/[\s.\-\/]/g, '');
// pesquisa nas linhas de uma tabela (nome, placa, veículo ou valor)
function filtrarLinhas(inp, sel) {
  const q = filtroTexto(inp.value), dq = onlyDigits(inp.value);
  document.querySelectorAll(sel + ' tbody tr').forEach(tr => {
    const t = tr.textContent, ok = !q || filtroTexto(t).includes(q) || (dq.length >= 3 && onlyDigits(t).includes(dq));
    tr.style.display = ok ? '' : 'none';
  });
}

/* ---------- Agenda ---------- */
const AG_TIPOS = { 'Test drive': '#0d9488', 'Entrega de veículo': '#059669', 'Vistoria': '#d97706', 'Visita / atendimento': '#7c3aed', 'Retorno ao cliente': '#0891b2', 'Documentação / despachante': '#db2777', 'Outro': '#64748b', 'Vencimento': '#dc2626' };
const AG_LEMB = [[0, 'Sem lembrete'], [-1, 'No horário'], [15, '15 min antes'], [30, '30 min antes'], [60, '1 hora antes'], [1440, '1 dia antes']];
const MESES_N = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const agenda = () => (data.agenda ||= []);
const agHoje = () => agenda().filter(e => !e.feito && e.d === today()).length;
function agEventos() {
  const L = agenda().map(e => ({ ...e }));
  if (ui.agVenc !== false) {
    if (typeof todasParcelas === 'function') todasParcelas().filter(x => !x.q.pago).forEach(x => L.push({ id: 'p' + x.s.id + '-' + x.pi + '-' + x.qi, t: `Promissória ${x.q.n}/${x.tot} — ${x.s.customer} (${money(x.q.valor)})`, tipo: 'Vencimento', d: x.q.venc, h: '', auto: 'Promissórias' }));
    despesas().filter(x => !x.pago).forEach(x => L.push({ id: 'd' + x.id, t: `${x.desc} (${money(x.valor)})`, tipo: 'Vencimento', d: x.venc, h: '', auto: 'Financeiro', fin: 1 }));
  }
  return L.sort((a, b) => (a.d + (a.h || '')).localeCompare(b.d + (b.h || '')));
}
function vAgenda() {
  const h = today(), [y, m] = (ui.agMes || h.slice(0, 7)).split('-').map(Number), E = agEventos(), sel = ui.agDia || h;
  const ini = new Date(y, m - 1, 1, 12), nd = new Date(y, m, 0).getDate(), cel = [];
  for (let i = 0; i < ini.getDay(); i++) cel.push('');
  for (let d = 1; d <= nd; d++) cel.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  while (cel.length % 7) cel.push('');
  const ab = agenda().filter(e => !e.feito), atr = ab.filter(e => e.d < h), sete = ab.filter(e => e.d >= h && diasAte(e.d) <= 7), feitos = agenda().filter(e => e.feito && e.d.slice(0, 7) === h.slice(0, 7));
  const chip = e => `<span class="agchip ${e.feito ? 'feito' : ''}" style="--a:${AG_TIPOS[e.tipo] || '#64748b'}" title="${esc(e.t)}">${e.h ? e.h + ' ' : ''}${esc(e.t)}</span>`;
  const item = e => {
    const c = e.car ? car(e.car) : null, cl = e.cli ? data.clients.find(x => x.id === e.cli) : null, lemb = AG_LEMB.find(([k]) => k === e.lemb)?.[1];
    return `<div class="agit ${e.feito ? 'feito' : ''}" style="--a:${AG_TIPOS[e.tipo] || '#64748b'}"><div class="agh">${e.h || '—'}</div><div class="agb"><b>${esc(e.t)}</b><small><span class="agtp">${esc(e.tipo)}</span>${cl ? ' • ' + esc(cl.name) : ''}${c ? ' • ' + esc(c.name) + ' ' + esc(c.plate) : ''}${e.resp ? ' • ' + esc(e.resp) : ''}${lemb && e.lemb && !e.feito ? ' • 🔔 ' + lemb : ''}</small>${e.obs ? `<small>${esc(e.obs)}</small>` : ''}</div>
     <div class="aga">${e.auto ? `<button class="secondary sm" onclick="${e.fin ? "ui.finTab='desp';" : ''}go('${e.auto}')">Abrir</button>` : e.feito ? tag('Concluído') + ` <button class="secondary sm" onclick="agFeito(${e.id},false)">Reabrir</button>` : `<button class="sm" onclick="agFeito(${e.id},true)">Concluir</button> ${cl?.phone ? `<button class="secondary sm" onclick="abrirWhatsApp('${esc(cl.phone)}')">WhatsApp</button> ` : ''}<button class="secondary sm" onclick="agModal(${e.id})">Editar</button>`}</div></div>`;
  };
  const doDia = E.filter(e => e.d === sel);
  return `<div class="row"><p class="muted">Compromissos da loja: test drive, entregas, vistorias, atendimentos e retornos. Vencimentos de promissórias e despesas aparecem em vermelho.</p><button onclick="agModal(0,'${sel}')">+ Novo compromisso</button></div>
  <div class="cards">${[['Hoje', agHoje(), 'compromisso(s)'], ['Próximos 7 dias', sete.length, 'agendados'], ['Atrasados', atr.length, 'não concluídos'], ['Concluídos no mês', feitos.length, 'em ' + MESES_N[+h.slice(5, 7) - 1]]].map(([k, v, n]) => `<div class="tile"><small>${k}</small><strong>${v}</strong><small>${n}</small></div>`).join('')}</div>
  ${atr.length ? `<div class="promalert bad"><span>⏰ <b>${atr.length} compromisso(s) atrasado(s):</b> ${atr.slice(0, 4).map(e => esc(e.t) + ' (' + fdate(e.d) + ')').join(' • ')}</span></div>` : ''}
  <div class="agwrap"><div class="panel"><div class="row" style="margin-bottom:10px"><div class="row" style="gap:6px;justify-content:flex-start"><button class="secondary sm" onclick="agMes(-1)">‹</button><h3 style="margin:0 6px;min-width:170px;text-align:center">${MESES_N[m - 1][0].toUpperCase() + MESES_N[m - 1].slice(1)} de ${y}</h3><button class="secondary sm" onclick="agMes(1)">›</button><button class="secondary sm" onclick="agMes(0)">Hoje</button></div>
   <label style="display:flex;gap:6px;align-items:center;font-size:13px;margin:0"><input type="checkbox" style="width:auto;margin:0" ${ui.agVenc !== false ? 'checked' : ''} onchange="ui.agVenc=this.checked;render()"> Mostrar vencimentos (promissórias e despesas)</label></div>
   <div class="agg">${['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => `<div class="agdh">${d}</div>`).join('')}${cel.map(d => { if (!d) return '<div class="agd vazio"></div>'; const ev = E.filter(e => e.d === d); return `<button type="button" class="agd ${d === h ? 'hoje' : ''} ${d === sel ? 'sel' : ''}" onclick="ui.agDia='${d}';render()"><span class="agn">${+d.slice(8)}</span>${ev.slice(0, 3).map(chip).join('')}${ev.length > 3 ? `<span class="agmais">+${ev.length - 3}</span>` : ''}</button>`; }).join('')}</div>
   <div class="agleg">${Object.entries(AG_TIPOS).map(([k, c]) => `<span><i style="background:${c}"></i>${k}</span>`).join('')}</div></div>
  <div class="panel"><div class="row" style="margin-bottom:8px"><h3 style="margin:0">${sel === h ? 'Hoje, ' : ''}${fdate(sel)}</h3><button class="sm" onclick="agModal(0,'${sel}')">+ Novo</button></div>${doDia.length ? doDia.map(item).join('') : '<p class="muted">Nenhum compromisso neste dia.</p>'}
   <h4 style="margin:18px 0 6px">Próximos compromissos</h4>${ab.filter(e => e.d > h).sort((a, b) => (a.d + a.h).localeCompare(b.d + b.h)).slice(0, 5).map(e => `<div class="agprox" onclick="ui.agDia='${e.d}';ui.agMes='${e.d.slice(0, 7)}';render()"><b>${fdate(e.d)} ${e.h || ''}</b> ${esc(e.t)}</div>`).join('') || '<p class="muted">Nada agendado.</p>'}</div></div>`;
}
function agMes(k) { const h = today(); if (!k) { ui.agMes = h.slice(0, 7); ui.agDia = h; } else { const [y, m] = (ui.agMes || h.slice(0, 7)).split('-').map(Number), n = new Date(y, m - 1 + k, 1, 12); ui.agMes = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`; } render(); }
function agFeito(id, v) { const e = agenda().find(x => x.id === id); if (!e) return; e.feito = v; persist(); toast(v ? 'Compromisso concluído.' : 'Compromisso reaberto.'); }
function agModal(id, dia) {
  const e = agenda().find(x => x.id === id) || { d: dia || today(), h: '09:00', tipo: 'Test drive', resp: me?.nome || '', lemb: 60 };
  const resp = [...new Set([...(sellers ? sellers() : []), me?.nome].filter(Boolean))];
  const opt = (L, v) => L.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('');
  modal(e.id ? 'Editar compromisso' : 'Novo compromisso', `<div class="g12">
    <label class="s8">Título *<input name="t" value="${esc(e.t || '')}" placeholder="Ex.: Test drive do Compass" required></label>
    <label class="s4">Tipo<select name="tipo">${opt([...new Set([...Object.keys(AG_TIPOS).filter(k => k !== 'Vencimento'), e.tipo].filter(Boolean))].map(k => [k, k]), e.tipo)}</select></label>
    <label class="s4">Data *<input type="date" name="d" value="${e.d}" required></label><label class="s3">Hora<input type="time" name="h" value="${e.h || ''}"></label>
    <label class="s5">Responsável<select name="resp">${opt([['', '—'], ...resp.map(r => [r, r])], e.resp)}</select></label>
    <label class="s6">Cliente<select name="cli">${opt([['', '—'], ...[...data.clients].sort((a, b) => a.name.localeCompare(b.name)).map(c => [c.id, c.name])], e.cli || '')}</select></label>
    <label class="s6">Veículo<select name="car">${opt([['', '—'], ...data.cars.filter(c => c.status !== 'Vendido' || c.id === e.car).map(c => [c.id, c.name + ' • ' + c.plate])], e.car || '')}</select></label>
    <label class="s6">Lembrete<select name="lemb">${opt(AG_LEMB, e.lemb ?? 60)}</select></label><div class="s6"></div>
    <label class="s12">Observações<textarea name="obs" rows="2">${esc(e.obs || '')}</textarea></label></div>
    <p class="muted" style="font-size:12.5px">O lembrete aparece na tela e como notificação do Windows no horário escolhido, em todos os computadores da loja.</p>${e.id ? `<p><button type="button" class="secondary sm danger" onclick="if(confirm('Excluir este compromisso?')){data.agenda=agenda().filter(x=>x.id!==${e.id});persist();$('dlg').close();toast('Compromisso excluído.')}">Excluir compromisso</button></p>` : ''}`, v => {
    if (!v.t.trim() || !v.d) { alert('Informe o título e a data.'); return false; }
    const r = { t: v.t.trim(), tipo: v.tipo, d: v.d, h: v.h, resp: v.resp, cli: +v.cli || null, car: +v.car || null, lemb: +v.lemb, obs: v.obs.trim(), avisado: '' };
    if (e.id) Object.assign(e, r); else agenda().push({ id: uid(), criado: Date.now(), ...r });
    ui.agDia = r.d; ui.agMes = r.d.slice(0, 7); toast('Compromisso salvo.');
  }, { wide: true });
}
// lembretes da agenda: verifica a cada 30 s
setInterval(() => {
  try {
    if (typeof booted === 'undefined' || !booted || !me) return;
    const agora = Date.now();
    agenda().filter(e => !e.feito && e.lemb && e.d).forEach(e => {
      const alvo = new Date(`${e.d}T${e.h || '08:00'}:00`).getTime() - (e.lemb > 0 ? e.lemb * 60000 : 0), chave = 'ax-aviso-' + e.id + '-' + e.d + e.h;
      if (agora < alvo || agora - alvo > 6 * 3600000 || localStorage.getItem(chave)) return;
      localStorage.setItem(chave, '1');
      const txt = `${e.h ? e.h + ' • ' : ''}${e.t}`; toast('🗓 Agenda: ' + txt);
      const n = new Notification('AutoX • Agenda', { body: txt }); n.onclick = () => { window.focus(); ui.agDia = e.d; ui.agMes = e.d.slice(0, 7); go('Agenda'); };
    });
  } catch { }
}, 30000);

/* ---------- Despesas da loja (Financeiro) ---------- */
const DCATS = ['Aluguel', 'Energia elétrica', 'Água', 'Internet / telefone', 'Contador', 'Salários e encargos', 'Impostos e taxas', 'Anúncios / marketing', 'Manutenção da loja', 'Material de escritório', 'Sistema / software', 'Outros'];
const DFORMAS = ['', 'PIX', 'Boleto', 'Transferência', 'Débito automático', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro'];
const DLEMB = [[0, 'No dia'], [1, '1 dia antes'], [3, '3 dias antes'], [5, '5 dias antes'], [7, '7 dias antes']];
const despesas = () => (data.despesas ||= []);
const dSit = d => d.pago ? 'Paga' : diasAte(d.venc) < 0 ? 'Vencida' : diasAte(d.venc) <= (d.lemb ?? 3) ? 'Vence em breve' : 'A vencer';
function avisosDesp() { const ab = despesas().filter(d => !d.pago); return { venc: ab.filter(d => diasAte(d.venc) < 0), prox: ab.filter(d => { const x = diasAte(d.venc); return x >= 0 && x <= (d.lemb ?? 3); }) }; }
function dPeriodo() {
  const p = ui.dp || 'mes', h = today(), y = +h.slice(0, 4), m = +h.slice(5, 7), fim = (yy, mm) => `${yy}-${String(mm).padStart(2, '0')}-${String(new Date(yy, mm, 0).getDate()).padStart(2, '0')}`;
  if (p === 'hoje') return [h, h];
  if (p === 'semana') { const d = new Date(h + 'T12:00'), a = somaDias(h, -d.getDay()); return [a, somaDias(a, 6)]; }
  if (p === 'mes') return [h.slice(0, 7) + '-01', fim(y, m)];
  if (p === 'mesesp') { const [yy, mm] = (ui.dMes || h.slice(0, 7)).split('-').map(Number); return [`${yy}-${String(mm).padStart(2, '0')}-01`, fim(yy, mm)]; }
  if (p === 'ano') return [y + '-01-01', y + '-12-31'];
  if (p === 'per') return [ui.dIni || h.slice(0, 7) + '-01', ui.dFim || fim(y, m)];
  return ['0000', '9999'];
}
function vDespesas() {
  const [a, b] = dPeriodo(), ref = d => d.pago ? (d.pagoEm || d.venc) : d.venc, A = avisosDesp();
  const L = despesas().filter(d => ref(d) >= a && ref(d) <= b).sort((x, y) => (x.pago - y.pago) || x.venc.localeCompare(y.venc));
  const pago = sum(L.filter(d => d.pago), d => d.valor), pend = sum(L.filter(d => !d.pago), d => d.valor), venc = L.filter(d => !d.pago && diasAte(d.venc) < 0);
  const P = [['hoje', 'Hoje'], ['semana', 'Esta semana'], ['mes', 'Este mês'], ['mesesp', 'Mês específico'], ['ano', 'Ano'], ['per', 'Período'], ['tudo', 'Tudo']], p = ui.dp || 'mes';
  const extra = p === 'mesesp' ? `<input type="month" value="${ui.dMes || today().slice(0, 7)}" style="width:auto;margin:0" onchange="ui.dMes=this.value;render()">` : p === 'per' ? `<input type="date" value="${a}" style="width:auto;margin:0" onchange="ui.dIni=this.value;render()"> a <input type="date" value="${b}" style="width:auto;margin:0" onchange="ui.dFim=this.value;render()">` : '';
  const comp = d => (d.files || []).length ? (d.files || []).map(f => `<button type="button" class="dthumb" title="${esc(f.name || '')}" onclick="openFile('${f.fileId}')">${/^image\//.test(f.type || '') ? `<img data-fid="${f.fileId}" alt="">` : '<b>PDF</b>'}</button>`).join('') + `<button type="button" class="secondary sm" title="Anexar outro" onclick="despAnexar(${d.id})">+</button>` : `<button type="button" class="secondary sm" onclick="despAnexar(${d.id})">📎 Anexar</button>`;
  const rows = L.map(d => [`<b>${fdate(d.venc)}</b>${d.grupo ? '<br><small class="muted">🔁 mensal</small>' : ''}`, `<b>${esc(d.desc)}</b>${d.pago ? `<br><small class="muted">paga em ${fdate(d.pagoEm)}${d.forma ? ' • ' + esc(d.forma) : ''}</small>` : ''}`, esc(d.cat), esc(d.para || '—'), `<b>${money(d.valor)}</b>`, tag(dSit(d)), comp(d),
    `${d.pago ? '' : `<button class="sm" onclick="despPagar(${d.id})">Pagar</button> `}<button class="secondary sm" onclick="despModal(${d.id})">Editar</button>`]);
  return `${A.venc.length || A.prox.length ? `<div class="promalert ${A.venc.length ? 'bad' : ''}"><span>🔔 <b>Despesas da loja:</b> ${A.venc.length ? `${A.venc.length} vencida(s) (${money(sum(A.venc, d => d.valor))})` : ''}${A.venc.length && A.prox.length ? ' • ' : ''}${A.prox.length ? `${A.prox.length} vencendo nos próximos dias (${money(sum(A.prox, d => d.valor))})` : ''}</span></div>` : ''}
  <div class="dtop"><div class="panel dper"><div class="chips">${P.map(([k, t]) => `<button type="button" class="secondary sm escolha ${p === k ? 'on' : ''}" onclick="ui.dp='${k}';render()">${t}</button>`).join(' ')} ${extra}</div><small class="muted">Período considerado: ${a === '0000' ? 'todas as datas' : fdate(a) + ' — ' + fdate(b)}</small></div>
   <div class="tile ptile pc-verm"><small>Total pago</small><strong>${money(pago)}</strong><small>pagas no período</small></div><div class="tile ptile pc-ambar"><small>Pendente</small><strong>${money(pend)}</strong><small>a pagar no período</small></div><div class="tile ptile pc-roxo"><small>Vencidas</small><strong>${venc.length}</strong><small>${money(sum(venc, d => d.valor))}</small></div></div>
  <div class="panel">${L.length ? table(['Vencimento', 'Descrição', 'Categoria', 'Pago para', 'Valor', 'Situação', 'Comprovante', 'Ações'], rows, [4]) : '<p class="muted" style="text-align:center;padding:36px 0;font-weight:600">Nenhuma despesa no período</p>'}
   <p class="muted" style="font-size:12.5px;margin:10px 0 0">Despesas da loja (administrativas) não entram no custo dos veículos. Gastos de um veículo (funilaria, pneus…) continuam lançados na ficha do veículo.</p></div>`;
}
function despModal(id) {
  const d = despesas().find(x => x.id === id) || { data: today(), venc: today(), cat: 'Aluguel', forma: '', lemb: 3 };
  const opt = (L, v) => L.map(x => Array.isArray(x) ? x : [x, x || 'Selecione']).map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('');
  modal(d.id ? 'Editar despesa' : 'Nova despesa', `<div class="g12">
    <label class="s12">Descrição *<input name="desc" value="${esc(d.desc || '')}" placeholder="ALUGUEL DO ESCRITÓRIO" required></label>
    <label class="s6">Categoria<select name="cat">${opt(DCATS, d.cat)}</select></label><label class="s6">Data *<input type="date" name="data" value="${d.data}" required></label>
    <label class="s6">Vencimento<input type="date" name="venc" value="${d.venc || ''}"></label>
    <div class="s6"><span style="font-size:13.5px;font-weight:500">Situação</span><div style="display:flex;gap:18px;margin-top:12px"><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" name="pago" style="width:auto;margin:0" ${d.pago ? 'checked' : ''}> Pago</label>${d.id ? '' : `<label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" name="rep" style="width:auto;margin:0" onchange="this.form.querySelector('.drep').hidden=!this.checked"> 🔁 Repetir todo mês</label>`}</div></div>
    <div class="s12 drep" hidden>Cobrança mensal: as próximas 12 parcelas são geradas automaticamente, cada uma com o seu vencimento, lembrete e marcação de pago.</div>
    <label class="s6">Valor *<input name="valor" ${MONA} value="${esc(fmtMoneyIn(d.valor || 0))}" required></label><label class="s6">Forma de pagamento<select name="forma">${opt(DFORMAS, d.forma)}</select></label>
    <label class="s12">Pago para<input name="para" value="${esc(d.para || '')}"></label>
    <label class="s6">Avisar antes do vencimento<select name="lemb">${opt(DLEMB, d.lemb ?? 3)}</select></label><div class="s6"></div>
    <label class="s12">Observações<textarea name="obs" rows="2">${esc(d.obs || '')}</textarea></label>
    <label class="s12">Comprovante de pagamento / boleto (PDF ou imagem)<input type="file" name="_arq" multiple accept=".pdf,image/*"></label></div>
    ${(d.files || []).length ? `<p class="muted" style="font-size:13px">${d.files.length} arquivo(s) já anexado(s).</p>` : ''}
    ${d.id ? `<p><button type="button" class="secondary sm danger" onclick="if(confirm('Excluir esta despesa?')){data.despesas=despesas().filter(x=>x.id!==${d.id});persist();$('dlg').close();toast('Despesa excluída.')}">Excluir despesa</button></p>` : ''}
    <p class="muted" style="font-size:12.5px">Despesas administrativas não entram nos custos dos veículos.</p>`, (v, form) => {
    const valor = r2(+v.valor || 0);
    if (!v.desc.trim() || !(valor > 0)) { alert('Informe a descrição e o valor.'); return false; }
    const r = { desc: v.desc.trim().toUpperCase(), cat: v.cat, data: v.data, venc: v.venc || v.data, valor, pago: !!form.pago.checked, forma: v.forma, para: v.para.trim(), lemb: +v.lemb, obs: v.obs.trim() };
    r.pagoEm = r.pago ? (d.pagoEm || today()) : '';
    let alvo = d;
    if (d.id) Object.assign(d, r);
    else {
      alvo = { id: uid(), files: [], ...r }; despesas().push(alvo);
      if (form.rep?.checked) { alvo.grupo = alvo.id; for (let k = 1; k < 12; k++) despesas().push({ ...alvo, id: uid() + k, venc: somaMeses(alvo.venc, k), data: somaMeses(alvo.data, k), pago: false, pagoEm: '', files: [] }); }
    }
    const arqs = [...(form._arq?.files || [])];
    if (arqs.length) despGuardar(alvo.id, arqs);
    toast(form.rep?.checked && !d.id ? 'Despesa salva: 12 parcelas mensais geradas.' : 'Despesa salva.');
  }, { wide: true });
}
async function despGuardar(id, arqs) {
  const d = despesas().find(x => x.id === id); if (!d) return;
  for (const f of arqs) { try { (d.files ||= []).push(await storeFile(f)); } catch (e) { alert(f.name + ': ' + e.message); } }
  persist(); if (page === 'Financeiro') render();
}
function despAnexar(id) { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = '.pdf,image/*'; i.onchange = () => { if (i.files.length) { despGuardar(id, [...i.files]); toast('Comprovante anexado.'); } }; i.click(); }
function despPagar(id) {
  const d = despesas().find(x => x.id === id); if (!d) return;
  modal('Pagar despesa', `<p><b>${esc(d.desc)}</b> • vencimento ${fdate(d.venc)} • <b>${money(d.valor)}</b></p><div class="g12">
    <label class="s6">Data do pagamento<input type="date" name="em" value="${today()}" required></label><label class="s6">Forma de pagamento<select name="forma">${DFORMAS.map(x => `<option value="${x}" ${x === d.forma ? 'selected' : ''}>${x || 'Selecione'}</option>`).join('')}</select></label>
    <label class="s12">Comprovante de pagamento (PDF ou imagem)<input type="file" name="_arq" multiple accept=".pdf,image/*"></label></div>`, (v, form) => {
    d.pago = true; d.pagoEm = v.em; d.forma = v.forma || d.forma;
    const arqs = [...(form._arq?.files || [])]; if (arqs.length) despGuardar(d.id, arqs);
    toast('Pagamento registrado' + (arqs.length ? ' com comprovante.' : '.'));
  });
}
// aviso de despesas uma vez por dia
setInterval(() => {
  try {
    if (typeof booted === 'undefined' || !booted || !me || !podePagina('Financeiro')) return;
    const k = 'ax-desp-aviso', h = today(); if (localStorage.getItem(k) === h) return;
    const A = avisosDesp(); localStorage.setItem(k, h);
    if (!A.venc.length && !A.prox.length) return;
    const txt = [A.venc.length ? `${A.venc.length} vencida(s): ${money(sum(A.venc, d => d.valor))}` : '', A.prox.length ? `${A.prox.length} vencendo: ${money(sum(A.prox, d => d.valor))}` : ''].filter(Boolean).join(' • ');
    toast('Despesas da loja — ' + txt);
    const n = new Notification('AutoX • Despesas da loja', { body: txt }); n.onclick = () => { window.focus(); ui.finTab = 'desp'; go('Financeiro'); };
  } catch { }
}, 20000);

/* ---------- Ficha do veículo: abas, Entrada e Saída ---------- */
for (const k of ['mercado', 'despesas', 'vistoria']) { const i = CAR_TABS.findIndex(([x]) => x === k); if (i >= 0) CAR_TABS.splice(i, 1); }
const transfDe = c => c.origin === 'Consignado' ? 'consig' : (c.transf || c.ficha?.veic?.transf || 'sim') === 'nao' ? 'nao' : 'sim';
function pessoaCard(rot, p, cls, vazio) {
  const temp = p && p.name;
  return `<div class="pc ${cls}"><small>${rot}</small>${temp ? `<b>${p.loja ? '🏢 ' : ''}${esc(p.name)}</b>${p.doc ? `<span>${esc(p.doc)}</span>` : ''}<span>${[p.phone, p.city].filter(Boolean).map(esc).join(' • ')}</span>` : `<b class="muted">${vazio || 'Não informado'}</b><span class="muted">${vazio === 'Comprador' ? 'preenchido ao registrar a venda' : 'cadastre em "Editar dados das partes" abaixo'}</span>`}</div>`;
}
function fluxoPartes(c) {
  const P = partiesOf(c) || {}, L = { ...storeParty(), loja: 1 }, t = transfDe(c), S = P.seller || {}, B = P.buyer || {}, sale = saleOf(c), seta = '<div class="seta">→</div>';
  const vendSaida = t === 'sim' ? L : S;
  return `<div class="transfbar"><b>Veículo transferido para a loja?</b><div class="chips">${t === 'consig' ? `<span class="tag warn">Consignado — o proprietário continua dono (definido na entrada do estoque)</span>`
      : [['sim', 'Sim — está no nome da loja'], ['nao', 'Não — fica no nome do proprietário']].map(([k, tx]) => `<button type="button" class="secondary sm escolha ${t === k ? 'on' : ''}" onclick="transfMudar(${c.id},'${k}')">${t === k ? '✓ ' : ''}${tx}</button>`).join(' ')}</div></div>
  <div class="etapa e1"><h4>1 • Entrada <small>${t === 'consig' ? 'consignação — sem compra' : 'compra pela loja'} • ${fdate(c.entry)}${t !== 'consig' && can('custos') ? ' • ' + money(c.cost) : ''}</small></h4>
   <div class="par">${pessoaCard(t === 'consig' ? 'Proprietário (consignante)' : 'Vendedor', S, 'c-verde')}${seta}${pessoaCard(t === 'consig' ? 'Loja (consignatária / intermediária)' : 'Comprador', L, 'c-azul')}</div>
   <p class="nota">${t === 'sim' ? 'O veículo foi transferido: o documento passa para o nome da loja.' : t === 'nao' ? 'A loja comprou, mas o documento continua no nome do proprietário até a venda.' : 'Consignação: o proprietário continua dono; a loja apenas intermedeia a venda (termo de consignação).'}</p></div>
  <div class="etapa e2"><h4>2 • Saída <small>venda${sale ? ' • ' + fdate(sale.date) + ' • ' + money(sale.price) : ' • ainda não vendido'}</small></h4>
   <div class="par">${pessoaCard('Vendedor' + (t === 'sim' ? '' : ' (no documento)'), vendSaida, 'c-verde')}${seta}${pessoaCard('Comprador', B, 'c-azul', 'Comprador')}</div>
   <p class="nota">${t === 'sim' ? 'A loja é a vendedora no contrato de venda.' : `O vendedor no documento continua sendo <b>${esc(S.name || 'o proprietário')}</b>; a <b>loja</b> aparece como interveniente no contrato de venda.`} O contrato de venda (aba Contrato) usa as partes da <b>Saída</b>.</p></div>`;
}
function transfMudar(id, v) { const c = car(id); if (!c) return; c.transf = v; persist(); carDetail(id, 'partes'); toast(v === 'sim' ? 'Saída: a loja é a vendedora.' : 'Saída: o proprietário anterior é o vendedor, com a loja como interveniente.'); }
const _carDetail37 = window.carDetail;
window.carDetail = function (id, tab = 'resumo') {
  _carDetail37(id, tab);
  const d = $('dlg'), c = car(id); if (!c || !d.open) return;
  const tabs = d.querySelector('.tabs'); if (!tabs) return;
  if (tab === 'partes') tabs.insertAdjacentHTML('afterend', `<div class="fluxo">${fluxoPartes(c)}</div>`);
  if (tab === 'resumo') {
    const links = [can('custos') ? `<a href="#" onclick="carDetail(${c.id},'despesas');return false">💸 Despesas do veículo (${c.expenses.length}) — lançar / ver</a>` : '', `<a href="#" onclick="carDetail(${c.id},'mercado');return false">📈 FIPE e anúncios</a>`, `<a href="#" onclick="carDetail(${c.id},'vistoria');return false">✓ Vistorias</a>`].filter(Boolean).join(' • ');
    d.querySelector('.infogrid')?.insertAdjacentHTML('afterend', `<p class="fichalinks">${links}</p>`);
  }
  if (['despesas', 'mercado', 'vistoria'].includes(tab)) tabs.insertAdjacentHTML('afterend', `<p class="fichalinks"><a href="#" onclick="carDetail(${c.id},'resumo');return false">← Voltar ao resumo</a></p>`);
};

/* ---------- telas ---------- */
const _render37 = window.render;
window.render = function () {
  _render37();
  if (!me) return;
  if (page === 'Agenda') $('content').innerHTML = bannerLic() + vAgenda();
  if (page === 'Financeiro') {
    const A = avisosDesp(), n = A.venc.length + A.prox.length, t = ui.finTab || 'mov';
    const abas = `<div class="tabs fintabs"><button class="${t === 'mov' ? 'on' : ''}" onclick="ui.finTab='mov';render()">Movimentações</button><button class="${t === 'desp' ? 'on' : ''}" onclick="ui.finTab='desp';render()">Despesas da loja${n ? ` <span class="badge bad">${n}</span>` : ''}</button><span class="grow"></span>${t === 'desp' ? '<button class="sm novo" onclick="despModal()">+ Nova despesa</button>' : ''}</div>`;
    if (t === 'desp') { $('content').innerHTML = bannerLic() + abas + vDespesas(); loadThumbs(); }
    else $('content').insertAdjacentHTML('afterbegin', abas);
  }
  if (page === 'Dashboard') {
    const hero = $('content').querySelector('.hero');
    if (hero) {
      hero.querySelectorAll('button').forEach(b => { if (/Solicitar documenta/i.test(b.textContent)) b.remove(); });
      const sc = hero.querySelector('.shortcuts') || hero;
      if (podePagina('Agenda')) sc.insertAdjacentHTML('beforeend', `<button type="button" class="agbtn" onclick="go('Agenda')" title="Agenda" aria-label="Agenda"><img src="img/mod/agenda.jpg" alt="">${agHoje() ? `<em>${agHoje()}</em>` : ''}</button>`);
      const qp = typeof avisosProm === 'function' ? avisosProm() : { venc: [], prox: [] }, np = qp.venc.length + qp.prox.length;
      hero.insertAdjacentHTML('afterend', `<div class="modsrow">${MODS.filter(([, p]) => podePagina(p)).map(([k, p]) => `<button type="button" class="modbtn" onclick="go('${p}')" title="${esc(rotulo(p))}" aria-label="${esc(rotulo(p))}"><img src="img/mod/${k}.jpg" alt="">${k === 'promissorias' && np ? `<em>${np}</em>` : ''}</button>`).join('')}</div>`);
    }
    const A = avisosDesp();
    if ((A.venc.length || A.prox.length) && podePagina('Financeiro')) $('content').querySelector('.modsrow')?.insertAdjacentHTML('afterend', `<div class="promalert"><span>🔔 <b>Despesas da loja:</b> ${A.venc.length} vencida(s) • ${A.prox.length} vencendo nos próximos dias</span><button class="sm" onclick="ui.finTab='desp';go('Financeiro')">Ver despesas</button></div>`);
  }
  if (page === 'Vendas') {
    const tb = $('content').querySelector('.panel table')?.closest('.panel');
    if (tb) { tb.id = 'vendasLista'; tb.insertAdjacentHTML('afterbegin', `<div class="row" style="margin-bottom:10px;justify-content:flex-start"><input class="buscaLinhas" placeholder="🔍 Pesquisar por nome, placa, veículo ou valor" value="${esc(ui.venQ || '')}" oninput="ui.venQ=this.value;filtrarLinhas(this,'#vendasLista')"></div>`); if (ui.venQ) filtrarLinhas(tb.querySelector('.buscaLinhas'), '#vendasLista'); }
  }
  if (page === 'Vistorias') {
    const h2 = [...$('content').querySelectorAll('h2')].find(x => x.textContent.trim() === 'Histórico de vistorias'), pn = h2?.closest('.panel');
    if (pn) { pn.id = 'vistHist'; h2.outerHTML = `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Histórico de vistorias</h2><input class="buscaLinhas" style="max-width:260px;text-transform:uppercase" placeholder="🔍 Pesquisar por placa" value="${esc(ui.vistQ || '')}" oninput="ui.vistQ=this.value;filtrarLinhas(this,'#vistHist')"></div>`; if (ui.vistQ) filtrarLinhas(pn.querySelector('.buscaLinhas'), '#vistHist'); }
  }
  // menu: nomes novos e contadores
  const nAg = agHoje(), A = avisosDesp(), nD = A.venc.length + A.prox.length;
  document.querySelectorAll('#nav button').forEach(b => {
    const p = (b.getAttribute('onclick') || '').match(/go\('(.+)'\)/)?.[1]; if (!p) return;
    if (ROTULO[p]) for (const n of b.childNodes) if (n.nodeType === 3 && n.textContent.includes(p)) n.textContent = n.textContent.replace(p, ROTULO[p]);
    if (p === 'Agenda' && nAg) b.insertAdjacentHTML('beforeend', `<span class="badge">${nAg}</span>`);
    if (p === 'Financeiro' && nD) b.insertAdjacentHTML('beforeend', `<span class="badge bad">${nD}</span>`);
  });
  if (ROTULO[page]) $('heading').textContent = ROTULO[page];
};

(function () {
  const st = document.createElement('style');
  st.textContent = `
.hero .shortcuts{align-items:center}
.agbtn{position:relative;width:92px;height:92px;padding:0!important;border:0!important;border-radius:16px!important;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.35);background:#0b3b2e!important;flex:none;transition:transform .15s}
.agbtn:hover{transform:translateY(-2px) scale(1.03)}.agbtn img{width:100%;height:100%;object-fit:cover;transform:scale(1.05);display:block}
.agbtn em,.modbtn em{position:absolute;top:5px;right:5px;background:#dc2626;color:#fff;font-style:normal;font-size:12px;font-weight:700;border-radius:999px;padding:1px 7px;line-height:1.4}
.modsrow{display:grid;grid-template-columns:repeat(${MODS.length},minmax(54px,1fr));gap:7px;margin:14px 0 16px;overflow-x:auto;padding:2px}
.modbtn{position:relative;aspect-ratio:1;padding:0!important;border:0!important;border-radius:11px!important;overflow:hidden;background:#1e293b!important;box-shadow:0 2px 6px rgba(15,23,42,.18);transition:transform .15s,box-shadow .15s}
.modbtn:hover,.modbtn:focus-visible{transform:translateY(-3px);box-shadow:0 10px 22px rgba(15,23,42,.28)}
.modbtn img{width:100%;height:100%;object-fit:cover;transform:scale(1.05);display:block}
.agwrap{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(280px,1fr);gap:16px}@media(max-width:1100px){.agwrap{grid-template-columns:1fr}}
.agg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.agdh{font-size:11.5px;opacity:.7;font-weight:600;text-align:center;padding:4px 0}
.agd{min-height:88px;border:1px solid var(--line)!important;border-radius:9px!important;background:var(--panel)!important;color:inherit!important;padding:4px 5px!important;text-align:left;display:flex;flex-direction:column;gap:2px;overflow:hidden;box-shadow:none!important;font-weight:400}
.agd.vazio{background:transparent!important;border-style:dashed!important;opacity:.4}.agd.hoje{border-color:#059669!important;box-shadow:inset 0 0 0 1px #059669!important}.agd.sel{background:color-mix(in srgb,#2563eb 9%,var(--panel))!important;border-color:#2563eb!important}
.agn{font-size:12.5px;font-weight:700}.agd.hoje .agn{background:#059669;color:#fff;border-radius:999px;padding:0 6px;align-self:flex-start}
.agchip{display:block;font-size:11px;line-height:1.35;padding:1px 5px;border-radius:5px;background:color-mix(in srgb,var(--a) 15%,transparent);border-left:3px solid var(--a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.agchip.feito{opacity:.5;text-decoration:line-through}.agmais{font-size:11px;opacity:.7}
.agleg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:12px;opacity:.8}.agleg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.agit{display:grid;grid-template-columns:52px minmax(0,1fr);gap:4px 10px;padding:10px;border:1px solid var(--line);border-left:4px solid var(--a);border-radius:10px;margin-bottom:8px;background:var(--panel)}
.agit.feito{opacity:.6}.agh{font-weight:800;font-size:15px}.agb small{display:block;opacity:.75;font-size:12.5px;margin-top:2px}.agtp{color:var(--a);font-weight:600}
.aga{grid-column:2;display:flex;gap:6px;flex-wrap:wrap}
.agprox{padding:6px 8px;border-radius:8px;cursor:pointer;font-size:13.5px}.agprox:hover{background:color-mix(in srgb,#2563eb 7%,transparent)}
.fintabs{margin:0 0 14px;align-items:center}
.fintabs .novo{background:#2563eb!important;color:#fff!important;border:0!important;border-radius:9px!important;padding:7px 14px!important;margin-bottom:4px}
button.escolha.on{background:#2563eb!important;color:#fff!important;border-color:#2563eb!important}
.dtop{display:grid;grid-template-columns:minmax(0,2fr) repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}.dtop .panel{margin:0;display:flex;flex-direction:column;justify-content:center;gap:8px}
@media(max-width:1100px){.dtop{grid-template-columns:1fr 1fr}.dtop .panel{grid-column:1/-1}}
.drep{background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;border-radius:10px;padding:9px 12px;font-size:13px}
.dthumb{width:42px;height:42px;padding:0!important;border:1px solid var(--line)!important;border-radius:6px!important;background:#fff!important;overflow:hidden;margin-right:4px;vertical-align:middle}
.dthumb img{width:100%;height:100%;object-fit:cover}.dthumb b{color:#dc2626;font-size:10px}
.buscaLinhas{max-width:380px;margin:0!important}
.fichalinks{margin:10px 0 0;font-size:13.5px}
.fluxo{margin:4px 0 16px}
.transfbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 14px;border-radius:12px;background:color-mix(in srgb,#7c3aed 8%,var(--panel));border:1px solid color-mix(in srgb,#7c3aed 30%,var(--line));margin-bottom:12px}
.etapa{border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin-bottom:12px;background:var(--panel)}.etapa h4{margin:0 0 10px}.etapa h4 small{font-weight:500;opacity:.7}
.e1{border-left:5px solid #0d9488}.e2{border-left:5px solid #2563eb}
.par{display:grid;grid-template-columns:minmax(0,1fr) 40px minmax(0,1fr)}.seta{display:grid;place-items:center;font-size:26px;opacity:.6}
.pc{--c:#64748b;border:1px solid color-mix(in srgb,var(--c) 30%,var(--line));background:color-mix(in srgb,var(--c) 6%,var(--panel));border-radius:10px;padding:9px 12px;display:flex;flex-direction:column;gap:2px;font-size:13px}
.pc.c-verde{--c:#059669}.pc.c-azul{--c:#0d9488}
.pc small{color:var(--c);font-weight:700;text-transform:uppercase;font-size:11px;letter-spacing:.05em}.pc b{font-size:15px}
.nota{font-size:13px;opacity:.75;margin:8px 0 0}`;
  document.head.appendChild(st);
})();
