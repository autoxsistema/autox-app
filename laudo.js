/* ================= Análise automática do laudo de vistoria =================
   Lê o laudo (PDF com texto, PDF escaneado ou foto) no próprio computador e sugere o resultado de cada item:
   OK, Atenção ou Reprovado. O texto do PDF é lido direto; laudos escaneados e fotos passam por OCR (português).
   A sugestão é marcada no formulário para conferência antes de salvar. */
const LAUDO_ITENS = {
  'Pintura e lataria': ['pintura', 'lataria', 'carroceria', 'funilaria', 'monobloco', 'estrutura'],
  'Para-choques': ['para-choque', 'para choque', 'parachoque', 'para-choques'],
  'Vidros e retrovisores': ['vidro', 'vidros', 'para-brisa', 'parabrisa', 'para brisa', 'retrovisor', 'retrovisores', 'vigia'],
  'Pneus': ['pneu', 'pneus', 'estepe', 'rodas'],
  'Faróis e lanternas': ['farol', 'farois', 'lanterna', 'lanternas', 'iluminacao', 'sinalizacao'],
  'Motor': ['motor', 'motorizacao'],
  'Câmbio': ['cambio', 'transmissao', 'embreagem'],
  'Freios': ['freio', 'freios', 'pastilha', 'pastilhas'],
  'Suspensão': ['suspensao', 'amortecedor', 'amortecedores'],
  'Ar-condicionado': ['ar condicionado', 'ar-condicionado', 'climatizador', 'climatizacao'],
  'Bancos e forração': ['banco', 'bancos', 'forracao', 'estofamento', 'estofado', 'tapecaria'],
  'Painel e multimídia': ['painel', 'multimidia', 'instrumentos'],
  'Cintos de segurança': ['cinto', 'cintos'],
  'Chassi e motor conferidos': ['chassi', 'numero do motor', 'n do motor', 'n. do motor', 'numeracao do motor', 'vin', 'agregados', 'gravacao', 'gravacoes', 'etiqueta'],
  'Débitos e multas consultados': ['debito', 'debitos', 'multa', 'multas', 'restricao', 'restricoes', 'gravame', 'ipva', 'licenciamento', 'renajud'],
  'Manual e chave reserva': ['manual', 'chave reserva', 'chave', 'chaves']
};
// Frases que indicam "sem problema" e são retiradas antes de procurar problemas (ex.: "sem avarias")
const L_NEG = /\b(sem|nenhum|nenhuma|livre de|isento de|ausencia de|nao (ha|possui|apresenta|apresentou|constam?|foi encontrad[oa]s?|foram encontrad[oa]s|identificad[oa]s?))\s+(?!funcion|condic|uso\b|chave|manual|estepe|documento|nota\b)(\w+)(\s+(de|do|da|na|no|nos|nas|em)\s+\w+)?/g;
const L_OK = /\b(ok|aprovad[oa]s?|conforme|bom|boa|bons|boas|otimo|otima|integr[oa]s?|original|originais|funcionando|normal|normais|em ordem|presentes?|regularizado|em dia|nada consta|nao consta|sem (avarias?|danos?|apontamentos?|restricao|restricoes|debitos?|multas?|irregularidades?|divergencias?|vazamentos?|ruidos?|defeitos?)|satisfatori[oa])\b/;
const L_REP = /\b(reprovad[oa]s?|nao conforme|irregular|irregularidades?|adulterad[oa]s?|adulteracao|remarcad[oa]s?|remarcacao|divergen\w*|sinistr\w*|leilao|comprometid[oa]s?|longarina|furto|roubo|inoperante|nao funciona|recuperado de|perda total|indicio de)\b/;
const L_ATT = /\b(atencao|apontamentos?|ressalvas?|observac\w*|desgast\w*|riscos?|riscad[oa]s?|amassad[oa]s?|amassados?|repintur\w*|retoques?|massa|reparos?|reparad[oa]s?|substituid[oa]s?|substituicao|meia vida|recomenda\w*|verificar|folgas?|ruidos?|barulhos?|oxidac\w*|ferrugem|trincad[oa]s?|trincas?|arranhad[oa]s?|arranhoes|avarias?|avariad[oa]s?|vazamentos?|quebrad[oa]s?|danificad[oa]s?|defeitos?|defeituos[oa]s?|pendente|pendencias?|ausente|faltante|nao possui|vencid[oa]s?|gasto|gastos|irregular)\b/;

function statusLinha(s) {
  if (!s) return null;
  const okFrase = L_OK.test(s);
  const resto = s.replace(L_NEG, ' ');
  if (L_REP.test(resto)) return 'reprovado';
  if (L_ATT.test(resto)) return 'atencao';
  if (okFrase || resto !== s) return 'ok';
  return null;
}
const PIOR = { ok: 0, atencao: 1, reprovado: 2 };
const ROT = { ok: 'OK', atencao: 'Atenção', reprovado: 'Reprovado' };

function analisarTextoLaudo(texto) {
  const linhas = String(texto || '').split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const N = linhas.map(l => norm(l).replace(/[^\w\s.,:/%-]/g, ' ').replace(/\s+/g, ' '));
  // Parecer geral do laudo
  let veredito = null, linhaVeredito = '';
  const verd = s => /reprovad/.test(s) ? 'reprovado' : /aprovad[oa]\s+com|com\s+(apontamento|ressalva|restricao|observac)/.test(s) ? 'atencao' : /\baprovad/.test(s) ? 'ok' : null;
  for (const passo of [1, 2]) {
    for (let i = 0; i < N.length && !veredito; i++) {
      const s = N[i];
      if (/aprovad/.test(s) && /reprovad/.test(s)) continue; // legenda "A - aprovado / R - reprovado"
      const ctx = /(parecer|resultado|conclus|situacao final|situacao do veiculo|status|avaliacao final|veiculo (esta |foi )?(aprovad|reprovad))/.test(s);
      if (passo === 1 && ctx) { const prox = N[i + 1] || '', v = verd(s) || (s.length < 60 && !(/aprovad/.test(prox) && /reprovad/.test(prox)) ? verd(prox) : null); if (v) { veredito = v; linhaVeredito = linhas[i] + (verd(s) ? '' : ' ' + (linhas[i + 1] || '')); } }
      if (passo === 2 && s.length <= 45) { const v = verd(s); if (v) { veredito = v; linhaVeredito = linhas[i]; } }
    }
  }
  // Itens do checklist
  const itens = {};
  for (const [item, chaves] of Object.entries(LAUDO_ITENS)) {
    let melhor = null;
    N.forEach((s, i) => {
      if (/aprovad/.test(s) && /reprovad/.test(s)) return;
      const tem = chaves.some(k => new RegExp('(^|[^a-z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(s));
      if (!tem) return;
      if (item === 'Motor' && /(numero|n\.?|numeracao|gravacao) (do )?motor/.test(s)) return;
      if (item === 'Bancos e forração' && /(gravame|financ|alienac|banco (do brasil|itau|bradesco|santander|pan|bv|safra))/.test(s)) return;
      if (item === 'Manual e chave reserva' && /chave (de roda|pix)/.test(s)) return;
      let st = statusLinha(s), trecho = linhas[i];
      if (!st && N[i + 1] && N[i + 1].length <= 50) { st = statusLinha(N[i + 1]); if (st) trecho += ' ' + linhas[i + 1]; }
      if (!st) return;
      if (!melhor || PIOR[st] > PIOR[melhor.status]) melhor = { status: st, trecho: trecho.slice(0, 160) };
    });
    if (melhor) itens[item] = melhor;
  }
  return { veredito, linhaVeredito: linhaVeredito.slice(0, 160), itens, caracteres: texto.length };
}

/* ---------- leitura do arquivo ---------- */
let _pdfjs = null;
async function carregarPdfjs() {
  if (_pdfjs) return _pdfjs;
  _pdfjs = await import('./vendor/pdf.min.mjs');
  _pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', location.href).href;
  return _pdfjs;
}
async function textoDoLaudo(file, progresso = () => {}) {
  const ehPdf = /pdf$/i.test(file.type) || /\.pdf$/i.test(file.name);
  if (!ehPdf) {
    if (!/^image\//.test(file.type) && !/\.(png|jpe?g|bmp|webp|tiff?)$/i.test(file.name)) throw new Error('Envie o laudo em PDF ou imagem (JPG/PNG).');
    progresso('Lendo a imagem do laudo (OCR)…');
    const bmp = await createImageBitmap(file), esc2 = bmp.width < 1600 ? 2 : 1;
    const cv = document.createElement('canvas'); cv.width = bmp.width * esc2; cv.height = bmp.height * esc2;
    const cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    const o = await ocrCanvas(cv, progresso, 'a imagem');
    if (!o.original && !o.tratado) throw new Error('Não foi possível ler a imagem.');
    return { texto: o.original + '\n' + o.tratado, original: o.original, tratado: o.tratado, etiquetaCor: o.cor, origem: 'imagem (OCR)' };
  }
  progresso('Lendo o PDF…');
  const pdfjs = await carregarPdfjs();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  const paginas = Math.min(doc.numPages, 12); let texto = '';
  for (let p = 1; p <= paginas; p++) {
    const tc = await (await doc.getPage(p)).getTextContent();
    const linhas = new Map();
    for (const it of tc.items) { if (!it.str) continue; const y = Math.round(it.transform[5] / 3) * 3; if (!linhas.has(y)) linhas.set(y, []); linhas.get(y).push({ x: it.transform[4], s: it.str }); }
    texto += [...linhas.entries()].sort((a, b) => b[0] - a[0]).map(([, it]) => it.sort((a, b) => a.x - b.x).map(i => i.s).join(' ')).join('\n') + '\n';
  }
  if (texto.replace(/\s/g, '').length >= 80 * paginas) return { texto, original: texto, tratado: '', origem: 'texto do PDF' };
  // PDF escaneado: transforma as páginas em imagem e faz OCR
  let orig = '', trat = '', cor = null;
  for (let p = 1; p <= Math.min(paginas, 5); p++) {
    const page = await doc.getPage(p), vp = page.getViewport({ scale: 2.2 });
    const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
    await page.render({ canvasContext: cx, viewport: vp }).promise;
    const o = await ocrCanvas(cv, progresso, `a página ${p} de ${Math.min(paginas, 5)}`);
    orig += o.original + '\n'; trat += o.tratado + '\n'; cor = cor || o.cor;
  }
  return { texto: texto + '\n' + orig + '\n' + trat, original: texto + '\n' + orig, tratado: trat, etiquetaCor: cor, origem: 'PDF escaneado (OCR)' };
}

// Duas leituras: a imagem original (pega a etiqueta vermelha, com letra branca) e uma versão em preto e branco
// que apaga os fundos coloridos (pega a etiqueta amarela, os títulos em faixa e as linhas cinza da tabela).
async function ocrCanvas(cv, progresso, nome) {
  const cx = cv.getContext('2d'), img = cx.getImageData(0, 0, cv.width, cv.height), d = img.data, n = d.length / 4;
  let red = 0, yel = 0, grn = 0;
  const pb = new ImageData(cv.width, cv.height), q = pb.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b);
    if (r > 170 && g < 120 && b < 120) red++; else if (r > 200 && g > 190 && b < 130) yel++; else if (g > 140 && r < 140 && b < 150 && g - r > 40 && g - b > 20) grn++;
    const v = mx < 120 ? 0 : 255; q[i] = q[i + 1] = q[i + 2] = v; q[i + 3] = 255;
  }
  const pct = x => x / n * 100;
  const cor = pct(red) > 0.5 ? 'Reprovado' : pct(yel) > 0.5 ? 'Aprovado com apontamentos' : pct(grn) > 0.5 ? 'Aprovado' : null;
  const ler = async (canvas) => { const blob = await new Promise(r => canvas.toBlob(r, 'image/png')); const r = await window.api.ocrImagem(new Uint8Array(await blob.arrayBuffer())); return r.ok ? r.texto : ''; };
  progresso(`Lendo ${nome} (OCR 1/2)…`);
  const original = await ler(cv);
  const cv2 = document.createElement('canvas'); cv2.width = cv.width; cv2.height = cv.height; cv2.getContext('2d').putImageData(pb, 0, 0);
  progresso(`Lendo ${nome} (OCR 2/2)…`);
  const tratado = await ler(cv2);
  return { original, tratado, cor };
}

/* ---------- laudo de Vistoria de Identificação Veicular (DETRAN) ---------- */
const ROT_RES = { ok: 'Aprovado', atencao: 'Aprovado com apontamentos', reprovado: 'Reprovado' };
const RES_ST = { 'Aprovado': 'ok', 'Aprovado com apontamentos': 'atencao', 'Reprovado': 'reprovado' };
const COND_INI = /\s(Apresenta|Com\s|Sem\s|Amassad|Danificad|Quebrad|Ausen|Ileg|Diverg|N[ãa]o\s|Remarcad|Adulterad|Irregular|Fora\sd|Oxidad|Corro|Solt|Trincad|Rasgad|Inoperante|Queimad|Inexist|Avariad|Desgastad|Faltand|Em\sdesacordo|Incompat|Rompid|Violad|Recortad|Rebitad|Suprimid|Reparad)/i;
function linhasDe(t) { return String(t || '').split(/\r?\n/).map(l => l.replace(/[|“”"]/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean); }
const nrm = l => norm(l).replace(/[^a-z0-9/:.\- ]/g, ' ').replace(/\s+/g, ' ').trim();
function etiquetaDoTexto(t) {
  const L = linhasDe(t).map(nrm), J = L.join(' ');
  if (/aprovad[oa] com( \S{1,2}){0,4} apontamento/.test(J)) return 'Aprovado com apontamentos';
  if (L.some(l => /^(laudo |veiculo )?reprovad[oa]$/.test(l.replace(/[^a-z ]/g, '').trim()))) return 'Reprovado';
  if (L.some(l => /motivo da r.?prova\s*:?[\s-]*[a-z].{6,}/.test(l))) return 'Reprovado';
  if (L.some(l => /^(laudo |veiculo )?aprovad[oa]$/.test(l.replace(/[^a-z ]/g, '').trim()))) return 'Aprovado';
  return null;
}
const pareceTexto = l => { const letras = (l.match(/[A-Za-zÀ-ú]/g) || []).length; return l.length >= 12 && letras / l.length > 0.6 && /[A-Za-zÀ-ú]{4,}/.test(l); };
const PARADA = /motivo da r.?prova|itens (reprovad|com apont)|departamento estadual|pagina \d|finalidade|laudo n|nome do vistoriador|municipio:|item observado/;
function extrairDetran(original, tratado) {
  const out = { etiqueta: etiquetaDoTexto(original + '\n' + tratado), numero: '', validade: '', finalidade: '', obs: '', motivo: '', itens: [] };
  const fontes = [linhasDe(original), linhasDe(tratado)];
  for (const L of fontes) {
    for (const l of L) {
      const n = nrm(l);
      if (!out.numero && /laudo\s*n/.test(n)) { const m = l.toUpperCase().replace(/\s/g, '').match(/([A-Z]{1,4}[O0-9]{8,11}-\d{2}\/\d{4})/); if (m) out.numero = m[1].replace(/^S+P/, 'SP').replace(/^SPO/, 'SP0'); }
      if (!out.validade) { const m = n.match(/validade do laudo\W*(\d{2}\/\d{2}\/\d{4})/); if (m) out.validade = m[1]; }
      if (!out.finalidade && /^finalidade/.test(n)) out.finalidade = l.replace(/^.*?finalidade\W*/i, '').trim();
      if (!out.motivo) { const m = l.match(/MOTIVO DA R.?PROVA\s*:?\s*[—–-]?\s*(.+)/i); if (m && m[1].trim().length > 3) out.motivo = m[1].trim(); }
    }
    if (!out.obs) {
      const i = L.findIndex(l => { const n = nrm(l); return n.length < 140 && /(observac|rvacoes|vacoes|bservac)/.test(n.replace(/\s/g, '')) && !/motivo/.test(n); });
      if (i >= 0) {
        const txt = [];
        for (let k = i + 1; k < L.length && txt.length < 6; k++) {
          const n = nrm(L[k]); if (PARADA.test(n)) break;
          if (/res\.? ?contran|itens obrigat|resultado da vistoria/.test(n) || !pareceTexto(L[k])) continue;
          txt.push(L[k].replace(/^[.\-—\s]+/, ''));
        }
        out.obs = txt.join(' ').trim();
      }
    }
  }
  // Tabela "Nº | Item Observado | Condição" (usa a leitura que trouxe mais linhas)
  const tabela = L => {
    const ini = L.findIndex(l => /item observado|observado condi/.test(nrm(l))); if (ini < 0) return [];
    const it = []; let grupo = '';
    for (let k = ini + 1; k < L.length; k++) {
      const n = nrm(L[k]); if (/departamento estadual|pagina \d|observac|motivo da|itens (reprovad|com apont)|nome do vistoriador|assinatura/.test(n)) break;
      const m = L[k].match(/^\W*(\d{1,3})?\s*(.+)$/); if (!m) continue;
      let corpo = m[2].trim(); if (corpo.length < 3 || !/[A-Za-zÀ-ú]{3,}/.test(corpo)) continue;
      const c = corpo.match(COND_INI);
      if (!c && corpo.split(' ').length <= 3) { grupo = corpo.replace(/[^\wÀ-ú /-]/g, '').trim(); continue; }
      const item = c ? corpo.slice(0, c.index).trim() : corpo, cond = c ? corpo.slice(c.index).trim() : '';
      it.push({ grupo, item, condicao: cond });
    }
    return it;
  };
  const t1 = tabela(fontes[0]), t2 = tabela(fontes[1]);
  out.itens = t2.length > t1.length || (t2.length === t1.length && t2.some(x => x.grupo) && !t1.some(x => x.grupo)) ? t2 : t1;
  if (out.itens.length && !out.itens.some(x => x.grupo)) {
    // linha de grupo ("2 Motor", "3 Placa") costuma sair só na leitura em preto e branco
    const GR = /^[^A-Za-zÀ-ú]{0,4}(Motor|Chassi|Placa|Vidros?|Etiquetas?|C[âa]mbio|Carroceria|Lacre|Identifica[çc][ãa]o|Equipamentos?|Ilumina[çc][ãa]o|Pneus?|Sinaliza[çc][ãa]o|Cintos?|Freios?|Dire[çc][ãa]o|Suspens[ãa]o|Escapamento|Para-?choques?|Retrovisor(es)?|Far[óo]is|Lanternas?|Tac[óo]grafo|Ve[íi]culo)\s*$/i;
    const gs = [...new Set([...fontes[1], ...fontes[0]].map(l => (l.match(GR) || [])[1]).filter(Boolean).map(g => g[0].toUpperCase() + g.slice(1).toLowerCase()))];
    if (gs.length === 1) out.itens.forEach(x => { x.grupo = gs[0]; });
  }
  return out;
}
// Texto para o campo Observações da vistoria (apenas quando há apontamento ou reprova)
function observacoesLaudo(a) {
  const d = a.detran || {}, res = a.resultado;
  if (!res || res === 'Aprovado') return '';
  const p = [];
  p.push(`Laudo${d.numero ? ' nº ' + d.numero : ''}${d.validade ? ' (validade ' + d.validade + ')' : ''}: ${res.toUpperCase()}.`);
  if (d.motivo) p.push('Motivo da reprova: ' + d.motivo.replace(/\.?$/, '.'));
  if (d.obs) p.push('Observações do laudo: ' + d.obs.replace(/\.?$/, '.'));
  if (d.itens?.length) p.push('Itens observados: ' + d.itens.map(x => `${x.grupo ? x.grupo + ' - ' : ''}${x.item}${x.condicao ? ': ' + x.condicao.replace(/\.$/, '') : ''}`).join('; ') + '.');
  else { const prob = Object.entries(a.itens).filter(([, v]) => v.status !== 'ok'); if (prob.length) p.push(prob.map(([k, v]) => `${k}: ${ROT[v.status]} (${v.trecho.slice(0, 80)})`).join('; ') + '.'); }
  return p.join('\n');
}
// Itens do laudo do DETRAN refletidos no checklist da loja
function itensDetranNoChecklist(a) {
  const d = a.detran; if (!d?.itens?.length || !a.resultado || a.resultado === 'Aprovado') return;
  const st = a.resultado === 'Reprovado' ? 'reprovado' : 'atencao';
  for (const x of d.itens) {
    const t = norm(`${x.grupo} ${x.item}`);
    let alvo = null;
    if (/motor|chassi|numera|gravac|vin\b|etiqueta/.test(t)) alvo = 'Chassi e motor conferidos';
    else for (const [item, chaves] of Object.entries(LAUDO_ITENS)) if (chaves.some(k => t.includes(norm(k)))) { alvo = item; break; }
    if (alvo && CHECK_ITEMS.includes(alvo) && (!a.itens[alvo] || PIOR[st] > PIOR[a.itens[alvo].status])) a.itens[alvo] = { status: st, trecho: `${x.grupo ? x.grupo + ' - ' : ''}${x.item}${x.condicao ? ': ' + x.condicao : ''}`.slice(0, 160) };
  }
}
// Análise completa: texto + etiqueta do DETRAN + cor da etiqueta
function analisarLaudoCompleto(t) {
  const a = analisarTextoLaudo(t.texto);
  a.detran = extrairDetran(t.original ?? t.texto, t.tratado || '');
  a.resultado = a.detran.etiqueta || t.etiquetaCor || (a.veredito ? ROT_RES[a.veredito] : null);
  a.fonteResultado = a.detran.etiqueta ? 'etiqueta do laudo' : t.etiquetaCor ? 'cor da etiqueta do laudo' : a.veredito ? 'texto do laudo' : '';
  if (a.resultado) { a.veredito = RES_ST[a.resultado]; if (a.detran.etiqueta || t.etiquetaCor) a.linhaVeredito = a.resultado.toUpperCase(); }
  itensDetranNoChecklist(a);
  return a;
}

/* ---------- resumo visual ---------- */
function resumoLaudoHTML(a, origem, nomeArquivo, aplicadoNoFormulario) {
  const itens = Object.entries(a.itens), nao = CHECK_ITEMS.filter(i => !a.itens[i]);
  const tg = s => tag(ROT[s], s === 'ok' ? 'ok' : s === 'atencao' ? 'warn' : 'bad');
  const avisos = [];
  if (!itens.length && !a.veredito) avisos.push('Não encontrei resultados no laudo. Confira se o arquivo é o laudo de vistoria e se está legível. Marque os itens manualmente.');
  if (a.veredito === 'reprovado' && !itens.some(([, v]) => v.status === 'reprovado')) avisos.push('O parecer do laudo é REPROVADO, mas não identifiquei qual item. Confira o laudo e marque o item reprovado.');
  if (a.veredito === 'atencao' && !itens.some(([, v]) => v.status !== 'ok')) avisos.push('O laudo foi aprovado com apontamentos, mas não identifiquei quais. Confira o laudo.');
  return `<div class="laudobox"><div class="row"><b>🔎 Análise automática do laudo</b><small>${esc(nomeArquivo || '')} • ${esc(origem)}</small></div>
  <p style="margin:8px 0">Resultado do laudo: ${a.resultado ? tag(a.resultado, RES_ST[a.resultado] === 'ok' ? 'ok' : RES_ST[a.resultado] === 'atencao' ? 'warn' : 'bad') + ` <small class="muted">(${esc(a.fonteResultado)})</small>` : '<small class="muted">não identificado: escolha o resultado manualmente</small>'}${a.detran?.numero ? ` <small class="muted">• Laudo nº ${esc(a.detran.numero)}${a.detran.validade ? ' • validade ' + esc(a.detran.validade) : ''}</small>` : ''}</p>
  ${a.detran?.motivo ? `<p style="margin:6px 0"><b>Motivo da reprova:</b> ${esc(a.detran.motivo)}</p>` : ''}
  ${a.detran?.itens?.length ? `<p style="margin:6px 0 2px"><b>Itens observados no laudo:</b></p><ul style="margin:0 0 6px 18px;padding:0">${a.detran.itens.map(x => `<li>${x.grupo ? esc(x.grupo) + ' - ' : ''}${esc(x.item)}${x.condicao ? ': <i>' + esc(x.condicao) + '</i>' : ''}</li>`).join('')}</ul>` : ''}
  ${itens.length ? `<div class="scroll"><table class="laudotab"><tbody>${itens.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${tg(v.status)}</td><td><small class="muted">“${esc(v.trecho)}”</small></td></tr>`).join('')}</tbody></table></div>` : ''}
  ${nao.length && itens.length ? `<p class="muted" style="margin:8px 0 0">Não citados no laudo (${nao.length}): ${nao.map(esc).join(', ')}${aplicadoNoFormulario ? ' — mantidos como estavam.' : '.'}</p>` : ''}
  ${avisos.map(x => `<p class="warnbox" style="margin:8px 0 0">⚠ ${esc(x)}</p>`).join('')}
  <p class="muted" style="margin:8px 0 0;font-size:12px">A análise automática pode errar: confira os itens marcados antes de salvar.</p></div>`;
}
function notasLaudo(a) {
  const prob = Object.entries(a.itens).filter(([, v]) => v.status !== 'ok');
  const p = [];
  if (a.veredito) p.push('Laudo: ' + ROT[a.veredito] + '.');
  if (prob.length) p.push(prob.map(([k, v]) => `${k}: ${ROT[v.status]} (${v.trecho.slice(0, 80)})`).join('; ') + '.');
  return p.join(' ');
}

/* ---------- uso na tela de Vistorias (formulário de nova vistoria) ---------- */
async function analisarLaudoForm(inp) {
  const f = inp.form, out = $('laudoOut'), file = inp.files[0];
  f.querySelectorAll('.pills label.auto').forEach(l => l.classList.remove('auto'));
  if (!file) { out.innerHTML = ''; return; }
  out.innerHTML = `<div class="laudobox"><b>🔎 Analisando o laudo…</b> <small id="laudoProg"></small><br><small class="muted">Aguarde terminar antes de salvar: em PDF escaneado a leitura pode levar até um minuto.</small></div>`;
  const bt = f.querySelector('button[type=submit], button:not([type])'), txt = bt?.textContent;
  f.dataset.lendo = '1'; if (bt) { bt.disabled = true; bt.textContent = 'Lendo o laudo…'; }
  const fim = () => { delete f.dataset.lendo; if (bt) { bt.disabled = false; bt.textContent = txt; } };
  try {
    const t = await textoDoLaudo(file, m => { const e = $('laudoProg'); if (e) e.textContent = m; });
    const a = analisarLaudoCompleto(t);
    for (const [item, v] of Object.entries(a.itens)) {
      const radios = f.querySelectorAll(`input[type=radio][name="${CSS.escape(item)}"]`);
      radios.forEach(r => { r.checked = r.value === v.status; if (r.checked) r.closest('label').classList.add('auto'); });
    }
    laudoNoFormulario(f, a);
    out.innerHTML = resumoLaudoHTML(a, t.origem, file.name, true);
    vistScore(); fim();
  } catch (e) { fim(); out.innerHTML = `<div class="laudobox"><p class="warnbox" style="margin:0">⚠ Não foi possível analisar o laudo: ${esc(e.message)}. Marque os itens manualmente; o arquivo será anexado normalmente.</p></div>`; }
}

// Resultado (etiqueta) e observações do laudo no formulário de nova vistoria
function campoObs(f) {
  let el = f._notes; if (!el) return null;
  if (el.tagName !== 'TEXTAREA') { const ta = document.createElement('textarea'); ta.name = '_notes'; ta.rows = 4; ta.value = el.value; ta.style.cssText = 'width:100%;min-height:90px;resize:vertical;font:inherit;margin-top:6px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:inherit'; el.replaceWith(ta); el = ta; }
  return el;
}
function laudoNoFormulario(f, a) {
  let h = f.querySelector('input[name=_laudoRes]'); if (!h) { h = document.createElement('input'); h.type = 'hidden'; h.name = '_laudoRes'; f.appendChild(h); }
  h.value = a.resultado || '';
  let inf = f.querySelector('input[name=_laudoInfo]'); if (!inf) { inf = document.createElement('input'); inf.type = 'hidden'; inf.name = '_laudoInfo'; f.appendChild(inf); }
  inf.value = JSON.stringify({ numero: a.detran?.numero || '', validade: a.detran?.validade || '', finalidade: a.detran?.finalidade || '', motivo: a.detran?.motivo || '', obs: a.detran?.obs || '', itens: a.detran?.itens || [] });
  const obs = observacoesLaudo(a), el = campoObs(f);
  if (el && obs && (!el.value.trim() || el.dataset.auto === '1')) { el.value = obs; el.dataset.auto = '1'; }
  else if (el && !obs && el.dataset.auto === '1') { el.value = ''; }
}

/* ---------- uso ao anexar o laudo em uma vistoria já registrada ---------- */
async function analisarLaudoVistoria(inspId, file) {
  const i = data.inspections.find(x => x.id === inspId); if (!i || !file) return;
  toast('Analisando o laudo…');
  let t, a;
  try { t = await textoDoLaudo(file); a = analisarLaudoCompleto(t); } catch (e) { toast('Laudo anexado. Não foi possível analisá-lo: ' + e.message); return; }
  const muda = Object.entries(a.itens).filter(([k, v]) => i.items[k] !== v.status), obs = observacoesLaudo(a);
  const mudaRes = a.resultado && a.resultado !== i.laudoResultado, mudaObs = obs && !String(i.notes || '').includes(obs.slice(0, 40));
  modal('Resultado da análise do laudo', resumoLaudoHTML(a, t.origem, file.name, false) + (mudaRes ? `<p><b>Resultado da vistoria:</b> ${i.laudoResultado ? tag(i.laudoResultado) + ' → ' : ''}${tag(a.resultado)}</p>` : '') + (mudaObs ? `<p><b>Observações que serão incluídas:</b><br><small style="white-space:pre-line">${esc(obs)}</small></p>` : '') + (muda.length ? `<p>${muda.length} item(ns) da vistoria de ${fdate(i.date)} ficariam diferentes do que foi marcado:</p>${table(['Item', 'Na vistoria', 'No laudo'], muda.map(([k, v]) => [esc(k), i.items[k] ? tag(ROT[i.items[k]]) : '—', tag(ROT[v.status], v.status === 'ok' ? 'ok' : v.status === 'atencao' ? 'warn' : 'bad')]))}` : '<p class="green">✓ O laudo confere com os itens marcados na vistoria.</p>'),
    (muda.length || mudaRes || mudaObs) ? () => { muda.forEach(([k, v]) => i.items[k] = v.status); if (a.resultado) i.laudoResultado = a.resultado; if (a.detran) i.laudoInfo = { numero: a.detran.numero, validade: a.detran.validade, finalidade: a.detran.finalidade, motivo: a.detran.motivo, obs: a.detran.obs, itens: a.detran.itens }; if (mudaObs) i.notes = [i.notes, obs].filter(Boolean).join('\n').slice(0, 2000); toast('Vistoria atualizada com o resultado do laudo.'); setTimeout(() => { if (page === 'Vistorias') render(); else carDetail(i.carId, 'vistoria'); }, 0); } : null,
    { wide: true, ok: 'Atualizar a vistoria com o laudo' });
}


/* ---------- Resultado da vistoria: a etiqueta do laudo (quando houver) manda ---------- */
TAGC.warn.push('Aprovado com apontamentos'); TAGC.bad = TAGC.bad || []; if (!TAGC.bad.includes('Reprovado')) TAGC.bad.push('Reprovado');
const _inspResultBase = window.inspResult;
window.inspResult = i => i.laudoResultado || _inspResultBase(i);
const _saveVistBase = window.saveVist;
window.saveVist = async function (e) {
  if (e.target.dataset.lendo) { e.preventDefault(); alert('Aguarde: o laudo ainda está sendo lido. O resultado e as observações serão preenchidos automaticamente.'); return; }
  const f = e.target, res = f.querySelector('input[name=_laudoRes]')?.value || '', inf = f.querySelector('input[name=_laudoInfo]')?.value || '';
  const antes = data.inspections.length;
  const p = _saveVistBase(e);
  const ins = data.inspections[data.inspections.length - 1];
  if (data.inspections.length > antes && ins) { if (res) ins.laudoResultado = res; if (inf) { try { ins.laudoInfo = JSON.parse(inf); } catch { } } persist(); }
  return p;
};
const _vistScoreBase = window.vistScore;
window.vistScore = function () {
  _vistScoreBase(); const f = $('vist'), el = $('vscore'); if (!f || !el) return;
  const r = f.querySelector('input[name=_laudoRes]')?.value; if (r) el.innerHTML += ` <span style="margin-left:10px">Resultado do laudo: ${tag(r)}</span>`;
};
