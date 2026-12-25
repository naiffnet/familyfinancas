/**
 * src/renderer/features/settings/settings-appearance.js
 * Aba "Aparência": modo discreto (valores embaçados) e tema claro/escuro.
 */
function renderSettingsAppearanceTab(bodyEl) {
  const isPrivacyOn = localStorage.getItem('ff_privacy_blur') === '1';
  const currentTheme = localStorage.getItem('financas_theme') || 'dark-emerald';

  // Os temas de alto contraste não têm cartão próprio: contam como o claro ou o escuro.
  const themeCard = ({ value, highContrast, mock, title, desc }) => {
    const active = currentTheme === value || currentTheme === highContrast;
    return `
      <div class="theme-card-option settings-theme-card ${active ? 'active' : ''}" data-theme-val="${value}">
        <div class="theme-mini-mockup ${mock}">
          <div class="mock-sidebar"></div>
          <div class="mock-body">
            <div class="mock-hero"></div>
            <div class="mock-row"><span></span><span></span></div>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-weight:800; font-size:14px; color:var(--text-primary)">${title}</div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px">${desc}</div>
          </div>
          ${active ? '<span class="badge badge-green">Ativo</span>' : ''}
        </div>
      </div>`;
  };

  bodyEl.innerHTML = `
    <div class="settings-tab-header">
      <div>
        <h3>Aparência</h3>
        <p>Cores do app e como esconder os valores quando estiver na rua.</p>
      </div>
    </div>

    <div class="settings-section-card" style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
      <div>
        <div style="font-size:14px;font-weight:800;color:var(--text-primary);display:flex;align-items:center;gap:8px;">
          <span>👁️</span> Esconder valores (modo discreto)
        </div>
        <div style="font-size:12.5px;color:var(--text-muted);margin-top:3px;line-height:1.45;">
          Deixa os valores em R$ embaçados. Bom para abrir o app perto de outras pessoas.
        </div>
      </div>
      <label class="switch-toggle">
        <input type="checkbox" id="settings-privacy-toggle" aria-label="Esconder valores" ${isPrivacyOn ? 'checked' : ''}>
        <span class="switch-slider"></span>
      </label>
    </div>

    <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:18px 0 10px;">
      Cores do app
    </div>
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap:14px" id="settings-theme-container">
      ${themeCard({ value: 'dark-emerald', highContrast: 'high-contrast-dark', mock: 'mock-dark', title: '🌙 Escuro', desc: 'Cansa menos a vista à noite.' })}
      ${themeCard({ value: 'light', highContrast: 'high-contrast-light', mock: 'mock-light', title: '☀️ Claro', desc: 'Mais fácil de ler no sol e de dia.' })}
    </div>
  `;

  const privToggle = document.getElementById('settings-privacy-toggle');
  privToggle.onchange = () => {
    togglePrivacyMode();
    toast(privToggle.checked ? '🙈 Valores escondidos.' : '👁️ Valores aparecendo de novo.');
  };

  bodyEl.querySelectorAll('.theme-card-option').forEach(card => {
    card.onclick = () => {
      setAppTheme(card.dataset.themeVal);
      openSettingsModal('appearance');
      if (State.currentPage === 'dashboard') renderDashboard();
    };
  });
}
