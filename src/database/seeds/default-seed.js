/**
 * src/database/seeds/default-seed.js
 * Carga inicial idempotente de categorias padrão, perfil Admin Master e reparo de parcelas legadas.
 */
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { clampedDateString, createdYearMonth } = require('../helpers/dates');

const LEGACY_DEFAULT_ADMIN_PASSWORD = 'adm';
const MIN_ADMIN_PASSWORD_LENGTH = 12;

/**
 * Senha inicial do Admin Global: vem de ADMIN_INITIAL_PASSWORD (>= 12 caracteres)
 * ou é gerada aleatoriamente. Nunca usa uma senha fixa conhecida.
 */
function resolveInitialAdminPassword() {
  const fromEnv = process.env.ADMIN_INITIAL_PASSWORD;
  if (fromEnv && fromEnv.length >= MIN_ADMIN_PASSWORD_LENGTH) {
    return { password: fromEnv, generated: false };
  }
  if (fromEnv) {
    console.warn(`[Segurança] ADMIN_INITIAL_PASSWORD ignorada: precisa ter ao menos ${MIN_ADMIN_PASSWORD_LENGTH} caracteres.`);
  }
  return { password: crypto.randomBytes(12).toString('base64url'), generated: true };
}

function announceAdminPassword(reason, { password, generated }) {
  if (generated) {
    console.warn(`\n[Segurança] ${reason}. Usuário: adm | Senha gerada: ${password}`);
    console.warn('[Segurança] Anote esta senha agora e troque-a após o primeiro login. Ela não será exibida novamente.\n');
  } else {
    console.warn(`[Segurança] ${reason} usando ADMIN_INITIAL_PASSWORD.`);
  }
}

/**
 * Bancos antigos foram criados com adm/adm. Em produção (ou quando ADMIN_INITIAL_PASSWORD
 * estiver definida) essa senha é rotacionada no boot; no desktop apenas emite alerta.
 */
function rotateLegacyDefaultAdminPassword(db) {
  const adm = db.prepare("SELECT id, password_hash FROM users WHERE username = 'adm'").get();
  if (!adm || !adm.password_hash) return;
  let usesLegacy = false;
  try { usesLegacy = bcrypt.compareSync(LEGACY_DEFAULT_ADMIN_PASSWORD, adm.password_hash); } catch (e) { usesLegacy = false; }
  if (!usesLegacy) return;

  const shouldRotate = process.env.NODE_ENV === 'production' || !!process.env.ADMIN_INITIAL_PASSWORD;
  if (!shouldRotate) {
    console.warn("[Segurança] O usuário 'adm' ainda usa a senha padrão 'adm'. Troque-a imediatamente nas Configurações.");
    return;
  }
  const creds = resolveInitialAdminPassword();
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(creds.password, 12), adm.id);
  try { db.prepare('DELETE FROM sessions WHERE user_id = ?').run(adm.id); } catch (e) { /* tabela de sessões pode não existir */ }
  announceAdminPassword("Senha padrão do usuário 'adm' foi rotacionada", creds);
}

const DEFAULT_CATEGORIES = [
  { name: 'Salário', type: 'income', color: '#10b981', icon: '💼', budget_group: 'financial' },
  { name: 'Freelance', type: 'income', color: '#3b82f6', icon: '💻', budget_group: 'financial' },
  { name: 'Investimentos', type: 'income', color: '#8b5cf6', icon: '📈', budget_group: 'financial' },
  { name: 'Aluguel Recebido', type: 'income', color: '#06b6d4', icon: '🏘️', budget_group: 'financial' },
  { name: 'Outros (Receita)', type: 'income', color: '#14b8a6', icon: '💰', budget_group: 'financial' },
  { name: 'Moradia', type: 'expense', color: '#f59e0b', icon: '🏠', budget_group: 'essential' },
  { name: 'Alimentação', type: 'expense', color: '#ef4444', icon: '🍽️', budget_group: 'essential' },
  { name: 'Transporte', type: 'expense', color: '#f97316', icon: '🚗', budget_group: 'essential' },
  { name: 'Saúde', type: 'expense', color: '#ec4899', icon: '❤️', budget_group: 'essential' },
  { name: 'Educação', type: 'expense', color: '#6366f1', icon: '📚', budget_group: 'essential' },
  { name: 'Lazer', type: 'expense', color: '#14b8a6', icon: '🎮', budget_group: 'lifestyle' },
  { name: 'Vestuário', type: 'expense', color: '#a855f7', icon: '👔', budget_group: 'lifestyle' },
  { name: 'Assinaturas', type: 'expense', color: '#0ea5e9', icon: '📱', budget_group: 'lifestyle' },
  { name: 'Serviços', type: 'expense', color: '#84cc16', icon: '🔧', budget_group: 'essential' },
  { name: 'Outros (Despesa)', type: 'expense', color: '#64748b', icon: '📋', budget_group: 'lifestyle' },
];

function seedDefaultData(db) {
  const checkExist = db.prepare('SELECT id FROM categories WHERE name = ? AND type = ?');
  const insert = db.prepare(`INSERT INTO categories (user_id, name, type, color, icon, is_default, budget_group) VALUES (NULL, ?, ?, ?, ?, 1, ?)`);

  for (const c of DEFAULT_CATEGORIES) {
    if (!checkExist.get(c.name, c.type)) {
      insert.run(c.name, c.type, c.color, c.icon, c.budget_group);
    }
  }

  try {
    const hasGlobalAdmin = db.prepare("SELECT id FROM users WHERE is_system_admin = 1 OR username = 'adm'").get();
    if (hasGlobalAdmin) {
      rotateLegacyDefaultAdminPassword(db);
    } else {
      const creds = resolveInitialAdminPassword();
      const hash = bcrypt.hashSync(creds.password, 12);
      announceAdminPassword('Administrador Global criado', creds);
      let masterFam = db.prepare("SELECT id FROM families WHERE id = 1").get();
      if (!masterFam) {
        const rFam = db.prepare("INSERT INTO families (name, quota_users, quota_accounts) VALUES ('Família Mestra', 10, 50)").run();
        masterFam = { id: rFam.lastInsertRowid };
      }
      const rUser = db.prepare(`
        INSERT INTO users (name, first_name, last_name, username, password_hash, avatar_color, family_id, profile_type, is_system_admin)
        VALUES ('Administrador Global Master', 'Administrador', 'Global', 'adm', ?, '#8b5cf6', ?, 1, 1)
      `).run(hash, masterFam.id);
      const userId = rUser.lastInsertRowid;
      db.prepare(`
        INSERT OR IGNORE INTO user_permissions (
          user_id, can_view_all, can_edit_all,
          allow_dashboard, allow_recurring, allow_accounts, allow_budget, allow_goals, allow_reports
        ) VALUES (?, 1, 1, 1, 1, 1, 1, 1, 1)
      `).run(userId);
    }
  } catch (err) {
    console.error('Erro ao verificar/criar Administrador Global Master:', err);
  }

  try {
    db.prepare("UPDATE families SET quota_accounts = 50 WHERE quota_accounts < 50").run();
  } catch (e) {}
}

const LEGACY_REPAIR_META_KEY = 'repair_legacy_shifted_payments_v1';
// Sufixo exato de parcela no FIM da descrição gerada pelo motor: "Nome 3/10"
const INSTALLMENT_SUFFIX_RE = /\s(\d+)\/(\d+)$/;

/**
 * Reparo único de parcelas legadas duplicadas/deslocadas.
 * - Roda uma única vez por banco (marca em app_meta).
 * - Só considera lançamentos vinculados a recorrência (recurring_item_id) cuja descrição
 *   termina exatamente com " k/N" (N = total de parcelas do item); ignora is_avulso = 2
 *   (postergadas/canceladas/estornadas) e nomes como "Aluguel 1/2 casa".
 * - NUNCA apaga lançamento pago (is_paid = 1); só remove duplicatas em aberto.
 */
function repairLegacyShiftedPayments(db) {
  try {
    db.exec('CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT)');
    const done = db.prepare('SELECT value FROM app_meta WHERE key = ?').get(LEGACY_REPAIR_META_KEY);
    if (done) return;

    db.transaction(() => {
      const recurringItems = db.prepare("SELECT * FROM recurring_items").all();
      for (const ri of recurringItems) {
        if (!ri.repeat_months || ri.repeat_months <= 1) continue;

        const created = createdYearMonth(ri.created_at);
        const startInst = ri.start_installment || 1;
        const txs = db.prepare(`
          SELECT * FROM transactions
          WHERE recurring_item_id = ? AND COALESCE(is_avulso, 0) != 2
          ORDER BY is_paid DESC, id ASC
        `).all(ri.id);

        const byInst = {};
        for (const tx of txs) {
          const match = tx.description ? tx.description.match(INSTALLMENT_SUFFIX_RE) : null;
          if (!match) continue;
          if (parseInt(match[2], 10) !== ri.repeat_months) continue;
          const instNum = parseInt(match[1], 10);
          if (!byInst[instNum]) byInst[instNum] = [];
          byInst[instNum].push(tx);
        }

        for (const [instStr, group] of Object.entries(byInst)) {
          const instNum = parseInt(instStr, 10);
          let expectedMonth = created.month + instNum - startInst;
          const expectedYear = created.year + Math.floor((expectedMonth - 1) / 12);
          expectedMonth = ((expectedMonth - 1) % 12) + 1;
          const correctDate = clampedDateString(expectedYear, expectedMonth, ri.due_day || 1);

          const primary = group.find(t => t.is_paid === 1) || group[0];
          // Duplicatas pagas são preservadas (apagar exigiria estornar saldo e perderia histórico)
          const duplicates = group.filter(t => t.id !== primary.id && t.is_paid !== 1);

          for (const dup of duplicates) {
            db.prepare("DELETE FROM transactions WHERE id = ? AND is_paid = 0").run(dup.id);
          }

          const payDate = primary.payment_date || (primary.is_paid ? primary.date : null);
          if (primary.date !== correctDate || (primary.is_paid && !primary.payment_date)) {
            db.prepare("UPDATE transactions SET date = ?, payment_date = ? WHERE id = ?").run(correctDate, payDate, primary.id);
          }
        }
      }

      db.prepare('INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)')
        .run(LEGACY_REPAIR_META_KEY, new Date().toISOString());
    })();
  } catch (err) {
    console.error('Error repairing legacy shifted payments and deduplication:', err);
  }
}

module.exports = {
  DEFAULT_CATEGORIES,
  seedDefaultData,
  repairLegacyShiftedPayments,
};
