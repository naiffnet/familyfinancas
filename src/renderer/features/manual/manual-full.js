/**
 * src/renderer/features/manual/manual-full.js
 * Manual completo: cada função com para que serve, onde fica, a ideia, o que a família ganha,
 * como usar e um exemplo. Os textos ficam em manual-content.js.
 */
function _manualItemHtml(item) {
  const img = item.img === undefined ? item.id : item.img;
  const facts = [['🎯 Para que serve', item.para], ['📍 Onde fica', item.onde], ['💡 A ideia', item.ideia], ['💚 O que a família ganha', item.ganho]];
  return `
    <details class="mn-item" id="manual-${item.id}">
      <summary>${H(item.title)}</summary>
      <div class="mn-body ${img ? '' : 'no-img'}">
        <div class="mn-text">
          <dl>${facts.map(([label, text]) => `<div><dt>${label}</dt><dd>${H(text)}</dd></div>`).join('')}</dl>
          <h4>Como usar</h4>
          <ol>${item.como.map(step => `<li>${H(step)}</li>`).join('')}</ol>
          ${item.exemplo ? `<p class="mn-example"><strong>Exemplo:</strong> ${H(item.exemplo)}</p>` : ''}
          ${item.atencao ? `<p class="mn-example is-warn"><strong>Bom saber:</strong> ${H(item.atencao)}</p>` : ''}
        </div>
        ${img ? `<figure><img src="assets/manual/${img}.webp" alt="Exemplo da tela: ${H(item.title)}" loading="lazy"><figcaption>Exemplo com uma família inventada</figcaption></figure>` : ''}
      </div>
    </details>`;
}

async function renderManualFull() {
  const page = document.getElementById('page-manual');
  if (!page) return;

  page.innerHTML = `
    <div class="page-header">
      <div>
        <button type="button" class="hs-back" id="btn-manual-back">← Voltar para a ajuda rápida</button>
        <h2 class="page-title">Manual completo</h2>
        <p class="page-subtitle">Para que serve cada função, onde fica e o que a sua família ganha com ela.</p>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="btn-print-manual">🖨️ Imprimir ou salvar em PDF</button>
    </div>
    <div class="hs-search">
      <span aria-hidden="true">🔍</span>
      <input type="search" id="manual-search" placeholder="Procurar uma função (ex: fatura, passeio, cofrinho)" aria-label="Procurar no manual" autocomplete="off">
    </div>
    <nav class="hs-chips" aria-label="Capítulos">
      ${MANUAL_CHAPTERS.map(c => `<button type="button" class="hs-chip" data-manual-jump="${c.id}"><span aria-hidden="true">${c.icon}</span> ${H(c.title)}</button>`).join('')}
    </nav>
    ${MANUAL_CHAPTERS.map(c => `
      <section class="hs-section hs-group" id="manual-chapter-${c.id}">
        <h3 class="hs-title"><span aria-hidden="true">${c.icon}</span> ${H(c.title)}</h3>
        <div class="hs-faq">${c.items.map(_manualItemHtml).join('')}</div>
      </section>`).join('')}
    <div class="hs-none" id="manual-none" hidden>Não achamos nada com essas palavras. Tente outra palavra.</div>`;

  const items = [...page.querySelectorAll('.mn-item')];
  const texts = items.map(el => _helpNormalize(el.textContent));
  page.querySelector('#manual-search').oninput = (e) => {
    const words = _helpNormalize(e.target.value).split(/\s+/).filter(w => w.length > 1);
    let shown = 0;
    items.forEach((el, i) => {
      el.hidden = !words.every(w => texts[i].includes(w));
      if (!el.hidden) shown++;
      el.open = words.length > 0 && !el.hidden && shown === 1;
    });
    page.querySelectorAll('.hs-group').forEach(g => { g.hidden = !g.querySelector('.mn-item:not([hidden])'); });
    page.querySelector('.hs-chips').hidden = words.length > 0;
    page.querySelector('#manual-none').hidden = shown > 0;
  };
  page.querySelectorAll('[data-manual-jump]').forEach(btn => {
    btn.onclick = () => page.querySelector(`#manual-chapter-${btn.dataset.manualJump}`).scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  page.querySelector('#btn-manual-back').onclick = () => renderManual();
  page.querySelector('#btn-print-manual').onclick = async () => {
    // No papel tudo aparece aberto, com as imagens já carregadas
    items.forEach(el => { el.open = true; });
    await Promise.all([...page.querySelectorAll('.mn-item img')].map(img => { img.loading = 'eager'; return img.decode().catch(() => {}); }));
    window.print();
  };
  page.scrollIntoView();
}
