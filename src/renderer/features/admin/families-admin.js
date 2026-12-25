/**
 * src/renderer/features/admin/families-admin.js
 * Painel do ADM Geral: famílias do servidor, quotas, logs e acesso ao ambiente de uma família.
 */

function renderLogsInConsole(logs) {
  const container = document.querySelector('.adm-logs-console');
  if (!container) return;

  if (!logs || logs.length === 0) {
    container.innerHTML = '<div style="color:var(--text-muted); padding: 10px;">Nenhum log registrado para este filtro.</div>';
    return;
  }

  container.innerHTML = logs.map(l => {
    const type = l.event_type;
    const message = l.message.toLowerCase();
    let highlight = null;
    if (type.startsWith('error') || type.includes('delete') || message.includes('erro') || message.includes('exclui')) highlight = 'var(--danger)';
    else if (type.includes('register') || type.includes('create')) highlight = '#3b82f6';

    return `
      <div class="adm-log-entry" style="${highlight ? `border-left: 2px solid ${highlight}; padding-left: 8px; margin-bottom: 6px;` : ''}">
        <span class="log-time">[${H(fmt.time(l.created_at))}]</span>
        <span style="color: ${highlight || 'var(--accent-light)'}; font-weight:600; margin-right: 6px;">${H(type)}</span>
        <span>${H(l.message)}</span>
      </div>
    `;
  }).join('');
}

function _familyRowHtml(f) {
  return `
    <tr>
      <td style="font-weight: 600; color: var(--accent-light);">${H(f.name)}</td>
      <td>${H(fmt.date(f.created_at))}</td>
      <td style="text-align: center;">${H(f.user_count)} / ${H(f.quota_users)}</td>
      <td style="text-align: center;">${H(f.account_count)} / ${H(f.quota_accounts)}</td>
      <td style="text-align: center; color: var(--text-secondary);">${H(f.transaction_count)}</td>
      <td style="font-weight: 600; color: #ef4444;">${fmt.currency(f.total_expense)}</td>
      <td>
        <div style="display: flex; gap: 6px; justify-content: center; align-items: center;">
          <button class="btn btn-secondary btn-sm btn-view-family-logs" data-id="${H(f.id)}" data-name="${H(f.name)}" style="background: rgba(59, 130, 246, 0.15); border-color: rgba(59, 130, 246, 0.3); color: #60a5fa;" title="Ver logs de atividades desta família">🪵 Logs</button>
          <button class="btn btn-secondary btn-sm btn-edit-family" data-id="${H(f.id)}" title="Editar quotas e limites da família">✏️ Editar</button>
          ${f.id === 1
            ? `<span style="font-size:12px;opacity:0.5;color:var(--text-muted);" title="A Família Mestra não pode ser excluída">🔒 Mestra</span>`
            : `<button class="btn btn-primary btn-sm btn-access-family" data-id="${H(f.id)}" style="background: var(--accent); border-color: var(--accent); color: white;" title="Acessar painel e dados desta família">👁️ Acessar</button>
               <button class="btn btn-danger btn-sm btn-delete-family" data-id="${H(f.id)}" data-name="${H(f.name)}">Excluir</button>`
          }
        </div>
      </td>
    </tr>
  `;
}

/** Entra no ambiente da família como o responsável dela, guardando o ADM em sessionStorage para poder voltar. */
async function _accessFamily(familyId, familyName) {
  const members = await window.api.auth.getUsers({ familyId });
  if (!members || members.length === 0) {
    toast('Esta família ainda não possui nenhum membro cadastrado para visualização!', 'error');
    return;
  }
  const targetUser = members.find(u => u.profile_type === 2) || members.find(u => u.profile_type === 3) || members[0];

  sessionStorage.setItem('impersonator_adm', JSON.stringify(State.user));
  if (familyName) {
    State.familyName = familyName;
    localStorage.setItem('financeiro_family_name', familyName);
    localStorage.setItem('financeiro_family_id', familyId);
  }

  await startApp(targetUser);
  toast(`Acessando ambiente da ${State.familyName || familyName} como ${targetUser.name}...`);
  navigate('dashboard');
}

async function _deleteFamily(id, name) {
  if (!confirm(`Atenção: Excluir a "${name}" irá apagar todos os usuários, contas, lançamentos e metas pertencentes a ela de forma IRREVERSÍVEL! Deseja continuar?`)) return;
  const r = await window.api.families.delete(id);
  if (r.success) {
    toast(`Família "${name}" excluída com sucesso.`);
    renderFamilies();
  } else {
    toast(`Erro ao excluir: ` + r.error, 'error');
  }
}

async function renderFamilies() {
  const page = document.getElementById('page-families');
  if (!page) return;

  if (!State.user || (State.user.profile_type !== 1 && State.user.is_system_admin !== 1)) {
    page.innerHTML = `
      <div style="padding: 50px 20px; text-align: center; color: var(--text-muted);">
        <div style="font-size: 52px; margin-bottom: 16px;">🔒</div>
        <h3 style="font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px;">Acesso Restrito ao ADM Geral</h3>
        <p style="font-size: 13px; max-width: 450px; margin: 0 auto 20px auto; line-height: 1.5;">
          Este painel é exclusivo para o Administrador Global Master / Dono do Aplicativo para gestão de múltiplas famílias.
        </p>
        <button class="btn btn-primary" data-action="navigate" data-page="dashboard">Voltar ao Dashboard</button>
      </div>
    `;
    return;
  }

  page.innerHTML = '<div style="padding:20px;color:var(--text-muted)">Carregando painel administrativo...</div>';

  try {
    const [families, logs] = await Promise.all([
      window.api.families.getAll(),
      window.api.logs.get()
    ]);

    page.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">Famílias & Governança Geral</h2>
          <p class="page-subtitle">Monitore as famílias cadastradas, quotas de uso e logs de atividades do VPS.</p>
        </div>
      </div>

      <div class="adm-families-grid">
        <div class="adm-card" style="grid-column: span 2; overflow-x: auto;">
          <div style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
            <span>👥 Famílias no Servidor</span>
            <button class="btn btn-primary btn-sm" id="btn-adm-new-family">+ Criar Família</button>
          </div>
          <table class="adm-table">
            <thead>
              <tr>
                <th>Nome da Família</th>
                <th>Data de Criação</th>
                <th style="text-align: center;">Membros / Quota</th>
                <th style="text-align: center;">Contas / Quota</th>
                <th style="text-align: center;">Transações</th>
                <th style="text-align: center;">Volume Gasto</th>
                <th style="text-align: center;">Ações</th>
              </tr>
            </thead>
            <tbody>
              ${families.map(_familyRowHtml).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Nenhuma família cadastrada</td></tr>'}
            </tbody>
          </table>
        </div>

        <div class="adm-card" style="display: flex; flex-direction: column; max-height: 500px;">
          <div style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
            <span>💻 Logs do Servidor (VPS)</span>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span id="active-log-filter" style="font-size: 12px; color: var(--text-secondary); font-weight: 500;">Filtro: Todos</span>
              <button class="btn btn-secondary btn-sm" id="btn-clear-log-filter" style="display: none; padding: 2px 8px; font-size: 11px;">✕ Limpar</button>
            </div>
          </div>
          <div class="adm-logs-console" style="flex-grow: 1; overflow-y: auto;">
            <!-- Renderizado dinamicamente -->
          </div>
        </div>
      </div>

      <div class="settings-section" style="margin-top: 24px;">
        <div class="settings-section-title">🔧 Guia de Suporte ao Cliente (Troubleshooting)</div>
        <div class="card" style="padding: 20px; background: rgba(16, 185, 129, 0.02); border: 1px solid var(--border);">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
              <h4 style="margin: 0 0 10px 0; color: var(--accent-light); font-size: 14px; font-weight: 700;">🧩 Diagnóstico por Logs</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: var(--text-secondary); line-height: 1.6;">
                <li><strong>Erros de Login/Acesso:</strong> Filtrar por <code>auth:login</code>. Senhas incorretas ou usuários inexistentes serão indicados nos logs de erro.</li>
                <li><strong>Lançamentos Duplicados ou Perdidos:</strong> O log <code>transaction:create</code> e <code>transaction:delete</code> mostra exatamente quem fez a ação, o valor e a descrição.</li>
                <li><strong>Excesso de Quotas:</strong> Se o cliente não conseguir criar contas ou membros, verifique se atingiu o limite da família. O log registrará as tentativas de criação frustradas.</li>
              </ul>
            </div>
            <div>
              <h4 style="margin: 0 0 10px 0; color: var(--accent-light); font-size: 14px; font-weight: 700;">👑 Ações Administrativas Avançadas</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: var(--text-secondary); line-height: 1.6;">
                <li><strong>Acessar Ambiente:</strong> O botão <span style="color:var(--accent-light)">👁️ Acessar</span> faz "impersonation" (login simulado) no perfil do responsável daquela família para você ver exatamente o que ele está vendo no dashboard.</li>
                <li><strong>Limpar Cache:</strong> Caso o navegador do celular do cliente mostre dados desatualizados, peça para ele puxar a tela para baixo ou limpar os dados de navegação.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;

    renderLogsInConsole(logs);

    const filterLabel = document.getElementById('active-log-filter');
    const clearFilterBtn = document.getElementById('btn-clear-log-filter');
    const setLogFilter = (name, color, clearDisplay) => {
      filterLabel.textContent = `Filtro: ${name}`;
      filterLabel.style.color = color;
      clearFilterBtn.style.display = clearDisplay;
    };
    clearFilterBtn.onclick = async () => {
      setLogFilter('Todos', 'var(--text-secondary)', 'none');
      try {
        renderLogsInConsole(await window.api.logs.get());
      } catch (e) {
        console.error(e);
      }
    };

    const onFamilyButton = (selector, action) => document.querySelectorAll(selector).forEach(btn => {
      const family = families.find(f => f.id === parseInt(btn.dataset.id));
      btn.onclick = () => action(family.id, family.name);
    });
    onFamilyButton('.btn-view-family-logs', async (id, name) => {
      setLogFilter(name, 'var(--accent-light)', 'block');
      try {
        renderLogsInConsole(await window.api.logs.getByFamily(id));
      } catch (e) {
        console.error(e);
        toast('Erro ao buscar logs da família', 'error');
      }
    });
    onFamilyButton('.btn-edit-family', id => openAdmEditFamilyModal(id));
    onFamilyButton('.btn-access-family', (id, name) => _accessFamily(id, name.trim()));
    onFamilyButton('.btn-delete-family', _deleteFamily);

    document.getElementById('btn-adm-new-family').onclick = openAdmNewFamilyModal;

  } catch (err) {
    console.error('Error rendering families dashboard:', err);
    page.innerHTML = `<div style="padding:20px;color:#ef4444">Erro ao carregar o painel administrativo: ${H(err.message)}</div>`;
  }
}

function openAdmNewFamilyModal() {
  Modal.open('👑 Nova Família & Admin', `
    <div class="form-group">
      <label>Nome da Família</label>
      <input type="text" id="adm-family-name" placeholder="Ex: Família Souza">
    </div>
    
    <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
      <div class="form-group" style="margin-bottom: 0;">
        <label>Membros Máximos (Quota)</label>
        <input type="number" id="adm-family-quota-users" min="1" max="50" value="6">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label>Contas Máximas (Quota)</label>
        <input type="number" id="adm-family-quota-accounts" min="1" max="100" value="10">
      </div>
    </div>
    
    <div style="border-top: 1px dashed var(--border); margin: 15px 0;"></div>
    <div style="font-size: 12px; font-weight: 600; color: var(--accent-light); margin-bottom: 8px;">Membro Administrador Local (Adm da Família)</div>
    
    <div class="form-group">
      <label>Nome Completo do Adm da Família</label>
      <input type="text" id="adm-user-name" placeholder="Ex: Carlos Souza">
    </div>
    
    <div class="form-group">
      <label>Nome de Usuário</label>
      <input type="text" id="adm-user-username" placeholder="Ex: carlos_souza">
    </div>
    
    <div class="form-group">
      <label>Senha de Acesso</label>
      <input type="password" id="adm-user-password" placeholder="Defina a senha inicial">
    </div>
    
    <p class="auth-error" id="adm-family-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:16px">
      <button class="btn btn-secondary" id="adm-family-cancel">Cancelar</button>
      <button class="btn btn-primary" id="adm-family-save">Criar Família & Admin</button>
    </div>
  `);

  document.getElementById('adm-family-cancel').onclick = Modal.close;
  document.getElementById('adm-family-save').onclick = async () => {
    const familyName = document.getElementById('adm-family-name').value.trim();
    const quota_users = parseInt(document.getElementById('adm-family-quota-users').value) || 6;
    const quota_accounts = parseInt(document.getElementById('adm-family-quota-accounts').value) || 10;
    
    const name = document.getElementById('adm-user-name').value.trim();
    const username = document.getElementById('adm-user-username').value.trim();
    const password = document.getElementById('adm-user-password').value;
    const errEl = document.getElementById('adm-family-error');

    errEl.textContent = '';
    if (!familyName || !name || !username || !password) {
      errEl.textContent = 'Preencha todos os campos obrigatórios!';
      return;
    }
    
    if (password.length < 4) {
      errEl.textContent = 'A senha deve conter no mínimo 4 caracteres!';
      return;
    }
    
    if (quota_users <= 0 || quota_accounts <= 0) {
      errEl.textContent = 'As quotas devem ser maiores do que zero!';
      return;
    }

    const r = await window.api.auth.register({ 
      name, 
      username, 
      password, 
      familyName, 
      quota_users, 
      quota_accounts 
    });
    if (r.success) {
      toast(`Família "${familyName}" criada com sucesso!`);
      Modal.close();
      renderFamilies();
    } else {
      errEl.textContent = r.error || 'Erro ao registrar nova família.';
    }
  };
}

async function openAdmEditFamilyModal(familyId) {
  const families = await window.api.families.getAll();
  const f = families.find(fam => fam.id === familyId);
  if (!f) return;

  Modal.open('✏️ Editar Família & Quotas', `
    <div class="form-group">
      <label>Nome da Família</label>
      <input type="text" id="edit-fam-name" value="${H(f.name)}">
    </div>
    
    <div style="border-top: 1px dashed var(--border); margin: 15px 0;"></div>
    <div style="font-size: 12px; font-weight: 600; color: var(--accent-light); margin-bottom: 12px;">Limites de Quotas de Uso</div>
    
    <div class="form-group">
      <label>Quota de Usuários (Máximo de Perfis)</label>
      <input type="number" id="edit-fam-quota-users" min="1" max="50" value="${H(f.quota_users)}">
    </div>
    
    <div class="form-group">
      <label>Quota de Contas Bancárias (Máximo)</label>
      <input type="number" id="edit-fam-quota-accounts" min="1" max="100" value="${H(f.quota_accounts)}">
    </div>
    
    <p class="auth-error" id="edit-fam-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:16px">
      <button class="btn btn-secondary" id="edit-fam-cancel">Cancelar</button>
      <button class="btn btn-primary" id="edit-fam-save">Salvar Alterações</button>
    </div>
  `);

  document.getElementById('edit-fam-cancel').onclick = Modal.close;
  document.getElementById('edit-fam-save').onclick = async () => {
    const name = document.getElementById('edit-fam-name').value.trim();
    const quota_users = parseInt(document.getElementById('edit-fam-quota-users').value);
    const quota_accounts = parseInt(document.getElementById('edit-fam-quota-accounts').value);
    const errEl = document.getElementById('edit-fam-error');

    errEl.textContent = '';
    if (!name || isNaN(quota_users) || isNaN(quota_accounts)) {
      errEl.textContent = 'Preencha todos os campos obrigatórios!';
      return;
    }
    
    if (quota_users <= 0 || quota_accounts <= 0) {
      errEl.textContent = 'As quotas devem ser maiores do que zero!';
      return;
    }

    const r = await window.api.families.update({ id: familyId, name, quota_users, quota_accounts });
    if (r.success) {
      toast(`Família "${name}" atualizada com sucesso!`);
      Modal.close();
      renderFamilies();
    } else {
      errEl.textContent = r.error || 'Erro ao salvar alterações da família.';
    }
  };
}
