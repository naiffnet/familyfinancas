const { test, describe } = require('node:test');
const assert = require('node:assert');
const FinancialCoach = require('../../src/renderer/features/coach/financial-coach');

describe('Motor Didático de Orientação Financeira (FinancialCoach)', () => {
  test('Deve calcular sobra prevista e valor livre por dia em mês saudável', () => {
    const now = new Date(2026, 10, 16, 12, 0, 0); // 16/11/2026 (Nov tem 30 dias -> 15 dias restantes inc. hoje)
    const txs = [
      { type: 'income', amount: 5000, is_paid: 1 },
      { type: 'expense', amount: 2000, is_paid: 1, category_name: 'Moradia' },
      { type: 'expense', amount: 1500, is_paid: 0, category_name: 'Alimentação' }
    ];
    const res = FinancialCoach.analyze({
      summary: { accounts: [{ id: 1, type: 'checking' }] },
      txs,
      month: 11,
      year: 2026,
      now
    });

    assert.strictEqual(res.expectedIncome, 5000);
    assert.strictEqual(res.totalCommittedExpense, 3500);
    assert.strictEqual(res.projectedEndBalance, 1500);
    assert.strictEqual(res.daysRemaining, 15);
    assert.strictEqual(res.safePerDay, 100);
    assert.strictEqual(res.health.level, 'safe');
  });

  test('Deve detectar a armadilha da ilusão de saldo (caixa positivo hoje, mas fechamento negativo)', () => {
    const now = new Date(2026, 10, 5, 12, 0, 0);
    const txs = [
      { type: 'income', amount: 5000, is_paid: 1 },
      { type: 'expense', amount: 1000, is_paid: 1 },
      { type: 'expense', amount: 4400, is_paid: 0 }
    ];
    const res = FinancialCoach.analyze({
      summary: { accounts: [{ id: 1, type: 'checking' }] },
      txs,
      month: 11,
      year: 2026,
      now
    });

    assert.strictEqual(res.currentCashBalance, 4000);
    assert.strictEqual(res.projectedEndBalance, -400);
    assert.strictEqual(res.safePerDay, 0);
    assert.strictEqual(res.health.level, 'danger');
    assert.ok(res.health.advice.includes('Hoje parece sobrar'), 'Deve explicar a ilusão de saldo para leigos');
  });

  test('Deve emitir alerta amarelo quando faturas de cartão ultrapassam 40% da renda', () => {
    const now = new Date(2026, 10, 10, 12, 0, 0);
    const txs = [
      { type: 'income', amount: 4000, is_paid: 1 },
      { type: 'expense', amount: 2000, is_paid: 0 }
    ];
    const res = FinancialCoach.analyze({
      summary: {
        accounts: [{ id: 10, type: 'credit', credit_limit: 5000 }],
        cardMonthlyInvoices: { 10: 1900 } // 47.5% -> 48% da renda
      },
      txs,
      month: 11,
      year: 2026,
      now
    });

    assert.strictEqual(res.cardIncomeSharePct, 48);
    assert.strictEqual(res.health.level, 'warning');
  });

  test('Deve ativar modo onboarding acolhedor quando conta é recém-criada', () => {
    const res = FinancialCoach.analyze({
      summary: { accounts: [] },
      txs: [],
      month: 11,
      year: 2026
    });
    assert.strictEqual(res.hasAnyActivity, false);
    assert.strictEqual(res.health.level, 'onboarding');
  });
});
