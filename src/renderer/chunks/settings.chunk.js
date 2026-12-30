(()=>{var W=Object.defineProperty;var d=(b,y)=>W(b,"name",{value:y,configurable:!0});(function(){"use strict";const b=d(()=>State.user.profile_type<3,"needsPersonalData"),y=["Qual o nome de solteira da sua m\xE3e?","Qual o nome do seu primeiro animal de estima\xE7\xE3o?","Em qual cidade voc\xEA nasceu?","Qual o nome da sua primeira escola?","Qual o modelo do seu primeiro carro?"];function A(t,{users:e,settings:s}){const a=State.user,o=!!a.recovery_question,r=State.permissions.can_edit_all===1,n='<span style="color: #ef4444;">*</span>',l=b()?n:"<small>(opcional)</small>";t.innerHTML=`
    <div class="settings-tab-header">
      <div>
        <h3>Meu perfil</h3>
        <p>Seus dados, sua senha e quem usa o app na fam\xEDlia.</p>
      </div>
      <span class="settings-sec-pill ${o?"sec-ok":"sec-warn"}">
        ${o?"\u{1F6E1}\uFE0F D\xE1 para recuperar a senha":"\u26A0\uFE0F Sem como recuperar a senha"}
      </span>
    </div>

    ${o?"":`
    <div class="settings-alert-banner">
      <span>\u26A0\uFE0F</span>
      <div>
        <strong>Se esquecer a senha, hoje n\xE3o tem como recuperar.</strong>
        <span>Escolha uma pergunta e escreva a resposta.</span>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-go-recovery" style="margin-top:8px">Escolher pergunta agora</button>
      </div>
    </div>`}

    <!-- Avatar e nome -->
    <div class="settings-profile-hero">
      ${renderAvatarHtml(a,56)}
      <div style="flex:1;min-width:0;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <h4 style="margin:0;font-size:17px;font-weight:800;color:var(--text-primary);">${H(a.name)}</h4>
          <span class="dash-family-pill" style="font-size:12px;padding:2px 9px;">${PROFILE_LABELS[a.profile_type]||"Membro"}</span>
        </div>
        <p style="margin:4px 0 0;font-size:12.5px;color:var(--text-muted);">@${H(a.username)}${State.familyName?` \u2022 \u{1F3E0} ${H(State.familyName)}`:""}</p>
      </div>
    </div>

    <!-- Dados pessoais -->
    <div class="settings-section-card">
      <div class="settings-card-eyebrow" style="color:var(--accent-light);">
        <span>\u{1F464}</span> Seus dados
      </div>
      <div class="form-row" style="margin-bottom: 12px;">
        <div class="form-group">
          <label>Nome ${n}</label>
          <input type="text" id="prof-first-name" value="${H(a.first_name)}">
        </div>
        <div class="form-group">
          <label>Sobrenome ${n}</label>
          <input type="text" id="prof-last-name" value="${H(a.last_name)}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>CPF ${l}</label>
          <input type="text" id="prof-cpf" placeholder="000.000.000-00" value="${H(a.cpf)}" maxlength="14">
        </div>
        <div class="form-group">
          <label>Data de nascimento ${l}</label>
          <input type="date" id="prof-birth-date" value="${H(a.birth_date)}">
        </div>
      </div>
    </div>

    <!-- Contato -->
    <div class="settings-section-card">
      <div class="settings-card-eyebrow" style="color:var(--info);">
        <span>\u{1F4F1}</span> Contato
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>E-mail ${l}</label>
          <input type="email" id="prof-email" placeholder="seu-email@provedor.com" value="${H(a.email)}">
        </div>
        <div class="form-group">
          <label>Celular (WhatsApp) ${l}</label>
          <input type="text" id="prof-phone" placeholder="(00) 00000-0000" value="${H(a.phone)}" maxlength="15">
        </div>
      </div>
    </div>

    <!-- Senha e acesso -->
    <div class="settings-section-card">
      <div class="settings-card-eyebrow" style="color:#8b5cf6;">
        <span>\u{1F512}</span> Senha e acesso
      </div>
      <div class="form-row" style="margin-bottom: 12px;">
        <div class="form-group">
          <label>Nome de usu\xE1rio (para entrar) ${n}</label>
          <input type="text" id="prof-username" value="${H(a.username)}" autocomplete="username" ${a.username==="adm"?"disabled":""}>
        </div>
        <div class="form-group">
          <label>Nova senha <small>(s\xF3 se quiser trocar)</small></label>
          <input type="password" id="prof-password" autocomplete="new-password" placeholder="M\xEDnimo de 8 caracteres">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Pergunta para recuperar a senha ${n}</label>
          <select id="prof-recovery-question">
            ${y.map(i=>`<option value="${i}" ${a.recovery_question===i?"selected":""}>${i}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label>Resposta <small>${o?"(s\xF3 se quiser trocar)":""}</small></label>
          <input type="text" id="prof-recovery-answer" placeholder="${o?"Deixe em branco para manter":"Escreva a resposta"}">
        </div>
      </div>
      <div class="form-group" style="margin-top: 12px;">
        <label for="prof-current-password">Senha atual <small>(s\xF3 para trocar a senha ou a pergunta)</small></label>
        <input type="password" id="prof-current-password" autocomplete="current-password">
      </div>
    </div>

    <p class="auth-error" id="prof-error-text" style="margin: 0; font-size: 12px;"></p>

    <div style="display: flex; justify-content: flex-end; margin-top: 12px; margin-bottom: 24px;">
      <button class="btn btn-primary" id="save-my-profile" style="padding: 10px 24px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
        <span>\u{1F4BE}</span> Salvar
      </button>
    </div>

    <!-- Avisos de contas a vencer -->
    <h4 style="margin: 16px 0 10px 0; font-size: 14px; font-weight: 700; color: var(--text-primary); border-top: 1px solid var(--border); padding-top: 16px;">
      \u23F0 Aviso de contas a vencer
    </h4>
    <div class="form-group">
      <label for="alert-days">Avisar quantos dias antes de vencer?</label>
      <div style="display:flex;align-items:center;gap:12px;margin-top:8px;flex-wrap:wrap">
        <input type="number" id="alert-days" min="1" max="30" value="${H(s.alert_days_before||3)}" style="width:100px; padding:8px; border-radius:var(--radius-sm); border:1px solid var(--border); background:var(--bg-surface); color:var(--text-primary)">
        <span style="color:var(--text-muted);font-size:13px">dia(s) antes</span>
        <button class="btn btn-primary btn-sm" id="save-alert-days">Salvar</button>
      </div>
    </div>

    <!-- Pessoas da fam\xEDlia -->
    <h4 style="margin: 24px 0 10px 0; font-size: 14px; font-weight: 700; color: var(--text-primary); border-top: 1px solid var(--border); padding-top: 16px;">
      \u{1F465} Quem usa o app
    </h4>
    <div class="settings-list" style="margin-bottom: 12px;">
      ${e.map(i=>`
        <div class="settings-item" data-id="${H(i.id)}" ${r?'draggable="true"':""} style="justify-content: space-between; ${r?"cursor: grab;":""}">
          <div style="display: flex; align-items: center; gap: 12px;">
            ${renderAvatarHtml(i,36)}
            <div class="settings-item-info"><div class="settings-item-name">${H(i.name)}</div><div class="settings-item-sub">@${H(i.username)} \u2022 <span style="color: var(--accent-light); font-weight: 600;">${PROFILE_LABELS[i.profile_type]||"Membro"}</span></div></div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            ${i.id===a.id?'<span class="badge badge-green">Voc\xEA</span>':""}
            ${r?`<button class="btn-icon-sm btn-edit-user" data-id="${H(i.id)}" title="Editar pessoa" aria-label="Editar ${H(i.name)}">\u270F\uFE0F</button>`:""}
            ${r&&i.id!==a.id&&i.username!=="adm"?`<button class="btn-icon-sm btn-delete-user" data-id="${H(i.id)}" title="Tirar do app" aria-label="Excluir ${H(i.name)}" style="background: none; border: none; cursor: pointer; font-size: 14px;">\u{1F5D1}\uFE0F</button>`:""}
          </div>
        </div>`).join("")}
    </div>
    ${r?'<button class="btn btn-secondary btn-sm" id="btn-add-user" style="align-self: flex-start;">+ Adicionar pessoa da fam\xEDlia</button>':""}
  `;const c=document.getElementById("btn-go-recovery");if(c&&(c.onclick=()=>{const i=document.getElementById("prof-recovery-question");i.scrollIntoView({behavior:"smooth",block:"center"}),i.focus({preventScroll:!0})}),I(),document.getElementById("save-my-profile").onclick=C,document.getElementById("save-alert-days").onclick=async()=>{const i=parseInt(document.getElementById("alert-days").value);if(!i||i<1){toast("Informe um valor v\xE1lido","error");return}await window.api.settings.set(State.user.id,"alert_days_before",i),State.settings.alert_days_before=i,toast("Aviso de vencimento salvo!")},!r)return;const u=d(i=>e.find(p=>p.id===parseInt(i.dataset.id)),"userOf");document.getElementById("btn-add-user").onclick=()=>openRegisterModal(),t.querySelectorAll(".btn-edit-user").forEach(i=>{i.onclick=()=>openEditUserModal(u(i))}),t.querySelectorAll(".btn-delete-user").forEach(i=>{i.onclick=async()=>{const p=u(i);if(!await Modal.confirm(`Tirar "${p.name}" do app? Essa pessoa n\xE3o vai mais conseguir entrar.`))return;const v=await window.api.auth.deleteUser(p.id);v&&v.error?toast(v.error,"error"):(toast("Pessoa removida do app"),g("profile"))}})}d(A,"renderSettingsProfileTab");function I(){document.getElementById("prof-cpf").oninput=t=>{const e=t.target.value.replace(/\D/g,"").slice(0,11);e.length>9?t.target.value=`${e.slice(0,3)}.${e.slice(3,6)}.${e.slice(6,9)}-${e.slice(9)}`:e.length>6?t.target.value=`${e.slice(0,3)}.${e.slice(3,6)}.${e.slice(6)}`:e.length>3?t.target.value=`${e.slice(0,3)}.${e.slice(3)}`:t.target.value=e},document.getElementById("prof-phone").oninput=t=>{const e=t.target.value.replace(/\D/g,"").slice(0,11);e.length>7?t.target.value=`(${e.slice(0,2)}) ${e.slice(2,7)}-${e.slice(7)}`:e.length>2?t.target.value=`(${e.slice(0,2)}) ${e.slice(2)}`:e.length>0?t.target.value=`(${e}`:t.target.value=e},document.getElementById("prof-username").oninput=t=>{t.target.value=t.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g,"")}}d(I,"bindProfileMasks");async function C(){const t=document.getElementById("prof-error-text");t.textContent="";const e=d(p=>document.getElementById(p).value.trim(),"field"),s=e("prof-first-name"),a=e("prof-last-name"),o={name:`${s} ${a}`,first_name:s,last_name:a,cpf:e("prof-cpf"),birth_date:e("prof-birth-date"),email:e("prof-email"),phone:e("prof-phone"),username:e("prof-username")},r=document.getElementById("prof-password").value,n=e("prof-recovery-answer");if((b()?Object.values(o):[s,a,o.username]).some(p=>!p)){t.textContent="Preencha os campos com * antes de salvar";return}if(o.cpf&&o.cpf.length<14){t.textContent="CPF inv\xE1lido";return}if(o.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)){t.textContent="E-mail inv\xE1lido";return}if(o.phone&&o.phone.length<14){t.textContent="Celular inv\xE1lido";return}const c={id:State.user.id,...o},u=document.getElementById("prof-recovery-question").value;if(!n&&State.user.recovery_question&&u!==State.user.recovery_question){t.textContent="Para trocar a pergunta, escreva tamb\xE9m a resposta";return}if(r.trim()!==""){if(r.length<8){t.textContent="A senha nova precisa ter 8 letras ou n\xFAmeros, ou mais";return}c.password=r}if(n&&Object.assign(c,{recovery_question:u,recovery_answer:n}),(c.password||n)&&(c.current_password=document.getElementById("prof-current-password").value,!c.current_password)){t.textContent="Digite sua senha atual para trocar a senha ou a pergunta";return}const i=await window.api.auth.updateUser(c);if(!i.success){t.textContent=i.error;return}if(c.password){toast("Senha trocada! Entre de novo com a senha nova.","success"),setTimeout(()=>{window.location.reload()},1800);return}Object.assign(State.user,o,n?{recovery_question:u}:{}),document.getElementById("sidebar-user-name").textContent=State.user.name,toast("Seus dados foram salvos!","success"),g("profile")}d(C,"saveMyProfile");function M(t,{currentFamily:e,users:s}){if(t.innerHTML=`
    <div class="settings-tab-header">
      <div>
        <h3>Fam\xEDlia e celular</h3>
        <p>O nome da fam\xEDlia e como abrir o app no celular de casa.</p>
      </div>
    </div>

    ${e?`
    <div class="settings-section-card">
      <div class="settings-card-eyebrow" style="color:var(--accent-light);">\u{1F3E0} Nome da fam\xEDlia</div>
      <div class="form-group" style="margin-bottom:0">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <input type="text" id="family-name-input" aria-label="Nome da fam\xEDlia" value="${H(e.name)}" placeholder="Ex: Fam\xEDlia Silva" style="flex:1;min-width:200px;">
          <button class="btn btn-primary btn-sm" id="save-family-name" style="padding:10px 18px;">Salvar</button>
        </div>
        <p style="font-size:12px;color:var(--text-muted);margin-top:8px">Aparece no topo do app para todos da fam\xEDlia.</p>
      </div>
    </div>

    <div class="settings-stats-2col">
      <div class="settings-stat-tile">
        <span class="sst-lbl">Pessoas no app</span>
        <strong class="sst-val">${s.length} <small>de at\xE9 ${H(e.quota_users||6)}</small></strong>
      </div>
      <div class="settings-stat-tile">
        <span class="sst-lbl">Bancos e cart\xF5es</span>
        <strong class="sst-val">at\xE9 ${H(e.quota_accounts||10)}</strong>
      </div>
    </div>

    ${State.permissions.can_edit_all===1?'<button type="button" class="btn btn-secondary" id="btn-family-add-user" style="align-self:flex-start;margin-bottom:14px">+ Adicionar pessoa da fam\xEDlia</button>':""}

    <div class="settings-section-card" style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
        <div style="flex:1 1 260px;">
          <div style="font-size:14px;font-weight:800;color:var(--text-primary);margin-bottom:3px;">\u{1F4F1} Usar no celular pelo Wi-Fi de casa</div>
          <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;">Ligado: os celulares conectados no mesmo Wi-Fi conseguem abrir o app. Desligado: s\xF3 este computador abre (mais seguro).</div>
        </div>
        <label class="switch-toggle" title="Ligar ou desligar o acesso pelo Wi-Fi">
          <input type="checkbox" id="settings-lan-enabled-toggle" aria-label="Usar no celular pelo Wi-Fi de casa">
          <span class="switch-slider"></span>
        </label>
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <button type="button" class="btn btn-secondary btn-sm" id="btn-settings-open-lan" style="padding:9px 16px;">\u{1F4F7} Mostrar QR Code para o celular</button>
      </div>
    </div>
    `:'<div style="color:var(--text-muted); font-size:13px;">Voc\xEA ainda n\xE3o faz parte de uma fam\xEDlia no app.</div>'}
  `,!e)return;const a=document.getElementById("settings-lan-enabled-toggle");window.api.server.getInfo().then(r=>{typeof r?.lanEnabled=="boolean"&&(a.checked=r.lanEnabled)}).catch(()=>{}),a.onchange=async()=>{const r=await window.api.server.setLanEnabled({enabled:a.checked});r&&r.success?toast(r.lanEnabled?"Pronto! Os celulares no Wi-Fi de casa j\xE1 podem abrir o app.":"Agora s\xF3 este computador abre o app."):(a.checked=!a.checked,toast(r?.error||"N\xE3o deu para mudar o acesso pelo Wi-Fi.","error"))};const o=document.getElementById("btn-family-add-user");o&&(o.onclick=()=>openRegisterModal()),document.getElementById("btn-settings-open-lan").onclick=()=>{Modal.close(),openLanConnectModal()},document.getElementById("save-family-name").onclick=async()=>{const r=document.getElementById("family-name-input").value.trim();if(!r){toast("Informe o nome da fam\xEDlia","error");return}const n=await window.api.families.update({id:e.id,name:r});n&&n.success?(State.familyName=r,toast("Nome da fam\xEDlia salvo!"),g("family")):toast(n?.error||"N\xE3o deu para salvar o nome","error")}}d(M,"renderSettingsFamilyTab");function T(t){const e=localStorage.getItem("ff_privacy_blur")==="1",s=localStorage.getItem("financas_theme")||"dark-emerald",a=d(({value:r,highContrast:n,mock:l,title:c,desc:u})=>{const i=s===r||s===n;return`
      <div class="theme-card-option settings-theme-card ${i?"active":""}" data-theme-val="${r}">
        <div class="theme-mini-mockup ${l}">
          <div class="mock-sidebar"></div>
          <div class="mock-body">
            <div class="mock-hero"></div>
            <div class="mock-row"><span></span><span></span></div>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-weight:800; font-size:14px; color:var(--text-primary)">${c}</div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px">${u}</div>
          </div>
          ${i?'<span class="badge badge-green">Ativo</span>':""}
        </div>
      </div>`},"themeCard");t.innerHTML=`
    <div class="settings-tab-header">
      <div>
        <h3>Apar\xEAncia</h3>
        <p>Cores do app e como esconder os valores quando estiver na rua.</p>
      </div>
    </div>

    <div class="settings-section-card" style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
      <div>
        <div style="font-size:14px;font-weight:800;color:var(--text-primary);display:flex;align-items:center;gap:8px;">
          <span>\u{1F441}\uFE0F</span> Esconder valores (modo discreto)
        </div>
        <div style="font-size:12.5px;color:var(--text-muted);margin-top:3px;line-height:1.45;">
          Deixa os valores em R$ emba\xE7ados. Bom para abrir o app perto de outras pessoas.
        </div>
      </div>
      <label class="switch-toggle">
        <input type="checkbox" id="settings-privacy-toggle" aria-label="Esconder valores" ${e?"checked":""}>
        <span class="switch-slider"></span>
      </label>
    </div>

    <div style="font-size:12px;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;margin:18px 0 10px;">
      Cores do app
    </div>
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap:14px" id="settings-theme-container">
      ${a({value:"dark-emerald",highContrast:"high-contrast-dark",mock:"mock-dark",title:"\u{1F319} Escuro",desc:"Cansa menos a vista \xE0 noite."})}
      ${a({value:"light",highContrast:"high-contrast-light",mock:"mock-light",title:"\u2600\uFE0F Claro",desc:"Mais f\xE1cil de ler no sol e de dia."})}
    </div>
  `;const o=document.getElementById("settings-privacy-toggle");o.onchange=()=>{togglePrivacyMode(),toast(o.checked?"\u{1F648} Valores escondidos.":"\u{1F441}\uFE0F Valores aparecendo de novo.")},t.querySelectorAll(".theme-card-option").forEach(r=>{r.onclick=()=>{setAppTheme(r.dataset.themeVal),g("appearance"),State.currentPage==="dashboard"&&renderDashboard()}})}d(T,"renderSettingsAppearanceTab");function B(t,{categories:e}){const s=E(),a=d(l=>`
    <div class="settings-item">
      <span style="font-size:20px">${H(l.icon)}</span>
      <div style="width:10px;height:10px;border-radius:50%;background:${H(l.color)};flex-shrink:0"></div>
      <div class="settings-item-info">
        <div class="settings-item-name">${H(l.name)} ${l.is_default?'<span style="font-size:12px;color:var(--text-muted);margin-left:6px;opacity:0.7;">j\xE1 vem no app</span>':""}</div>
      </div>
      <div class="settings-item-actions" style="display: flex; align-items: center; gap: 6px;">
        ${!l.is_default||s?`<button class="btn btn-secondary btn-sm cat-edit" data-id="${H(l.id)}">\u270F\uFE0F</button>`:""}
        ${l.is_default?"":`<button class="btn btn-danger btn-sm cat-delete" data-id="${H(l.id)}">\u{1F5D1}</button>`}
      </div>
    </div>`,"row"),o=d((l,c,u,i)=>`
    <div class="category-column">
      <div style="font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 16px;">${c}</span> ${u}
      </div>
      <div class="settings-list">
        ${e.filter(p=>p.type===l||p.type==="both").map(a).join("")||`<div style="color:var(--text-muted);font-size:13px;padding:16px;background:var(--bg-surface);border:1px dashed var(--border);border-radius:var(--radius-sm);text-align:center">${i}</div>`}
      </div>
    </div>`,"column");t.innerHTML=`
    <div class="settings-tab-header">
      <div>
        <h3>Tipos de gasto</h3>
        <p>Os nomes que separam os gastos e as entradas (Mercado, Luz, Sal\xE1rio...). Ajudam a ver para onde vai o dinheiro.</p>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-add-category">+ Novo tipo</button>
    </div>

    <div style="position:relative;margin-bottom:16px;">
      <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:13px;color:var(--text-muted);pointer-events:none;">\u{1F50D}</span>
      <input type="text" id="settings-cat-search" aria-label="Procurar tipo" placeholder="Procurar tipo..." style="padding-left:34px;">
    </div>

    <div class="categories-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px;">
      ${o("expense","\u{1F4B8}","Gastos","Nenhum tipo de gasto")}
      ${o("income","\u{1F4B0}","Entradas","Nenhum tipo de entrada")}
    </div>
  `;const r=d(l=>e.find(c=>c.id===parseInt(l.dataset.id)),"categoryOf");document.getElementById("btn-add-category").onclick=()=>x();const n=document.getElementById("settings-cat-search");n.oninput=()=>{const l=n.value.trim().toLowerCase();t.querySelectorAll(".categories-grid .settings-item").forEach(c=>{const u=c.querySelector(".settings-item-name").textContent.toLowerCase();c.style.display=u.includes(l)?"":"none"})},t.querySelectorAll(".cat-delete").forEach(l=>{l.onclick=async()=>{const c=r(l);await Modal.confirm(`Excluir o tipo "${c.name||""}"? Os gastos dele ficam sem tipo.`)&&(await window.api.categories.delete(c.id),toast("Tipo exclu\xEDdo"),g("categories"))}}),t.querySelectorAll(".cat-edit").forEach(l=>{l.onclick=()=>x(r(l))})}d(B,"renderSettingsCategoriesTab");function x(t=null){let{icon:e,color:s}=t||{icon:"\u{1F4CB}",color:COLORS[0]};const a=t?t.type:"expense";Modal.open(t?"Editar tipo":"Novo tipo",`
    <div class="form-group"><label>Nome</label><input type="text" id="cat-name" placeholder="Ex: Mercado" value="${H(t?.name)}"></div>
    <div class="form-group"><label>\xC9 de gasto ou de entrada?</label><select id="cat-type">
      <option value="expense" ${a==="expense"?"selected":""}>Gasto</option>
      <option value="income" ${a==="income"?"selected":""}>Entrada</option>
    </select></div>
    <details class="more-options"><summary>Desenho e cor</summary>
    <div class="form-group"><label>Desenho</label><div class="icon-picker" id="cat-icon-picker">${[...ICONS_EXPENSE,...ICONS_INCOME].map(o=>`<button class="icon-btn ${o===e?"selected":""}" data-icon="${o}">${o}</button>`).join("")}</div></div>
    <div class="form-group"><label>Cor</label><div class="color-picker" id="cat-color-picker">${colorSwatchesHtml(s)}</div></div>
    </details>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="cat-cancel">Cancelar</button>
      <button class="btn btn-primary" id="cat-save">${t?"Salvar":"Criar"}</button>
    </div>`),bindPicker("cat-icon-picker",o=>{e=o}),bindPicker("cat-color-picker",o=>{s=o}),document.getElementById("cat-cancel").onclick=Modal.close,document.getElementById("cat-save").onclick=async()=>{const o=document.getElementById("cat-name").value.trim();if(!o){toast("Digite o nome","error");return}const r={name:o,type:document.getElementById("cat-type").value,color:s,icon:e},n=t?await window.api.categories.update({id:t.id,...r}):await window.api.categories.create({user_id:State.user.id,...r});if(n&&n.error){toast(`N\xE3o deu para salvar: ${n.error}`,"error");return}toast(t?"Tipo salvo":"Tipo criado"),Modal.close(),f()}}d(x,"openCategoryModal");function _(t,{showTab:e}){const s=E(),a=localStorage.getItem("ff_last_cloud_sync_timestamp");t.innerHTML=`
    <div class="settings-tab-header">
      <div>
        <h3>C\xF3pias e planilhas</h3>
        <p>Guarde uma c\xF3pia dos dados para n\xE3o perder nada e baixe planilhas para ver no Excel.</p>
      </div>
    </div>

    <!-- Nuvem -->
    <div class="settings-section-card st-cloud">
      <div class="st-row">
        <div class="st-row-text">
          <div class="st-title">\u2601\uFE0F Salvar na nuvem</div>
          <div class="st-desc">Uma c\xF3pia fica guardada na internet. Se o computador ou o celular quebrar, os dados continuam l\xE1.</div>
        </div>
        <span id="cloud-sync-status-badge" class="badge badge-success st-badge">
          ${navigator.onLine?"\u{1F7E2} Com internet":"\u{1F7E1} Sem internet agora"}
        </span>
      </div>
      <div class="st-row st-row-foot">
        <div class="st-desc">\xDAltima vez salvo: <strong id="cloud-sync-last-time" style="color: var(--text-primary);">${a?new Date(a).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"Nunca"}</strong></div>
        <button class="btn btn-primary btn-sm" id="btn-cloud-sync-now">\u{1F504} Salvar na nuvem agora</button>
      </div>
    </div>

    <div class="st-grid">
      <!-- Planilhas -->
      <div class="settings-section-card st-card">
        <div>
          <div class="st-title">\u{1F4CA} Planilha para o Excel</div>
          <div class="st-desc">Tudo o que entrou e saiu, organizado em abas. Abre no Excel, no Google Planilhas ou no celular.</div>
        </div>
        <div class="st-actions">
          <button class="btn btn-primary btn-sm" id="btn-export-month">\u{1F4C5} S\xF3 ${fmt.monthName(State.currentMonth)}</button>
          <button class="btn btn-secondary btn-sm" id="btn-export-year">\u{1F4C6} Ano de ${State.currentYear}</button>
        </div>
      </div>

      <!-- C\xF3pia de seguran\xE7a completa -->
      <div class="settings-section-card st-card">
        <div>
          <div class="st-title">\u{1F4BE} C\xF3pia de seguran\xE7a completa</div>
          ${s?`
          <div class="st-desc">Um arquivo com todos os dados do app. Guarde num pendrive ou mande para o seu e-mail. Com ele d\xE1 para recuperar tudo.</div>
        </div>
        <div class="st-actions">
          <button class="btn btn-secondary btn-sm" id="btn-backup">\u{1F4BE} Baixar c\xF3pia</button>
          <button class="btn btn-secondary btn-sm" id="btn-restore-backup">\u{1F4C2} Recuperar de uma c\xF3pia</button>
          <input type="file" id="input-restore-backup" accept=".db" style="display:none">
        </div>`:`
          <div class="st-desc">A c\xF3pia do app inteiro \xE9 feita pelo administrador do app. Para guardar o que \xE9 seu, baixe a planilha ao lado ou use <strong>Baixar meus dados</strong>.</div>
        </div>
        <div class="st-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-go-my-data">\u{1F4E6} Ir para Baixar meus dados</button>
        </div>`}
      </div>
    </div>

    <!-- Formatos e detalhes t\xE9cnicos -->
    <details class="st-more">
      <summary>Mais op\xE7\xF5es</summary>
      <div class="st-more-body">
        <div class="st-more-item">
          <div><strong>Lista simples (.csv)</strong><span>Texto separado por ponto e v\xEDrgula; abre em qualquer planilha.</span></div>
          <div class="st-actions">
            <button class="btn btn-secondary btn-sm" id="btn-export-csv-month">M\xEAs</button>
            <button class="btn btn-secondary btn-sm" id="btn-export-csv-year">Ano</button>
          </div>
        </div>
        <div class="st-more-item">
          <div><strong>Arquivo de dados (.json)</strong><span>Para levar os dados para outro programa.</span></div>
          <div class="st-actions"><button class="btn btn-secondary btn-sm" id="btn-export-json">Baixar .json</button></div>
        </div>
        ${s?`
        <div class="st-more-item">
          <div><strong>Conferir um arquivo de c\xF3pia (.db)</strong><span>Verifica se a c\xF3pia est\xE1 inteira antes de recuperar.</span></div>
          <div class="st-actions">
            <button class="btn btn-secondary btn-sm" id="btn-test-backup">\u{1F50D} Conferir</button>
            <input type="file" id="input-test-backup" accept=".db" style="display:none">
          </div>
        </div>
        <div class="st-more-item st-metrics">
          <div class="st-more-head"><strong>Detalhes t\xE9cnicos do app</strong><button class="btn btn-secondary btn-sm" id="btn-refresh-metrics">\u{1F504} Atualizar</button></div>
          <div id="sqlite-metrics-content" style="font-size: 12px; color: var(--text-muted);">Carregando\u2026</div>
        </div>`:""}
      </div>
    </details>
  `,document.getElementById("btn-cloud-sync-now").onclick=()=>CloudSyncService.sync({force:!0}),z(),s?(L(),document.getElementById("btn-refresh-metrics").onclick=$,$()):document.getElementById("btn-go-my-data").onclick=()=>e("lgpd")}d(_,"renderSettingsBackupsTab");function h(t,e){const s=document.createElement("a");s.href=URL.createObjectURL(t),s.download=e,document.body.appendChild(s),s.click(),s.remove(),URL.revokeObjectURL(s.href)}d(h,"downloadBlob");function w(t,e,s){const a=atob(t),o=new Uint8Array(a.length);for(let r=0;r<a.length;r++)o[r]=a.charCodeAt(r);h(new Blob([o],{type:s}),e)}d(w,"downloadBase64File");function z(){const t="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",e="text/csv;charset=utf-8;",s="application/json;charset=utf-8;",a=d(()=>({month:State.currentMonth,year:State.currentYear,type:"monthly"}),"month"),o=d(()=>({year:State.currentYear,type:"annual"}),"year"),r=d((n,l,c,u,i,p,v=p)=>{document.getElementById(n).onclick=async()=>{try{const m=await window.api.backup[l]({userId:State.user.id,...c()});m.success?(m.isWebDownload&&m.content&&w(m.content,m.filename,u),toast(i)):m.message!=="Cancelado"&&toast(p+(m.error||"Erro desconhecido"),"error")}catch(m){toast(v+m.message,"error")}}},"bindExport");r("btn-export-month","exportExcel",a,t,"Planilha do m\xEAs baixada!","N\xE3o deu para baixar: "),r("btn-export-year","exportExcel",o,t,"Planilha do ano baixada!","N\xE3o deu para baixar: "),r("btn-export-csv-month","exportCsv",a,e,"Lista do m\xEAs baixada!","N\xE3o deu para baixar: "),r("btn-export-csv-year","exportCsv",o,e,"Lista do ano baixada!","N\xE3o deu para baixar: "),r("btn-export-json","exportJson",()=>({}),s,"Arquivo de dados baixado!","N\xE3o deu para baixar: ")}d(z,"bindExportButtons");function L(){const t=d(a=>new Promise(o=>{const r=new FileReader;r.onload=()=>o(r.result.split(",")[1]),r.readAsDataURL(a)}),"readAsBase64");document.getElementById("btn-backup").onclick=async()=>{try{const a=await window.api.backup.export();a&&a.fileData?(w(a.fileData,a.filename||"financeiro.db","application/x-sqlite3"),toast("C\xF3pia baixada! Guarde o arquivo em lugar seguro.")):a&&a.success?toast("C\xF3pia baixada!"):toast("N\xE3o deu para baixar a c\xF3pia","error")}catch(a){toast("N\xE3o deu para baixar: "+a.message,"error")}};const e=document.getElementById("input-test-backup");document.getElementById("btn-test-backup").onclick=()=>e.click(),e.onchange=async()=>{const a=e.files[0];if(!a)return;toast("Conferindo o arquivo...");const o=await t(a);try{const r=await window.api.backup.testIntegrity({fileData:o,filename:a.name});r&&r.success?alert(`\u2705 Esta c\xF3pia est\xE1 inteira (${r.sizeFormatted}). Pode ser usada para recuperar os dados.`):alert("\u274C Esta c\xF3pia est\xE1 com problema: "+(r?.error||"o arquivo n\xE3o \xE9 uma c\xF3pia do app."))}catch(r){alert("N\xE3o deu para conferir: "+r.message)}e.value=""};const s=document.getElementById("input-restore-backup");document.getElementById("btn-restore-backup").onclick=()=>s.click(),s.onchange=async()=>{const a=s.files[0];if(!a)return;if(!await Modal.confirm("Recuperar desta c\xF3pia vai APAGAR tudo o que est\xE1 no app agora e colocar os dados da c\xF3pia no lugar. Continuar?",{confirmLabel:"Recuperar"})){s.value="";return}const r=await t(a);try{const n=await window.api.backup.restore({fileData:r});n.success?(alert("Pronto! Os dados da c\xF3pia foram recuperados. O app vai recarregar."),window.location.reload()):alert("N\xE3o deu para recuperar: "+(n.error||"Erro desconhecido."))}catch(n){alert("N\xE3o deu para recuperar: "+n.message)}}}d(L,"bindDatabaseCopyButtons");async function $(){const t=document.getElementById("sqlite-metrics-content"),e=d((s,a,o,r=14)=>`
    <div style="padding: 10px; border-radius: var(--radius-sm); background: var(--bg-raised); border: 1px solid var(--border);">
      <div style="font-size: 12px; color: var(--text-muted);">${s}</div>
      <div style="font-size: ${r}px; font-weight: 700; color: ${o}; margin-top: 2px;">${a}</div>
    </div>`,"tile");try{const s=await window.api.server.getMetrics();if(!s||!s.success){t.innerHTML=`<span style="color:#f87171">N\xE3o foi poss\xEDvel obter m\xE9tricas: ${H(s?.error||"Erro")}</span>`;return}const{sqlite:a,tableCounts:o,process:r}=s,n=[["\u{1F4CA}","Lan\xE7amentos",o.transactions],["\u{1F4B3}","Faturas",o.invoices],["\u{1F3E6}","Contas",o.accounts],["\u{1F504}","Contas de todo m\xEAs",o.recurring_items],["\u{1F6E1}\uFE0F","Registros de quem mudou",o.audit_logs],["\u{1F465}","Pessoas",o.users]];t.innerHTML=`
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 12px;">
        ${e("Tamanho Total (.db + WAL)",H(a.totalFormatted),"#34d399",16)}
        ${e("Modo de Journal & FK",`${H(String(a.journalMode||"wal").toUpperCase())} \u2022 FKs ${a.foreignKeys?"Ativas":"Desat."}`,"#60a5fa")}
        ${e("Mem\xF3ria do Processo",`${H(r.memoryRssMb)} (Heap: ${H(r.memoryHeapUsedMb)})`,"#c084fc")}
        ${e("Uptime do Sistema",`${Math.floor(r.uptimeSeconds/60)} min (${H(r.uptimeSeconds)}s)`,"var(--text-primary)")}
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--text-muted); background: var(--bg-base); padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border);">
        ${n.map(([l,c,u])=>`<span>${l} <strong>${c}:</strong> ${Number(u)||0}</span>`).join("<span>\u2022</span>")}
      </div>
    `}catch(s){t.innerHTML=`<span style="color:#f87171">Erro ao carregar m\xE9tricas: ${H(s.message)}</span>`}}d($,"loadSqliteMetrics");function q(t){const{accepted_terms_timestamp:e,accepted_terms_version:s}=State.user;t.innerHTML=`
    <div class="settings-tab-header">
      <div>
        <h3>Seus dados e privacidade</h3>
        <p>Os dados s\xE3o seus. Pela lei (LGPD), voc\xEA pode ver, levar e apagar tudo quando quiser.</p>
      </div>
    </div>
    <div style="font-size: 13px; color: var(--text-muted); line-height: 1.6; margin-bottom: 16px;">
      Voc\xEA aceitou os termos em <strong>${e?new Date(e).toLocaleString("pt-BR"):"data n\xE3o registrada"}</strong>${s?` (vers\xE3o ${H(s)})`:""}.
    </div>
    <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px;">
      <button class="btn btn-secondary btn-sm" id="btn-show-terms-settings" style="padding: 8px 16px;">\u{1F4C4} Ler os termos de uso</button>
      <button class="btn btn-secondary btn-sm" id="btn-show-privacy-settings" style="padding: 8px 16px;">\u{1F512} Ler a pol\xEDtica de privacidade</button>
      <button class="btn btn-secondary btn-sm" id="btn-export-my-data" style="padding: 8px 16px;">\u{1F4E6} Baixar meus dados</button>
      <button class="btn btn-secondary btn-sm" id="btn-revoke-other-sessions" style="padding: 8px 16px;">\u{1F6AA} Sair de outros aparelhos</button>
    </div>
    <div style="border-top: 1px dashed var(--border); margin: 16px 0;"></div>
    <div>
      <div style="font-size: 14px; font-weight: 700; color: var(--danger); margin-bottom: 8px;">\u26A0\uFE0F Apagar minha conta</div>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px; line-height: 1.5;">
        Apaga <strong>para sempre</strong> seus dados pessoais (nome, CPF, e-mail, telefone), contas, lan\xE7amentos, limites e cofrinhos. N\xE3o d\xE1 para desfazer. Se quiser guardar algo, baixe seus dados antes.
      </p>
      <button class="btn btn-danger btn-sm" id="btn-delete-my-account" style="padding: 8px 16px;">
        Apagar minha conta para sempre
      </button>
    </div>
  `,document.getElementById("btn-show-terms-settings").onclick=()=>showLegalText("Termos de Uso",TERMS_OF_USE_TEXT),document.getElementById("btn-show-privacy-settings").onclick=()=>showLegalText("Pol\xEDtica de Privacidade (LGPD)",PRIVACY_POLICY_TEXT),document.getElementById("btn-export-my-data").onclick=async()=>{try{const a=await window.api.auth.exportMyData(State.user.id);if(!a){toast("N\xE3o deu para baixar seus dados","error");return}h(new Blob([JSON.stringify(a,null,2)],{type:"application/json"}),`meus-dados-financeiro-${fmt.todayUtc()}.json`),toast("Pronto! A c\xF3pia dos seus dados foi baixada.","success")}catch(a){toast("N\xE3o deu para baixar: "+a.message,"error")}},document.getElementById("btn-revoke-other-sessions").onclick=async()=>{try{const a=await window.api.auth.revokeOtherSessions();if(a&&a.success){const o=Number(a.revoked)||0;toast(o>0?`Pronto! ${o} sess\xE3o(\xF5es) em outros aparelhos encerrada(s).`:"Nenhuma outra sess\xE3o ativa encontrada.","success")}else toast("N\xE3o foi poss\xEDvel encerrar as outras sess\xF5es.","error")}catch(a){toast("Erro ao encerrar sess\xF5es: "+a.message,"error")}},document.getElementById("btn-delete-my-account").onclick=N}d(q,"renderSettingsLgpdTab");function N(){if(State.user.username==="adm"){toast("A conta do administrador do app n\xE3o pode ser apagada.","error");return}Modal.open("Apagar minha conta",`
    <div style="font-size: 13px; color: var(--text-muted); line-height: 1.5; margin-bottom: 15px;">
      N\xE3o d\xE1 para desfazer. Sua conta e todos os seus dados ser\xE3o apagados para sempre. Para confirmar, digite sua senha.
    </div>
    <div class="form-group">
      <label for="delete-account-password">Sua senha</label>
      <input type="password" id="delete-account-password" placeholder="A senha que voc\xEA usa para entrar" style="width:100%;">
    </div>
    <p class="auth-error" id="delete-account-error" style="margin: 0; font-size: 12px;"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:16px">
      <button class="btn btn-secondary" id="btn-cancel-delete">Cancelar</button>
      <button class="btn btn-danger" id="btn-confirm-delete" style="background-color: #ef4444; border-color: #ef4444; color: #ffffff;">Apagar para sempre</button>
    </div>
  `);const t=document.getElementById("delete-account-error"),e=document.getElementById("btn-confirm-delete"),s=d(a=>{t.textContent=a,e.disabled=!1,e.textContent="Apagar para sempre"},"fail");document.getElementById("btn-cancel-delete").onclick=Modal.close,e.onclick=async()=>{const a=document.getElementById("delete-account-password").value;if(t.textContent="",!a){t.textContent="Digite sua senha.";return}e.disabled=!0,e.textContent="Apagando...";let o;try{o=await window.api.auth.deleteSelf(State.user.id,a)}catch(r){return s(r.message)}if(!o.success)return s(o.error||"N\xE3o deu para apagar. Tente de novo.");Modal.close(),toast("Sua conta e seus dados foram apagados.","success"),localStorage.removeItem("sessionToken"),sessionStorage.removeItem("sessionToken"),State.user=null,State.token=null,setTimeout(()=>{window.location.reload()},1500)}}d(N,"openDeleteMyAccountModal");const P=[{key:"CREATE",label:"CRIOU",rgb:"16,185,129",color:"#34d399"},{key:"UPDATE",label:"ALTEROU",rgb:"59,130,246",color:"#60a5fa"},{key:"DELETE",label:"EXCLUIU",rgb:"239,68,68",color:"#f87171"},{key:"ACCEPT",label:"ACEITOU",rgb:"16,185,129",color:"#34d399"},{key:"PAY",label:"PAGOU",rgb:"245,158,11",color:"#fbbf24"}],O={transaction:"Lan\xE7amento",account:"Banco/cart\xE3o",recurring_item:"Conta de todo m\xEAs",invoice:"Fatura",user:"Pessoa",category:"Tipo de gasto",goal:"Cofrinho",budget:"Limite"};function S(t){const e=P.find(s=>t.includes(s.key));return e?`<span class="badge" style="background: rgba(${e.rgb},0.15); color: ${e.color}; font-size: 12px; font-weight: 700; padding: 2px 6px; border-radius: 4px;">${e.label}</span>`:'<span class="badge" style="background: var(--bg-raised); color: var(--text-muted); font-size: 12px; padding: 2px 6px; border-radius: 4px;">OUTRO</span>'}d(S,"auditActionBadge");function D(t){const e=new Date(t.created_at);return`
    <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); vertical-align: middle;">
      <td style="padding: 8px 10px; color: var(--text-muted); font-family: monospace; white-space: nowrap; font-size: 12px;">
        ${H(isNaN(e)?t.created_at:e.toLocaleString("pt-BR"))}
      </td>
      <td style="padding: 8px 10px; font-weight: 600; color: var(--text-primary); white-space: nowrap;">
        \u{1F464} ${H(t.user_name||"Sistema")}
      </td>
      <td style="padding: 8px 10px; white-space: nowrap;">
        ${S(t.action)}
      </td>
      <td style="padding: 8px 10px; color: var(--text-muted); text-transform: capitalize; white-space: nowrap; font-size: 12px;">
        ${H(O[t.entity_type]||t.entity_type)}
      </td>
      <td class="tc-main" style="color: var(--text-primary); line-height: 1.4;">
        <div>${H(t.description||"\u2014")}</div>
        <div class="tc-sub">${S(t.action)} ${H(t.user_name||"Sistema")} \xB7 ${H(isNaN(e)?t.created_at:e.toLocaleString("pt-BR"))}</div>
      </td>
    </tr>`}d(D,"auditRowHtml");async function j(t){t.innerHTML=`
    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; border-bottom: 1px solid var(--border); padding-bottom: 10px;">
      <div>
        <h3 style="margin: 0; font-size: 16px; font-weight: 700; color: var(--text-primary);">
          Quem mudou o qu\xEA
        </h3>
        <p style="margin: 3px 0 0 0; font-size: 12.5px; color: var(--text-muted);">
          Tudo o que foi criado, alterado ou apagado: quem fez, quando e como estava antes.
        </p>
      </div>
      <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
        <select id="audit-filter-entity" aria-label="Filtrar por tipo" style="padding: 6px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary); font-size: 12px; outline: none; cursor: pointer;">
          <option value="">Tudo</option>
          <option value="transaction">Lan\xE7amentos</option>
          <option value="account">Bancos e cart\xF5es</option>
          <option value="recurring_item">Contas de todo m\xEAs</option>
          <option value="invoice">Faturas do cart\xE3o</option>
        </select>
        <button class="btn btn-secondary btn-sm" id="btn-refresh-audit" style="font-size: 12px; padding: 6px 12px;">
          \u{1F504} Atualizar
        </button>
      </div>
    </div>

    <div id="audit-logs-container" style="max-height: 60vh; overflow: auto; scrollbar-width: thin;">
      <div style="text-align: center; padding: 30px; color: var(--text-muted); font-size: 13px;">
        Carregando o hist\xF3rico...
      </div>
    </div>
  `;const e=document.getElementById("audit-logs-container"),s=document.getElementById("audit-filter-entity"),a=d(async()=>{try{const o=await window.api.audit.getLogs({familyId:State.user.family_id,entityType:s.value||null,limit:100});if(!o||o.length===0){e.innerHTML=`
          <div style="text-align: center; padding: 40px 20px; color: var(--text-muted);">
            <div style="font-size: 32px; margin-bottom: 8px;">\u{1F6E1}\uFE0F</div>
            <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">Nada registrado ainda</div>
            <div style="font-size: 12px; margin-top: 4px;">Quando algu\xE9m criar, mudar ou apagar algo, vai aparecer aqui.</div>
          </div>
        `;return}e.innerHTML=`
        <table class="data-table table-cards" style="width: 100%; font-size: 12px; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border); text-align: left; color: var(--text-muted); font-size: 12px;">
              ${["QUANDO","QUEM","O QUE FEZ","ONDE","DETALHES"].map(r=>`<th style="padding: 8px 10px;">${r}</th>`).join("")}
            </tr>
          </thead>
          <tbody>${o.map(D).join("")}</tbody>
        </table>
      `}catch(o){e.innerHTML=`
        <div style="padding: 20px; text-align: center; color: #f87171; font-size: 13px;">
          N\xE3o deu para carregar o hist\xF3rico: ${H(o.message)}
        </div>
      `}},"loadAuditLogs");s.onchange=a,document.getElementById("btn-refresh-audit").onclick=a,await a()}d(j,"renderSettingsAuditTab");function U(t){if(!t)return"";let e=t;return Array.isArray(t)&&(e=t.map(s=>s&&typeof s=="object"?`${s.version?"v"+s.version+": ":""}${s.note||""}`:String(s||"")).join(`

`)),e=String(e).replace(/<br\s*\/?>/gi,`
`).replace(/<\/(p|li|h[1-6]|div)>/gi,`
`),e=new DOMParser().parseFromString(e,"text/html").body.textContent,e.replace(/\n{3,}/g,`

`).trim().slice(0,4e3)}d(U,"releaseNotesToText");async function R(t){let e={};try{e=await window.api.updater.getInfo()}catch(s){console.warn("[Updater] Erro ao obter dados de vers\xE3o:",s)}t.innerHTML=`
    <div class="settings-tab-header">
      <div>
        <h3>Vers\xE3o do app</h3>
        <p>Suas contas e seus dados n\xE3o mudam quando o app \xE9 atualizado.</p>
      </div>
    </div>

    <div class="settings-section-card">
      <div class="st-row">
        <div class="st-row-text">
          <div class="st-title">Seu app est\xE1 na vers\xE3o ${H(e.currentVersion||"1.0.0")}</div>
          <div class="st-desc">Procure de vez em quando para receber melhorias.</div>
        </div>
        <button class="btn btn-primary" id="btn-check-updates">Procurar vers\xE3o nova</button>
      </div>
      <div id="updater-feedback-container" style="margin-top: 16px; display: none;"></div>
    </div>

    <details class="more-options">
      <summary>Voltar para a vers\xE3o anterior</summary>
      <p class="more-options-hint">Se algo n\xE3o ficou bom depois de atualizar, d\xE1 para voltar. Seus dados continuam os mesmos.</p>

      ${e.isSecurityUpdate?`
        <p class="more-options-hint">\u{1F512} Esta vers\xE3o corrige a seguran\xE7a do app. Por isso, n\xE3o d\xE1 para voltar para a anterior.</p>
      `:`
        <button class="btn btn-secondary btn-sm" id="btn-rollback-version">Voltar para a vers\xE3o anterior</button>
      `}

      ${e.history&&e.history.length>0?`
        <div style="margin-top: 18px; border-top: 1px solid var(--border); padding-top: 12px;">
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">
            Vers\xF5es que voc\xEA j\xE1 usou
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${e.history.map((s,a)=>`
              <div style="display: flex; align-items: center; justify-content: space-between; font-size: 12px; padding: 6px 10px; background: rgba(255,255,255,0.02); border-radius: 4px; border: 1px solid rgba(255,255,255,0.05);">
                <span style="font-weight: 600; color: ${a===0?"#34d399":"var(--text-secondary)"};">
                  ${a===0?"\u25CF (Atual) ":"\u25CB "}${H(s.version)}
                </span>
                <span style="color: var(--text-muted); font-family: monospace;">
                  ${new Date(s.installedAt).toLocaleDateString("pt-BR")} ${new Date(s.installedAt).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}
                </span>
              </div>
            `).join("")}
          </div>
        </div>
      `:""}
    </details>
  `,F(t)}d(R,"renderSettingsUpdaterTab");function F(t){const e=t.querySelector("#updater-feedback-container"),s=t.querySelector("#btn-check-updates"),a=t.querySelector("#btn-rollback-version"),o=d((n,l,c,u)=>{e.innerHTML=`
      <div style="padding: 12px 16px; border-radius: 8px; background: rgba(${n},0.08); border: 1px solid rgba(${n},${l}); color: ${c}; font-size: 12px; display: flex; align-items: center; gap: 8px;">
        ${u}
      </div>
    `},"notice"),r=d(n=>o("239,68,68",.25,"#fca5a5",n),"errorNotice");s.onclick=async()=>{s.disabled=!0,s.innerHTML="Procurando...",e.style.display="block",o("59,130,246",.2,"#93c5fd","<span>\u{1F50D}</span> Procurando vers\xE3o nova...");try{const n=await window.api.updater.check();n&&n.status==="not-available"?o("16,185,129",.25,"#6ee7b7",`<span>\u2705</span> ${H(n.message||"Voc\xEA j\xE1 tem a vers\xE3o mais nova.")}`):n&&n.error&&r(`<span>\u26A0\uFE0F</span> ${H(n.error)}`)}catch{r("N\xE3o deu para procurar agora. Confira a internet e tente de novo.")}finally{s.disabled=!1,s.innerHTML="Procurar vers\xE3o nova"}},window.api.updater.onStatus(n=>{e.style.display="block",n.status==="available"?V(e,n):n.status==="downloaded"&&Q(e,n)}),window.api.updater.onProgress(({percent:n})=>{const l=e.querySelector("#updater-progress-fill"),c=e.querySelector("#updater-progress-label");l&&(l.style.width=`${n}%`),c&&(c.textContent=`${n}%`)}),a&&(a.onclick=async()=>{if(!confirm(`Voltar para a vers\xE3o anterior do app?

Seus dados continuam os mesmos.`))return;const n=await window.api.updater.rollback({restoreDatabase:!1});n.success?toast(n.message||"Pronto! O app vai voltar para a vers\xE3o anterior."):toast(n.error||"N\xE3o deu para voltar. Tente de novo.","error")})}d(F,"bindUpdaterEvents");function V(t,e){t.innerHTML=`
    <div style="padding: 16px; border-radius: 8px; background: linear-gradient(135deg, rgba(16,185,129,0.12), rgba(59,130,246,0.12)); border: 1px solid rgba(16,185,129,0.3); margin-top: 10px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <div style="font-weight: 700; font-size: 14px; color: #34d399; display: flex; align-items: center; gap: 6px;">
          <span>Tem vers\xE3o nova:</span> <strong>v${H(e.version)}</strong>
        </div>
        ${e.isSecurityUpdate?'<span class="badge badge-danger" style="font-size: 12px; padding: 2px 8px; border-radius: 12px; background: rgba(239,68,68,0.2); color: #f87171; border: 1px solid rgba(239,68,68,0.4);">\u{1F512} Melhora a seguran\xE7a</span>':""}
      </div>
      <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 12px; max-height: 100px; overflow-y: auto; background: rgba(0,0,0,0.2); padding: 8px 12px; border-radius: 6px; white-space: pre-wrap;">
        ${H(U(e.releaseNotes)||"Melhorias no app.")}
      </div>
      <div id="updater-progress-area" style="display: none; margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">
          <span>Baixando...</span>
          <span id="updater-progress-label">0%</span>
        </div>
        <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden;">
          <div id="updater-progress-fill" style="height: 100%; width: 0%; background: linear-gradient(90deg, #10b981, #3b82f6); transition: width 0.2s;"></div>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-download-update" style="font-size: 12px; font-weight: 700; padding: 8px 16px;">
        Baixar vers\xE3o nova
      </button>
    </div>
  `;const s=t.querySelector("#btn-download-update");s.onclick=async()=>{s.style.display="none",t.querySelector("#updater-progress-area").style.display="block",await window.api.updater.download()}}d(V,"showUpdateAvailable");function Q(t,e){t.innerHTML=`
    <div style="padding: 16px; border-radius: 8px; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.4); margin-top: 10px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
      <div>
        <div style="font-weight: 700; font-size: 14px; color: #34d399;">
          Vers\xE3o ${H(e.version)} pronta para instalar
        </div>
        <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">
          O app guarda uma c\xF3pia dos seus dados antes de instalar.
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-apply-update" style="font-size: 12px; font-weight: 700; padding: 8px 18px; background: linear-gradient(135deg, #10b981, #059669);">
        Instalar e abrir de novo
      </button>
    </div>
  `,t.querySelector("#btn-apply-update").onclick=()=>window.api.updater.install()}d(Q,"showUpdateDownloaded");const k=[{title:"VOC\xCA E A FAM\xCDLIA",tabs:[{id:"profile",about:"Nome, senha e quem usa o app",label:"Meu perfil",render:A,icon:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'},{id:"family",about:"Nome da fam\xEDlia e uso no celular",label:"Fam\xEDlia e celular",familyAdminOnly:!0,render:M,icon:'<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'}]},{title:"DO SEU JEITO",tabs:[{id:"appearance",about:"Claro, escuro e valores escondidos",label:"Apar\xEAncia",render:T,icon:'<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>'},{id:"categories",about:"Mercado, casa, lazer e outros",label:"Tipos de gasto",render:B,icon:'<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>'},{id:"backups",about:"Guardar uma c\xF3pia ou baixar planilha",adultOnly:!0,label:"C\xF3pias e planilhas",render:_,icon:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>'}]},{title:"AJUDA E SEGURAN\xC7A",tabs:[{id:"wiki",about:"D\xFAvidas e primeiros passos",label:"Como usar o app",render:G,icon:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'},{id:"lgpd",about:"O que guardamos e como apagar",label:"Seus dados e privacidade",render:q,icon:'<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'},{id:"audit",about:"Quem criou, mudou ou apagou",adultOnly:!0,label:"Quem mudou o qu\xEA",render:j,icon:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'},{id:"updater",about:"Ver se h\xE1 vers\xE3o nova",adultOnly:!0,label:"Vers\xE3o do app",render:R,icon:'<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>'}]}];function E(){return State.user.profile_type===1||State.user.is_system_admin===1}d(E,"isSystemAdmin");async function f(){await g("profile")}d(f,"renderSettings");async function g(t="profile"){if(!State.user){toast("Fa\xE7a login para acessar as configura\xE7\xF5es.","warning");return}const[e,s,a,o]=(await Promise.allSettled([window.api.categories.getAll(State.user.id),window.api.auth.getUsers(),window.api.settings.get(State.user.id),State.user.family_id?window.api.families.getAll():[]])).map(p=>p.value);a&&(State.settings=a);const r={categories:Array.isArray(e)?e:[],users:Array.isArray(s)?s:[State.user],settings:State.settings||{},currentFamily:Array.isArray(o)&&o.find(p=>p.id===State.user.family_id)||null,showTab:i},n=r.currentFamily&&(State.user.profile_type===1||State.user.profile_type===2),l=d(p=>(!p.familyAdminOnly||n)&&(!p.adultOnly||State.user.profile_type<=2),"canSee");Modal.open("Configura\xE7\xF5es",`
    <div class="settings-modal-dialog" id="settings-dialog">
      <div class="settings-modal-sidebar">
        ${k.map(p=>`
        <div class="settings-sidebar-group">
          <div class="settings-modal-group-title">${p.title}</div>
          <div class="settings-modal-nav">
            ${p.tabs.filter(l).map(v=>`
            <button class="settings-modal-tab-btn" data-tab="${v.id}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${v.icon}</svg>
              <span>${v.label}<small>${v.about}</small></span>
            </button>`).join("")}
          </div>
        </div>`).join("")}
      </div>
      <button type="button" class="settings-back" id="settings-back">\u2039 Todas as configura\xE7\xF5es</button>
      <div class="settings-modal-body" id="settings-modal-tab-body"></div>
    </div>
  `,!0,!0);const c=document.getElementById("settings-modal-tab-body"),u=document.querySelectorAll(".settings-modal-tab-btn");u.forEach(p=>{p.onclick=()=>i(p.dataset.tab)}),document.getElementById("settings-back").onclick=()=>i(null),await i(t);async function i(p){document.getElementById("settings-dialog").classList.toggle("is-list",!p),u.forEach(m=>m.classList.toggle("active",m.dataset.tab===p));const v=k.flatMap(m=>m.tabs).find(m=>m.id===p);v&&await v.render(c,r)}d(i,"showTab")}d(g,"openSettingsModal");function G(t){t.innerHTML=`
    <div class="settings-tab-header">
      <div>
        <h3>Como usar o app</h3>
        <p>A ajuda tem respostas curtas, primeiros passos e o manual completo.</p>
      </div>
    </div>
    <div class="settings-section-card st-card">
      <div>
        <div class="st-title">\u2753 Ajuda</div>
        <div class="st-desc">Procure sua d\xFAvida (ex: fatura, sal\xE1rio, cofrinho) e v\xE1 direto para a tela certa.</div>
      </div>
      <div class="st-actions"><button type="button" class="btn btn-primary btn-sm" id="btn-settings-open-help">Abrir a Ajuda \u2192</button></div>
    </div>`,document.getElementById("btn-settings-open-help").onclick=()=>{Modal.close(),navigate("manual")}}d(G,"renderSettingsHelpTab"),window.ChunkLoader.registerChunkExports("settings",{renderSettings:typeof f<"u"?f:void 0,openSettingsModal:typeof g<"u"?g:void 0})})();})();
