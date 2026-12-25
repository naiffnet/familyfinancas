/**
 * desktop-ipc.js — Despachante RPC do Electron: sessão do desktop, checagens de acesso (fail-closed)
 * e versões nativas (diálogo de salvar) das exportações. Equivale ao /api/rpc do Express.
 */
const { ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { createRpcRegistry, applyArgScope, runAsActor, canRegisterIntoFamily, PUBLIC_CHANNELS } = require('../server/core');
const { validateRpcArgs } = require('../server/rpc-validators');
const { checkLoginLock, recordAttemptResult, loginAttemptKey } = require('../server/security');
const { isTrustedSender: isTrustedSenderFor } = require('./electron-security');

const RENDERER_DIR = path.join(__dirname, '..', 'renderer');

// Só aceita IPC vindo de páginas file:// dentro do diretório do renderer.
function isTrustedSender(event) {
  return isTrustedSenderFor(event, RENDERER_DIR);
}

function assertTrustedSender(event) {
  if (!isTrustedSender(event)) {
    const url = event && event.senderFrame ? event.senderFrame.url : '(desconhecido)';
    console.warn(`[Segurança] IPC rejeitado de remetente não confiável: ${url}`);
    throw new Error('Acesso negado: origem não confiável.');
  }
}

// Pergunta onde salvar e delega a gravação a write(filePath), que devolve a resposta do canal.
async function saveWithDialog({ defaultPath, filter, errorLabel, write }) {
  try {
    const { filePath } = await dialog.showSaveDialog({ defaultPath, filters: [filter] });
    if (!filePath) return { success: false, message: 'Cancelado' };
    return await write(filePath);
  } catch (err) {
    console.error(errorLabel, err);
    return { success: false, error: err.message };
  }
}

/**
 * Registra todos os canais RPC no ipcMain.
 * @param {(enabled: boolean) => void} onLanChange reinicia o servidor local quando o opt-in LAN muda
 * @returns {{ refreshActiveSession: () => object|null }}
 */
function registerDesktopIpc(db, { onLanChange }) {
  const { handlers, ownershipChecks, argScopers } = createRpcRegistry(db);

  let activeSession = null;
  let activeSessionToken = null;

  function clearActiveSession() {
    activeSession = null;
    activeSessionToken = null;
  }

  // Revalida a sessão a cada chamada: db.getSession verifica expiração e remove sessões vencidas.
  function refreshActiveSession() {
    const s = activeSessionToken ? db.getSession(activeSessionToken) : null;
    if (!s) {
      clearActiveSession();
      return null;
    }
    activeSession = s;
    return activeSession;
  }

  // Política fail-closed: canal não público exige sessão e checagem de posse aprovada.
  function assertChannelAccess(channel, args) {
    if (!activeSession) {
      throw new Error('Sessão expirada. Faça login novamente.');
    }
    const checkFn = ownershipChecks[channel];
    if (!checkFn || !checkFn(activeSession, ...args)) {
      throw new Error('Acesso negado');
    }
  }

  function assertValidArgs(channel, args) {
    const invalid = validateRpcArgs(channel, args);
    if (invalid) throw new Error(invalid);
  }

  for (const [channel, fn] of Object.entries(handlers)) {
    ipcMain.handle(channel, async (event, ...args) => {
      assertTrustedSender(event);
      if (db._isRestoring) {
        throw new Error('Banco de dados em restauração. O aplicativo será reiniciado.');
      }
      assertValidArgs(channel, args);
      refreshActiveSession();

      if (channel === 'auth:register') {
        const regData = args[0] || {};
        if (regData.familyId && !canRegisterIntoFamily(activeSession, regData.familyId)) {
          throw new Error('Acesso negado: apenas responsáveis autenticados podem adicionar membros à família.');
        }
      }

      if (!PUBLIC_CHANNELS.has(channel)) {
        assertChannelAccess(channel, args);
      }
      args = applyArgScope(argScopers, channel, activeSession, args);

      if (channel === 'auth:logout') {
        if (activeSessionToken) {
          db.deleteSession(activeSessionToken);
        }
        clearActiveSession();
        return { success: true };
      }

      // Proteção contra força bruta no desktop: mesma chave e mensagem do Express
      // (login e redefinição por pergunta secreta; origem local fixa 'ipc').
      const attemptKey = loginAttemptKey(channel, args, activeSession);
      if (attemptKey) {
        const lockCheck = checkLoginLock(attemptKey, 'ipc');
        if (!lockCheck.allowed) {
          return {
            success: false,
            error: `Muitas tentativas incorretas. Tente novamente em alguns minutos. (${lockCheck.lockTimeLeft}s)`
          };
        }
      }

      const res = await runAsActor(activeSession, () => fn(...args));

      recordAttemptResult(channel, attemptKey, res, 'ipc');

      if (channel === 'auth:login' && res && res.success) {
        activeSessionToken = db.createSession(res.user);
        activeSession = db.getSession(activeSessionToken);
      }

      return res;
    });
  }

  // Troca o handler genérico por uma versão nativa do desktop, com a mesma política de acesso.
  function overrideChannel(channel, fn) {
    ipcMain.removeHandler(channel);
    ipcMain.handle(channel, async (event, payload) => {
      assertTrustedSender(event);
      assertValidArgs(channel, [payload]);
      refreshActiveSession();
      assertChannelAccess(channel, [payload]);
      return runAsActor(activeSession, () => fn(payload));
    });
  }

  // Aplica a alteração do opt-in LAN imediatamente, sem reiniciar o app
  overrideChannel('server:setLanEnabled', async (payload) => {
    const res = await handlers['server:setLanEnabled'](payload);
    if (res && res.success) {
      onLanChange(!!res.lanEnabled);
    }
    return res;
  });

  // Sem saveWithDialog: aqui uma falha rejeita a chamada e o cancelamento não traz mensagem.
  overrideChannel('backup:export', async () => {
    const { filePath } = await dialog.showSaveDialog({
      defaultPath: `backup-financeiro-${new Date().toISOString().split('T')[0]}.db`,
      filters: [{ name: 'Database', extensions: ['db'] }]
    });
    if (filePath) { await db.backup(filePath); return { success: true }; }
    return { success: false };
  });

  overrideChannel('backup:exportExcel', (payload) => {
    const { userId, month, year, type } = payload || {};
    return saveWithDialog({
      defaultPath: type === 'monthly'
        ? `relatorio-mensal-${year}-${String(month).padStart(2, '0')}.xlsx`
        : `relatorio-anual-${year}.xlsx`,
      filter: { name: 'Excel Workbook', extensions: ['xlsx'] },
      errorLabel: 'Erro na exportação Excel nativa:',
      write: async (filePath) => {
        const res = await handlers['backup:exportExcel']({ userId, month, year, type });
        if (!(res && res.success && res.content)) return res;
        fs.writeFileSync(filePath, Buffer.from(res.content, 'base64'));
        return { success: true, filePath };
      },
    });
  });

  overrideChannel('backup:exportJson', (payload) => {
    const { userId } = payload || {};
    return saveWithDialog({
      defaultPath: `backup-financeiro-${new Date().toISOString().split('T')[0]}.json`,
      filter: { name: 'Arquivo JSON', extensions: ['json'] },
      errorLabel: 'Erro ao exportar JSON nativo:',
      write: (filePath) => {
        fs.writeFileSync(filePath, JSON.stringify(db.exportFullJson(userId), null, 2), 'utf8');
        return { success: true, filePath };
      },
    });
  });

  overrideChannel('backup:exportCsv', (payload) => {
    const { userId, month, year, type } = payload || {};
    return saveWithDialog({
      defaultPath: type === 'monthly'
        ? `extrato-${year}-${String(month).padStart(2, '0')}.csv`
        : `extrato-anual-${year}.csv`,
      filter: { name: 'Arquivo CSV', extensions: ['csv'] },
      errorLabel: 'Erro ao exportar CSV nativo:',
      write: (filePath) => {
        fs.writeFileSync(filePath, db.exportTransactionsCsv({ userId, month, year, type }), 'utf8');
        return { success: true, filePath };
      },
    });
  });

  return { refreshActiveSession };
}

module.exports = { RENDERER_DIR, isTrustedSender, assertTrustedSender, registerDesktopIpc };
