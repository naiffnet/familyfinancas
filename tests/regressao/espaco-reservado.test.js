/**
 * Espaço reservado dos filhos, ajuda com a casa, metas da família e passeios divididos.
 * O que o filho anota só ele vê; a família só vê o que ele marcou e o responsável conferiu.
 */
const { test, describe, before } = require('node:test');
const assert = require('node:assert');
const { createApp, ok, day, month, year } = require('../apoio');

const SEGREDO = 'SEGREDO-DO-LUCAS';
const leaks = (value) => JSON.stringify(value ?? null).includes(SEGREDO);

describe('Espaço reservado dos filhos', () => {
  const app = createApp();
  const mae = app.user('Mae');
  const lucas = app.user('Lucas', { familyId: mae.familyId });
  const bia = app.user('Bia', { familyId: mae.familyId });
  const vizinha = app.user('Vizinha');
  const admin = app.user('Chefe', { admin: true });
  const c = {};
  const period = { month, year };
  const mine = () => lucas.call('house:getMine', period);
  const family = () => mae.call('house:getFamily', period);
  const spend = (who, account_id, amount, description, extra = {}) => ok(who.call('transactions:create', {
    user_id: who.id, account_id, type: 'expense', amount, description, date: day(2), is_paid: 1, is_avulso: 1, ...extra,
  }));

  before(async () => {
    app.db.db.prepare('UPDATE families SET quota_accounts = 99').run();
    app.db.db.prepare('UPDATE users SET profile_type = 3 WHERE id IN (?, ?)').run(lucas.id, bia.id);
    const account = async (who, name, balance) => (await ok(who.call('accounts:create', { user_id: who.id, name, type: 'checking', bank: 'x', balance }))).id;
    c.mae = await account(mae, 'Conta da casa', 2000);
    await ok(mae.call('permissions:update', { targetUserId: lucas.id, private_space: 1, house_amount: 300, show_house: 2 }));
    c.lucas = await account(lucas, `${SEGREDO} conta`, 600);
    c.gasto = (await spend(lucas, c.lucas, 50, SEGREDO)).id;
    await ok(lucas.call('categories:create', { user_id: lucas.id, name: `${SEGREDO} tipo`, type: 'expense', color: '#000000', icon: 'x' }));
    await ok(lucas.call('recurring:create', { user_id: lucas.id, name: `${SEGREDO} fixa`, type: 'expense', amount: 10, due_day: 5, account_id: c.lucas }));
    c.meta = (await ok(lucas.call('goals:create', { user_id: lucas.id, name: `${SEGREDO} meta`, target_amount: 100 }))).id;
    await spend(mae, c.mae, 400, 'Mercado');
  });

  for (const [nome, quem] of [['responsável', mae], ['administrador do app', admin]]) {
    test(`nada do que o filho anotou chega ao ${nome}, em nenhuma leitura`, async () => {
      const lidos = [];
      for (const channel of Object.keys(app.registry.handlers)) {
        if (!/:(get|export|find|check)/.test(channel) || /^(updater|window|app|shell|server):/.test(channel)) continue;
        for (const args of [
          [{ userId: quem.id, familyId: mae.familyId, month, year, days: 60, months: 6 }],
          [{ userId: lucas.id, familyId: mae.familyId, month, year }],
          [quem.id], [lucas.id], [],
        ]) {
          let res;
          try { res = await quem.call(channel, ...args); } catch { continue; }
          if (res && !res.denied && !res.invalid && !res.error) lidos.push(channel);
          assert.ok(!leaks(res), `${channel} mostrou o segredo com ${JSON.stringify(args)}`);
        }
      }
      assert.ok(new Set(lidos).size > 15, `só ${new Set(lidos).size} leituras responderam: o teste não provou nada`);
      const push = await quem.call('sync:pushPull', { lastSync: '2000-01-01', lastSyncAt: '2000-01-01', changes: {} });
      assert.ok(!leaks(push));
    });
  }

  test('o filho continua vendo tudo o que é dele', async () => {
    assert.ok(leaks(await lucas.call('accounts:getAll', lucas.id)));
    assert.ok(leaks(await lucas.call('transactions:getAll', { userId: lucas.id, month, year })));
    assert.ok(leaks(await lucas.call('dashboard:getSummary', { userId: lucas.id, month, year })));
  });

  test('ninguém altera nem apaga o que é do filho', async () => {
    for (const quem of [mae, admin]) {
      assert.ok((await quem.call('transactions:delete', c.gasto)).denied);
      assert.ok((await quem.call('transactions:update', { id: c.gasto, amount: 1 })).denied);
      assert.ok((await quem.call('goals:delete', c.meta)).denied);
      assert.ok((await quem.call('accounts:delete', c.lucas)).denied);
    }
  });

  test('gasto do filho no cartão ou conta da casa continua aparecendo para a família', async () => {
    await ok(mae.call('permissions:update', { targetUserId: lucas.id, can_view_all: 1 }));
    const { id } = await spend(lucas, c.mae, 30, 'Pão na conta da casa');
    await ok(mae.call('permissions:update', { targetUserId: lucas.id, can_view_all: 0 }));
    assert.match(JSON.stringify(await mae.call('transactions:getAll', { userId: mae.id, month, year })), /Pão na conta da casa/);
    await ok(mae.call('transactions:delete', id));
  });

  test('só o responsável liga o espaço, combina o valor e escolhe o que o filho vê', async () => {
    for (const quem of [lucas, bia, vizinha]) {
      assert.ok((await quem.call('permissions:update', { targetUserId: lucas.id, private_space: 0, house_amount: 1 })).denied);
    }
    for (const filho of [lucas, bia]) {
      assert.ok((await filho.call('house:getFamily', period)).denied);
      assert.ok((await filho.call('house:review', { contributionId: 1, decision: 'approve' })).denied);
    }
    assert.strictEqual((await mine()).target, 300);
    assert.ok((await bia.call('house:getMine', period)).enabled === false);
    assert.strictEqual((await bia.call('house:create', { kind: 'money', amount: 5 })).success, false);
  });

  test('dinheiro entregue: sai da conta do filho, espera a conferência e entra na casa uma vez só', async () => {
    const casa = app.balance(c.mae);
    const dele = app.balance(c.lucas);
    const { id } = await ok(lucas.call('house:create', { kind: 'money', amount: 200, date: day(3), accountId: c.lucas }));
    assert.strictEqual(app.balance(c.lucas), dele - 200);
    assert.strictEqual(app.balance(c.mae), casa);
    assert.deepStrictEqual([(await mine()).approved, (await mine()).pending], [0, 200]);

    assert.ok((await lucas.call('house:review', { contributionId: id, decision: 'approve' })).denied, 'filho não confere a própria ajuda');
    assert.strictEqual((await vizinha.call('house:review', { contributionId: id, decision: 'approve' })).success, false);
    assert.ok((await mae.call('house:review', { contributionId: id, decision: 'approve', accountId: c.lucas })).denied);

    await ok(mae.call('house:review', { contributionId: id, decision: 'approve', accountId: c.mae }));
    assert.strictEqual(app.balance(c.mae), casa + 200);
    assert.strictEqual((await mine()).approved, 200);
    assert.strictEqual((await mae.call('house:review', { contributionId: id, decision: 'approve', accountId: c.mae })).success, false, 'não confere duas vezes');
    assert.strictEqual((await lucas.call('house:cancel', { contributionId: id })).success, false);

    await ok(mae.call('house:review', { contributionId: id, decision: 'undo' }));
    assert.strictEqual(app.balance(c.mae), casa);
    await ok(lucas.call('house:cancel', { contributionId: id }));
    assert.strictEqual(app.balance(c.lucas), dele);
  });

  test('conta paga pelo filho: a conta da casa fica paga e o saldo da casa não muda', async () => {
    const luz = (await spend(mae, c.mae, 90, 'Luz', { is_paid: 0 })).id;
    const casa = app.balance(c.mae);
    const paguei = (await spend(lucas, c.lucas, 90, 'Paguei a luz')).id;
    const { id } = await ok(lucas.call('house:create', { transactionId: paguei }));
    assert.strictEqual((await lucas.call('house:create', { transactionId: paguei })).success, false, 'o mesmo gasto não conta duas vezes');
    const bills = await mae.call('house:getOpenBills', { contributionId: id });
    assert.deepStrictEqual(bills.map(b => b.id), [luz]);
    await ok(mae.call('house:review', { contributionId: id, decision: 'approve', billTransactionId: luz }));
    assert.strictEqual(app.tx(luz).is_paid, 1);
    assert.strictEqual(app.balance(c.mae), casa);
    await ok(mae.call('house:review', { contributionId: id, decision: 'undo' }));
    assert.strictEqual(app.tx(luz).is_paid, 0);
    assert.strictEqual(app.balance(c.mae), casa);

    await ok(mae.call('house:review', { contributionId: id, decision: 'reject', note: 'Foi gasto teu' }));
    const item = (await mine()).items.find(i => i.id === id);
    assert.deepStrictEqual([item.status, item.note], ['rejected', 'Foi gasto teu']);
    await ok(lucas.call('house:cancel', { contributionId: id }));
    assert.ok(!app.tx(paguei).deleted_at, 'o gasto que já existia continua');
    await ok(mae.call('transactions:delete', luz));
  });

  test('o filho não marca gasto que não é dele', async () => {
    const dela = (await spend(mae, c.mae, 10, 'Da mãe')).id;
    assert.strictEqual((await lucas.call('house:create', { transactionId: dela })).success ?? false, false);
    assert.notStrictEqual((await lucas.call('house:create', { kind: 'money', amount: 10, accountId: c.mae })).success, true);
    await ok(mae.call('transactions:delete', dela));
  });

  test('o responsável escolhe: tudo, só o resumo ou nada', async () => {
    const full = (await mine()).house;
    assert.ok(full.expenses.some(e => e.description === 'Mercado'));
    assert.deepStrictEqual(full.helpers.map(h => h.name), ['Bia', 'Lucas']);
    assert.ok(!leaks(full));
    await ok(mae.call('permissions:update', { targetUserId: lucas.id, show_house: 1 }));
    const simple = (await mine()).house;
    assert.strictEqual(simple.spent, 400);
    assert.ok(!('expenses' in simple) && !('helpers' in simple) && !('outings' in simple));
    await ok(mae.call('permissions:update', { targetUserId: lucas.id, show_house: 0 }));
    assert.strictEqual((await mine()).house, null);
    await ok(mae.call('permissions:update', { targetUserId: lucas.id, show_house: 2 }));
    assert.strictEqual((await family()).house.spent, 400);
  });

  test('meta da família: todos acompanham, o filho ajuda e o cofrinho enche depois da conferência', async () => {
    const goal = (await ok(mae.call('goals:create', { user_id: mae.id, name: 'Viagem', target_amount: 100, is_family: 1 }))).id;
    const fake = (await ok(bia.call('goals:create', { user_id: bia.id, name: 'Minha', target_amount: 100, is_family: 1 }))).id;
    const seen = async (who) => (await who.call('goals:getSimulations', { userId: who.id })).map(g => g.id);
    assert.ok((await seen(lucas)).includes(goal) && (await seen(bia)).includes(goal));
    assert.ok(!(await seen(vizinha)).includes(goal));
    assert.ok(!(await seen(lucas)).includes(fake), 'só meta de adulto vira meta da família');
    assert.ok((await lucas.call('goals:delete', goal)).denied);
    assert.ok((await lucas.call('goals:addDeposit', { goal_id: goal, amount: 5, date: day(3) })).denied);
    assert.strictEqual((await vizinha.call('house:create', { familyGoalId: goal, amount: 5 })).success, false);

    const amount = () => app.db.db.prepare('SELECT current_amount FROM goals WHERE id = ?').get(goal).current_amount;
    const { id } = await ok(bia.call('house:create', { familyGoalId: goal, amount: 40, date: day(3) }));
    assert.strictEqual(amount(), 0);
    await ok(mae.call('house:review', { contributionId: id, decision: 'approve' }));
    assert.strictEqual(amount(), 40);
    const [view] = (await lucas.call('goals:getAll', lucas.id)).filter(g => g.id === goal);
    assert.deepStrictEqual(view.helpers, [{ name: 'Bia', amount: 40 }]);
    await ok(mae.call('house:review', { contributionId: id, decision: 'undo' }));
    assert.strictEqual(amount(), 0);
    await ok(mae.call('goals:update', { id: goal, name: 'Viagem', target_amount: 100, deadline: null }));
    assert.ok((await seen(lucas)).includes(goal), 'editar sem mexer na opção mantém a meta da família');
  });

  test('passeio dividido: valor por pessoa, gasolina e gasto lançado uma vez', async () => {
    const casa = app.balance(c.mae);
    const outing = { name: 'Rodízio', date: day(4), people: [mae.id, lucas.id, bia.id, vizinha.id], guests: 1, accountId: c.mae,
      items: [{ label: 'Rodízio', amount: 89, each: 1 }, { label: 'Gasolina', amount: 40 }] };
    assert.ok((await lucas.call('house:createOuting', outing)).denied);
    assert.strictEqual((await mae.call('house:createOuting', { ...outing, accountId: c.lucas })).success ?? false, false);
    const res = await ok(mae.call('house:createOuting', outing));
    // 3 da família + 1 convidado; a vizinha não é da família e não entra
    assert.deepStrictEqual([res.total, res.perPerson], [396, 99]);
    assert.strictEqual(app.balance(c.mae), casa - 396);
    const [seen] = (await mine()).house.outings;
    assert.deepStrictEqual([seen.count, seen.perPerson, seen.people.length], [4, 99, 3]);
    assert.strictEqual((await vizinha.call('house:deleteOuting', { outingId: res.id })).success, false);
    await ok(mae.call('house:deleteOuting', { outingId: res.id }));
    assert.strictEqual(app.balance(c.mae), casa);
  });

  test('desligar o espaço volta a mostrar e fica registrado; apagar a pessoa leva tudo junto', async () => {
    await ok(mae.call('permissions:update', { targetUserId: lucas.id, private_space: 0 }));
    assert.ok(leaks(await mae.call('transactions:getAll', { userId: mae.id, month, year })));
    assert.ok(app.db.db.prepare("SELECT 1 FROM audit_logs WHERE action = 'PRIVATE_SPACE_OFF' AND entity_id = ?").get(lucas.id));
    await lucas.call('house:create', { transactionId: c.gasto });
    app.db._purgeUserData(lucas.id);
    assert.strictEqual(app.db.db.prepare('SELECT COUNT(*) AS n FROM house_contributions WHERE user_id = ?').get(lucas.id).n, 0);
  });
});
