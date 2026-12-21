/* ===== Avaliações (v2.1): ficha completa — cliente, veículo, financeira/quitação, valores e documentos ===== */
const EV_DOCS = ['ATPV-e / CRV', 'CRLV-e', 'CNH', 'Comprovante de endereço', 'Quitação'];
const EV_CIVIL = ['', 'Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Separado(a)', 'Viúvo(a)'];
const EV_UF = ['', 'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];
const EV_OPT = {
  sexo: ['', 'Masculino', 'Feminino'],
  tipo: ['', 'Automóvel', 'Camioneta', 'Caminhonete', 'Utilitário', 'Motocicleta', 'Motoneta', 'Ciclomotor', 'Triciclo', 'Quadriciclo', 'Caminhão', 'Caminhão trator', 'Micro-ônibus', 'Ônibus', 'Reboque', 'Semirreboque', 'Motor-casa'],
  carroc: ['', 'Não aplicável', 'Hatch', 'Sedan', 'SUV', 'Perua / Station wagon', 'Minivan', 'Cupê', 'Picape cabine simples', 'Picape cabine dupla', 'Aberta', 'Fechada', 'Cabine simples', 'Cabine dupla', 'Cabine estendida', 'Furgão', 'Baú', 'Basculante', 'Carroceria aberta', 'Conversível', 'Jardineira', 'Outra'],
  cor: ['', 'Amarela', 'Azul', 'Bege', 'Branca', 'Cinza', 'Dourada', 'Fantasia', 'Grená', 'Laranja', 'Marrom', 'Prata', 'Preta', 'Rosa', 'Roxa', 'Verde', 'Vermelha'],
  categ: ['', 'Particular', 'Aluguel', 'Oficial', 'Aprendizagem', 'Experiência', 'Fabricante', 'Colecionador', 'Coleção', 'Missão diplomática', 'Corpo consular'],
  comb: ['', 'Álcool/Gasolina (Flex)', 'Gasolina', 'Álcool/Etanol', 'Diesel', 'GNV', 'Gasolina/GNV', 'Flex/GNV', 'Álcool/GNV', 'Gasolina/Álcool/GNV', 'Elétrico', 'Híbrido', 'Híbrido plug-in'],
  especie: ['', 'Passageiro', 'Carga', 'Misto', 'Tração', 'Especial', 'Competição', 'Coleção'],
  alien: [['', 'Selecione'], ['nao', 'Não, veículo quitado'], ['sim', 'Sim, financiado / alienado']]
};

(function evCss() {
  const s = document.createElement('style');
  s.textContent = `
dialog.aval{width:min(1120px,97vw);padding:20px 22px}
.avwrap{display:grid;grid-template-columns:190px 1fr;gap:16px;min-height:470px}
.avnav{display:flex;flex-direction:column;gap:6px;border-right:1px solid var(--line);padding-right:12px}
.avnav button{transition:none;letter-spacing:0;text-transform:none;font-size:14px;display:flex;align-items:center;gap:10px;text-align:left;background:transparent;color:inherit;border:1px solid transparent;border-radius:10px;padding:11px 10px;font-weight:600;box-shadow:none}
.avnav button:hover{background:var(--soft)}
.avnav button.on{background:var(--soft);border-color:var(--line);color:var(--accent,#2563eb)}
.avnav button .ic{font-size:20px;width:26px;text-align:center}
.avnav button small{display:block;font-weight:400;opacity:.7;letter-spacing:0;text-transform:none;font-size:12px;margin-top:2px}
.avnav button:not(.on){color:inherit!important;background:transparent}.avnav button:not(.on):hover{background:var(--soft)}
.avnav .dot{margin-left:auto;width:8px;height:8px;border-radius:50%;background:#f59e0b}
.avnav .dot.ok{background:#16a34a}
.avpane{display:none}.avpane.on{display:block}
.avpane h3{margin:0 0 10px}
.g12{display:grid;grid-template-columns:repeat(12,1fr);gap:8px 12px;align-items:end}
.g12 label{margin:0!important;font-size:13px}
.g12 input,.g12 select,.g12 textarea{margin-top:4px!important;padding:7px 9px}
.evfipecar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:9px 12px;border-radius:10px;background:color-mix(in srgb,#2563eb 7%,var(--panel));border:1px solid var(--line);margin-top:4px}
.g12 input:not([type=checkbox]):not([type=radio]):not([type=file]),.g12 select{width:100%;max-width:none;box-sizing:border-box;min-width:0}
.g12 .wawrap,.g12 .avinl{display:flex;gap:6px;align-items:center}.g12 .wawrap input{flex:1}
.g12 textarea{width:100%;min-height:62px;resize:vertical;font:inherit;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:inherit}
.s1{grid-column:span 1}.s2{grid-column:span 2}.s3{grid-column:span 3}.s4{grid-column:span 4}.s5{grid-column:span 5}.s6{grid-column:span 6}.s7{grid-column:span 7}.s8{grid-column:span 8}.s9{grid-column:span 9}.s10{grid-column:span 10}.s11{grid-column:span 11}.s12{grid-column:span 12}
.avbox{border:1px solid var(--line);border-radius:12px;padding:10px 14px 14px;margin:14px 0 0}
.avbox>legend{padding:0 6px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.75}
.avchk{display:flex!important;align-items:center;gap:8px;padding-bottom:8px}.avchk input{width:auto!important;margin:0!important}
.avinl{display:flex;gap:6px;align-items:center}.avinl input{flex:1}
.avinl button{padding:7px 10px;margin-top:4px}
.avres{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:14px}
.avres div{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--soft)}
.avres small{display:block;opacity:.75}.avres b{font-size:18px}
.avdoc{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:8px}
.avdoc .grow{flex:1}
.panel .calc{width:100%;max-width:100%}.panel .calc td:first-child{white-space:normal}#evalOut{overflow:hidden}
#dlg.resumo .cards.c3{gap:12px;margin:6px 0 30px!important}
#dlg.resumo .tile{padding:13px 16px;min-height:0}
#dlg.resumo .tile strong{font-size:20px;letter-spacing:-.4px;margin:6px 0 3px}
#dlg.resumo .tile>small{font-size:12px;line-height:1.45}
#dlg.resumo .cards.c3+.two{margin:0 0 30px!important;gap:36px;padding:18px 20px;border:1px solid var(--line);border-radius:14px}
#dlg.resumo .cards.c3+.two h3{font-size:15px;margin-bottom:10px}
#dlg.resumo .infogrid{gap:10px}#dlg.resumo .infogrid>div{padding:10px 14px}
.evcell{white-space:normal;min-width:140px;max-width:240px}.evacts{display:flex;flex-wrap:wrap;gap:6px;white-space:normal;min-width:120px;max-width:190px}.evacts small{white-space:normal}
.restr input.alerta{border-color:#dc2626;background:#fef2f2;color:#991b1b;font-weight:600}.restr input.limpo{border-color:#16a34a}
#evConsSt:empty{display:none}#evConsSt{font-size:13px}
.avstep{display:flex;justify-content:space-between;margin-top:16px}
@media(max-width:760px){.avwrap{grid-template-columns:1fr}.avnav{flex-direction:row;overflow:auto;border-right:0;border-bottom:1px solid var(--line);padding:0 0 8px}.avres{grid-template-columns:1fr 1fr}.g12 [class^=s]{grid-column:span 12}}
`;
  document.head.appendChild(s);
})();

const EV_TABS = [['👤', 'Dados do cliente', 'Proprietário'], ['🚗', 'Características', 'do veículo'], ['🏦', 'Financeira', 'Restrições'], ['💰', 'Avaliação', 'Valores e oferta'], ['📎', 'Documentos', 'Anexar arquivos']];

// Campo de texto/data/seleção no grid de 12 colunas
function evF(name, label, val, span, opts = {}) {
  const v = val == null ? '' : val;
  let ctl;
  if (opts.sel) ctl = `<select name="${name}">${opts.sel.map(o => Array.isArray(o) ? o : [o, o || '- - - - - -']).map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  else if (opts.area) ctl = `<textarea name="${name}">${esc(v)}</textarea>`;
  else if (opts.money) ctl = `<input name="${name}" ${MONA} value="${esc(fmtMoneyIn(v || 0))}">`;
  else ctl = `<input name="${name}" type="${opts.type || 'text'}" value="${esc(v)}" ${opts.attrs || ''}>`;
  if (opts.btn) ctl = `<span class="avinl">${ctl}${opts.btn}</span>`;
  return `<label class="s${span}">${label}${opts.req ? ' *' : ''}${ctl}${opts.after || ''}</label>`;
}
const evChk = (name, label, on, span) => `<label class="s${span} avchk"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}> ${label}</label>`;

// Reparos estimados: lista no mesmo modelo das despesas do veículo (avaliações antigas são convertidas)
function evRepOf(e) {
  if (!e) return [];
  if (Array.isArray(e.reparos)) return e.reparos.map(x => ({ ...x }));
  return Object.entries(e.ded || {}).map(([d, val], i) => ({ id: uid() + i, date: e.date || today(), cat: DED_CAT[d] || 'Outros', desc: d, sup: '', value: +val || 0 }));
}
function evCalc(v) {
  const fipe = +v.fipe || 0, m = +v.margin || 0, ded = sum(ui.evRep || [], x => +x.value || 0);
  const offer = Math.max(0, Math.round(fipe * (1 - m / 100) - ded)), quit = v.f_alien === 'sim' ? (+v.f_quit || 0) : 0;
  return { ded, offer, quit, saldo: offer - quit, margem: fipe * m / 100, fipe };
}
function evAddRep() {
  const form = $('dlg').querySelector('form'), val = num(form.r_value.value), desc = form.r_desc.value.trim();
  if (!(val > 0)) { form.r_value.focus(); return alert('Informe o valor do reparo.'); }
  ui.evRep.push({ id: uid(), date: form.r_date.value || today(), cat: form.r_cat.value, desc: desc || form.r_cat.value, sup: form.r_sup.value.trim(), value: val });
  form.r_desc.value = ''; form.r_sup.value = ''; form.r_value.value = ''; form.r_desc.focus();
  evOut(form); evDots(form); ui.dlgDirty = true;
}
function evDelRep(id) { ui.evRep = ui.evRep.filter(x => x.id !== id); const form = $('dlg').querySelector('form'); evOut(form); evDots(form); }

function vEval() {
  const E = data.evaluations;
  return `<div class="row"><p class="muted">Cadastre o cliente, o veículo, a financeira (com valor de quitação) e os documentos. A oferta é calculada pela referência de mercado, reparos e margem. Aprovada, a avaliação vira um veículo no estoque, com o cliente e os documentos já ligados.</p><button onclick="newEval()">+ Nova avaliação</button></div>`
    + tiles([['Em análise', E.filter(e => e.status === 'Em análise').length], ['Aprovadas', E.filter(e => e.status === 'Aprovada').length], ['Convertidas em estoque', E.filter(e => e.status === 'Convertida').length], ['Valor ofertado (aprovadas)', money(sum(E.filter(e => ['Aprovada', 'Convertida'].includes(e.status)), e => e.offer))]])
    + `<div class="panel">${table(['Data', 'Cliente', 'Veículo', 'Oferta', 'Quitação / saldo', 'Status', 'Ações'], [...E].reverse().map(e => {
      const q = e.fin?.alien === 'sim' ? (+e.fin.quit || 0) : 0, nd = EV_DOCS.filter(d => e.docs?.[d]).length + (e.outros?.length || 0);
      return [fdate(e.date), `<a href="#" class="carlink" onclick="evalModal(${e.id});return false">${esc(e.customer || '—')}</a>${e.cli?.cell || e.cli?.phone ? `<br><small>${esc(e.cli.cell || e.cli.phone)}</small>` : ''}`,
        `<div class="evcell"><b>${esc(e.vehicle)}</b> ${e.year || ''}<br><small>${[e.veic?.plate, km(e.km)].filter(Boolean).map(esc).join(' • ')}</small></div>`, `<b class="green">${money(e.offer)}</b><br><small>FIPE ${money(e.fipe)}</small>`,
        q ? `<div class="evcell">${money(q)} <small>${esc(e.fin.name || '')}</small><br><small>Saldo ao cliente: <b class="${e.offer - q < 0 ? 'red' : ''}">${money(e.offer - q)}</b></small></div>` : '<small>Sem financiamento</small>',
        tag(e.status) + (nd ? `<br><small>📎 ${nd} anexo(s)</small>` : ''),
        `<div class="evacts"><button class="secondary sm" onclick="evalModal(${e.id})">Abrir</button> ` + (can('excluirAvaliacao') ? `<button class="secondary sm danger" onclick="delEval(${e.id})">Excluir</button> ` : '') + (e.status === 'Em análise' ? (can('aprovar') ? `<button class="sm" onclick="setEval(${e.id},'Aprovada')">Aprovar</button> <button class="secondary sm" onclick="setEval(${e.id},'Recusada')">Recusar</button>` : '<small>Aguardando o administrador</small>') : e.status === 'Aprovada' ? (can('aprovar') ? `<button class="sm" onclick="convertEval(${e.id})">Levar ao estoque</button>` : '<small>Aprovada</small>') : e.carId && car(e.carId) ? `<a href="#" class="carlink" onclick="carDetail(${e.carId});return false">${esc(car(e.carId).plate)}</a>` : '') + '</div>'];
    }))}</div>`;
}

function newEval() { evalModal(); }

function evalModal(id, modo) {
  const est = modo === 'estoque'; ui.evModo = est ? 'estoque' : 'aval';
  const e = id && !est ? data.evaluations.find(x => x.id === id) : null;
  const c = e?.cli || { name: e?.customer || '' }, v = e?.veic || { model: e?.vehicle || '', anomod: e?.year || '' }, f = e?.fin || {};
  const ro = e && e.status === 'Convertida';
  ui.evRep = evRepOf(e);
  const t0 = `<div class="avpane on" data-p="0"><h3>${est ? 'Dados do vendedor (proprietário anterior)' : 'Dados do cliente'}</h3><div class="g12">
   ${evF('c_name', 'Nome', c.name, 12, { req: !est })}
   ${evF('c_doc', 'CPF/CNPJ', c.doc, 4, { attrs: 'onblur="docCheck(this);evDocHit(this)"', btn: `<button type="button" class="secondary" title="Buscar cliente cadastrado" onclick="evLookup()">🔍</button>`, after: `<small class="docmsg">${c.doc ? (validDoc(c.doc) ? '✓ Documento válido' : '⚠ CPF/CNPJ inválido') : ''}</small>` })}
   ${evF('c_phone', 'Telefone', c.phone, 4, { type: 'tel' })}${evF('c_cell', 'Celular / WhatsApp', c.cell, 4, { type: 'tel' })}
   <div class="s12" id="evLook"></div>
   ${evF('c_cep', 'C.E.P.', c.cep, 2, { attrs: 'placeholder="00000-000" onblur="evCep(this.form,this.value)"' })}${evF('c_address', 'Endereço', c.address, 5)}${evF('c_number', 'Número', c.number, 2)}${evF('c_complement', 'Complemento', c.complement, 3)}
   ${evF('c_district', 'Bairro', c.district, 3)}${evF('c_city', 'Município / UF', c.city, 4)}${evF('c_email', 'E-mail', c.email, 5, { type: 'email' })}
   ${evF('c_rg', 'R.G.', c.rg, 3)}${evF('c_rgorg', 'Órg. exped.', c.rgorg, 2)}${evF('c_rguf', 'U.F.', c.rguf, 2, { sel: EV_UF })}${evF('c_birth', 'Data de nascimento', c.birth, 3, { type: 'date' })}${evF('c_sex', 'Sexo', c.sex, 2, { sel: EV_OPT.sexo })}
   ${evF('c_natural', 'Naturalidade', c.natural, 4)}${evF('c_civil', 'Estado civil', c.civil, 3, { sel: EV_CIVIL })}${evF('c_prof', 'Profissão', c.prof, 5)}
   ${evF('c_father', 'Nome do pai', c.father, 6)}${evF('c_mother', 'Nome da mãe', c.mother, 6)}</div>
   <small class="muted" id="evCepSt"></small>
   <fieldset class="avbox"><legend>Dados da C.N.H.</legend><div class="g12">
   ${evF('c_cnh', 'Registro', c.cnh, 5)}${evF('c_cnhcat', 'Categoria', c.cnhcat, 3, { attrs: 'maxlength="3" style="text-transform:uppercase"' })}${evF('c_cnhval', 'Validade', c.cnhval, 4, { type: 'date' })}</div></fieldset>
   <fieldset class="avbox"><legend>Observações</legend><div class="g12">${evF('c_obs', '', c.obs, 12, { area: true })}</div></fieldset></div>`;

  const t1 = `<div class="avpane" data-p="1"><h3>Características do veículo</h3>
   <div class="g12">
   ${evF('v_plate', 'Placa', v.plate, 3, { attrs: 'maxlength="8" style="text-transform:uppercase" placeholder="ABC1D23" onkeydown="if(event.key===\'Enter\'){event.preventDefault();evConsultaPlaca()}"', btn: `<button type="button" class="secondary" id="evLupa" title="Consultar dados, gravame e restrições pela placa" onclick="evConsultaPlaca()">🔍</button>` })}${evF('v_renavam', 'RENAVAM', v.renavam, 3, { attrs: 'inputmode="numeric" maxlength="11"' })}${evF('v_chassi', 'Chassi', v.chassi, 4, { attrs: 'maxlength="17" style="text-transform:uppercase"' })}${evChk('v_regrav', 'Chassi regravado', v.regrav, 2)}
   <div class="s12" id="evConsSt"></div>
   ${evF('v_model', 'Marca / Modelo', v.model, 10, { req: true, attrs: 'placeholder="Ex.: Honda Civic EXL 2.0"' })}${evChk('v_import', 'Importado', v.import, 2)}
   ${evF('v_tipo', 'Tipo', v.tipo, 3, { sel: EV_OPT.tipo })}${evF('v_carroc', 'Carroceria', v.carroc, 3, { sel: EV_OPT.carroc })}${evF('v_cor', 'Cor', v.cor, 3, { sel: EV_OPT.cor })}${evF('v_categ', 'Categoria', v.categ, 3, { sel: EV_OPT.categ })}
   ${evF('v_comb', 'Combustível', v.comb, 4, { sel: EV_OPT.comb })}${evF('v_especie', 'Espécie', v.especie, 4, { sel: EV_OPT.especie })}${evF('v_anofab', 'Ano fabric.', v.anofab, 2, { attrs: 'inputmode="numeric" maxlength="4"' })}${evF('v_anomod', 'Ano modelo', v.anomod, 2, { req: true, attrs: 'inputmode="numeric" maxlength="4"' })}
   ${evF('v_pass', 'Capac. pass.', v.pass, 2, { attrs: 'inputmode="numeric"' })}${evF('v_pot', 'Potência', v.pot, 2)}${evF('v_cil', 'Cilindradas', v.cil, 2)}${evF('v_km', 'Quilometragem', e ? fmtNum(e.km || 0) : '', 2, { attrs: NUMA })}${evF('v_motor', 'Nº do motor', v.motor, 4)}
   ${evF('v_transf', 'Veículo transferido para a loja?', v.transf || 'sim', 6, { sel: [['sim', 'Sim — está no nome da loja'], ['nao', 'Não — fica no nome do proprietário']] })}<div class="s6 muted" style="font-size:12.5px;align-self:end;padding-bottom:8px">Define quem é o vendedor na venda: a loja (transferido) ou o proprietário anterior. Consignado é definido na entrada do estoque.</div>
   <div class="s12 evfipecar"><span>Tabela FIPE: <b id="evFipeCar">${(e?.fipe || 0) > 0 ? money(e.fipe) : '—'}</b> <small class="muted" id="evFipeCarSt">${(e?.fipe || 0) > 0 ? '' : 'preenche sozinho ao informar a Marca / Modelo e o Ano modelo'}</small></span><button type="button" class="secondary sm" onclick="evFipe()">⟳ Atualizar FIPE</button></div></div></div>`;

  const t2 = `<div class="avpane" data-p="2"><h3>Financeira / Restrições</h3>${f.consulta ? `<p class="muted" style="margin:-4px 0 10px"><small>Consulta automática pela placa em ${ftime(f.consulta)}</small></p>` : ''}<div class="g12">
   ${evF('f_alien', 'Veículo com financiamento (alienação fiduciária)?', f.alien || '', 6, { sel: EV_OPT.alien })}<div class="s6"></div>
   ${evF('f_name', 'Financeira', f.name, 8)}${evF('f_contrato', 'Nº do contrato', f.contrato, 4)}
   ${evF('f_parc', 'Parcelas em aberto', f.parc, 3, { attrs: 'inputmode="numeric"' })}${evF('f_quit', 'Valor de quitação', f.quit || 0, 3, { money: true })}${evF('f_quitval', 'Quitação válida até', f.quitval, 3, { type: 'date' })}${evF('f_gravame', 'Situação do gravame', f.gravame || '', 3, { sel: ['', 'Ativo', 'Baixa solicitada', 'Baixado'] })}
   ${evF('f_obs', 'Observações da financeira', f.obs, 12, { area: true })}</div>
   <fieldset class="avbox restr"><legend>Restrições / bloqueios</legend><div class="g12">
   ${EV_RESTR.map(([k, l]) => evF('f_' + k, l, k === 'comvenda' && !f.comvenda && (f.cvvenda || f.cvdoc || f.cvincl) ? 'Consta Comunicação de Venda' : f[k], { rtributaria: 2, renajud: 2, inspamb: 3, comvenda: 5 }[k] || 3, { attrs: 'oninput="evRestrMark(this)"' })).join('')}</div></fieldset>
   <p class="muted">O valor de quitação é descontado da oferta: a loja quita a financeira e o cliente recebe a diferença (Saldo ao cliente, na aba Avaliação). Anexe o boleto/extrato de quitação na aba Documentos.</p></div>`;

  const t3 = est ? `<div class="avpane" data-p="3"><h3>Valores e entrada no estoque</h3><div class="g12">
   ${evF('origin', 'Tipo de entrada', 'Compra', 3, { sel: [['Compra', 'Compra (estoque próprio)'], ['Consignado', 'Consignação']] })}${evF('cost', 'Valor de aquisição', 0, 3, { money: true })}${evF('price', 'Preço de venda', 0, 3, { money: true })}${evF('entry', 'Data de entrada', today(), 3, { type: 'date' })}
   ${evF('fipe', 'Tabela FIPE', 0, 5, { money: true, btn: `<button type="button" class="secondary" onclick="evFipe()">🔎 Consultar FIPE</button>` })}${evF('status', 'Status', 'Disponível', 3, { sel: STATUS_STOCK })}<div class="s4"><small id="evFipeSt" class="muted">A consulta usa a Marca/Modelo e o Ano modelo da aba Características.</small></div></div>
   <h3 style="margin:16px 0 8px">Despesas com o veículo <small class="muted">(já feitas ou previstas)</small></h3>
   <div class="upbox exp evrep"><label>Data<input type="date" name="r_date" value="${today()}"></label>${select('r_cat', 'Categoria', EXP_CATS, 'Mecânica', true)}<label>Descrição<input name="r_desc" placeholder="Ex.: troca de pastilhas"></label><label>Fornecedor / oficina<input name="r_sup" placeholder="Opcional"></label><label>Valor<input name="r_value" ${MONA}></label><button type="button" onclick="evAddRep()">+ Lançar</button></div>
   <div id="evRepList"></div><div class="two" style="margin:14px 0 0;align-items:start"><div><h3 style="margin-top:0">Por categoria</h3><div id="evRepCat"></div></div><div class="panel" style="padding:14px;min-width:0" id="evalOut"></div></div></div>`
  : `<div class="avpane" data-p="3"><h3>Avaliação e oferta</h3><div class="g12">
   ${evF('fipe', 'Referência de mercado (Tabela FIPE)', e?.fipe || 0, 5, { money: true, btn: `<button type="button" class="secondary" onclick="evFipe()">🔎 Consultar FIPE</button>` })}${evF('margin', 'Margem (%)', e ? e.margin : 12, 2, { attrs: NUMA })}<div class="s5"><small id="evFipeSt" class="muted">${e?.fipeInfo ? 'FIPE: ' + esc(e.fipeInfo.marca + ' ' + e.fipeInfo.modelo + ' • ' + e.fipeInfo.mes) : 'A consulta usa a Marca/Modelo e o Ano modelo da aba Características.'}</small></div></div>
   <h3 style="margin:16px 0 8px">Custos estimados de reparo</h3>
   <div class="upbox exp evrep"><label>Data<input type="date" name="r_date" value="${today()}"></label>${select('r_cat', 'Categoria', EXP_CATS, 'Mecânica', true)}<label>Descrição<input name="r_desc" placeholder="Ex.: troca de pastilhas"></label><label>Fornecedor / oficina<input name="r_sup" placeholder="Opcional"></label><label>Valor<input name="r_value" ${MONA}></label><button type="button" onclick="evAddRep()">+ Lançar</button></div>
   <div id="evRepList"></div><div class="two" style="margin:14px 0 0;align-items:start"><div><h3 style="margin-top:0">Por categoria</h3><div id="evRepCat"></div></div><div class="panel" style="padding:14px;min-width:0" id="evalOut"></div></div></div>`;

  const docRow = (n, i) => { const r = e?.docs?.[n]; return `<div class="avdoc"><span class="grow"><b>${n}</b><br><small>${r ? fileLink(r) : 'Não anexado'}</small></span>${r ? tag('Anexado', 'ok') : ''}<label class="attach">${r ? 'Substituir' : '📎 Anexar'}<input type="file" name="evdoc${i}" hidden accept=".pdf,image/*" onchange="this.closest('.avdoc').querySelector('small').textContent='Selecionado: '+(this.files[0]?.name||'')"></label></div>`; };
  const t4 = `<div class="avpane" data-p="4"><h3>Anexar documentos</h3><p class="muted" style="margin-top:0">PDF ou imagem, até 50 MB cada. Os arquivos ficam no banco de dados do servidor da loja.</p>
   ${EV_DOCS.map(docRow).join('')}
   ${est ? `<div class="avdoc"><span class="grow"><b>Fotos do veículo</b><br><small id="evFotoSel">Nenhuma selecionada</small></span><label class="attach">📷 Anexar fotos<input type="file" name="evfotos" multiple hidden accept="image/*" onchange="$('evFotoSel').textContent=this.files.length?this.files.length+' foto(s) selecionada(s)':'Nenhuma selecionada'"></label></div>` : ''}
   <div class="avdoc" style="align-items:flex-start"><span class="grow"><b>Outros documentos</b><br><span id="evOut">${(e?.outros || []).map(o => `<span style="display:inline-block;margin:4px 10px 0 0">${fileLink(o)}${can('excluirAnexo') && !ro ? ` <a href="#" class="red" title="Remover" onclick="evDelOutro(${e.id},'${o.fileId}');return false">✕</a>` : ''}</span>`).join('') || '<small>Nenhum</small>'}</span><br><small id="evOutSel"></small></span><label class="attach">📎 Anexar<input type="file" name="evoutros" multiple hidden accept=".pdf,image/*,.doc,.docx" onchange="$('evOutSel').textContent=this.files.length?'Selecionado(s): '+[...this.files].map(f=>f.name).join(', '):''"></label></div></div>`;

  const TABS = est ? EV_TABS.map((x, i) => i === 0 ? ['👤', 'Vendedor', 'Proprietário anterior'] : i === 3 ? ['💰', 'Valores', 'Preço e entrada'] : x) : EV_TABS;
  const nav = TABS.map(([ic, t, s], i) => `<button type="button" class="${i ? '' : 'on'}" onclick="evTab(${i})"><span class="ic">${ic}</span><span>${t}<small>${s}</small></span><i class="dot" data-d="${i}"></i></button>`).join('');
  const body = `${ro ? '<p class="warnbox">Avaliação já levada ao estoque: as alterações aqui não mudam a ficha do veículo.</p>' : ''}<div class="avwrap"><nav class="avnav">${nav}</nav><div>${t0}${t1}${t2}${t3}${t4}
   <div class="avstep"><button type="button" class="secondary sm" id="evPrev" onclick="evTab(ui.evTab-1)">← Anterior</button><button type="button" class="secondary sm" id="evNext" onclick="evTab(ui.evTab+1)">Próximo →</button></div></div></div>`;

  const d = est ? modal('Cadastrar veículo', body, (vals, form) => evSaveCar(vals, form), { wide: true, ok: 'Cadastrar no estoque', after: () => { if (ui.newCar) { const n = ui.newCar; ui.newCar = null; carDetail(n); } } })
    : modal(e ? `Avaliação • ${esc(e.customer || e.vehicle)}` : 'Nova avaliação', body, (vals, form) => evSave(e, vals, form), { wide: true, ok: 'Salvar avaliação' });
  d.classList.add('aval');
  const form = d.querySelector('form');
  form.noValidate = true;
  if (e?.fipeInfo) form.dataset.fipe = JSON.stringify(e.fipeInfo);
  form.querySelectorAll('.restr input').forEach(evRestrMark);
  form.querySelectorAll('.evrep input').forEach(el => el.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); evAddRep(); } }));
  form.oninput = () => { evOut(form); evDots(form); };
  form.onchange = () => { evOut(form); evDots(form); };
  ui.evTab = 0; evTab(0); evOut(form); evDots(form);
  form.v_km.addEventListener('change', () => evEst()); if (form.dataset.fipe) setTimeout(evEst, 0);
  if (est) form.origin.onchange = () => { form.cost.closest('label').firstChild.textContent = form.origin.value === 'Consignado' ? 'Valor de repasse ao proprietário' : 'Valor de aquisição'; };
  setTimeout(() => (est ? form.v_plate : form.c_name).focus(), 30);
  if (est) setTimeout(() => evTab(1), 0);
}

function evTab(i) {
  const d = $('dlg'); if (!d) return; i = Math.max(0, Math.min(EV_TABS.length - 1, i)); ui.evTab = i;
  d.querySelectorAll('.avpane').forEach(p => p.classList.toggle('on', +p.dataset.p === i));
  d.querySelectorAll('.avnav button').forEach((b, j) => b.classList.toggle('on', j === i));
  const pv = $('evPrev'), nx = $('evNext'); if (pv) pv.style.visibility = i ? 'visible' : 'hidden'; if (nx) nx.style.visibility = i < EV_TABS.length - 1 ? 'visible' : 'hidden';
}

function evDots(form) {
  const v = formVals(form), dots = [
    !!(v.c_name || '').trim() && !!(v.c_doc || '').trim() && !!(v.c_cell || v.c_phone || '').trim(),
    !!(v.v_model || '').trim() && !!(v.v_anomod || '').trim() && !!(v.v_plate || '').trim(),
    v.f_alien === 'nao' || (v.f_alien === 'sim' && +v.f_quit > 0),
    ui.evModo === 'estoque' ? +v.cost > 0 && +v.price > 0 : +v.fipe > 0,
    [...form.querySelectorAll('.avdoc')].some(r => /Anexado|Selecionado/.test(r.textContent))
  ];
  form.querySelectorAll('.avnav .dot').forEach((el, i) => el.classList.toggle('ok', dots[i]));
}

function evOut(form) {
  const v = formVals(form), r = evCalc(v), o = $('evalOut'); if (!o) return;
  const L = [...(ui.evRep || [])].sort((a, b) => String(b.date).localeCompare(a.date));
  if (ui.evModo === 'estoque') {
    $('evRepList').innerHTML = table(['Data', 'Categoria', 'Descrição', 'Fornecedor', 'Valor', ''], L.map(x => [fdate(x.date), tag(x.cat, 'cold'), esc(x.desc), esc(x.sup || '—'), money(x.value), `<button type="button" class="secondary sm danger" onclick="evDelRep(${x.id})">Excluir</button>`]), [4]);
    const byC = EXP_CATS.map(k => [k, sum(L.filter(x => x.cat === k), x => +x.value)]).filter(x => x[1] > 0);
    $('evRepCat').innerHTML = byC.length ? bars(byC.map(([k, val]) => [k, val, money(val)])) : '<p class="muted">Nenhuma despesa lançada.</p>';
    const price = +v.price || 0, cost = +v.cost || 0, mg = price - cost - r.ded, q = v.f_alien === 'sim' ? (+v.f_quit || 0) : 0;
    o.innerHTML = `<table class="calc"><tr><td>Preço de venda${+v.fipe > 0 && price ? ` <small>${Math.round(price / v.fipe * 100)}% da FIPE</small>` : ''}</td><td class="r">${money(price)}</td></tr><tr><td>(−) ${v.origin === 'Consignado' ? 'Repasse ao proprietário' : 'Valor de aquisição'}</td><td class="r">${money(-cost)}</td></tr><tr><td>(−) Despesas com o veículo <small>${L.length} lançamento(s)</small></td><td class="r">${money(-r.ded)}</td></tr><tr class="total"><td>Margem potencial</td><td class="r ${mg >= 0 ? 'green' : 'red'}">${money(mg)}${price ? ` <small>(${Math.round(mg / price * 100)}%)</small>` : ''}</td></tr>${q ? `<tr><td colspan="2"><small>Quitação de ${money(q)} à financeira ${esc(v.f_name || '')} já incluída no valor de aquisição? Confira antes de cadastrar.</small></td></tr>` : ''}</table>`;
    return;
  }
  $('evRepList').innerHTML = table(['Data', 'Categoria', 'Descrição', 'Fornecedor', 'Valor', ''], L.map(x => [fdate(x.date), tag(x.cat, 'cold'), esc(x.desc), esc(x.sup || '—'), money(x.value), `<button type="button" class="secondary sm danger" onclick="evDelRep(${x.id})">Excluir</button>`]), [4]);
  const byCat = EXP_CATS.map(k => [k, sum(L.filter(x => x.cat === k), x => +x.value)]).filter(x => x[1] > 0);
  $('evRepCat').innerHTML = byCat.length ? bars(byCat.map(([k, val]) => [k, val, money(val)])) : '<p class="muted">Nenhum reparo lançado.</p>';
  const rows = [['Referência de mercado (FIPE)', r.fipe, ''], ['(−) Margem desejada', -r.margem, (+v.margin || 0) + '%'], ['(−) Reparos estimados', -r.ded, L.length + ' lançamento(s)']];
  o.innerHTML = `<table class="calc">${rows.map(([l, val, n]) => `<tr><td>${l}${n ? ` <small>${n}</small>` : ''}</td><td class="r">${money(val)}</td></tr>`).join('')}<tr class="total"><td>Oferta sugerida</td><td class="r green">${money(r.offer)}</td></tr>${r.quit ? `<tr><td>(−) Quitação financeira <small>${esc(v.f_name || '')}</small></td><td class="r">${money(-r.quit)}</td></tr><tr class="total"><td>Saldo ao cliente${r.saldo < 0 ? ' <small class="red">o cliente complementa</small>' : ''}</td><td class="r ${r.saldo < 0 ? 'red' : 'green'}">${money(r.saldo)}</td></tr>` : ''}</table>`;
}

async function evCep(form, cep) {
  const c = onlyDigits(cep), st = $('evCepSt'); if (c.length !== 8) return; if (st) st.textContent = 'Buscando CEP…';
  try {
    const r = await getJSON(`https://viacep.com.br/ws/${c}/json/`); if (r.erro) throw 0;
    if (form._cepFeito === c) return; form._cepFeito = c;
    form.c_address.value = r.logradouro || ''; form.c_district.value = r.bairro || ''; form.c_city.value = `${r.localidade} - ${r.uf}`;
    if (st) st.textContent = 'Endereço preenchido pelo CEP.'; form.c_number.focus();
  } catch { if (st) st.textContent = 'CEP não encontrado ou sem conexão: preencha manualmente.'; }
}

async function evFipe(auto) {
  const form = $('dlg').querySelector('form'), st = $('evFipeSt'), m = form.v_model.value.trim(), a = form.v_anomod.value.trim();
  const car = (t, cls = 'muted') => { const e = $('evFipeCarSt'); if (e) { e.innerHTML = t; e.className = cls; } };
  if (m.length < 4) { if (auto === true) return; evTab(1); form.v_model.focus(); return alert('Informe a Marca / Modelo na aba Características.'); }
  st.textContent = 'Consultando a FIPE…'; st.className = 'muted'; car('consultando a FIPE…');
  try {
    const f = await fipeAuto(`${m} ${a}`);
    form.fipe.value = fmtMoneyIn(f.valor); form.dataset.fipe = JSON.stringify(f);
    st.innerHTML = `FIPE: <b>${esc(f.marca)} ${esc(f.modelo)}</b> • ano ${f.ano > 3000 ? 'Zero KM' : f.ano} • ${esc(f.mes)}${f.aprox ? ' • <span class="red">ano aproximado</span>' : ''}`;
    evOut(form); evDots(form);
    if ($('evFipeCar')) $('evFipeCar').textContent = money(f.valor);
    car(`${esc(f.marca)} ${esc(f.modelo)} • ${f.ano > 3000 ? 'Zero KM' : f.ano} • ${esc(f.mes)}${f.aprox ? ' • <span class="red">ano aproximado</span>' : ''}`);
  } catch (err) { st.textContent = err.message || 'Sem conexão com a FIPE. Informe o valor manualmente.'; st.className = 'red'; car(esc(err.message || 'Sem conexão com a FIPE.'), 'red'); }
}
// CEP: busca o endereço assim que os 8 dígitos são digitados; FIPE: consulta sozinha ao informar Marca / Modelo e Ano modelo
document.addEventListener('input', e => { const t = e.target; if (t.name === 'c_cep' && t.form && onlyDigits(t.value).length === 8) evCep(t.form, t.value); });
document.addEventListener('change', e => {
  const t = e.target, form = t.form; if (!form || !['v_model', 'v_anomod'].includes(t.name) || !form.fipe) return;
  if (form.v_model.value.trim().length >= 4 && /^\d{4}$/.test(form.v_anomod.value.trim()) && !(num(form.fipe.value) > 0)) evFipe(true);
});

// Busca de cliente cadastrado
function evLookup() {
  const form = $('dlg').querySelector('form'), q0 = onlyDigits(form.c_doc.value).length ? form.c_doc.value : form.c_name.value;
  $('evLook').innerHTML = `<div class="lookup"><div class="row"><b>Buscar cliente cadastrado</b><button type="button" class="secondary sm" onclick="$('evLook').innerHTML=''">×</button></div><input placeholder="Nome ou CPF/CNPJ" value="${esc(q0)}" oninput="$('evLres').innerHTML=evLookItems(this.value)" style="width:100%;margin:8px 0"><div id="evLres">${evLookItems(q0)}</div></div>`;
  $('evLook').querySelector('input').focus();
}
function evLookItems(q) {
  const n = norm(q), d = onlyDigits(q);
  const L = data.clients.filter(c => (!n && !d) || norm(c.name).includes(n) || (d && onlyDigits(c.doc).includes(d))).slice(0, 8);
  return L.map(c => `<div class="litem" onclick="evFillClient(${c.id})"><b>${esc(c.name)}</b> <small>${esc(c.doc)} • ${esc(c.city || '')}</small></div>`).join('') || '<p class="muted">Nenhum cliente encontrado. Ao salvar a avaliação, ele entra no cadastro de clientes.</p>';
}
function evDocHit(el) { const hit = clientByDoc(el.value), form = el.form; if (hit && !form.c_name.value.trim()) evFillClient(hit.id); }
function evFillClient(id) {
  const c = data.clients.find(x => x.id === id), form = $('dlg').querySelector('form');
  const map = { name: 'c_name', doc: 'c_doc', rg: 'c_rg', birth: 'c_birth', email: 'c_email', cep: 'c_cep', address: 'c_address', number: 'c_number', complement: 'c_complement', district: 'c_district', city: 'c_city' };
  Object.entries(map).forEach(([k, n]) => { if (c[k]) form[n].value = c[k]; });
  if (c.phone) form.c_cell.value = c.phone;
  Object.keys(c).forEach(k => { const el = form['c_' + k]; if (el && !map[k] && k !== 'phone' && c[k] && typeof c[k] === 'string') el.value = c[k]; });
  docCheck(form.c_doc); $('evLook').innerHTML = ''; evDots(form); ui.dlgDirty = true; toast(`Dados de ${c.name} preenchidos.`);
}

const EV_CLI = ['name', 'doc', 'phone', 'cell', 'cep', 'address', 'number', 'complement', 'district', 'city', 'civil', 'prof', 'email', 'rg', 'rgorg', 'rguf', 'birth', 'sex', 'natural', 'father', 'mother', 'cnh', 'cnhesp', 'cnhcat', 'cnhval', 'cnh1', 'obs'];
const EV_VEI = ['crv', 'crvdate', 'plate', 'renavam', 'chassi', 'model', 'tipo', 'carroc', 'cor', 'categ', 'comb', 'especie', 'anofab', 'anomod', 'pass', 'pot', 'cil', 'motor', 'transf'];
const EV_FIN = ['furto', 'guincho', 'radmin', 'rjudicial', 'rtributaria', 'renajud', 'inspamb', 'comvenda', 'cvincl', 'cvorigem', 'cvvenda', 'cvprot', 'cvdoc', 'cvnf', 'consulta', 'alien', 'name', 'contrato', 'parc', 'quitval', 'gravame', 'obs'];

function evSave(e, v, form) {
  const go = (tab, el, msg) => { evTab(tab); if (el) setTimeout(() => el.focus(), 20); alert(msg); return false; };
  if (!(v.c_name || '').trim()) return go(0, form.c_name, 'Informe o nome do cliente.');
  if (!(v.v_model || '').trim()) return go(1, form.v_model, 'Informe a Marca / Modelo do veículo.');
  if ((v.c_doc || '').trim() && !validDoc(v.c_doc) && !confirm('CPF/CNPJ do cliente inválido. Salvar mesmo assim?')) { evTab(0); return false; }
  if (v.f_alien === 'sim' && !(+v.f_quit > 0) && !confirm('Veículo financiado sem valor de quitação. Salvar mesmo assim?')) { evTab(2); return false; }
  if (!(+v.fipe > 0) && !confirm('Sem referência de mercado (FIPE) a oferta fica zerada. Salvar assim mesmo e completar depois?')) { evTab(3); return false; }

  const cli = { ...(e?.cli || {}), ...Object.fromEntries(EV_CLI.map(k => [k, String(v['c_' + k] || '').trim()])) };
  if (validDoc(cli.doc)) cli.doc = fmtDoc(cli.doc);
  cli.cnhcat = cli.cnhcat.toUpperCase();
  const veic = { ...(e?.veic || {}), ...Object.fromEntries(EV_VEI.map(k => [k, String(v['v_' + k] || '').trim()])) };
  veic.plate = veic.plate.toUpperCase(); veic.chassi = veic.chassi.toUpperCase(); veic.regrav = !!form.v_regrav.checked; veic.import = !!form.v_import.checked;
  const fin = { ...(e?.fin || {}), ...Object.fromEntries(EV_FIN.map(k => [k, String(v['f_' + k] || '').trim()])) }; fin.quit = +v.f_quit || 0; fin.consulta = +form.dataset.consulta || e?.fin?.consulta || '';
  const r = evCalc(v), fipeInfo = form.dataset.fipe ? JSON.parse(form.dataset.fipe) : (e?.fipeInfo || null);

  const rec = e || { id: uid(), status: 'Em análise', date: today(), docs: {}, outros: [] };
  Object.assign(rec, { customer: cli.name, vehicle: veic.model, year: +veic.anomod || +veic.anofab || '', km: +v.v_km || 0, fipe: +v.fipe || 0, margin: +v.margin || 0,
    reparos: ui.evRep.map(x => ({ ...x })), ded: Object.fromEntries(EXP_CATS.map(k => [k, sum(ui.evRep.filter(x => x.cat === k), x => +x.value)]).filter(x => x[1] > 0)), offer: r.offer, cli, veic, fin, fipeInfo, updated: Date.now() });
  rec.docs = rec.docs || {}; rec.outros = rec.outros || [];
  if (!e) data.evaluations.push(rec);

  const cl = evUpsertClient(cli); if (cl) rec.clientId = cl.id;

  const files = EV_DOCS.map((n, i) => [n, form['evdoc' + i].files[0]]).filter(x => x[1]), outros = [...form.evoutros.files];
  if (files.length || outros.length) {
    (async () => {
      let n = 0;
      for (const [nome, file] of files) {
        try { rec.docs[nome] = await storeFile(file); n++;
          if (cl) { const cd = nome === 'CNH' ? 'CNH' : nome === 'Comprovante de endereço' ? 'Comprovante de endereço' : null; if (cd && !cl.docs?.[cd]) { cl.docs = cl.docs || {}; cl.docs[cd] = rec.docs[nome]; } }
        } catch (err) { alert(file.name + ': ' + err.message); }
      }
      for (const file of outros) { try { rec.outros.push(await storeFile(file)); n++; } catch (err) { alert(file.name + ': ' + err.message); } }
      save(); bgRender(); toast(`${n} documento(s) anexado(s) à avaliação.`);
    })();
  }
  toast(e ? 'Avaliação atualizada.' : 'Avaliação cadastrada.' + (cl ? ' Cliente salvo no cadastro.' : ''));
}

function evDelOutro(id, fileId) {
  const e = data.evaluations.find(x => x.id === id), o = e?.outros?.find(x => x.fileId === fileId);
  if (!o || !confirm(`Remover o anexo "${o.name}" desta avaliação?`)) return;
  e.outros = e.outros.filter(x => x.fileId !== fileId);
  if (!data.cars.some(c => (c.files || []).some(f => f.fileId === fileId))) FileDB.del(fileId);
  save(); $('evOut').innerHTML = e.outros.map(x => fileLink(x)).join(' ') || '<small>Nenhum</small>'; toast('Anexo removido.');
}

function convertEval(id) {
  const e = data.evaluations.find(x => x.id === id); if (e.status !== 'Aprovada') return;
  if (e.carId && car(e.carId)) { e.status = 'Convertida'; persist(); toast('Esta avaliação já está ligada a um veículo do estoque.'); return carDetail(e.carId, 'aval'); }
  const q = e.fin?.alien === 'sim' ? (+e.fin.quit || 0) : 0;
  if (!confirm(`Incluir ${e.vehicle} ${e.year} no estoque por ${money(e.offer)}?${q ? `\nQuitação da financeira: ${money(q)} • saldo ao cliente: ${money(e.offer - q)}.` : ''}\nOs reparos estimados entram como despesas previstas; o cliente vira o vendedor (proprietário anterior) na ficha e os documentos da avaliação são anexados ao veículo.`)) return;
  const v = e.veic || {}, cli = e.cli || {};
  const seller = { name: cli.name || e.customer || '', doc: cli.doc || '', rg: cli.rg || '', birth: cli.birth || '', phone: cli.cell || cli.phone || '', email: cli.email || '', cep: cli.cep || '', address: cli.address || '', number: cli.number || '', complement: cli.complement || '', district: cli.district || '', city: cli.city || '' };
  const CAT = { 'ATPV-e / CRV': 'CRV / CRLV', 'CRLV-e': 'CRV / CRLV', 'Quitação': 'Comprovante de pagamento' }, VEND = ['CNH', 'Comprovante de endereço'];
  const files = [...Object.entries(e.docs || {}).map(([n, ref]) => VEND.includes(n) ? { id: uid() + Math.random(), cat: n, who: 'vendedor', note: 'Da avaliação', ...ref } : { id: uid() + Math.random(), cat: CAT[n] || 'Outro documento', note: n + ' (avaliação)', ...ref }), ...(e.outros || []).map(ref => ({ id: uid() + Math.random(), cat: 'Outro documento', who: 'vendedor', note: 'Da avaliação', ...ref }))];
  const c = { id: uid(), name: `${e.vehicle} ${e.year}`.trim(), plate: v.plate || 'AVAL-' + String(id).slice(-4), cost: e.offer, price: e.fipe, market: [], entry: today(), km: e.km, color: v.cor || '', origin: 'Compra', status: 'Em preparação', docs: 'Pendente', files,
    parties: { seller, buyer: {}, renavam: v.renavam || '', chassi: v.chassi || '', crv: '' }, avalId: e.id,
    expenses: evRepOf(e).map((x, i) => ({ id: uid() + i, date: today(), cat: x.cat, desc: 'Previsto na avaliação: ' + x.desc, sup: x.sup || '', value: +x.value })) };
  if (e.fipeInfo) c.fipe = e.fipeInfo;
  data.cars.push(c); e.status = 'Convertida'; e.carId = c.id; persist();
  toast(v.plate ? 'Veículo incluído no estoque como "Em preparação".' : 'Veículo incluído no estoque como "Em preparação". Atualize a placa na ficha.');
  if (!e.fipeInfo) setTimeout(() => refreshFipe(c.id, true), 50);
  carDetail(c.id);
}

/* ===== Ficha do veículo: dados da avaliação + documentos do vendedor e do comprador ===== */
const PARTE_DOCS = ['CNH', 'RG', 'CPF', 'Comprovante de endereço', 'Certidão de casamento', 'Procuração', 'Contrato social / CNPJ', 'Quitação / extrato do financiamento', 'Outro documento'];
const plateKey = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function evalOfCar(c) {
  if (!c) return null;
  return data.evaluations.find(e => e.carId === c.id) || (c.avalId && data.evaluations.find(e => e.id === c.avalId))
    || (plateKey(c.plate).length >= 7 && data.evaluations.find(e => !e.carId && plateKey(e.veic?.plate) === plateKey(c.plate))) || null;
}
const fileWho = f => f.who || (/^(CNH|Comprovante de endereço) \(avaliação\)$/.test(f.note || '') ? 'vendedor' : '');

// Completa a ficha com o que foi cadastrado na avaliação (só preenche o que está em branco).
function puxarAvaliacao(c, e) {
  if (!e || !can('editarVeiculo')) return 0;
  let n = 0; const P = c.parties = c.parties || { seller: {}, buyer: {}, renavam: '', chassi: '' }, cli = e.cli || {}, v = e.veic || {};
  P.seller = P.seller || {};
  const seller = { name: cli.name || e.customer, doc: cli.doc, rg: cli.rg, birth: cli.birth, phone: cli.cell || cli.phone, email: cli.email, cep: cli.cep, address: cli.address, number: cli.number, complement: cli.complement, district: cli.district, city: cli.city };
  Object.entries(seller).forEach(([k, x]) => { if (x && !P.seller[k]) { P.seller[k] = x; n++; } });
  if (v.renavam && !P.renavam) { P.renavam = v.renavam; n++; }
  if (v.chassi && !P.chassi) { P.chassi = v.chassi; n++; }
  if (v.cor && !c.color) { c.color = v.cor; n++; }
  if (e.km && !c.km) { c.km = e.km; n++; }
  if (v.plate && /^AVAL-/.test(c.plate)) { c.plate = v.plate; n++; }
  // documentos da avaliação que ainda não estão na ficha
  const tem = new Set(c.files.map(f => f.fileId)), CAT = { 'ATPV-e / CRV': 'CRV / CRLV', 'CRLV-e': 'CRV / CRLV', 'Quitação': 'Comprovante de pagamento' };
  Object.entries(e.docs || {}).forEach(([nome, ref]) => { if (ref && !tem.has(ref.fileId)) { c.files.push(['CNH', 'Comprovante de endereço'].includes(nome) ? { id: uid() + Math.random(), cat: nome, who: 'vendedor', note: 'Da avaliação', ...ref } : { id: uid() + Math.random(), cat: CAT[nome] || 'Outro documento', note: nome + ' (avaliação)', ...ref }); n++; } });
  (e.outros || []).forEach(ref => { if (!tem.has(ref.fileId)) { c.files.push({ id: uid() + Math.random(), cat: 'Outro documento', who: 'vendedor', note: 'Da avaliação', ...ref }); n++; } });
  if (!e.carId) { e.carId = c.id; c.avalId = e.id; n++; }
  return n;
}

const _carDetailBase = window.carDetail, avalSync = new Set();
window.carDetail = function (id, tab = 'resumo') {
  const c = car(id); if (!c) return;
  const e = evalOfCar(c);
  if (e && !avalSync.has(c.id)) { avalSync.add(c.id); if (puxarAvaliacao(c, e)) save(); }
  const proprio = tab === 'aval' || tab === 'docs';
  _carDetailBase(id, tab === 'aval' ? 'resumo' : tab);
  const d = $('dlg'), tabs = d.querySelector('.tabs'); if (!tabs) return;
  d.dataset.tab = tab;
  if (e || c.ficha) {
    const b = document.createElement('button'); b.textContent = e ? 'Avaliação' : 'Ficha de entrada'; b.onclick = () => carDetail(id, 'aval');
    const ref = [...tabs.children].find(x => /^Cadastro e partes/.test(x.textContent)); tabs.insertBefore(b, ref || null);
  }
  if (!proprio) return;
  tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', tab === 'aval' ? /^(Avaliação|Ficha de entrada)$/.test(x.textContent) : /^Documentos e fotos/.test(x.textContent)));
  while (tabs.nextSibling) tabs.nextSibling.remove();
  tabs.insertAdjacentHTML('afterend', tab === 'aval' ? (e ? abaAvaliacao(c, e) : abaAvaliacao(c, { ...c.ficha, customer: c.ficha?.cli?.name, vehicle: c.ficha?.veic?.model, km: c.km, date: c.entry }, true)) : abaDocs(c));
  loadThumbs();
};

function abaAvaliacao(c, e, ficha) {
  if (!e || (ficha && !c.ficha)) return '<p class="muted">Este veículo não tem avaliação vinculada.</p>';
  const cli = e.cli || {}, v = e.veic || {}, f = e.fin || {}, q = f.alien === 'sim' ? (+f.quit || 0) : 0;
  const it = (l, x) => x ? `<div><small>${l}</small><b>${esc(x)}</b></div>` : '';
  const dt = x => x ? fdate(x) : '';
  const rep = evRepOf(e);
  return `${ficha ? `<p class="muted" style="margin:4px 0 12px">Dados informados no cadastro do veículo em ${fdate(e.date)}.</p>` : `<div class="row" style="margin:4px 0 12px"><span><small>Avaliação de ${fdate(e.date)}</small> ${tag(e.status)}</span><span><button class="secondary sm" onclick="dlg.close();evalModal(${e.id})">Abrir avaliação completa</button></span></div>`}
  <div class="panel" style="margin-bottom:12px"><h3 style="margin-top:0">${c.origin === 'Consignado' ? 'Consignante' : 'Vendedor'}${ficha ? '' : ' (cliente da avaliação)'}</h3><div class="infogrid">${it('Nome', cli.name || e.customer)}${it('CPF/CNPJ', cli.doc)}${it('Telefone', cli.phone)}${it('Celular', cli.cell)}${it('E-mail', cli.email)}${it('Endereço', [cli.address, cli.number, cli.complement].filter(Boolean).join(', '))}${it('Bairro', cli.district)}${it('Município', cli.city)}${it('CEP', cli.cep)}${it('RG', [cli.rg, cli.rgorg, cli.rguf].filter(Boolean).join(' '))}${it('Nascimento', dt(cli.birth))}${it('Sexo', cli.sex)}${it('Estado civil', cli.civil)}${it('Profissão', cli.prof)}${it('Naturalidade', cli.natural)}${it('Pai', cli.father)}${it('Mãe', cli.mother)}${it('CNH registro', cli.cnh)}${it('CNH espelho', cli.cnhesp)}${it('CNH categoria', cli.cnhcat)}${it('CNH validade', dt(cli.cnhval))}${it('1ª habilitação', dt(cli.cnh1))}</div>${cli.obs ? `<p style="margin:10px 0 0"><small>Observações:</small> ${esc(cli.obs)}</p>` : ''}</div>
  <div class="panel" style="margin-bottom:12px"><h3 style="margin-top:0">Características do veículo</h3><div class="infogrid">${it('Marca / modelo', v.model || e.vehicle)}${it('Placa', v.plate)}${it('RENAVAM', v.renavam)}${it('Chassi', v.chassi + (v.regrav ? ' (regravado)' : ''))}${it('C.R.V. nº', v.crv)}${it('Data do C.R.V.', dt(v.crvdate))}${it('Tipo', v.tipo)}${it('Carroceria', v.carroc)}${it('Cor', v.cor)}${it('Categoria', v.categ)}${it('Combustível', v.comb)}${it('Espécie', v.especie)}${it('Ano fab./mod.', [v.anofab, v.anomod].filter(Boolean).join('/'))}${it('Capac. pass.', v.pass)}${it('Potência', v.pot)}${it('Cilindradas', v.cil)}${it('Nº do motor', v.motor)}${it('Quilometragem', e.km ? km(e.km) : '')}${it('Importado', v.import ? 'Sim' : '')}</div></div>
  <div class="two" style="margin:0 0 12px"><div class="panel"><h3 style="margin-top:0">Financeira</h3>${f.alien === 'sim' ? `<div class="infogrid">${it('Financeira', f.name)}${it('Nº do contrato', f.contrato)}${it('Parcelas em aberto', f.parc)}${it('Valor de quitação', money(q))}${it('Quitação válida até', dt(f.quitval))}${it('Gravame', f.gravame)}</div>${f.obs ? `<p style="margin:10px 0 0"><small>${esc(f.obs)}</small></p>` : ''}` : `<p class="muted" style="margin:0">${f.alien === 'nao' ? 'Veículo quitado, sem financiamento.' : 'Não informado.'}</p>`}${EV_RESTR.some(([k]) => f[k]) ? `<h3 style="margin:14px 0 8px">Restrições / bloqueios</h3><div class="infogrid">${EV_RESTR.filter(([k]) => f[k]).map(([k, l]) => `<div><small>${l}</small><b class="${semRestr(f[k]) ? '' : 'red'}">${esc(f[k])}</b></div>`).join('')}</div>` : ''}${f.cvvenda || f.cvdoc || f.cvincl ? `<h3 style="margin:14px 0 8px">Comunicação de venda</h3><div class="infogrid">${it('Data da inclusão', dt(f.cvincl))}${it('Origem', f.cvorigem)}${it('Data da venda', dt(f.cvvenda))}${it('Protocolo no Detran', dt(f.cvprot))}${it('CPF/CNPJ do comprador', f.cvdoc)}${it('Nº nota fiscal', f.cvnf)}</div>` : ''}</div>
  ${ficha ? '<div></div>' : `<div class="panel"><h3 style="margin-top:0">Valores da avaliação</h3><table class="calc"><tr><td>Referência de mercado (FIPE)</td><td class="r">${money(e.fipe)}</td></tr><tr><td>(−) Margem desejada <small>${e.margin}%</small></td><td class="r">${money(-(e.fipe * e.margin / 100))}</td></tr><tr><td>(−) Reparos estimados <small>${rep.length} lançamento(s)</small></td><td class="r">${money(-sum(rep, x => +x.value))}</td></tr><tr class="total"><td>Oferta</td><td class="r green">${money(e.offer)}</td></tr>${q ? `<tr><td>(−) Quitação</td><td class="r">${money(-q)}</td></tr><tr class="total"><td>Saldo ao cliente</td><td class="r ${e.offer - q < 0 ? 'red' : 'green'}">${money(e.offer - q)}</td></tr>` : ''}</table></div>`}</div>
  ${rep.length && !ficha ? `<div class="panel" style="margin-bottom:12px"><h3 style="margin-top:0">Reparos estimados na avaliação</h3>${table(['Data', 'Categoria', 'Descrição', 'Fornecedor', 'Valor'], rep.map(x => [fdate(x.date), tag(x.cat, 'cold'), esc(x.desc), esc(x.sup || '—'), money(x.value)]), [4])}</div>` : ''}
  ${ficha ? '' : `<div class="panel"><h3 style="margin-top:0">Documentos da avaliação</h3>${[...EV_DOCS.filter(n => e.docs?.[n]).map(n => `<div class="pendrow"><span class="grow"><b>${n}</b><br><small>${fileLink(e.docs[n])}</small></span></div>`), ...(e.outros || []).map(o => `<div class="pendrow"><span class="grow"><b>Outro documento</b><br><small>${fileLink(o)}</small></span></div>`)].join('') || '<p class="muted" style="margin:0">Nenhum documento anexado na avaliação.</p>'}</div>`}`;
}

function abaDocs(c) {
  const info = (l, v) => `<div><small>${l}</small><b>${v}</b></div>`;
  const vei = c.files.filter(x => !fileWho(x)), photos = vei.filter(x => x.cat === 'Foto'), docs = vei.filter(x => x.cat !== 'Foto');
  const P = partiesOf(c), quem = { vendedor: c.origin === 'Consignado' ? 'consignante' : 'vendedor', comprador: 'comprador' };
  const del = x => can('excluirAnexo') ? `<button class="secondary sm danger" onclick="removeCarFile(${c.id},${x.id})">Excluir</button>` : '';
  const parte = (who, titulo, nome) => {
    const L = c.files.filter(x => fileWho(x) === who).sort((a, b) => b.at - a.at);
    return `<div class="panel" style="margin-bottom:14px"><div class="row"><h3 style="margin:0">${titulo} (${L.length})</h3><small>${nome ? esc(nome) : `<span class="muted">${quem[who] === 'comprador' ? 'Comprador ainda não cadastrado' : 'Cadastre em "Cadastro e partes"'}</span>`}</small></div>
    <form class="upbox" style="margin-top:10px" onsubmit="event.preventDefault();addParteFiles(${c.id},this,'${who}')">${select('cat', 'Documento', PARTE_DOCS, 'CNH')}<label>Descrição (opcional)<input name="note" placeholder="Ex.: frente e verso"></label><label>Arquivos (PDF ou imagem, até 50 MB cada)<input type="file" name="files" multiple accept=".pdf,image/*,.doc,.docx" required></label><button>📎 Anexar</button></form>
    ${table(['Documento', 'Arquivo', 'Descrição', 'Anexado em', 'Tamanho', ''], L.map(x => [tag(x.cat, 'cold'), fileLink(x), esc(x.note || '—'), ftime(x.at), fsize(x.size), del(x)]))}</div>`;
  };
  return `<div class="infogrid" style="margin-bottom:12px">${info('Situação da documentação', `<select onchange="car(${c.id}).docs=this.value;save();render();carDetail(${c.id},'docs')">${['Pendente', 'Em andamento', 'Concluído'].map(x => `<option ${x === c.docs ? 'selected' : ''}>${x}</option>`).join('')}</select>`)}${info('Fotos', photos.length)}${info('Documentos do veículo', docs.length)}${info('Docs. vendedor / comprador', c.files.filter(x => fileWho(x) === 'vendedor').length + ' / ' + c.files.filter(x => fileWho(x) === 'comprador').length)}</div>
  <div class="panel" style="margin-bottom:14px"><h3 style="margin-top:0">Veículo: fotos, notas e documentos</h3>
  <form class="upbox" onsubmit="event.preventDefault();addCarFiles(${c.id},this)">${select('cat', 'Tipo de arquivo', FILE_CATS, photos.length ? 'Nota fiscal de entrada' : 'Foto')}<label>Descrição / nº da nota (opcional)<input name="note" placeholder="Ex.: NF-e nº 1234 da compra"></label><label>Arquivos (PDF ou imagem, até 50 MB cada)<input type="file" name="files" multiple accept=".pdf,image/*,.doc,.docx,.xml" required></label><button>📎 Anexar</button></form>
  <h3>Fotos (${photos.length})</h3>${photos.length ? `<div class="gallery">${photos.map(p => `<figure><img data-fid="${p.fileId}" alt="${esc(p.name)}" onclick="openFile('${p.fileId}')">${can('excluirAnexo') ? `<button type="button" class="x" title="Excluir" onclick="removeCarFile(${c.id},${p.id})">×</button>` : ''}<figcaption title="${esc(p.note || p.name)}">${esc(p.note || p.name)}</figcaption></figure>`).join('')}</div>` : '<p class="muted">Nenhuma foto anexada.</p>'}
  <h3>Documentos, contratos e notas fiscais (${docs.length})</h3>${table(['Tipo', 'Arquivo', 'Descrição', 'Anexado em', 'Tamanho', ''], [...docs].sort((a, b) => b.at - a.at).map(x => [tag(x.cat, /Nota/.test(x.cat) ? 'purple' : /Contrato/.test(x.cat) ? 'ok' : 'cold'), fileLink(x), esc(x.note || '—'), ftime(x.at), fsize(x.size), del(x)]))}</div>
  ${parte('vendedor', c.origin === 'Consignado' ? 'Documentos do consignante' : 'Documentos do vendedor', P.seller?.name)}${parte('comprador', 'Documentos do comprador', P.buyer?.name)}
  <div class="pendrow" style="margin:6px 0 12px"><span class="grow"><b>Documentação no despachante</b><br><small>Abra processos e acompanhe o andamento no portal do Patrick Despachante.</small></span><button class="secondary sm" onclick="dlg.close();go('Patrick Despachante')">Abrir Patrick Despachante</button></div>
  <p class="muted">Os arquivos ficam guardados no banco de dados do sistema e entram no backup do banco (Configurações).</p>`;
}

async function addParteFiles(id, form, who) {
  const c = car(id), files = [...form.files.files], cat = form.cat.value, note = form.note.value.trim();
  if (!files.length) return alert('Escolha ao menos um arquivo.');
  let n = 0;
  for (const f of files) { try { const ref = await storeFile(f); c.files.push({ id: uid() + n, cat, who, note, ...ref }); n++; } catch (err) { alert(f.name + ': ' + err.message); } }
  // também guarda no cadastro do cliente, se for um documento padrão e ainda não houver
  const P = partiesOf(c), pessoa = who === 'vendedor' ? P.seller : P.buyer, cl = pessoa?.doc ? clientByDoc(pessoa.doc) : null;
  if (cl && n && CLIENT_DOCS.includes(cat) && !cl.docs?.[cat]) { cl.docs = cl.docs || {}; const last = c.files[c.files.length - 1]; cl.docs[cat] = { fileId: last.fileId, name: last.name, size: last.size, type: last.type, at: last.at }; }
  save(); render(); carDetail(id, 'docs'); toast(`${n} arquivo(s) anexado(s) aos documentos do ${who}.`);
}

/* ===== Estimativa regional automática (calculada a partir da FIPE, recalculada a cada atualização) =====
   Não é pesquisa de anúncios: parte do valor FIPE e ajusta pela quilometragem do veículo em relação à média
   esperada para a idade (12 mil km/ano), 1,5% a cada 10 mil km, limitado a −12% / +6%.
   Quando a loja registra anúncios reais na aba "FIPE e mercado", a média real passa a ser usada no lugar. */
function estRegional(f, kmv) {
  if (!f || !(+f.valor > 0)) return null;
  const ano = new Date().getFullYear(), yr = f.ano > 3000 ? ano : +f.ano || ano, idade = Math.max(0, ano - yr), esperado = Math.max(idade, 0.5) * 12000;
  const k = +kmv || 0, adj = k > 0 ? Math.max(-0.12, Math.min(0.06, -(k - esperado) / 10000 * 0.015)) : 0;
  const avg = Math.round(f.valor * (1 + adj) / 100) * 100;
  return { avg, min: Math.round(avg * 0.95 / 100) * 100, max: Math.round(avg * 1.05 / 100) * 100, adj, esperado, km: k, mes: f.mes };
}
// Média usada no sistema: anúncios reais registrados, se houver; senão a estimativa automática.
function regionalDe(c) {
  const m = mktStats(c);
  if (m) return { tipo: 'anuncios', avg: m.avg, txt: `${m.n} anúncio${m.n > 1 ? 's' : ''} até ${m.R} km` };
  const e = estRegional(c.fipe, c.km);
  return e ? { tipo: 'estimativa', avg: e.avg, txt: 'estimativa automática', e } : null;
}
const pctAdj = a => (a > 0 ? '+' : '') + (a * 100).toFixed(1).replace('.', ',') + '%';

window.fipeCell = function (c) {
  const r = regionalDe(c);
  const mk = r ? `<br><small>${r.tipo === 'anuncios' ? 'Região' : 'Estimativa regional'}: <b>${money(r.avg)}</b> • ${esc(r.txt)}</small>` : '';
  if (c.fipe) { const f = c.fipe; return `${money(f.valor)} <small>${esc(f.mes)}</small>${c.fipeErr ? ' <small title="A última atualização falhou; valor da consulta anterior">⚠</small>' : ''}<br><small class="fmodel" title="Modelo consultado: ${esc(fipeModel(f))}">${esc(fipeModel(f))}</small>${f.aprox ? ' ' + tag('ano aproximado', 'warn') : ''}<br><small>preço a ${Math.round(c.price / f.valor * 100)}% da FIPE</small>${mk}`; }
  if (c.fipeErr) return `${tag(c.fipeErr.net ? 'Sem conexão' : 'Não localizado', 'warn')} <button class="secondary sm" onclick="${c.fipeErr.net ? `refreshFipe(${c.id})` : `editCar(${c.id})`}">${c.fipeErr.net ? 'Tentar' : 'Ajustar'}</button>`;
  return fipeState.net ? `${tag('Aguardando conexão', 'warn')}` : '<small>Consultando FIPE…</small>';
};

function estHTML(e, preco, compacto) {
  if (!e) return '<p class="muted">A estimativa regional aparece assim que a Tabela FIPE for consultada.</p>';
  const tile = (a, b, n) => `<div class="tile"><small>${a}</small><strong>${b}</strong><small>${n}</small></div>`;
  const kmTxt = e.km ? `${km(e.km)} contra ~${km(Math.round(e.esperado / 1000) * 1000)} esperados para a idade: ajuste de ${pctAdj(e.adj)} sobre a FIPE` : 'Sem quilometragem informada: igual à FIPE';
  return `<div class="cards c3" style="margin:12px 0 8px">${tile('Estimativa regional', money(e.avg), 'calculada automaticamente')}${tile('Faixa de referência', `R$ ${Math.round(e.min / 1000)} a ${Math.round(e.max / 1000)} mil`, `${money(e.min)} a ${money(e.max)}`)}${preco ? tile('Seu preço', Math.round(preco / e.avg * 100) + '%', `${preco >= e.avg ? 'acima' : 'abaixo'} da estimativa em ${money(Math.abs(preco - e.avg))}`) : ''}</div>
  <p style="margin:0"><small>${kmTxt}. Recalculada sempre que a FIPE é atualizada (referência ${esc(e.mes || '')}).${compacto ? '' : ' É uma estimativa, não uma pesquisa de anúncios: para usar preços reais da região, registre anúncios abaixo e a média deles passa a valer no lugar.'}</small></p>`;
}

const _marketTabBase = window.marketTab;
window.marketTab = function (c) {
  let h = _marketTabBase(c);
  if (!mktStats(c)) h = h.replace(/<p class="muted">Nenhum anúncio registrado ainda\.[\s\S]*?<\/p>/, estHTML(estRegional(c.fipe, c.km), c.price))
    .replace(/<h3 style="margin:0">Média regional \(anúncios até (\d+) km\)<\/h3>/, '<h3 style="margin:0">Média regional <small class="muted">(estimativa automática • nenhum anúncio registrado)</small></h3>');
  else { const e = estRegional(c.fipe, c.km); if (e) h = h.replace(/(<p style="margin:12px 0 0"><small>Pesquisar anúncios)/, `<p style="margin:8px 0 0"><small class="muted">Estimativa automática pela FIPE e km, para comparação: <b>${money(e.avg)}</b>.</small></p>$1`); }
  // anúncios pesquisados retirados da tela (a média usa a estimativa automática)
  return h.replace(/\s*<h3>Anúncios pesquisados[\s\S]*$/, '');
};

const _fipeShowBase = window.fipeShow;
window.fipeShow = function (form) {
  _fipeShowBase(form);
  const out = $('fipeOut'); let f; try { f = JSON.parse(form.fipeJson.value); } catch { } if (!f || !out) return;
  const p = [...out.querySelectorAll('p.muted')].pop(), e = estRegional(f, num(form.km?.value || 0));
  if (p && e) p.outerHTML = `<div style="margin-top:8px"><b>Estimativa regional</b>${estHTML(e, num(form.price.value) || 0, true)}</div>`;
};

// Ficha do veículo (Resumo): mostra a média regional no quadro da FIPE
const _carDetailEst = window.carDetail;
window.carDetail = function (id, tab = 'resumo') {
  _carDetailEst(id, tab);
  $('dlg').classList.toggle('resumo', tab === 'resumo');
  botaoSalvarFicha(id);
  if (tab !== 'resumo') return;
  const c = car(id), r = c && regionalDe(c); if (!r || r.tipo !== 'estimativa') return;
  const t = [...$('dlg').querySelectorAll('.tile')].find(x => x.querySelector('small')?.textContent === 'Tabela FIPE');
  const sm = t?.querySelectorAll('small')[1]; if (sm) sm.insertAdjacentHTML('beforeend', `<br>Estimativa regional: ${money(r.avg)}`);
};

// Avaliação: ao consultar a FIPE (ou mudar a km), mostra a estimativa regional
const _evFipeBase = window.evFipe;
window.evFipe = async function () { await _evFipeBase(); evEst(); };
function evEst() {
  const form = $('dlg')?.querySelector('form'), st = $('evFipeSt'); if (!form || !st || !form.dataset.fipe) return;
  const f = JSON.parse(form.dataset.fipe), e = estRegional(f, num(form.v_km.value || 0)); if (!e) return;
  st.querySelector('.evest')?.remove();
  st.insertAdjacentHTML('beforeend', `<span class="evest"><br>Estimativa regional: <b>${money(e.avg)}</b> (${e.km ? 'ajuste de ' + pctAdj(e.adj) + ' pela km' : 'sem km informada'}) <a href="#" onclick="const f=$('dlg').querySelector('form');f.fipe.value='${fmtMoneyIn(e.avg)}';evOut(f);return false">usar como referência</a></span>`);
}


function evUpsertClient(cli) {
  if (!validDoc(cli.doc)) return null;
  let cl = clientByDoc(cli.doc);
  const base = { name: cli.name, doc: cli.doc, rg: cli.rg, birth: cli.birth, phone: cli.cell || cli.phone, email: cli.email, civil: cli.civil, cep: cli.cep, address: cli.address, number: cli.number, complement: cli.complement, district: cli.district, city: cli.city };
  if (cl) Object.entries(base).forEach(([k, x]) => { if (!cl[k] && x) cl[k] = x; });
  else { cl = { id: uid(), ...base, civil: '', docs: {}, created: Date.now() }; data.clients.push(cl); }
  EV_CLI.forEach(k => { if (!(k in base) && cli[k] && !cl[k]) cl[k] = cli[k]; });
  return cl;
}

/* ===== Cadastrar veículo: mesma janela da avaliação, gravando direto no estoque ===== */
const _editCarBase = window.editCar;
window.editCar = function (id) {
  if (id) return _editCarBase(id);
  if (!can('editarVeiculo')) return alert('Seu perfil não pode cadastrar ou editar veículos.');
  evalModal(null, 'estoque');
};

function evSaveCar(v, form) {
  const go = (tab, el, msg) => { evTab(tab); if (el) setTimeout(() => el.focus(), 20); alert(msg); return false; };
  if (!(v.v_model || '').trim()) return go(1, form.v_model, 'Informe a Marca / Modelo do veículo.');
  const plate = String(v.v_plate || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!plate) return go(1, form.v_plate, 'Informe a placa do veículo.');
  if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plate) && !confirm(`A placa "${plate}" não segue o padrão antigo (ABC1234) nem o Mercosul (ABC1D23). Cadastrar mesmo assim?`)) { evTab(1); return false; }
  if (data.cars.some(x => plateKey(x.plate) === plate)) return go(1, form.v_plate, 'Já existe um veículo com essa placa no estoque.');
  if ((v.c_doc || '').trim() && !validDoc(v.c_doc) && !confirm('CPF/CNPJ do vendedor inválido. Cadastrar mesmo assim?')) { evTab(0); return false; }
  if (!(+v.price > 0) && !confirm('Preço de venda não informado. Cadastrar assim mesmo e completar depois?')) { evTab(3); return false; }

  const cli = Object.fromEntries(EV_CLI.map(k => [k, String(v['c_' + k] || '').trim()]));
  if (validDoc(cli.doc)) cli.doc = fmtDoc(cli.doc);
  cli.cnhcat = cli.cnhcat.toUpperCase();
  const veic = Object.fromEntries(EV_VEI.map(k => [k, String(v['v_' + k] || '').trim()]));
  veic.plate = plate; veic.chassi = veic.chassi.toUpperCase(); veic.regrav = !!form.v_regrav.checked; veic.import = !!form.v_import.checked;
  const fin = Object.fromEntries(EV_FIN.map(k => [k, String(v['f_' + k] || '').trim()])); fin.quit = +v.f_quit || 0; fin.consulta = +form.dataset.consulta || '';
  let fipe = null; try { if (form.dataset.fipe) fipe = JSON.parse(form.dataset.fipe); } catch { }
  const cl = cli.name ? evUpsertClient(cli) : null;
  const seller = { name: cli.name, doc: cli.doc, rg: cli.rg, birth: cli.birth, phone: cli.cell || cli.phone, email: cli.email, cep: cli.cep, address: cli.address, number: cli.number, complement: cli.complement, district: cli.district, city: cli.city };
  const c = { id: uid(), name: `${veic.model} ${veic.anomod || veic.anofab}`.trim(), plate, cost: +v.cost || 0, price: +v.price || 0, market: [], entry: v.entry || today(), km: +v.v_km || 0, color: veic.cor, origin: v.origin, status: v.status || 'Disponível', docs: 'Pendente', files: [],
    expenses: ui.evRep.map((x, i) => ({ id: uid() + i, date: x.date, cat: x.cat, desc: x.desc, sup: x.sup || '', value: +x.value })),
    parties: { seller, buyer: {}, renavam: veic.renavam, chassi: veic.chassi, crv: '' }, ficha: { cli, veic, fin, at: Date.now() } };
  if (fipe) c.fipe = fipe; else if (+v.fipe > 0) c.fipeManual = +v.fipe;
  if (c.origin === 'Consignado') c.consign = { commission: 0, start: c.entry, term: 60, auth: false };
  c.transf = veic.transf === 'nao' ? 'nao' : 'sim';
  if (cl) c.clientId = cl.id;
  data.cars.push(c); ui.newCar = c.id;

  const CAT = { 'ATPV-e / CRV': 'CRV / CRLV', 'CRLV-e': 'CRV / CRLV', 'Quitação': 'Comprovante de pagamento' }, VEND = ['CNH', 'Comprovante de endereço'];
  const files = EV_DOCS.map((n, i) => [n, form['evdoc' + i].files[0]]).filter(x => x[1]), outros = [...form.evoutros.files], fotos = [...(form.evfotos?.files || [])];
  if (files.length || outros.length || fotos.length) {
    (async () => {
      let n = 0;
      for (const [nome, file] of files) {
        try { const ref = await storeFile(file); c.files.push(VEND.includes(nome) ? { id: uid() + n, cat: nome, who: 'vendedor', note: '', ...ref } : { id: uid() + n, cat: CAT[nome] || 'Outro documento', note: nome, ...ref }); n++;
          if (cl && VEND.includes(nome) && !cl.docs?.[nome]) { cl.docs = cl.docs || {}; cl.docs[nome] = ref; }
        } catch (err) { alert(file.name + ': ' + err.message); }
      }
      for (const file of outros) { try { c.files.push({ id: uid() + n, cat: 'Outro documento', who: 'vendedor', note: '', ...(await storeFile(file)) }); n++; } catch (err) { alert(file.name + ': ' + err.message); } }
      for (const file of fotos) { try { c.files.push({ id: uid() + n, cat: 'Foto', note: '', ...(await storeFile(file)) }); n++; } catch (err) { alert(file.name + ': ' + err.message); } }
      save(); bgRender(); toast(`${n} arquivo(s) anexado(s) ao veículo.`);
    })();
  }
  if (!fipe) setTimeout(() => refreshFipe(c.id, true), 50);
  toast('Veículo cadastrado no estoque.' + (cl ? ' Vendedor salvo no cadastro de clientes.' : ''));
}


function delEval(id) {
  if (!can('excluirAvaliacao')) return alert('Apenas o administrador pode excluir avaliações.');
  const e = data.evaluations.find(x => x.id === id); if (!e) return;
  const c = e.carId && car(e.carId);
  if (!confirm(`Excluir a avaliação de ${e.customer || 'cliente sem nome'} (${e.vehicle} ${e.year || ''})?` + (c ? `\n\nO veículo ${c.plate} continua no estoque, com os dados e documentos que já recebeu.` : '\n\nOs documentos anexados só a esta avaliação também serão apagados.') + '\n\nEsta ação não pode ser desfeita.')) return;
  // arquivos ainda usados por um veículo ou pelo cadastro de clientes ficam guardados
  const usados = new Set([...data.cars.flatMap(x => (x.files || []).map(f => f.fileId)), ...data.clients.flatMap(cl => Object.values(cl.docs || {}).map(d => d?.fileId))]);
  [...Object.values(e.docs || {}), ...(e.outros || [])].forEach(r => { if (r?.fileId && !usados.has(r.fileId)) FileDB.del(r.fileId); });
  if (c && c.avalId === id) delete c.avalId;
  data.evaluations = data.evaluations.filter(x => x.id !== id);
  persist(); toast('Avaliação excluída.');
}


/* ===== Consulta veicular pela placa (dados, gravame, restrições e comunicação de venda) ===== */
const EV_RESTR = [['furto', 'Furto'], ['guincho', 'Guincho'], ['radmin', 'Administrativas'], ['rjudicial', 'Judicial'], ['rtributaria', 'Tributária'], ['renajud', 'RENAJUD'], ['inspamb', 'Inspeção ambiental'], ['comvenda', 'Comunicação de venda']];
const semRestr = t => !String(t || '').trim() || /nada consta|n[aã]o consta|sem restri|inexist|^ok$|inspe[cç][aã]o veicular ok|regular|^n[aã]o$|nenhum/i.test(norm(t));
function evRestrMark(el) { const t = el.value.trim(); el.classList.toggle('alerta', !!t && !semRestr(t)); el.classList.toggle('limpo', !!t && semRestr(t)); }
const evNormTxt = t => norm(String(t || '')).replace(/[^a-z0-9]/g, '');
function evSetSel(el, val) {
  if (!el || !val) return;
  const alvo = evNormTxt(val), ops = [...el.options];
  let op = ops.find(o => o.value && evNormTxt(o.value) === alvo) || ops.find(o => o.value && (alvo.includes(evNormTxt(o.value)) || evNormTxt(o.value).includes(alvo)));
  if (!op) { op = new Option(String(val), String(val)); el.add(op); }
  el.value = op.value;
}
const evDataISO = d => { const s = String(d || '').trim(); let m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/); if (m) return `${m[3]}-${m[2]}-${m[1]}`; m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[0] : ''; };

async function evConsultaPlaca() {
  const form = $('dlg').querySelector('form'), st = $('evConsSt'), btn = $('evLupa');
  const placa = String(form.v_plate.value).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placa)) { form.v_plate.focus(); st.innerHTML = '<span class="red">Digite uma placa válida (ABC1234 ou ABC1D23).</span>'; return; }
  const cfg = data.settings?.consulta || {};
  if (!cfg.url) { st.innerHTML = `<span class="red">A consulta automática ainda não está configurada.</span> ${can('config') ? 'Informe o serviço de consulta em <b>Configurações › Consulta veicular por placa</b>.' : 'Peça ao administrador para configurar em Configurações.'}`; return; }
  btn.disabled = true; st.innerHTML = `⏳ Consultando a placa <b>${placa}</b>… pode levar até 1 minuto.`;
  try {
    const r = await window.api.httpPost(cfg.url, { placa, uf: cfg.uf || '' }, cfg.chave ? { 'x-ag-chave': cfg.chave } : {});
    if (!r.ok) throw new Error(r.error || (r.status === 401 || r.status === 403 ? 'chave de acesso recusada pelo serviço' : r.status === 404 ? 'placa não encontrada' : `o serviço respondeu com erro ${r.status}`));
    let j; try { j = JSON.parse(r.text); } catch { throw new Error('resposta inválida do serviço de consulta'); }
    if (j.ok === false) throw new Error(j.erro || j.mensagem || 'placa não encontrada');
    const n = evAplicarConsulta(form, j);
    st.innerHTML = `✓ Consulta concluída: ${n} campo(s) preenchido(s) nas abas Características e Financeira / Restrições.${evResumoRestr(form)}`;
    form.dataset.consulta = String(Date.now()); evOut(form); evDots(form); ui.dlgDirty = true;
  } catch (err) { st.innerHTML = `<span class="red">Não foi possível consultar: ${esc(err.message)}.</span> Você pode preencher os campos manualmente.`; }
  finally { btn.disabled = false; }
}

// Preenche o formulário com a resposta (formato descrito em Configurações). Retorna o nº de campos preenchidos.
function evAplicarConsulta(form, j) {
  let n = 0;
  const put = (name, val) => { const el = form[name]; if (!el || val == null || String(val).trim() === '') return; if (el.tagName === 'SELECT') evSetSel(el, val); else if (el.type === 'checkbox') el.checked = !!val; else if (el.type === 'date') { const d = evDataISO(val); if (!d) return; el.value = d; } else el.value = String(val).trim(); n++; };
  const v = j.veiculo || {}, g = j.gravame || {}, r = j.restricoes || {}, cv = j.comunicacao_venda || {};
  put('v_renavam', v.renavam); put('v_chassi', String(v.chassi || '').toUpperCase()); put('v_model', v.marca_modelo);
  put('v_tipo', v.tipo); put('v_carroc', v.carroceria); put('v_cor', v.cor); put('v_categ', v.categoria); put('v_comb', v.combustivel); put('v_especie', v.especie);
  put('v_anofab', v.ano_fabricacao); put('v_anomod', v.ano_modelo); put('v_pass', v.capacidade_passageiros); put('v_pot', v.potencia); put('v_cil', v.cilindradas); put('v_motor', v.numero_motor);
  put('v_crv', v.crv_numero); put('v_crvdate', v.crv_data);
  if (v.chassi_remarcado != null) { form.v_regrav.checked = !!v.chassi_remarcado && !/^n/i.test(String(v.chassi_remarcado)); n++; }
  if (v.procedencia) { form.v_import.checked = /import|estrang/i.test(v.procedencia); n++; }
  const temGrav = g.ativo === true || /^(s|sim|ativo|true)$/i.test(String(g.ativo || '')) || (!!g.financeira && g.ativo !== false);
  if (g.ativo != null || g.financeira) { evSetSel(form.f_alien, temGrav ? 'sim' : 'nao'); n++; }
  if (temGrav) { put('f_name', g.financeira); put('f_contrato', g.contrato); }
  put('f_gravame', g.situacao || (g.ativo != null ? (temGrav ? 'Ativo' : '') : ''));
  put('f_furto', r.furto); put('f_guincho', r.guincho); put('f_radmin', r.administrativas); put('f_rjudicial', r.judicial); put('f_rtributaria', r.tributaria); put('f_renajud', r.renajud); put('f_inspamb', r.inspecao_ambiental);
  const temCV = Object.values(cv || {}).some(x => x != null && String(x).trim() && !/^(n[aã]o|false|nada consta)$/i.test(String(x).trim()));
  if (j.comunicacao_venda !== undefined || j.restricoes) put('f_comvenda', temCV ? 'Consta Comunicação de Venda' : 'Nada consta');
  form.querySelectorAll('.restr input').forEach(evRestrMark);
  if (form.dataset.fipe == null && form.v_model.value && form.v_anomod.value && typeof evFipe === 'function' && +form.fipe?.value === 0) setTimeout(() => evFipe(), 300);
  return n;
}
function evResumoRestr(form) {
  const al = EV_RESTR.filter(([k]) => { const t = form['f_' + k]?.value; return t && !semRestr(t); }).map(([, l]) => l);
  const g = form.f_alien.value === 'sim' ? ` • <b>Gravame ativo</b>${form.f_name.value ? ': ' + esc(form.f_name.value) : ''}` : '';
  const cv = '';
  return al.length || g || cv ? `<br><span class="red">⚠ Atenção${al.length ? ': restrição em ' + al.join(', ') : ''}</span>${g}${cv}` : '<br><span class="green">Nenhuma restrição encontrada.</span>';
}

// Configurações: serviço de consulta veicular
const _vConfRedeBase = window.vConfRede;
window.vConfRede = function () {
  const c = data.settings?.consulta || {};
  if (can('config')) setTimeout(carregarSrvSempre, 0);
  return _vConfRedeBase() + (can('config') ? '<div id="srvSempre"></div>' : '') + (can('config') ? `<div class="panel" style="margin-bottom:16px"><h2>🔎 Consulta veicular por placa</h2>
  <p class="muted" style="margin-top:0">A lupa ao lado da placa (avaliação e cadastro de veículo) busca características, gravame, restrições e comunicação de venda neste serviço. Os dados vêm de bases pagas (DETRAN/e-CRVsp, SENATRAN), então é preciso uma conta no serviço de consulta, normalmente o portal do seu despachante ou um provedor de dados.</p>
  <form class="grid3" onsubmit="event.preventDefault();salvarConsulta(this)" style="align-items:end">${input('url', 'Endereço do serviço (https://…)', c.url || '', 'text', 'placeholder="https://portal-do-despachante.base44.app/functions/agConsultaVeiculo"')}${input('chave', 'Chave de acesso da loja', c.chave || '', 'password', 'optional autocomplete="off"')}${select('uf', 'UF padrão', EV_UF.map(u => [u, u || '—']), c.uf || 'SP', true)}
  <div style="display:flex;gap:8px"><button>Salvar</button><button type="button" class="secondary" onclick="testarConsulta(this.form)">Testar com uma placa</button></div></form>
  <details style="margin-top:10px"><summary><small>Formato da resposta esperada (para quem programa o serviço)</small></summary><pre style="white-space:pre-wrap;font-size:11px;background:var(--soft);padding:10px;border-radius:8px">POST {url}  cabeçalho x-ag-chave: {chave}  corpo: { "placa": "ABC1D23", "uf": "SP" }
Resposta: { "ok": true,
 "veiculo": { "placa","renavam","chassi","chassi_remarcado","marca_modelo","tipo","carroceria","cor","categoria","combustivel","especie",
   "ano_fabricacao","ano_modelo","capacidade_passageiros","potencia","cilindradas","numero_motor","procedencia","crv_numero","crv_data" },
 "gravame": { "ativo": true|false, "financeira", "contrato", "situacao" },
 "restricoes": { "furto","guincho","administrativas","judicial","tributaria","renajud","inspecao_ambiental" },
 "comunicacao_venda": { "data_inclusao","origem","data_venda","data_protocolo","cpf_cnpj_comprador","nota_fiscal" } }
Datas em dd/mm/aaaa ou aaaa-mm-dd. Em caso de erro: { "ok": false, "erro": "mensagem" }.</pre></details></div>` : '');
};
function salvarConsulta(f) { data.settings.consulta = { url: f.url.value.trim(), chave: f.chave.value.trim(), uf: f.uf.value }; persist(); toast('Consulta veicular configurada.'); }
async function testarConsulta(f) {
  const placa = prompt('Placa para testar:'); if (!placa) return;
  const r = await window.api.httpPost(f.url.value.trim(), { placa: placa.toUpperCase().replace(/[^A-Z0-9]/g, ''), uf: f.uf.value }, f.chave.value.trim() ? { 'x-ag-chave': f.chave.value.trim() } : {});
  let j = null; try { j = JSON.parse(r.text); } catch { }
  alert(r.ok && j && j.ok !== false ? `Consulta funcionando: ${j.veiculo?.marca_modelo || 'veículo encontrado'}${j.gravame?.ativo ? ' • gravame ativo' : ''}.` : `Falhou: ${r.error || j?.erro || 'erro ' + r.status}`);
}


/* ===== Configurações: servidor sempre ligado (só no computador servidor) ===== */
async function carregarSrvSempre() {
  const box = $('srvSempre'); if (!box || !window.api.autologonStatus) return;
  const st = await window.api.autologonStatus(); if (!st.servidor && st.suportado !== false) return;
  if (st.suportado === false) { box.innerHTML = ''; return; }
  ui.srvSt = st;
  box.innerHTML = `<div class="panel" style="margin-bottom:16px"><h2>🖥 Servidor sempre ligado</h2>
  <p class="muted" style="margin-top:0">Este computador é o servidor da loja. Fechar a janela não desliga o sistema: ele continua no ícone ao lado do relógio do Windows, e os outros computadores seguem funcionando.</p>
  <div class="pendrow"><span class="grow"><b>Inicia junto com o Windows</b><br><small>Sempre ligado: ao ligar o computador, o servidor e o acesso remoto já começam a funcionar.</small></span>${tag('Sempre ativado', 'ok')}</div>
  <div class="pendrow" style="margin-top:10px"><span class="grow"><b>Entrar no Windows automaticamente</b><br><small>${st.ativo ? `Ativado para o usuário <b>${esc(st.usuario)}</b>. Depois de uma queda de energia ou de uma atualização do Windows, o computador entra sozinho e o servidor liga.` : 'Desativado. Depois de reiniciar, alguém precisa digitar a senha do Windows para o servidor voltar.'}</small></span>
  ${st.ativo ? tag('Ativado', 'ok') + ` <button class="secondary sm" onclick="autologonDesativar()">Desativar</button>` : `<button class="sm" onclick="autologonModal()">Ativar</button>`}</div>
  ${st.ativo ? `<label class="avchk" style="display:flex;margin-top:8px"><input type="checkbox" ${st.bloquearTela ? 'checked' : ''} onchange="window.api.winOpcoes({bloquearTela:this.checked})"> Bloquear a tela logo depois de entrar (recomendado: o servidor continua funcionando com a tela bloqueada)</label>` : ''}</div>`;
}
function autologonModal() {
  const st = ui.srvSt || {};
  modal('Entrar no Windows automaticamente', `<p>O computador vai entrar sozinho no Windows ao ligar, para o servidor da loja voltar a funcionar sem ninguém digitar a senha (por exemplo, depois de uma queda de energia ou de uma atualização do Windows).</p>
  <div class="grid2">${input('usuario', 'Usuário do Windows', st.usuarioAtual || '')}${input('senha', 'Senha do Windows', '', 'password', 'autocomplete="off"')}</div>
  <p class="muted"><small>Use a senha da conta, não o PIN. Se você entra no Windows com uma conta da Microsoft (e-mail), informe o e-mail e a senha da Microsoft. A senha é conferida e guardada de forma protegida pelo próprio Windows, não pelo AutoX.</small></p>
  <label class="avchk" style="display:flex"><input type="checkbox" name="bloquear" checked> Bloquear a tela logo depois de entrar (recomendado)</label>
  <p class="warnbox"><small>O Windows vai pedir permissão de administrador: clique em <b>Sim</b>. Sem o bloqueio de tela, qualquer pessoa que ligar este computador terá acesso a ele.</small></p>`, (v, form) => {
    if (!v.usuario.trim() || !v.senha) { alert('Informe o usuário e a senha do Windows.'); return false; }
    const bl = form.bloquear.checked, dados = { acao: 'ativar', usuario: v.usuario.trim(), dominio: (ui.srvSt?.dominio) || '', senha: v.senha, bloquearTela: bl };
    form.senha.value = '';
    toast('Aguardando a permissão do Windows…');
    (async () => {
      const r = await window.api.autologon(dados);
      alert(r.ok ? 'Pronto! Na próxima vez que o computador ligar, ele entra sozinho no Windows e o servidor da loja inicia automaticamente.' + (bl ? ' A tela será bloqueada logo em seguida.' : '') : r.mensagem);
      carregarSrvSempre();
    })();
  }, { ok: 'Ativar' });
}
async function autologonDesativar() {
  if (!confirm('Desativar a entrada automática no Windows? Depois de reiniciar, será preciso digitar a senha para o servidor voltar.')) return;
  const r = await window.api.autologon({ acao: 'desativar' });
  alert(r.ok ? 'Entrada automática desativada.' : r.mensagem); carregarSrvSempre();
}


/* ===== Botão Salvar no cabeçalho da ficha do veículo (antes do Editar) ===== */
// Marca formulários alterados dentro da janela, para o Salvar gravar o que estiver em andamento.
document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('#dlg form'); if (f && !f.classList.contains('upbox') && e.target.type !== 'file') f.dataset.sujo = '1'; }, true);
document.addEventListener('change', e => { const f = e.target.closest && e.target.closest('#dlg form'); if (f && !f.classList.contains('upbox') && e.target.type !== 'file') f.dataset.sujo = '1'; }, true);
function botaoSalvarFicha(id) {
  const d = $('dlg'), cab = d.querySelector(':scope > .row > div:last-child'); if (!cab || cab.querySelector('.btSalvar')) return;
  const b = document.createElement('button'); b.className = 'sm btSalvar'; b.type = 'button'; b.innerHTML = '💾 Salvar'; b.title = 'Gravar as alterações desta ficha';
  b.onclick = () => salvarFicha(id);
  const ed = [...cab.querySelectorAll('button')].find(x => x.textContent.trim() === 'Editar');
  cab.insertBefore(b, ed || cab.firstChild); cab.insertBefore(document.createTextNode(' '), b.nextSibling);
}
function salvarFicha(id) {
  const d = $('dlg'), sujos = [...d.querySelectorAll('form[data-sujo="1"]')].filter(f => !f.classList.contains('upbox'));
  for (const f of sujos) { if (!f.reportValidity()) return; }
  const tab = d.dataset.tab || 'resumo';
  sujos.forEach(f => { delete f.dataset.sujo; f.requestSubmit(); });
  save(); ui.dlgDirty = false;
  toast(sujos.length ? 'Alterações da ficha salvas.' : 'Tudo salvo. As alterações da ficha são gravadas no banco de dados.');
  setTimeout(() => { if ($('dlg').open && car(id)) carDetail(id, tab); }, 50);
}


/* ===== Botão do WhatsApp ao lado de todo campo "WhatsApp" ===== */
const WA_SVG = '<svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="#fff" d="M16 3C9 3 3.3 8.7 3.3 15.7c0 2.4.7 4.7 1.9 6.7L3 29l6.8-2.1c1.9 1 4 1.6 6.2 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.6-1.6l-.4-.2-4 1.2 1.3-3.9-.3-.4c-1.1-1.7-1.7-3.7-1.7-5.7C5.3 9.9 10.1 5.2 16 5.2s10.7 4.7 10.7 10.6S21.9 26.2 16 26.2zm5.9-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1c-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2s0-.5.1-.6l.5-.6c.2-.2.2-.4.3-.6s0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.6 4.9.8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';
function abrirWhatsApp(numero, texto) {
  let d = onlyDigits(numero);
  if (d.startsWith('0')) d = d.replace(/^0+/, '');
  if (d.length === 10 || d.length === 11) d = '55' + d;
  if (d.length < 12 || d.length > 13) return alert('Informe o número com DDD para abrir o WhatsApp. Ex.: (16) 99999-8888');
  window.open('https://wa.me/' + d + (texto ? '?text=' + encodeURIComponent(texto) : ''), '_blank');
}
function waAprimorar(root = document) {
  root.querySelectorAll('label').forEach(lb => {
    if (lb.dataset.wa || !/whats\s?app/i.test(lb.firstChild?.textContent || lb.textContent.slice(0, 40))) return;
    const inp = lb.querySelector('input:not([type=hidden]):not([type=checkbox])'); if (!inp) return;
    lb.dataset.wa = '1';
    let box = inp.parentElement.classList.contains('avinl') ? inp.parentElement : null;
    if (!box) { box = document.createElement('span'); box.className = 'avinl'; inp.replaceWith(box); box.appendChild(inp); }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wabtn'; b.title = 'Abrir conversa no WhatsApp'; b.innerHTML = WA_SVG;
    b.onclick = e => { e.preventDefault(); e.stopPropagation(); abrirWhatsApp(inp.value); };
    box.appendChild(b);
  });
}
(function () {
  const st = document.createElement('style');
  st.textContent = `.wabtn{background:#25D366!important;border:0!important;border-radius:8px;padding:0 9px!important;min-width:38px;height:36px;display:inline-flex;align-items:center;justify-content:center;margin-top:4px;box-shadow:none;cursor:pointer}.wabtn:hover{background:#1ebe5b!important}.avinl{display:flex;gap:6px;align-items:center}.avinl>input{flex:1;min-width:0}`;
  document.head.appendChild(st);
  let pend = false;
  new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; waAprimorar(); }); }).observe(document.body, { childList: true, subtree: true });
})();

/* ===== Ocultar / mostrar o menu lateral ===== */
(function () {
  const st = document.createElement('style');
  st.textContent = `aside,main{transition:transform .22s ease,margin-left .22s ease}
body.menuOculto aside{transform:translateX(-100%)}
body.menuOculto main{margin-left:0}
#menuBtn{position:fixed;top:18px;left:256px;z-index:60;width:28px;height:28px;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;background:#1e2b45;color:#cbd5e1;border:1px solid #2c3d5e;box-shadow:0 2px 6px rgba(0,0,0,.25);font-size:15px;line-height:1;transition:left .22s ease,background .15s}
#menuBtn:hover{background:#2563eb;color:#fff}
body.menuOculto #menuBtn{left:10px;background:var(--panel);color:inherit;border-color:var(--line)}
body.menuOculto #menuBtn:hover{background:#2563eb;color:#fff}
body.menuOculto header{padding-left:30px}
@media(max-width:780px){#menuBtn{display:none}body.menuOculto aside{transform:none}}`;
  document.head.appendChild(st);
  const b = document.createElement('button');
  b.id = 'menuBtn'; b.type = 'button';
  const atualizar = () => { const o = document.body.classList.contains('menuOculto'); b.textContent = o ? '☰' : '‹'; b.title = (o ? 'Mostrar o menu' : 'Ocultar o menu') + ' (Ctrl+B)'; };
  window.alternarMenu = () => { document.body.classList.toggle('menuOculto'); try { localStorage.setItem('ax-menu-oculto', document.body.classList.contains('menuOculto') ? '1' : '0'); } catch { } atualizar(); };
  b.onclick = alternarMenu;
  try { if (localStorage.getItem('ax-menu-oculto') === '1') document.body.classList.add('menuOculto'); } catch { }
  b.style.display = 'none'; document.body.appendChild(b); atualizar();
  setInterval(() => { const v = typeof booted !== 'undefined' && booted && !document.querySelector('#gate:not([hidden])')?.offsetParent; b.style.display = v ? '' : 'none'; }, 700);
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b' && !e.target.closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); alternarMenu(); } });
})();

/* ===== Cadastro de cliente com os mesmos campos da avaliação ===== */
const CLI_EXTRA = ['rgorg', 'rguf', 'sex', 'natural', 'prof', 'father', 'mother', 'cnh', 'cnhesp', 'cnhcat', 'cnhval', 'cnh1', 'obs'];
// campos do cliente (cadastro de cliente e venda usam os mesmos)
function cliCampos(c = {}, o = {}) {
  return `<div class="g12">
   ${o.busca ? evF('c_name', 'Nome', c.name, 8, { req: true }) + evF('c_email', 'E-mail', c.email, 4, { type: 'email' }) : evF('c_name', 'Nome', c.name, 12, { req: true })}
   ${o.busca ? '' : evF('c_doc', 'CPF/CNPJ', c.doc, 4, o.lupa ? { attrs: 'placeholder="Digite e clique na lupa" onkeydown="if(event.key===\'Enter\'){event.preventDefault();vendaBuscarCliente(this.form)}" onblur="docCheck(this);vendaBuscarCliente(this.form,true)"', btn: '<button type="button" class="secondary sm" title="Buscar cliente pelo CPF/CNPJ" onclick="vendaBuscarCliente(this.form)">🔍</button>', after: '<small class="docmsg"></small>' } : { attrs: 'onblur="docCheck(this);clientDupCheck(this)"', after: `<small class="docmsg">${c.doc ? (validDoc(c.doc) ? '✓ Documento válido' : '⚠ CPF/CNPJ inválido') : ''}</small>` })}
   ${evF('c_phone', 'Telefone', c.phone, o.busca ? 6 : 4, { type: 'tel' })}${evF('c_cell', 'Celular / WhatsApp', c.cell, o.busca ? 6 : 4, { type: 'tel' })}
   ${evF('c_cep', 'C.E.P.', c.cep, 2, { attrs: 'placeholder="00000-000" onblur="evCep(this.form,this.value)"' })}${evF('c_address', 'Endereço', c.address, 5)}${evF('c_number', 'Número', c.number, 2)}${evF('c_complement', 'Complemento', c.complement, 3)}
   ${evF('c_district', 'Bairro', c.district, 3)}${evF('c_city', 'Município / UF', c.city, 4)}${o.busca ? evF('c_rg', 'R.G.', c.rg, 5) : evF('c_email', 'E-mail', c.email, 5, { type: 'email' })}
   ${o.busca ? '' : evF('c_rg', 'R.G.', c.rg, 3)}${evF('c_rgorg', 'Órg. exped.', c.rgorg, 2)}${evF('c_rguf', 'U.F.', c.rguf, 2, { sel: EV_UF })}${evF('c_birth', 'Data de nascimento', c.birth, 3, { type: 'date' })}${evF('c_sex', 'Sexo', c.sex, 2, { sel: EV_OPT.sexo })}${o.busca ? evF('c_natural', 'Naturalidade', c.natural, 3) : ''}
   ${o.busca ? '' : evF('c_natural', 'Naturalidade', c.natural, 4)}${evF('c_civil', 'Estado civil', c.civil, 3, { sel: EV_CIVIL })}${evF('c_prof', 'Profissão', c.prof, o.busca ? 3 : 5)}
   ${evF('c_father', 'Nome do pai', c.father, 6)}${evF('c_mother', 'Nome da mãe', c.mother, 6)}</div>
   <small class="muted" id="evCepSt"></small>
   <fieldset class="avbox"><legend>Dados da C.N.H.</legend><div class="g12">
   ${evF('c_cnh', 'Registro', c.cnh, 5)}${evF('c_cnhcat', 'Categoria', c.cnhcat, 3, { attrs: 'maxlength="3" style="text-transform:uppercase"' })}${evF('c_cnhval', 'Validade', c.cnhval, 4, { type: 'date' })}</div></fieldset>
   <fieldset class="avbox"><legend>Observações</legend><div class="g12">${evF('c_obs', '', c.obs, 12, { area: true })}</div></fieldset>`;
}
function cliParaForm(rec) { return rec ? { ...rec, phone: rec.tel || '', cell: rec.phone || '' } : {}; }
// grava os campos c_* no cliente (novo ou existente) e devolve o registro
function cliGravar(v, rec) {
  const r = rec || { id: uid(), docs: {}, created: Date.now() };
  const t = k => String(v['c_' + k] || '').trim();
  Object.assign(r, { name: t('name'), doc: validDoc(t('doc')) ? fmtDoc(t('doc')) : t('doc'), rg: t('rg'), birth: t('birth'), phone: t('cell') || t('phone'), tel: t('cell') ? t('phone') : '', email: t('email'), cep: t('cep'), address: t('address'), number: t('number'), complement: t('complement'), district: t('district'), city: t('city'), civil: t('civil') });
  CLI_EXTRA.forEach(k => { r[k] = t(k); }); r.cnhcat = (r.cnhcat || '').toUpperCase();
  if (!rec) data.clients.push(r);
  return r;
}
window.clientModal = function (id) {
  const rec = id ? data.clients.find(x => x.id === id) : null;
  // no cadastro, "phone" é o celular/WhatsApp e "tel" o telefone fixo
  const c = cliParaForm(rec);
  const docsHTML = CLIENT_DOCS.map((n, i) => `<div class="pendrow"><span class="grow"><b>${n}</b><br><small>${rec?.docs?.[n] ? fileLink(rec.docs[n]) : 'Não anexado'}</small></span>${rec?.docs?.[n] ? tag('Anexado', 'ok') : ''}<label class="attach">${rec?.docs?.[n] ? 'Substituir' : '📎 Anexar'}<input type="file" name="cdoc${i}" hidden accept=".pdf,image/*" onchange="this.closest('.pendrow').querySelector('small').textContent='Selecionado: '+(this.files[0]?.name||'')"></label></div>`).join('');
  const body = `<h3 style="margin-top:0">Dados do cliente</h3>${cliCampos(c)}
   <h3>Documentos</h3><p class="muted" style="margin-top:0">PDF ou imagem, até 50 MB cada.</p>${docsHTML}`;
  const d = modal(rec ? 'Cliente • ' + esc(rec.name) : 'Novo cliente', body, (v, form) => {
    if (!(v.c_name || '').trim()) { alert('Informe o nome do cliente.'); return false; }
    if ((v.c_doc || '').trim() && !validDoc(v.c_doc) && !confirm('CPF/CNPJ inválido. Salvar mesmo assim?')) return false;
    const dup = (v.c_doc || '').trim() ? clientByDoc(v.c_doc) : null;
    if (dup && (!rec || dup.id !== rec.id)) { alert(`Já existe um cliente com este CPF/CNPJ: ${dup.name}.`); return false; }
    const r = cliGravar(v, rec);
    const files = CLIENT_DOCS.map((n, i) => [n, form['cdoc' + i].files[0]]).filter(x => x[1]);
    if (files.length) Promise.all(files.map(([n, f]) => storeFile(f).then(ref => { r.docs[n] = ref; }))).then(() => { save(); bgRender(); toast(`${files.length} documento(s) anexado(s).`); }).catch(e => alert(e.message));
    toast(rec ? 'Cliente atualizado.' : 'Cliente cadastrado.');
  }, { wide: true });
  d.classList.add('aval');
  const f = d.querySelector('form'); f.noValidate = true;
  setTimeout(() => f.c_name.focus(), 30);
};
