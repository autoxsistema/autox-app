/* ===== 4.7.3: placa no padrão Mercosul em todas as telas =====
   Toda placa que aparece como texto (listas, fichas, tabelas, janelas) vira um selo com a faixa azul "BRASIL".
   Campos de digitação, listas de escolha e documentos impressos não mudam. */
(function () {
  const RX = /\b([A-Z]{3})-?([0-9][A-Z0-9][0-9]{2})\b/g;
  const PULA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CODE', 'PRE', 'TITLE', 'SVG']);
  const st = document.createElement('style');
  st.textContent = `.placa-ms{display:inline-flex;flex-direction:column;vertical-align:middle;border:1.5px solid #1f2937;border-radius:4px;background:#fff;color:#111827;overflow:hidden;line-height:1;text-align:center;min-width:5.4em;box-shadow:0 1px 2px rgba(15,23,42,.18);margin:1px 2px;white-space:nowrap}
.placa-ms i{display:block;background:#1d4ed8;color:#fff;font:700 .48em/1.3 Arial,Helvetica,sans-serif;letter-spacing:.18em;font-style:normal;padding:1px 0 0}
.placa-ms b{display:block;font:800 .86em/1.15 "Segoe UI",Arial,sans-serif;letter-spacing:.08em;padding:1px 6px 2px;color:#111827}
small .placa-ms,.muted .placa-ms{font-size:1.08em}
.carlink{border-bottom:0!important;text-decoration:none!important}`;
  document.head.appendChild(st);
  const selo = (a, b) => `<span class="placa-ms" title="Placa ${a}${b}"><i>BRASIL</i><b>${a}${b}</b></span>`;
  function trocar(raiz) {
    if (!raiz) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode(n) {
      if (!n.nodeValue || n.nodeValue.length < 7 || !/[A-Z]{3}-?\d[A-Z0-9]\d{2}/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
      for (let e = n.parentElement; e && e !== raiz; e = e.parentElement) { if (PULA.has(e.tagName) || e.classList.contains('placa-ms') || e.classList.contains('plate') ||   /* placa já desenhada (envelopes do Arquivo) */ e.isContentEditable || e.closest('[data-sem-placa]')) return NodeFilter.FILTER_REJECT; }
      return PULA.has(n.parentElement?.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    } });
    const L = []; let n; while ((n = w.nextNode())) L.push(n);
    for (const t of L) {
      RX.lastIndex = 0; const txt = t.nodeValue; if (!RX.test(txt)) continue; RX.lastIndex = 0;
      const span = document.createElement('span');
      span.innerHTML = txt.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(RX, (m, a, b) => selo(a, b));
      t.replaceWith(...span.childNodes);
    }
  }
  window.placasMercosul = trocar;
  let pend = false;
  const rodar = () => { pend = false; trocar(document.getElementById('content')); trocar(document.getElementById('dlg')); };
  new MutationObserver(ms => { if (pend) return; if (ms.every(m => [...m.addedNodes].every(x => x.nodeType === 1 && x.classList?.contains('placa-ms')))) return; pend = true; requestAnimationFrame(rodar); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
})();
