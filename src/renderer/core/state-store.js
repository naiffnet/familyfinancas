/**
 * src/renderer/core/state-store.js
 * Estado global da interface (State), formatadores (fmt), escape contra XSS (H)
 * e a regra de em qual fatura cai uma compra no cartão.
 */
// ── State ──────────────────────────────
const State = {
  user: null,
  currentPage: 'dashboard',
  currentMonth: new Date().getMonth() + 1,
  currentYear: new Date().getFullYear(),
  settings: { alert_days_before: 3 },
  charts: {},
  activeDashTab: 'mensal',
  budgetUserId: null,
  currentSort: 'manual',
  highlightCardId: null,
  highlightCardColor: null,
  highlightCardName: null,
  highlightInvoiceId: null,
  dashboardCardMemberFilter: 'all',
};

// ── Formatters ─────────────────────────
const fmt = {
  currency: (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v ?? 0),
  date: (d) => {
    if (!d) return '';
    const dateStr = d.includes(' ') ? d.split(' ')[0] : (d.includes('T') ? d.split('T')[0] : d);
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    const parsed = new Date(dateStr + 'T12:00:00');
    return isNaN(parsed.getTime()) ? d : parsed.toLocaleDateString('pt-BR');
  },
  monthYear: (m, y) => new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
  /** Nome do mês (1–12) com inicial maiúscula. */
  monthName: (m) => MONTHS[(parseInt(m, 10) || 1) - 1],
  /** 'AAAA-MM-DD' no fuso local. */
  dateDb: (dt) => {
    const dObj = dt instanceof Date ? dt : new Date(dt || Date.now());
    return `${fmt.monthDb(dObj.getFullYear(), dObj.getMonth() + 1)}-${String(dObj.getDate()).padStart(2, '0')}`;
  },
  /** 'AAAA-MM', formato de <input type="month"> e prefixo das datas do banco. */
  monthDb: (y, m) => `${y}-${String(m).padStart(2, '0')}`,
  /** Hoje ('AAAA-MM-DD') na data do próprio aparelho; o nome é antigo. */
  todayUtc: () => fmt.dateDb(new Date()),
  time: (d) => {
    if (!d) return '';
    const isoString = d.includes(' ') ? d.replace(' ', 'T') : d;
    const dateObj = new Date(isoString);
    return isNaN(dateObj.getTime()) ? d : dateObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
};

// ── Segurança: sanitização contra XSS ──────
/** Escapa caracteres HTML perigosos para inserção segura via innerHTML/template literals */
function escapeHtml(text) {
  if (text === null || text === undefined) return '';
  const str = String(text);
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return str.replace(/[&<>"']/g, c => map[c]);
}
/** Alias curto para uso em template literals: ${H(userInput)} */
const H = escapeHtml;

/**
 * Fatura em que cai uma compra no cartão: { month, year, dueDate }.
 * Mesma regra de cardPurchaseDueDate (backend): compra depois do fechamento vai para o mês seguinte,
 * e a fatura vence no primeiro dia de vencimento depois do fechamento.
 * Autocontida e neste arquivo porque tests/consistency-regression.test.js extrai a função pelo texto.
 */
function getCardInvoiceRef(dateStr, closingDay, dueDay) {
  const [y, m, d] = String(dateStr || '').split(/[ T]/)[0].split('-').map(Number);
  if (!y || !m || !d) return null;
  const due = parseInt(dueDay, 10) || 10;
  let closing = parseInt(closingDay, 10);
  if (isNaN(closing) || closing <= 0) {
    closing = due - 10;
    if (closing <= 0) closing += 30;
  }
  const lastDay = (yy, mm) => new Date(yy, mm, 0).getDate();
  let month = m;
  let year = y;
  if (d > Math.min(closing, lastDay(y, m))) {
    month++;
    if (month > 12) { month = 1; year++; }
  }
  const nextMonth = due <= closing;
  const dueMonth = nextMonth ? month % 12 + 1 : month;
  const dueYear = nextMonth && month === 12 ? year + 1 : year;
  const pad = n => String(n).padStart(2, '0');
  return { month, year, dueDate: `${dueYear}-${pad(dueMonth)}-${pad(Math.min(due, lastDay(dueYear, dueMonth)))}` };
}
