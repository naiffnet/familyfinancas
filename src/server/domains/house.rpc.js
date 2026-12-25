/**
 * src/server/domains/house.rpc.js
 * Rotas RPC do espaço reservado dos filhos e da ajuda com a casa.
 * Quem é a pessoa e qual é a família vêm sempre da sessão, nunca do pedido.
 */
function scopeToSession(session, [first]) {
  const payload = first && typeof first === 'object' ? first : {};
  return [{ ...payload, userId: session.userId, reviewerId: session.userId, familyId: session.familyId }];
}

const isMember = (session) => !!(session && session.userId && session.familyId);
/** Só o adulto responsável confere; "mudar tudo" dado a um filho não basta. */
const isGuardian = (session) => isMember(session) && (session.profileType === 1 || session.profileType === 2);

module.exports = function createHouseRpc(db) {
  const channel = (canAccess, handler) => ({ access: 'custom', canAccess, scopeArgs: scopeToSession, handler });
  return {
    'house:getMine': channel(isMember, (d) => db.getMyHouse(d)),
    'house:create': channel(isMember, (d) => db.createHouseContribution(d)),
    'house:cancel': channel(isMember, (d) => db.cancelHouseContribution(d)),
    'house:getFamily': channel(isGuardian, (d) => db.getFamilyHouse(d)),
    'house:getOpenBills': channel(isGuardian, (d) => db.getHouseOpenBills(d)),
    'house:createOuting': channel(isGuardian, (d) => db.createHouseOuting(d)),
    'house:deleteOuting': channel(isGuardian, (d) => db.deleteHouseOuting(d)),
    'house:review': channel(isGuardian, (d) => db.reviewHouseContribution(d)),
  };
};
