/**
 * src/renderer/features/settings/settings-audit.js
 * Aba "Quem mudou o quê": trilha de auditoria da família.
 */
// A primeira ação contida no nome do evento define o selo (ex: 'UPDATE_ACCOUNT')
const AUDIT_ACTIONS = [
  { key: 'CREATE', label: 'CRIOU', rgb: '16,185,129', color: '#34d399' },
  { key: 'UPDATE', label: 'ALTEROU', rgb: '59,130,246', color: '#60a5fa' },
  { key: 'DELETE', label: 'EXCLUIU', rgb: '239,68,68', color: '#f87171' },
  { key: 'ACCEPT', label: 'ACEITOU', rgb: '16,185,129', color: '#34d399' },
  { key: 'PAY', label: 'PAGOU', rgb: '245,158,11', color: '#fbbf24' },
];
const AUDIT_ENTITIES = {
  transaction: 'Lançamento', account: 'Banco/cartão', recurring_item: 'Conta de todo mês', invoice: 'Fatura',
  user: 'Pessoa', category: 'Tipo de gasto', goal: 'Cofrinho', budget: 'Limite'
};

function auditActionBadge(action) {
  const known = AUDIT_ACTIONS.find(a => action.includes(a.key));
  if (known) return `<span class="badge" style="background: rgba(${known.rgb},0.15); color: ${known.color}; font-size: 12px; font-weight: 700; padding: 2px 6px; border-radius: 4px;">${known.label}</span>`;
  return `<span class="badge" style="background: var(--bg-raised); color: var(--text-muted); font-size: 12px; padding: 2px 6px; border-radius: 4px;">OUTRO</span>`;
}

function auditRowHtml(log) {
  const when = new Date(log.created_at);
  return `
    <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); vertical-align: middle;">
      <td style="padding: 8px 10px; color: var(--text-muted); font-family: monospace; white-space: nowrap; font-size: 12px;">
        ${H(!isNaN(when) ? when.toLocaleString('pt-BR') : log.created_at)}
      </td>
      <td style="padding: 8px 10px; font-weight: 600; color: var(--text-primary); white-space: nowrap;">
        👤 ${H(log.user_name || 'Sistema')}
      </td>
      <td style="padding: 8px 10px; white-space: nowrap;">
        ${auditActionBadge(log.action)}
      </td>
      <td style="padding: 8px 10px; color: var(--text-muted); text-transform: capitalize; white-space: nowrap; font-size: 12px;">
        ${H(AUDIT_ENTITIES[log.entity_type] || log.entity_type)}
      </td>
      <td class="tc-main" style="color: var(--text-primary); line-height: 1.4;">
        <div>${H(log.description || '—')}</div>
        <div class="tc-sub">${auditActionBadge(log.action)} ${H(log.user_name || 'Sistema')} · ${H(!isNaN(when) ? when.toLocaleString('pt-BR') : log.created_at)}</div>
      </td>
    </tr>`;
}

async function renderSettingsAuditTab(bodyEl) {
  bodyEl.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; border-bottom: 1px solid var(--border); padding-bottom: 10px;">
      <div>
        <h3 style="margin: 0; font-size: 16px; font-weight: 700; color: var(--text-primary);">
          Quem mudou o quê
        </h3>
        <p style="margin: 3px 0 0 0; font-size: 12.5px; color: var(--text-muted);">
          Tudo o que foi criado, alterado ou apagado: quem fez, quando e como estava antes.
        </p>
      </div>
      <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
        <select id="audit-filter-entity" aria-label="Filtrar por tipo" style="padding: 6px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary); font-size: 12px; outline: none; cursor: pointer;">
          <option value="">Tudo</option>
          <option value="transaction">Lançamentos</option>
          <option value="account">Bancos e cartões</option>
          <option value="recurring_item">Contas de todo mês</option>
          <option value="invoice">Faturas do cartão</option>
        </select>
        <button class="btn btn-secondary btn-sm" id="btn-refresh-audit" style="font-size: 12px; padding: 6px 12px;">
          🔄 Atualizar
        </button>
      </div>
    </div>

    <div id="audit-logs-container" style="max-height: 60vh; overflow: auto; scrollbar-width: thin;">
      <div style="text-align: center; padding: 30px; color: var(--text-muted); font-size: 13px;">
        Carregando o histórico...
      </div>
    </div>
  `;

  const container = document.getElementById('audit-logs-container');
  const filter = document.getElementById('audit-filter-entity');

  const loadAuditLogs = async () => {
    try {
      const logs = await window.api.audit.getLogs({
        familyId: State.user.family_id,
        entityType: filter.value || null,
        limit: 100
      });

      if (!logs || logs.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 40px 20px; color: var(--text-muted);">
            <div style="font-size: 32px; margin-bottom: 8px;">🛡️</div>
            <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">Nada registrado ainda</div>
            <div style="font-size: 12px; margin-top: 4px;">Quando alguém criar, mudar ou apagar algo, vai aparecer aqui.</div>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <table class="data-table table-cards" style="width: 100%; font-size: 12px; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; color: var(--text-muted); font-size: 12px;">
              ${['QUANDO', 'QUEM', 'O QUE FEZ', 'ONDE', 'DETALHES'].map(t => `<th style="padding: 8px 10px;">${t}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${logs.map(auditRowHtml).join('')}</tbody>
        </table>
      `;
    } catch (err) {
      container.innerHTML = `
        <div style="padding: 20px; text-align: center; color: #f87171; font-size: 13px;">
          Não deu para carregar o histórico: ${H(err.message)}
        </div>
      `;
    }
  };

  filter.onchange = loadAuditLogs;
  document.getElementById('btn-refresh-audit').onclick = loadAuditLogs;
  await loadAuditLogs();
}
