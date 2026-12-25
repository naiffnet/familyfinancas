/**
 * src/renderer/ui/feedback/duplicate-checker.js
 * Detector em tempo real de lançamentos suspeitos/duplicados durante preenchimento de modais.
 */
function attachRealtimeDuplicateChecker({ amountInput, dateInput, descInput, accountSelect, typeGetter, excludeId = null, containerEl }) {
  if (!amountInput || !dateInput || !containerEl) return () => {};

  let debounceTimer = null;

  const clearWarning = () => {
    containerEl.style.display = 'none';
    containerEl.innerHTML = '';
  };

  const runCheck = async () => {
    const amount = parseFloat(amountInput.value) || 0;
    const date = dateInput.value;
    const description = (descInput?.value || '').trim();
    const accountId = parseInt(accountSelect?.value, 10) || null;
    const type = typeof typeGetter === 'function' ? typeGetter() : typeGetter || 'expense';

    if (amount <= 0 || !date || description.length < 2) {
      clearWarning();
      return;
    }

    try {
      const familyId = State.user?.family_id || State.user?.familyId || 1;
      const res = await window.api.sync.checkCandidate({
        familyId,
        amount,
        date,
        description,
        accountId,
        type,
        userId: State.user?.id || null,
        excludeId
      });

      if (res && res.hasDuplicate && res.candidate) {
        const cand = res.candidate;
        const color = res.score >= 90 ? '#ef4444' : '#f59e0b';
        const isIncome = type === 'income';
        const badgeText = res.score >= 95 
          ? (isIncome ? '🚨 Duplicata de Receita Quase Certa' : '🚨 Duplicata Quase Certa')
          : (res.score >= 80 
              ? (isIncome ? '⚠️ Receita Similar Encontrada' : '⚠️ Alta Similaridade')
              : (isIncome ? '🔍 Receita Parecida' : '🔍 Lançamento Parecido'));

        containerEl.style.display = 'block';
        containerEl.style.border = `1.5px solid ${color}`;
        containerEl.style.background = `${color}18`;
        containerEl.innerHTML = `
          <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px;">
            <div>
              <div style="font-weight:700; color:${color}; display:flex; align-items:center; gap:6px; margin-bottom:3px;">
                <span>${badgeText} (${H(res.score)}%)</span>
              </div>
              <div style="line-height:1.5; color:var(--text-secondary); font-size:12px;">
                Atenção: Já existe ${isIncome ? 'uma receita' : 'um lançamento'} similar de <strong>${H(cand.user_name || 'um familiar')}</strong> em <strong>${H(fmt.date(cand.date))}</strong> na conta <strong>${H(cand.account_name || 'Não informada')}</strong> no valor de <strong style="color:var(--text-primary)">${fmt.currency(cand.amount)}</strong> (<em>${H(cand.description || 'Sem descrição')}</em>).
              </div>
            </div>
            <button type="button" class="btn btn-sm" id="btn-dismiss-modal-dup" style="padding:2px 8px; font-size:11px; border-radius:6px; border:1px solid ${color}66; color:var(--text-muted); background:transparent; cursor:pointer;" title="Ignorar aviso">
              ✕
            </button>
          </div>
        `;

        containerEl.querySelector('#btn-dismiss-modal-dup').onclick = clearWarning;
      } else {
        clearWarning();
      }
    } catch (e) {
      console.warn('Erro ao verificar duplicata candidata:', e);
    }
  };

  const scheduleCheck = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(runCheck, 300);
  };

  amountInput.addEventListener('input', scheduleCheck);
  dateInput.addEventListener('change', scheduleCheck);
  if (descInput) descInput.addEventListener('input', scheduleCheck);
  if (accountSelect) accountSelect.addEventListener('change', scheduleCheck);

  return scheduleCheck;
}
