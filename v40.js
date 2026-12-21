/* ===== 4.0: Despachante sem a página do portal — só a integração por API (pronta para ligar) ===== */
{ const i = PORTAIS_UI.findIndex(p => p.chave === 'despachante'); if (i >= 0) PORTAIS_UI.splice(i, 1); }

const DESP_MODOS = [['sim', 'Venda: Loja → Cliente'], ['nao', 'Venda: Proprietário → Cliente'], ['transf', 'Transferência: Proprietário → Loja']];
function despExemplo() {
  return despPayload({ modo: 'sim', carId: 0, saleId: 0, veiculo: [['placa', '', 'ABC1D23'], ['renavam', '', '01234567890'], ['chassi', '', '9BWZZZ377VT004251'], ['marca', '', 'MARCA MODELO VERSÃO'], ['anofab', '', '2020'], ['anomod', '', '2021'], ['cor', '', 'PRATA'], ['km', '', '45.000'], ['valor', '', '45.000,00'], ['data', '', '01/01/2027']], vendedor: linhasPessoa(lojaParte()), comprador: linhasPessoa({ name: 'NOME DO CLIENTE', doc: '000.000.000-00', email: 'cliente@email.com', cep: '00000-000', address: 'RUA EXEMPLO', number: '100', district: 'CENTRO', city: 'CIDADE / UF' }) });
}
function despCarros() {
  const vend = new Set(data.sales.map(s => s.car));
  return [...data.cars].sort((a, b) => (vend.has(b.id) - vend.has(a.id)) || String(b.entry || '').localeCompare(String(a.entry || '')));
}
function vDespachante() {
  const A = despApi(), ativo = !!(A.ativo && A.url), adm = can('config');
  const carros = despCarros();
  if (ui.despCar && !car(ui.despCar)) ui.despCar = null;
  const c = car(ui.despCar) || carros[0];
  let modo = ui.despModo || (c ? (modoDe(c) === 'transf' ? 'transf' : modoDe(c) === 'nao' || modoDe(c) === 'consig' ? 'nao' : 'sim') : 'sim');
  const d = c ? dadosEnvio(c, modo) : null;
  if (d) ui.dadosDesp = d;
  const linha = ([, l, v]) => v ? `<div><small>${l}</small><b>${esc(v)}</b></div>` : '';
  const envios = data.cars.flatMap(x => (x.despEnvios || []).map(e => ({ ...e, c: x }))).sort((a, b) => b.em - a.em).slice(0, 30);
  const passo = (n, t, s, ok) => `<div class="dpasso ${ok ? 'ok' : ''}"><i>${ok ? '✓' : n}</i><div><b>${t}</b><small>${s}</small></div></div>`;
  return `<div class="despint">
  <div class="panel dhead">
    <div class="row" style="align-items:flex-start;gap:14px"><div class="dico">🔗</div><div style="flex:1"><h2 style="margin:0 0 4px">Integração com o despachante</h2>
      <p class="muted" style="margin:0">Os dados da venda ou da transferência (veículo, vendedor e comprador) vão direto para o sistema do despachante, sem digitar nada no site dele.</p></div>
      <span class="dstatus ${ativo ? 'on' : ''}">${ativo ? '● Integração ativa' : '● Pronto para integração'}</span></div>
    <div class="dpassos">${passo(1, 'Despachante fornece a API', 'Endereço (URL) e chave de acesso', !!A.url)}${passo(2, 'Configurar no AutoX', adm ? 'Clique em ⚙ Configurar integração' : 'Feito pelo administrador', ativo)}${passo(3, 'Enviar com um clique', 'Venda ou transferência, sem redigitar', envios.some(e => e.ok))}</div>
    <div class="row" style="gap:8px;margin-top:12px">${adm ? `<button onclick="despApiConfig()">⚙ Configurar integração</button>` : ''}${adm && A.url ? `<button class="secondary" onclick="despEnviarApi(true)">Testar conexão</button>` : ''}<button class="secondary" onclick="despVerJson()">{ } Formato dos dados (JSON)</button>
      ${A.url ? `<span class="muted" style="font-size:12.5px;margin-left:auto">Endereço: ${esc(A.url)}</span>` : ''}</div>
  </div>
  <div class="panel">
    <h2 style="margin-top:0">📤 Enviar ao despachante</h2>
    ${!c ? '<p class="muted">Nenhum veículo cadastrado ainda. Cadastre um veículo no Estoque para enviar os dados ao despachante.</p>' : `
    <div class="g12" style="align-items:end"><label class="s7">Veículo<select onchange="ui.despCar=+this.value;ui.despModo=null;render()">${carros.map(x => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${esc(x.plate)} • ${esc(x.name)}${saleOf(x) ? ' — vendido' : ''}</option>`).join('')}</select></label>
      <label class="s5">Tipo de envio<select onchange="ui.despModo=this.value;render()">${DESP_MODOS.map(([k, t]) => `<option value="${k}" ${k === modo ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <div class="ddados"><div><h4>🚗 Veículo</h4>${d.veiculo.map(linha).join('')}</div><div><h4>👤 Vendedor</h4>${d.vendedor.map(linha).join('') || '<small class="muted">—</small>'}</div><div><h4>👤 Comprador</h4>${d.comprador.map(linha).join('') || '<small class="muted">—</small>'}</div></div>
    <div class="row" style="gap:10px;margin-top:12px"><button ${ativo ? '' : 'disabled title="Disponível depois de configurar a integração"'} onclick="despEnviarApi().then(render)">📤 Enviar por API</button>
      ${ativo ? '' : `<small class="muted">O envio fica disponível assim que a integração for configurada${adm ? '' : ' pelo administrador'}.</small>`}</div>`}
  </div>
  <div class="panel"><h2 style="margin-top:0">Histórico de envios</h2>
    ${table(['Data', 'Veículo', 'Tipo', 'Situação', 'Resposta'], envios.map(e => [ftime(e.em), `<b>${esc(e.c.plate)}</b> ${esc(e.c.name)}`, esc((DESP_MODOS.find(m => m[0] === e.modo) || [, e.modo])[1]), e.ok ? tag('Enviado') : `<span class="red">Falhou${e.status ? ' (HTTP ' + e.status + ')' : ''}</span>`, `<small class="muted">${esc(String(e.resposta || '').slice(0, 80))}</small>`]))}
  </div></div>`;
}
function despVerJson() {
  modal('Formato dos dados enviados', `<p class="muted" style="margin-top:0">Passe este modelo ao desenvolvedor do despachante. O AutoX envia um <b>POST</b> com este JSON para o endereço informado, com a chave no cabeçalho escolhido (padrão <code>Authorization: Bearer &lt;chave&gt;</code>). Tipos: <code>venda_loja_para_cliente</code>, <code>venda_proprietario_para_cliente</code>, <code>transferencia_para_loja</code>.</p>
    <pre class="jsonex">${esc(JSON.stringify(despExemplo(), null, 2))}</pre><button type="button" class="secondary sm" onclick="navigator.clipboard.writeText(this.previousElementSibling.textContent);toast('JSON copiado.')">Copiar JSON</button>`, () => { }, { ok: 'Fechar', wide: true });
}
window.despApiConfig = function () {
  if (!can('config')) return;
  const A = despApi();
  modal('Configurar integração com o despachante', `<p class="muted" style="margin-top:0">Informe o endereço (URL) e a chave fornecidos pelo despachante. Com a integração ativa, o botão <b>📤 Enviar por API</b> manda os dados da venda ou da transferência direto para o sistema dele.</p>
    <div class="g12"><label class="s12" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="ativo" style="width:auto;margin:0" ${A.ativo ? 'checked' : ''}> Ativar o envio por API</label>
    <label class="s12">Endereço (URL) para enviar os dados<input name="url" value="${esc(A.url)}" placeholder="https://api.despachante.com.br/processos"></label>
    <label class="s6">Chave / token<input name="token" value="${esc(A.token)}" autocomplete="off"></label><label class="s3">Cabeçalho<input name="cabecalho" value="${esc(A.cabecalho)}"></label><label class="s3">Prefixo<input name="prefixo" value="${esc(A.prefixo)}"></label></div>
    <p><button type="button" class="secondary sm" onclick="const f=this.closest('form');Object.assign(despApi(),{url:f.url.value.trim(),token:f.token.value.trim(),cabecalho:f.cabecalho.value.trim(),prefixo:f.prefixo.value});despEnviarApi(true)">Testar conexão</button></p>`, (v, form) => {
    if (form.ativo.checked && !/^https:\/\//.test(v.url.trim()) && !(window.AG_TESTE_HTTP && /^http:\/\/localhost/.test(v.url.trim()))) { alert('O endereço precisa começar com https://'); return false; }
    Object.assign(A, { ativo: form.ativo.checked, url: v.url.trim(), token: v.token.trim(), cabecalho: v.cabecalho.trim() || 'Authorization', prefixo: v.prefixo });
    persist(); toast(A.ativo ? 'Integração ativada.' : 'Integração salva (envio desligado).');
    if (page === DESP) setTimeout(render, 30);
  }, { wide: true });
};
// botões "Enviar ao despachante" da ficha e das vendas abrem a página da integração com o veículo escolhido
window.enviarDespachante = function (carId, modo) {
  const c = car(carId); if (!c) return;
  if ($('dlg')?.open) $('dlg').close();
  go(DESP, { despCar: carId, despModo: modo === 'consig' ? 'nao' : (modo || null) });
};
window.newProcessFromSale = function (id) {
  const s = data.sales.find(x => x.id === id); if (!s) return;
  const m = modoDe(car(s.car)); enviarDespachante(s.car, m === 'nao' || m === 'consig' ? 'nao' : 'sim');
};
window.barraVenda = function () { };

const _render40 = window.render;
window.render = function () {
  _render40();
  if (!me) return;
  if (page === DESP) { $('content').innerHTML = bannerLic() + vDespachante(); document.body.classList.remove('portalpage'); }
  document.querySelectorAll('#nav button').forEach(b => { if (/Despachante/.test(b.textContent)) b.querySelector('.badge')?.remove(); });
};

(function () {
  const st = document.createElement('style');
  st.textContent = `.despint .panel{margin-bottom:16px}
.despint .dico{width:46px;height:46px;border-radius:12px;background:linear-gradient(135deg,#dbeafe,#e0e7ff);display:grid;place-items:center;font-size:22px;flex:none}
.dstatus{padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:700;background:#fef3c7;color:#92400e;white-space:nowrap}
.dstatus.on{background:#dcfce7;color:#166534}
.dpassos{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
.dpasso{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--soft)}
.dpasso i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#e2e8f0;color:#334155;font-weight:700;font-size:13px;flex:none}
.dpasso.ok i{background:#16a34a;color:#fff}
.dpasso b{display:block;font-size:13.5px}.dpasso small{opacity:.7;font-size:12px}
.ddados{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:12px}
.ddados>div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--soft)}
.ddados h4{margin:0 0 6px;font-size:13.5px}
.ddados>div>div{display:grid;grid-template-columns:120px 1fr;gap:6px;font-size:12.5px;padding:3px 0;border-bottom:1px dashed var(--line)}
.ddados small{opacity:.7}
.despint button[disabled]{opacity:.5;cursor:not-allowed}
.jsonex{max-height:340px;overflow:auto;background:#0f172a;color:#e2e8f0;padding:10px;border-radius:8px;font-size:12px}`;
  document.head.appendChild(st);
})();
