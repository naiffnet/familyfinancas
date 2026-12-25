/**
 * src/database/core/actor-context.js
 * Quem está fazendo o pedido. O despachante (Express ou Electron) roda cada canal dentro de
 * runAsActor(sessão), e o banco consulta currentActor() para:
 *  - limitar o que a pessoa enxerga, mesmo quando o pedido traz o id de outra;
 *  - registrar a auditoria no nome de quem agiu, nunca no nome que veio no pedido.
 * Fora de um pedido (inicialização, rotinas internas) não há ator.
 */
const { AsyncLocalStorage } = require('async_hooks');

const storage = new AsyncLocalStorage();

function runAsActor(session, fn, { ip = null } = {}) {
  return storage.run(session ? { ...session, ip } : null, fn);
}

const currentActor = () => storage.getStore() || null;

const isAdminActor = (actor) => !!actor && (actor.isSystemAdmin === 1 || actor.profileType === 1);

module.exports = { runAsActor, currentActor, isAdminActor };
