(()=>{var Q=Object.defineProperty;var n=(b,E)=>Q(b,"name",{value:E,configurable:!0});(function(){"use strict";function b(e){const t=document.querySelector(".adm-logs-console");if(t){if(!e||e.length===0){t.innerHTML='<div style="color:var(--text-muted); padding: 10px;">Nenhum log registrado para este filtro.</div>';return}t.innerHTML=e.map(o=>{const a=o.event_type,d=o.message.toLowerCase();let s=null;return a.startsWith("error")||a.includes("delete")||d.includes("erro")||d.includes("exclui")?s="var(--danger)":(a.includes("register")||a.includes("create"))&&(s="#3b82f6"),`
      <div class="adm-log-entry" style="${s?`border-left: 2px solid ${s}; padding-left: 8px; margin-bottom: 6px;`:""}">
        <span class="log-time">[${H(fmt.time(o.created_at))}]</span>
        <span style="color: ${s||"var(--accent-light)"}; font-weight:600; margin-right: 6px;">${H(a)}</span>
        <span>${H(o.message)}</span>
      </div>
    `}).join("")}}n(b,"renderLogsInConsole");function E(e){return`
    <tr>
      <td style="font-weight: 600; color: var(--accent-light);">${H(e.name)}</td>
      <td>${H(fmt.date(e.created_at))}</td>
      <td style="text-align: center;">${H(e.user_count)} / ${H(e.quota_users)}</td>
      <td style="text-align: center;">${H(e.account_count)} / ${H(e.quota_accounts)}</td>
      <td style="text-align: center; color: var(--text-secondary);">${H(e.transaction_count)}</td>
      <td style="font-weight: 600; color: #ef4444;">${fmt.currency(e.total_expense)}</td>
      <td>
        <div style="display: flex; gap: 6px; justify-content: center; align-items: center;">
          <button class="btn btn-secondary btn-sm btn-view-family-logs" data-id="${H(e.id)}" data-name="${H(e.name)}" style="background: rgba(59, 130, 246, 0.15); border-color: rgba(59, 130, 246, 0.3); color: #60a5fa;" title="Ver logs de atividades desta fam\xEDlia">\u{1FAB5} Logs</button>
          <button class="btn btn-secondary btn-sm btn-edit-family" data-id="${H(e.id)}" title="Mudar nome e limites da fam\xEDlia">\u270F\uFE0F Editar</button>
          ${e.id===1?'<span style="font-size:12px;opacity:0.5;color:var(--text-muted);" title="A Fam\xEDlia Mestra n\xE3o pode ser exclu\xEDda">\u{1F512} Mestra</span>':`<button class="btn btn-primary btn-sm btn-access-family" data-id="${H(e.id)}" style="background: var(--accent); border-color: var(--accent); color: white;" title="Acessar painel e dados desta fam\xEDlia">\u{1F441}\uFE0F Acessar</button>
               <button class="btn btn-danger btn-sm btn-delete-family" data-id="${H(e.id)}" data-name="${H(e.name)}">Excluir</button>`}
        </div>
      </td>
    </tr>
  `}n(E,"_familyRowHtml");async function N(e,t){const o=await window.api.auth.getUsers({familyId:e});if(!o||o.length===0){toast("Esta fam\xEDlia ainda n\xE3o tem ningu\xE9m cadastrado.","error");return}const a=o.find(d=>d.profile_type===2)||o.find(d=>d.profile_type===3)||o[0];sessionStorage.setItem("impersonator_adm",JSON.stringify(State.user)),t&&(State.familyName=t,localStorage.setItem("financeiro_family_name",t),localStorage.setItem("financeiro_family_id",e)),await startApp(a),toast(`Acessando ambiente da ${State.familyName||t} como ${a.name}...`),navigate("dashboard")}n(N,"_accessFamily");async function M(e,t){if(!confirm(`Aten\xE7\xE3o: Excluir a "${t}" ir\xE1 apagar todos os usu\xE1rios, contas, lan\xE7amentos e metas pertencentes a ela de forma IRREVERS\xCDVEL! Deseja continuar?`))return;const o=await window.api.families.delete(e);o.success?(toast(`Fam\xEDlia "${t}" exclu\xEDda com sucesso.`),h()):toast("N\xE3o deu para excluir: "+o.error,"error")}n(M,"_deleteFamily");async function h(){const e=document.getElementById("page-families");if(e){if(!State.user||State.user.profile_type!==1&&State.user.is_system_admin!==1){e.innerHTML=`
      <div style="padding: 50px 20px; text-align: center; color: var(--text-muted);">
        <div style="font-size: 52px; margin-bottom: 16px;">\u{1F512}</div>
        <h3 style="font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px;">S\xF3 para o administrador</h3>
        <p style="font-size: 13px; max-width: 450px; margin: 0 auto 20px auto; line-height: 1.5;">
          S\xF3 quem administra o app pode abrir esta tela.
        </p>
        <button class="btn btn-primary" data-action="navigate" data-page="dashboard">Voltar para o In\xEDcio</button>
      </div>
    `;return}e.innerHTML='<div style="padding:20px;color:var(--text-muted)">Carregando painel administrativo...</div>';try{const[t,o]=await Promise.all([window.api.families.getAll(),window.api.logs.get()]);e.innerHTML=`
      <div class="page-header">
        <div>
          <h2 class="page-title">Fam\xEDlias</h2>
          <p class="page-subtitle">As fam\xEDlias que usam o app, o limite de cada uma e o que aconteceu.</p>
        </div>
      </div>

      <div class="adm-families-grid">
        <div class="adm-card" style="overflow-x: auto;">
          <div style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; align-items: center;">
            <span>\u{1F465} Fam\xEDlias</span>
            <button class="btn btn-primary btn-sm" id="btn-adm-new-family">+ Criar fam\xEDlia</button>
          </div>
          <table class="adm-table">
            <thead>
              <tr>
                <th>Nome da Fam\xEDlia</th>
                <th>Data de Cria\xE7\xE3o</th>
                <th style="text-align: center;">Pessoas / limite</th>
                <th style="text-align: center;">Contas / limite</th>
                <th style="text-align: center;">Lan\xE7amentos</th>
                <th style="text-align: center;">Volume Gasto</th>
                <th style="text-align: center;">A\xE7\xF5es</th>
              </tr>
            </thead>
            <tbody>
              ${t.map(E).join("")||'<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Nenhuma fam\xEDlia cadastrada</td></tr>'}
            </tbody>
          </table>
        </div>

        <div class="adm-card" style="display: flex; flex-direction: column; max-height: 500px;">
          <div style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
            <span>\u{1F4BB} O que aconteceu no app</span>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span id="active-log-filter" style="font-size: 12px; color: var(--text-secondary); font-weight: 500;">Filtro: Todos</span>
              <button class="btn btn-secondary btn-sm" id="btn-clear-log-filter" style="display: none; padding: 2px 8px; font-size: 12px;">\u2715 Limpar</button>
            </div>
          </div>
          <div class="adm-logs-console" style="flex-grow: 1; overflow-y: auto;">
            <!-- Renderizado dinamicamente -->
          </div>
        </div>
      </div>

      <div class="settings-section" style="margin-top: 24px;">
        <div class="settings-section-title">\u{1F527} Guia de Suporte ao Cliente (Troubleshooting)</div>
        <div class="card" style="padding: 20px; background: rgba(16, 185, 129, 0.02); border: 1px solid var(--border);">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;">
            <div>
              <h4 style="margin: 0 0 10px 0; color: var(--accent-light); font-size: 14px; font-weight: 700;">\u{1F9E9} Diagn\xF3stico por Logs</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: var(--text-secondary); line-height: 1.6;">
                <li><strong>Erros de Login/Acesso:</strong> Filtrar por <code>auth:login</code>. Senhas incorretas ou usu\xE1rios inexistentes ser\xE3o indicados nos logs de erro.</li>
                <li><strong>Lan\xE7amentos Duplicados ou Perdidos:</strong> O log <code>transaction:create</code> e <code>transaction:delete</code> mostra exatamente quem fez a a\xE7\xE3o, o valor e a descri\xE7\xE3o.</li>
                <li><strong>Limite cheio:</strong> Se o cliente n\xE3o conseguir criar contas ou membros, verifique se atingiu o limite da fam\xEDlia. O log registrar\xE1 as tentativas de cria\xE7\xE3o frustradas.</li>
              </ul>
            </div>
            <div>
              <h4 style="margin: 0 0 10px 0; color: var(--accent-light); font-size: 14px; font-weight: 700;">\u{1F451} A\xE7\xF5es Administrativas Avan\xE7adas</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: var(--text-secondary); line-height: 1.6;">
                <li><strong>Acessar Ambiente:</strong> O bot\xE3o <span style="color:var(--accent-light)">\u{1F441}\uFE0F Acessar</span> faz "impersonation" (login simulado) no perfil do respons\xE1vel daquela fam\xEDlia para voc\xEA ver exatamente o que ele est\xE1 vendo no dashboard.</li>
                <li><strong>Limpar Cache:</strong> Caso o navegador do celular do cliente mostre dados desatualizados, pe\xE7a para ele puxar a tela para baixo ou limpar os dados de navega\xE7\xE3o.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `,b(o);const a=document.getElementById("active-log-filter"),d=document.getElementById("btn-clear-log-filter"),s=n((r,u,g)=>{a.textContent=`Filtro: ${r}`,a.style.color=u,d.style.display=g},"setLogFilter");d.onclick=async()=>{s("Todos","var(--text-secondary)","none");try{b(await window.api.logs.get())}catch(r){console.error(r)}};const c=n((r,u)=>document.querySelectorAll(r).forEach(g=>{const $=t.find(z=>z.id===parseInt(g.dataset.id));g.onclick=()=>u($.id,$.name)}),"onFamilyButton");c(".btn-view-family-logs",async(r,u)=>{s(u,"var(--accent-light)","block");try{b(await window.api.logs.getByFamily(r))}catch(g){console.error(g),toast("N\xE3o deu para abrir os registros","error")}}),c(".btn-edit-family",r=>S(r)),c(".btn-access-family",(r,u)=>N(r,u.trim())),c(".btn-delete-family",M),document.getElementById("btn-adm-new-family").onclick=_}catch(t){console.error("Error rendering families dashboard:",t),e.innerHTML=`<div style="padding:20px;color:#ef4444">Erro ao carregar o painel administrativo: ${H(t.message)}</div>`}}}n(h,"renderFamilies");function _(){Modal.open("Nova fam\xEDlia",`
    <div class="form-group">
      <label>Nome da Fam\xEDlia</label>
      <input type="text" id="adm-family-name" placeholder="Ex: Fam\xEDlia Souza">
    </div>
    
    <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
      <div class="form-group" style="margin-bottom: 0;">
        <label>Quantas pessoas</label>
        <input type="number" id="adm-family-quota-users" min="1" max="50" value="6">
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label>Quantas contas</label>
        <input type="number" id="adm-family-quota-accounts" min="1" max="100" value="10">
      </div>
    </div>
    
    <div style="border-top: 1px dashed var(--border); margin: 15px 0;"></div>
    <div style="font-size: 12px; font-weight: 600; color: var(--accent-light); margin-bottom: 8px;">Respons\xE1vel pela fam\xEDlia</div>
    
    <div class="form-group">
      <label>Nome do respons\xE1vel</label>
      <input type="text" id="adm-user-name" placeholder="Ex: Carlos Souza">
    </div>
    
    <div class="form-group">
      <label>Nome para entrar</label>
      <input type="text" id="adm-user-username" placeholder="Ex: carlos_souza">
    </div>
    
    <div class="form-group">
      <label>Senha</label>
      <input type="password" id="adm-user-password" placeholder="8 letras ou n\xFAmeros, ou mais">
    </div>
    
    <p class="auth-error" id="adm-family-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:16px">
      <button class="btn btn-secondary" id="adm-family-cancel">Cancelar</button>
      <button class="btn btn-primary" id="adm-family-save">Criar fam\xEDlia</button>
    </div>
  `),document.getElementById("adm-family-cancel").onclick=Modal.close,document.getElementById("adm-family-save").onclick=async()=>{const e=document.getElementById("adm-family-name").value.trim(),t=parseInt(document.getElementById("adm-family-quota-users").value)||6,o=parseInt(document.getElementById("adm-family-quota-accounts").value)||10,a=document.getElementById("adm-user-name").value.trim(),d=document.getElementById("adm-user-username").value.trim(),s=document.getElementById("adm-user-password").value,c=document.getElementById("adm-family-error");if(c.textContent="",!e||!a||!d||!s){c.textContent="Preencha todos os campos obrigat\xF3rios!";return}if(s.length<4){c.textContent="A senha deve conter no m\xEDnimo 4 caracteres!";return}if(t<=0||o<=0){c.textContent="Os limites precisam ser maiores que zero.";return}const r=await window.api.auth.register({name:a,username:d,password:s,familyName:e,quota_users:t,quota_accounts:o});r.success?(toast(`Fam\xEDlia "${e}" criada com sucesso!`),Modal.close(),h()):c.textContent=r.error||"Erro ao registrar nova fam\xEDlia."}}n(_,"openAdmNewFamilyModal");async function S(e){const o=(await window.api.families.getAll()).find(a=>a.id===e);o&&(Modal.open("\u270F\uFE0F Editar fam\xEDlia",`
    <div class="form-group">
      <label>Nome da Fam\xEDlia</label>
      <input type="text" id="edit-fam-name" value="${H(o.name)}">
    </div>
    
    <div style="border-top: 1px dashed var(--border); margin: 15px 0;"></div>
    <div style="font-size: 12px; font-weight: 600; color: var(--accent-light); margin-bottom: 12px;">Limites da fam\xEDlia</div>
    
    <div class="form-group">
      <label>Quantas pessoas</label>
      <input type="number" id="edit-fam-quota-users" min="1" max="50" value="${H(o.quota_users)}">
    </div>
    
    <div class="form-group">
      <label>Quantas contas</label>
      <input type="number" id="edit-fam-quota-accounts" min="1" max="100" value="${H(o.quota_accounts)}">
    </div>
    
    <p class="auth-error" id="edit-fam-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:16px">
      <button class="btn btn-secondary" id="edit-fam-cancel">Cancelar</button>
      <button class="btn btn-primary" id="edit-fam-save">Salvar Altera\xE7\xF5es</button>
    </div>
  `),document.getElementById("edit-fam-cancel").onclick=Modal.close,document.getElementById("edit-fam-save").onclick=async()=>{const a=document.getElementById("edit-fam-name").value.trim(),d=parseInt(document.getElementById("edit-fam-quota-users").value),s=parseInt(document.getElementById("edit-fam-quota-accounts").value),c=document.getElementById("edit-fam-error");if(c.textContent="",!a||isNaN(d)||isNaN(s)){c.textContent="Preencha todos os campos obrigat\xF3rios!";return}if(d<=0||s<=0){c.textContent="Os limites precisam ser maiores que zero.";return}const r=await window.api.families.update({id:e,name:a,quota_users:d,quota_accounts:s});r.success?(toast(`Fam\xEDlia "${a}" atualizada com sucesso!`),Modal.close(),h()):c.textContent=r.error||"Erro ao salvar altera\xE7\xF5es da fam\xEDlia."})}n(S,"openAdmEditFamilyModal");const C=n((e,t,o,a)=>`
  <button type="button" class="dedup-tab-btn ${a?"active":""}" id="dedup-tab-${e}">
    <span>${t}</span>
    <span class="badge" style="font-size: 12px; padding: 2px 7px; background: rgba(0,0,0,0.2);">${o}</span>
  </button>`,"_dedupTabHtml"),A=n((e,t,o,a)=>`
  <div style="text-align: center; padding: 36px 10px; background: rgba(255,255,255,0.01); border-radius: 8px; border: 1px dashed var(--border);">
    <div style="font-size: 40px; margin-bottom: 8px;">${e}</div>
    <div style="font-size: 15px; font-weight: 700; color: ${o};">${t}</div>
    <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">${a}</div>
  </div>`,"_dedupEmptyHtml"),k=n((e,t)=>`
  <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 8px; padding: 10px;">
    <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
      <span>${t==="A"?"Primeiro":"Segundo"}</span>
      <span class="badge" style="font-size: 12px; padding: 1px 5px;">${e.is_paid?"\u2705 Pago":"\u23F3 Falta pagar"}</span>
    </div>
    <div style="font-size: 13px; font-weight: 700; color: var(--text-primary); margin-bottom: 2px;">${H(e.description||"Sem descri\xE7\xE3o")}</div>
    <div style="font-size: 14px; font-weight: 800; color: ${e.type==="expense"?"#f87171":"var(--accent-light)"}; margin-bottom: 6px;">
      ${fmt.currency(e.amount)}
    </div>
    <div style="font-size: 12px; color: var(--text-muted);">\u{1F4C5} <strong>${H(fmt.date(e.date))}</strong></div>
    <div style="font-size: 12px; color: var(--text-muted);">\u{1F464} <strong>${H(e.user_name||"Usu\xE1rio")}</strong></div>
    <div style="font-size: 12px; color: var(--text-muted);">\u{1F3E6} <strong>${H(e.account_name||"N\xE3o informada")}</strong></div>
  </div>`,"_dedupTxHtml"),w=n(e=>e>=95?"exact":e>=80?"high":"medium","_dedupLevel"),P={exact:"\u{1F7E2} Quase certeza",high:"\u{1F7E1} Prov\xE1vel",medium:"\u{1F535} Talvez"};function j(e,t){const{tx1:o,tx2:a}=e,d=w(e.score),s=`data-primary-id="${H(o.id)}" data-dup-id="${H(a.id)}"`;return`
    <div class="card dedup-pair-card" style="border: 1px solid var(--border); background: var(--bg-surface); padding: 14px; border-radius: var(--radius-sm);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px dashed var(--border); padding-bottom: 8px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <input type="checkbox" class="chk-dup-pair" data-pair-idx="${t}" ${s} style="width: 22px; height: 22px; cursor: pointer;" aria-label="Escolher este par">
          <span class="badge dedup-badge-${d}" style="font-size: 12px; font-weight: 800; padding: 3px 8px; border-radius: 12px;">
            ${P[d]}
          </span>
        </div>
        
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 12px;">
        ${k(o,"A")}
        ${k(a,"B")}
      </div>

      <div style="display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap;">
        <button type="button" class="btn btn-secondary btn-sm btn-dismiss-dup" ${s}>
          S\xE3o dois gastos
        </button>
        <button type="button" class="btn btn-primary btn-sm btn-merge-dup" ${s}>
          \xC9 o mesmo: juntar em um
        </button>
      </div>
    </div>`}n(j,"_dedupPairHtml");function D(e){const t=e.status==="merged";return`
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); gap: 12px;">
      <div>
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
          <span class="badge" style="font-size: 12px; font-weight: 700; background: ${t?"rgba(16, 185, 129, 0.15)":"rgba(100, 116, 139, 0.15)"}; color: ${t?"#10b981":"var(--text-muted)"}; border: 1px solid ${t?"#10b98144":"var(--border)"}">
            ${t?"Juntado em um":"S\xE3o dois gastos"}
          </span>
          <span style="font-size: 12px; color: var(--text-muted);">${H(fmt.time(e.updated_at))} \u2022 ${H(fmt.date(e.updated_at))}</span>
        </div>
        <div style="font-size: 12px; color: var(--text-primary); line-height: 1.4;">
          <strong>${H(e.tx1_desc||"Primeiro")}</strong> (${fmt.currency(e.tx1_amount)})
          &nbsp;\u2194&nbsp;
          <strong>${H(e.tx2_desc||"Segundo")}</strong> (${fmt.currency(e.tx2_amount)})
        </div>
      </div>
    </div>`}n(D,"_dedupHistoryRowHtml");async function B(){const e=State.user.family_id||State.user.familyId||1,t=await window.api.auth.getUsers().catch(()=>[]),o=await window.api.accounts.getAll(State.user.id).catch(()=>[]);let a=[],d=[],s="pending",c="all",r="all",u="all";async function g(){const l=await window.api.sync.findDuplicates({familyId:e,daysWindow:90,minScore:65}),m=await window.api.sync.getHistory({familyId:e,limit:50});a=l||[],d=m||[],I()}n(g,"reload");function $({score:l,tx1:m,tx2:f}){const x=n((y,v)=>v==="all"||[m[y],f[y]].includes(parseInt(v,10)),"eitherHas");return(r==="all"||r===w(l))&&x("user_id",c)&&x("account_id",u)}n($,"matchesFilters");function z(){const l=a.filter($),m=a.filter(f=>w(f.score)==="exact").length;return`
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; background: var(--bg-surface); padding: 10px 14px; border-radius: 8px; border: 1px solid var(--border);">
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <select id="filter-dedup-user" class="dedup-filter-select">
            <option value="all">\u{1F465} Toda a fam\xEDlia</option>
            ${optionsHtml(t,c)}
          </select>

          <select id="filter-dedup-confidence" class="dedup-filter-select">
            <option value="all" ${r==="all"?"selected":""}>\u{1F3AF} Todos</option>
            <option value="exact" ${r==="exact"?"selected":""}>\u{1F7E2} Quase certeza</option>
            <option value="high" ${r==="high"?"selected":""}>\u{1F7E1} Prov\xE1vel</option>
            <option value="medium" ${r==="medium"?"selected":""}>\u{1F535} Talvez</option>
          </select>

          <select id="filter-dedup-account" class="dedup-filter-select">
            <option value="all">\u{1F3E6} Todas as contas</option>
            ${optionsHtml(o,u)}
          </select>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${m>0?`
            <button type="button" class="btn btn-sm" id="btn-batch-exact-merge" style="background: #10b981; color: #000; font-weight: 700; border-color: #10b981; padding: 6px 12px;">
              Juntar os quase certos (${m})
            </button>
          `:""}
          <button type="button" class="btn btn-sm btn-primary" id="btn-batch-selected-merge" style="padding: 6px 12px;" disabled>
            Juntar os escolhidos (<span id="selected-dup-count">0</span>)
          </button>
        </div>
      </div>

      ${l.length===0?A("\u2728","Nada repetido \u{1F389}","var(--accent-light)",a.length>0?"Nada com os filtros escolhidos acima.":"N\xE3o achamos gastos anotados duas vezes."):`<div style="display: flex; flex-direction: column; gap: 12px; max-height: 480px; overflow-y: auto; padding-right: 4px;">
            ${l.map(j).join("")}
          </div>`}`}n(z,"pendingTabHtml");function O(){return d.length===0?A("\u{1F4DC}","Nada resolvido ainda","var(--text-secondary)","O que voc\xEAs juntarem ou separarem aparece aqui."):`
      <div style="display: flex; flex-direction: column; gap: 10px; max-height: 480px; overflow-y: auto; padding-right: 4px;">
        ${d.map(D).join("")}
      </div>`}n(O,"historyTabHtml");function I(){Modal.open("Gastos repetidos",`
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; gap: 8px; border-bottom: 1px solid var(--border); padding-bottom: 10px;">
          ${C("pending","Parecem repetidos",a.length,s==="pending")}
          ${C("history","J\xE1 resolvidos",d.length,s==="history")}
        </div>
        ${s==="pending"?z():O()}
      </div>`,!0),R()}n(I,"render");async function F(l){toast(l),await g(),State.currentPage==="dashboard"?renderDashboard():State.currentPage==="recurring"&&renderRecurring()}n(F,"afterMerge");async function T(l,m,f,x){if(m.length===0)return;l.disabled=!0,l.textContent="Juntando...";const y=await window.api.sync.mergeBatch({pairs:m,userId:State.user.id});y&&y.success?await F(f(y.mergedCount)):(toast(x,"error"),l.disabled=!1)}n(T,"mergeBatch");function R(){const l=document.getElementById("modal-body");for(const i of["pending","history"])l.querySelector(`#dedup-tab-${i}`).onclick=()=>{s=i,I()};if(s!=="pending")return;const m=n((i,p)=>{const L=l.querySelector(i);L.onchange=()=>{p(L.value),I()}},"onFilter");m("#filter-dedup-user",i=>{c=i}),m("#filter-dedup-confidence",i=>{r=i}),m("#filter-dedup-account",i=>{u=i});const f=n(i=>({primaryTxId:parseInt(i.dataset.primaryId),duplicateTxId:parseInt(i.dataset.dupId)}),"pairOf"),x=Array.from(l.querySelectorAll(".chk-dup-pair")),y=n(()=>x.filter(i=>i.checked).map(f),"selectedPairs"),v=l.querySelector("#btn-batch-selected-merge"),J=l.querySelector("#selected-dup-count");x.forEach(i=>{i.onchange=()=>{const p=y().length;J.textContent=p,v.disabled=p===0}}),v.onclick=()=>T(v,y(),i=>`Pronto! ${i} repetidos viraram um s\xF3.`,"N\xE3o deu para juntar. Tente de novo.");const q=l.querySelector("#btn-batch-exact-merge");if(q){const i=a.filter(p=>w(p.score)==="exact").map(p=>({primaryTxId:p.tx1.id,duplicateTxId:p.tx2.id}));q.onclick=()=>T(q,i,p=>`Pronto! ${p} repetidos viraram um s\xF3.`,"N\xE3o deu para juntar. Tente de novo.")}l.querySelectorAll(".btn-merge-dup").forEach(i=>{i.onclick=async()=>{i.disabled=!0,i.textContent="Juntando...";const p=await window.api.sync.mergeTransactions({...f(i),userId:State.user.id});p&&p.success?await F("Pronto! Ficou um s\xF3."):(toast(p?.error||"N\xE3o deu para juntar. Tente de novo.","error"),i.disabled=!1,i.textContent="\xC9 o mesmo: juntar em um")}}),l.querySelectorAll(".btn-dismiss-dup").forEach(i=>{i.onclick=async()=>{i.disabled=!0,await window.api.sync.dismissDuplicate(f(i)),toast("Certo, s\xE3o dois gastos diferentes."),await g()}})}n(R,"bindEvents"),await g()}n(B,"openDeduplicationModal"),window.ChunkLoader.registerChunkExports("admin-dedup",{renderFamilies:typeof h<"u"?h:void 0,openAdmNewFamilyModal:typeof _<"u"?_:void 0,openAdmEditFamilyModal:typeof S<"u"?S:void 0,openDeduplicationModal:typeof B<"u"?B:void 0})})();})();
