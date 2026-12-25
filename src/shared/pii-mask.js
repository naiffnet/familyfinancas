/**
 * src/shared/pii-mask.js
 * Mascaramento de dados pessoais (LGPD, princípio da necessidade): quem não pode ver o dado
 * completo de outro membro vê só o suficiente para reconhecê-lo.
 *   CPF      123.456.789-12   -> ***.***.***-12
 *   e-mail   maria@gmail.com  -> m***@gmail.com
 *   telefone (51) 99876-1234  -> (**) *****-1234
 */

function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function maskCpf(cpf) {
  if (!cpf) return null;
  const d = onlyDigits(cpf);
  return d.length >= 2 ? `***.***.***-${d.slice(-2)}` : '***';
}

function maskEmail(email) {
  if (!email) return null;
  const s = String(email);
  const at = s.indexOf('@');
  if (at <= 0) return '***';
  return `${s[0]}***${s.slice(at)}`;
}

function maskPhone(phone) {
  if (!phone) return null;
  const d = onlyDigits(phone);
  return d.length >= 4 ? `(**) *****-${d.slice(-4)}` : '***';
}

/** Devolve uma cópia do usuário com CPF, e-mail e telefone mascarados e sem a data de nascimento. */
function maskUserPii(user) {
  if (!user) return user;
  return {
    ...user,
    cpf: maskCpf(user.cpf),
    email: maskEmail(user.email),
    phone: maskPhone(user.phone),
    birth_date: null,
  };
}

module.exports = { maskCpf, maskEmail, maskPhone, maskUserPii };
