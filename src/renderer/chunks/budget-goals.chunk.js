(()=>{var L=Object.defineProperty;var l=(h,w)=>L(h,"name",{value:w,configurable:!0});(function(){"use strict";const h={over:{label:"Passou do limite",cls:"bad"},near:{label:"Quase no fim",cls:"warn"},ok:{label:"Tranquilo",cls:"ok"}},w={essential:{icon:"\u{1F3E0}",name:"Contas b\xE1sicas",desc:"Casa, mercado, sa\xFAde, transporte e escola",ideal:"at\xE9 metade do que entra"},lifestyle:{icon:"\u{1F389}",name:"Lazer e vontades",desc:"Passeios, delivery, roupas, assinaturas",ideal:"at\xE9 30% do que entra"},financial:{icon:"\u{1F437}",name:"Guardado para o futuro",desc:"Cofrinhos, reserva e investimentos",ideal:"pelo menos 20% do que entra"}};function f(e){const n=Number(e.amount)||0,a=Number(e.spent)||0,t=n>0?a/n*100:0,r=t>=100?"over":t>=80?"near":"ok";return{amount:n,spent:a,pct:t,left:n-a,key:r}}l(f,"_budgetState");function I(e){const n=e.map(f),a=n.reduce((c,u)=>c+u.amount,0),t=n.reduce((c,u)=>c+u.spent,0),r=n.filter(c=>c.key==="over").length,d=n.filter(c=>c.key==="near").length,s=a-t,o=a>0?Math.min(100,t/a*100):0,i=l((c,u,p)=>`${c} ${c===1?u:p}`,"plural"),m=r?`\u{1F534} ${i(r,"limite passou","limites passaram")} do combinado${d?` e ${i(d,"est\xE1","est\xE3o")} quase no fim`:""}.`:d?`\u{1F7E1} ${i(d,"limite est\xE1","limites est\xE3o")} quase no fim. V\xE1 com calma nesses gastos.`:"\u{1F7E2} Tudo dentro do combinado at\xE9 agora.";return`
    <section class="bs-summary" aria-label="Resumo dos limites">
      <div class="bs-sum-item"><span>Limite do m\xEAs</span><b class="money-num">${fmt.currency(a)}</b></div>
      <div class="bs-sum-item"><span>J\xE1 gasto</span><b class="money-num">${fmt.currency(t)}</b></div>
      <div class="bs-sum-item ${s>=0?"ok":"bad"}"><span>${s>=0?"Ainda pode gastar":"Passou"}</span><b class="money-num">${fmt.currency(Math.abs(s))}</b></div>
      <div class="bs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(o)}" aria-label="Quanto do limite total j\xE1 foi gasto"><span class="${s<0?"bad":r||d?"warn":""}" style="width:${o.toFixed(1)}%"></span></div>
      <p class="bs-sum-caption">${m}</p>
    </section>`}l(I,"_budgetSummary");function B(e,n){const a=f(e),t=h[a.key];return`
    <article class="bs-card ${t.cls}">
      <header class="bs-card-head">
        <span class="bs-card-icon" aria-hidden="true">${H(e.icon||"\u{1F3F7}\uFE0F")}</span>
        <div class="bs-card-name">${H(e.category_name)}</div>
        <span class="bs-chip ${t.cls}">${t.label}</span>
      </header>
      <div class="bs-card-main">
        ${a.left>=0?`<b class="money-num">${fmt.currency(a.left)}</b><span>ainda pode gastar</span>`:`<b class="money-num is-bad">${fmt.currency(-a.left)}</b><span>acima do limite</span>`}
      </div>
      <div class="bs-bar"><span class="${t.cls}" style="width:${Math.min(100,a.pct).toFixed(1)}%"></span></div>
      <footer class="bs-card-foot">
        <span>Gastou ${fmt.currency(a.spent)} de ${fmt.currency(a.amount)} (${a.pct.toFixed(0)}%)</span>
        ${n?`<button type="button" class="btn btn-ghost btn-sm bs-edit" data-cat-id="${Number(e.category_id)||0}" data-amount="${Number(e.amount)||0}" data-cat-name="${H(e.category_name)}">\u270F\uFE0F Mudar</button>`:""}
      </footer>
    </article>`}l(B,"_budgetCard");function C(e){if(!e||!Array.isArray(e.groups))return"";const n=e.totalIncome>0?e.totalIncome:e.totalExpense;if(!(n>0))return"";const a=e.groups.map(t=>{const r=w[t.id]||{icon:"\u2022",name:t.name,desc:"",ideal:""},d=t.status==="safe",s=d?"ok":t.status==="warning"?"warn":"bad",o=t.id==="financial"?d?"Bom":"Abaixo do ideal":d?"Bom":t.status==="warning"?"Um pouco acima":"Bem acima",i=Math.min(100,Number(t.currentPct)||0),m=Number(t.targetPct)||0;return`
      <li class="bs-split-row">
        <div class="bs-split-top">
          <span><span aria-hidden="true">${r.icon}</span> <strong>${r.name}</strong> <small>${r.desc}</small></span>
          <span class="bs-chip ${s}">${o}</span>
        </div>
        <div class="bs-split-bar"><span class="${s}" style="width:${i}%"></span><i style="left:${m}%" title="Ideal"></i></div>
        <div class="bs-split-foot">${fmt.currency(t.spent)} \xB7 ${Math.round(Number(t.currentPct)||0)}% do que entrou <span>\xB7 ideal: ${r.ideal}</span></div>
      </li>`}).join("");return`
    <details class="bs-split">
      <summary>
        <span><span aria-hidden="true">\u2696\uFE0F</span> Como o dinheiro do m\xEAs foi dividido</span>
        <small>Uma regra simples: metade para o b\xE1sico, 30% para vontades, 20% guardado</small>
      </summary>
      <p class="bs-split-base">Base: ${fmt.currency(n)} ${e.totalIncome>0?"que entraram":"gastos"} no m\xEAs.</p>
      <ul>${a}</ul>
    </details>`}l(C,"_budgetSplit");async function $(){const e=document.getElementById("page-budget"),a=(await window.api.categories.getAll(State.user.id)).filter(o=>o.type==="expense"||o.type==="both"),t=State.permissions.can_edit_all===1;let r=[];t?(r=await window.api.auth.getUsers(),State.budgetUserId||(State.budgetUserId=State.user.id)):State.budgetUserId=State.user.id;const d=t&&r.length>1?`
    <label class="bs-user">
      <span>Limites de</span>
      <select id="budget-user-select">
        ${optionsHtml(r,State.budgetUserId)}
      </select>
    </label>`:"";if(e.innerHTML=`
    <div class="page-header">
      <div>
        <h2 class="page-title">Limites de Gasto</h2>
        <p class="page-subtitle">Combine quanto pode gastar em cada coisa no m\xEAs. O app avisa quando estiver chegando perto.</p>
      </div>
      <div class="bs-actions">
        <div id="budget-period"></div>
        ${d}
        ${t?'<button class="btn btn-primary" id="btn-set-budget">+ Criar limite</button>':""}
      </div>
    </div>
    <div id="budget-summary"></div>
    <div class="bs-grid" id="budget-grid"><div class="bs-loading">Carregando\u2026</div></div>
    <div id="budget-503020-container"></div>`,document.getElementById("budget-period").appendChild(buildPeriodSelector($)),t){document.getElementById("btn-set-budget").onclick=()=>y(a);const o=document.getElementById("budget-user-select");o&&(o.onchange=async()=>{State.budgetUserId=parseInt(o.value),await s()})}await s();async function s(){const o=State.budgetUserId||State.user.id,[i,m]=await Promise.all([window.api.budgets.getAll({userId:o,month:State.currentMonth,year:State.currentYear}),window.api.reports.getBudget503020({userId:o,month:State.currentMonth,year:State.currentYear}).catch(()=>null)]),c=Array.isArray(i)?i:[],u=document.getElementById("budget-grid"),p=document.getElementById("budget-summary"),M=document.getElementById("budget-503020-container");if(!u)return;if(M&&(M.innerHTML=C(m)),c.length===0){p.innerHTML="",u.innerHTML=`
        <div class="bs-empty">
          <div class="bs-empty-icon" aria-hidden="true">\u{1F3AF}</div>
          <div class="bs-empty-title">Nenhum limite combinado ainda</div>
          <p>${t?"Comece pelos gastos que mais fogem do controle, como mercado, delivery ou lazer. Basta escolher o tipo de gasto e quanto pode gastar no m\xEAs.":"Ainda n\xE3o h\xE1 limites para voc\xEA. Quem cuida das finan\xE7as da fam\xEDlia pode criar."}</p>
          ${t?'<button type="button" class="btn btn-primary" id="bs-empty-cta">+ Criar o primeiro limite</button>':""}
        </div>`;const g=document.getElementById("bs-empty-cta");g&&(g.onclick=()=>y(a));return}const k={over:0,near:1,ok:2},T=c.slice().sort((g,G)=>{const q=f(g),x=f(G);return k[q.key]-k[x.key]||x.pct-q.pct});p.innerHTML=I(c),u.innerHTML=T.map(g=>B(g,t)).join(""),u.querySelectorAll(".bs-edit").forEach(g=>{g.onclick=()=>y(null,Number(g.dataset.catId)||0,Number(g.dataset.amount)||0,g.dataset.catName)})}l(s,"loadBudgets")}l($,"renderBudget");function y(e,n=null,a=null,t=""){const r=fmt.monthName(State.currentMonth).toLowerCase(),d=!e&&n;Modal.open(d?"Mudar limite":"Criar limite de gasto",`
    <div class="form-group">
      <label for="budget-cat">Para qual gasto?</label>
      ${e?`<select id="budget-cat">${optionsHtml(e,null,s=>`${H(s.icon)} ${H(s.name)}`)}</select>`:`<input type="text" disabled value="${H(t||"Categoria escolhida")}" id="budget-cat" data-id="${H(n)}">`}
    </div>
    <div class="form-group">
      <label for="budget-amount">Quanto pode gastar por m\xEAs (R$)</label>
      <input type="number" id="budget-amount" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 800,00" value="${H(a||"")}">
      <small style="display:block;margin-top:6px;color:var(--text-muted)">Vale para ${H(r)} de ${State.currentYear}. O app avisa quando passar de 80%.</small>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="budget-cancel">Cancelar</button>
      <button class="btn btn-primary" id="budget-save">Salvar</button>
    </div>
  `),document.getElementById("budget-cancel").onclick=Modal.close,document.getElementById("budget-save").onclick=async()=>{const s=document.getElementById("budget-cat"),o=n||parseInt(s.value),i=parseFloat(document.getElementById("budget-amount").value);if(!o||!i||i<=0){toast("Escolha o gasto e digite um valor","error");return}const m=await window.api.budgets.set({user_id:State.budgetUserId||State.user.id,category_id:o,month:State.currentMonth,year:State.currentYear,amount:i});if(m&&m.error){toast("N\xE3o deu para salvar: "+m.error,"error");return}toast("Limite salvo"),Modal.close(),$()}}l(y,"openBudgetModal");const S={general:{label:"\u{1F3AF} Outro objetivo"},emergency_fund:{label:"\u{1F6E1}\uFE0F Reserva para emerg\xEAncias"},dream:{label:"\u2728 Sonho ou viagem"},purchase:{label:"\u{1F697} Compra grande"},debt_payoff:{label:"\u{1F4B3} Quitar d\xEDvida"},investment:{label:"\u{1F4C8} Investimento"}},_=[{name:"Reserva para emerg\xEAncias",goal_type:"emergency_fund",icon:"\u{1F6E1}\uFE0F",color:"#3b82f6"},{name:"Viagem da fam\xEDlia",goal_type:"dream",icon:"\u2708\uFE0F",color:"#f59e0b"},{name:"Carro ou moto",goal_type:"purchase",icon:"\u{1F697}",color:"#ec4899"},{name:"Reforma da casa",goal_type:"purchase",icon:"\u{1F3E0}",color:"#10b981"}];function A(e){if(!e.deadline)return"Sem data marcada";const[n,a]=String(e.deadline).split("-").map(Number),t=`${(MONTHS[a-1]||"").toLowerCase()} de ${n}`;if(e.deadline<fmt.dateDb(new Date))return`A data (${t}) j\xE1 passou`;const r=Number(e.monthsRemaining)||0;return`At\xE9 ${t} \xB7 ${r===1?"falta 1 m\xEAs":`faltam ${r} meses`}`}l(A,"_goalDeadlineText");function N(e){if(e.is_completed||e.remainingAmount<=0)return'<div class="gs-tip ok">\u{1F389} Conseguiu! O dinheiro todo j\xE1 est\xE1 guardado.</div>';if(!e.deadline)return'<div class="gs-tip">Guarde quando puder. Se marcar uma data, o app diz quanto separar por m\xEAs.</div>';if(e.deadline<fmt.dateDb(new Date))return'<div class="gs-tip warn">A data j\xE1 passou. Que tal marcar uma nova data em \u270F\uFE0F?</div>';const n=e.yield_rate>0&&e.projectedYield>0?`<small>Rendendo ${H(e.yield_rate)}% ao ano, o dinheiro ganha cerca de ${fmt.currency(e.projectedYield)} at\xE9 l\xE1.</small>`:"";return e.suggestedMonthlyDeposit>0?`<div class="gs-tip">Guarde <strong>${fmt.currency(e.suggestedMonthlyDeposit)} por m\xEAs</strong> para chegar l\xE1 na data. ${n}</div>`:`<div class="gs-tip ok">S\xF3 com o rendimento j\xE1 chega l\xE1 no prazo. ${n}</div>`}l(N,"_goalTip");function D(e){const n=Number(e.progressPct)||0,a=!!e.is_completed||e.remainingAmount<=0,t=S[e.goal_type]||S.general;return`
    <article class="gs-card${a?" is-done":""}" style="--goal:${H(e.color||"#10b981")}">
      <header class="gs-card-head">
        <span class="gs-card-icon" aria-hidden="true">${H(e.icon||"\u{1F3AF}")}</span>
        <div class="gs-card-title">
          <div class="gs-card-name">${H(e.name)}</div>
          <div class="gs-card-type">${t.label}</div>
        </div>
        ${a?'<span class="gs-chip">\u2705 Conseguiu</span>':""}
      </header>
      <div class="gs-card-amount">
        <b class="money-num">${fmt.currency(e.current_amount)}</b>
        <span>guardados de ${fmt.currency(e.target_amount)}</span>
      </div>
      <div class="gs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(n)}" aria-label="Quanto j\xE1 foi guardado"><span style="width:${n}%"></span></div>
      <div class="gs-card-meta">
        <span><strong>${n.toFixed(0)}%</strong>${a?"":` \xB7 faltam ${fmt.currency(e.remainingAmount)}`}</span>
        <span>${A(e)}</span>
      </div>
      ${N(e)}
      <footer class="gs-card-actions">
        ${a?"":`<button type="button" class="btn btn-primary btn-sm goal-deposit" data-id="${H(e.id)}">+ Guardar dinheiro</button>`}
        <button type="button" class="btn btn-ghost btn-sm btn-icon goal-edit" data-id="${H(e.id)}" title="Editar" aria-label="Editar ${H(e.name)}">\u270F\uFE0F</button>
        <button type="button" class="btn btn-ghost btn-sm btn-icon goal-delete" data-id="${H(e.id)}" title="Excluir" aria-label="Excluir ${H(e.name)}">\u{1F5D1}</button>
      </footer>
    </article>`}l(D,"_goalCard");function j(e){const n=e.filter(o=>!o.is_completed&&o.remainingAmount>0),a=e.reduce((o,i)=>o+(Number(i.current_amount)||0),0),t=n.reduce((o,i)=>o+(Number(i.remainingAmount)||0),0),r=fmt.dateDb(new Date),d=n.filter(o=>o.deadline&&o.deadline>=r).reduce((o,i)=>o+(Number(i.suggestedMonthlyDeposit)||0),0),s=e.length-n.length;return`
    <section class="gs-summary" aria-label="Resumo dos cofrinhos">
      <div class="gs-sum-item ok"><span>J\xE1 guardado</span><b class="money-num">${fmt.currency(a)}</b></div>
      <div class="gs-sum-item"><span>Falta juntar</span><b class="money-num">${fmt.currency(t)}</b></div>
      <div class="gs-sum-item"><span>Separar por m\xEAs</span><b class="money-num">${fmt.currency(d)}</b></div>
      <p class="gs-sum-caption">${n.length?`${n.length} ${n.length===1?"cofrinho em andamento":"cofrinhos em andamento"}${s?` e ${s} j\xE1 ${s===1?"conseguido":"conseguidos"} \u{1F389}`:""}. ${d>0?"Separe esse valor logo que o sal\xE1rio cair, antes de gastar.":""}`:"Todos os cofrinhos chegaram l\xE1! \u{1F389} Que tal criar o pr\xF3ximo sonho?"}</p>
    </section>`}l(j,"_goalSummary");async function v(){const e=document.getElementById("page-goals"),n=await window.api.goals.getSimulations(State.user.id),a=Array.isArray(n)?n:[],t=a.some(s=>s.goal_type==="emergency_fund"||/reserva|emerg[eê]ncia/i.test(s.name||"")),r=l(s=>`
    <div class="gs-starters">
      ${s.map((o,i)=>`<button type="button" class="gs-starter" data-starter="${i}"><span aria-hidden="true">${o.icon}</span> ${H(o.name)}</button>`).join("")}
    </div>`,"starters");e.innerHTML=`
    <div class="page-header">
      <div>
        <h2 class="page-title">Cofrinhos & Sonhos</h2>
        <p class="page-subtitle">Junte dinheiro para cada sonho. O app mostra quanto guardar por m\xEAs para chegar l\xE1 na data.</p>
      </div>
      <button class="btn btn-primary" id="btn-new-goal">+ Novo cofrinho</button>
    </div>
    ${a.length===0?`
      <div class="gs-empty">
        <div class="gs-empty-icon" aria-hidden="true">\u{1F437}</div>
        <div class="gs-empty-title">Para o que a fam\xEDlia quer juntar dinheiro?</div>
        <p>Escolha um come\xE7o r\xE1pido ou crie o seu. Voc\xEA diz quanto quer juntar e at\xE9 quando; o app calcula quanto guardar por m\xEAs.</p>
        ${r(_)}
        <button type="button" class="btn btn-secondary" id="btn-new-goal-empty">+ Criar outro cofrinho</button>
      </div>`:`
      ${j(a)}
      ${t?"":`
        <div class="gs-hint">
          <span>\u{1F6E1}\uFE0F <strong>Dica:</strong> antes dos sonhos, tenha uma reserva para emerg\xEAncias (o ideal s\xE3o 3 meses das contas b\xE1sicas). Ela evita juros quando algo d\xE1 errado.</span>
          <button type="button" class="btn btn-secondary btn-sm gs-starter" data-starter="0">Criar reserva</button>
        </div>`}
      <div class="gs-grid">${a.map(D).join("")}</div>`}`,e.querySelector("#btn-new-goal").onclick=()=>b(null);const d=e.querySelector("#btn-new-goal-empty");d&&(d.onclick=()=>b(null)),e.querySelectorAll(".gs-starter").forEach(s=>{s.onclick=()=>b(null,_[Number(s.dataset.starter)]||null)}),e.querySelectorAll(".goal-deposit").forEach(s=>{s.onclick=()=>E(parseInt(s.dataset.id),a)}),e.querySelectorAll(".goal-edit").forEach(s=>{s.onclick=()=>b(a.find(o=>o.id===parseInt(s.dataset.id)))}),e.querySelectorAll(".goal-delete").forEach(s=>{s.onclick=async()=>{const o=a.find(m=>m.id===parseInt(s.dataset.id));await Modal.confirm(`Excluir o cofrinho "${o?.name||""}"? O hist\xF3rico do que foi guardado nele tamb\xE9m some.`)&&(await window.api.goals.delete(parseInt(s.dataset.id)),toast("Cofrinho exclu\xEDdo"),v())}})}l(v,"renderGoals");function b(e,n=null){const a=!!e,t=e||n||{};let r=t.icon||"\u{1F3AF}",d=t.color||"#10b981";const s=Object.entries(S).map(([o,i])=>`<option value="${o}" ${(t.goal_type||"general")===o?"selected":""}>${i.label}</option>`).join("");Modal.open(a?"Editar cofrinho":"Novo cofrinho",`
    <div class="form-group"><label for="goal-name">Para qu\xEA?</label><input type="text" id="goal-name" placeholder="Ex: Viagem de f\xE9rias, Reserva, Reforma" value="${H(t.name||"")}"></div>

    <div class="form-row">
      <div class="form-group"><label for="goal-target">Quanto quer juntar (R$)</label><input type="number" id="goal-target" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 5000,00" value="${H(t.target_amount||"")}"></div>
      <div class="form-group"><label for="goal-deadline">At\xE9 quando? <small>(opcional)</small></label><input type="date" id="goal-deadline" value="${H(t.deadline||"")}"></div>
    </div>

    <div class="form-group"><label for="goal-type">Tipo</label><select id="goal-type">${s}</select></div>

    <details class="gs-more" ${t.yield_rate?"open":""}>
      <summary>O dinheiro rende? <small>(opcional)</small></summary>
      <div class="form-group" style="margin-top:10px">
        <label for="goal-yield">Quanto rende por ano (%)</label>
        <input type="number" id="goal-yield" step="0.1" min="0" inputmode="decimal" placeholder="Ex: 6" value="${H(t.yield_rate||"")}">
        <small style="display:block;margin-top:6px;color:var(--text-muted)">Se o dinheiro fica na poupan\xE7a ou numa conta que rende, coloque o % ao ano que o banco informa. Se n\xE3o souber, deixe em branco.</small>
      </div>
    </details>

    <div class="form-group"><label>\xCDcone</label><div class="icon-picker" id="goal-icon-picker">${["\u{1F3AF}","\u{1F6E1}\uFE0F","\u2708\uFE0F","\u{1F697}","\u{1F3E0}","\u{1F48A}","\u{1F4DA}","\u{1F48D}","\u{1F393}","\u{1F3D6}\uFE0F","\u{1F4BB}","\u{1F3B8}","\u{1F30D}","\u{1F4F1}","\u{1F415}","\u{1F4C8}"].map(o=>`<button type="button" class="icon-btn ${r===o?"selected":""}" data-icon="${o}">${o}</button>`).join("")}</div></div>
    <div class="form-group"><label>Cor</label><div class="color-picker" id="goal-color-picker">${colorSwatchesHtml(d)}</div></div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="goal-cancel">Cancelar</button>
      <button class="btn btn-primary" id="goal-save">${a?"Salvar":"Criar cofrinho"}</button>
    </div>`),bindPicker("goal-icon-picker",o=>{r=o}),bindPicker("goal-color-picker",o=>{d=o}),document.getElementById("goal-cancel").onclick=Modal.close,document.getElementById("goal-save").onclick=async()=>{const o=document.getElementById("goal-name").value.trim(),i=parseFloat(document.getElementById("goal-target").value),m=document.getElementById("goal-type").value,c=parseFloat(document.getElementById("goal-yield").value)||0;if(!o||!i||i<=0){toast("Diga para qu\xEA e quanto quer juntar","error");return}const u={user_id:State.user.id,name:o,target_amount:i,current_amount:e?.current_amount||0,deadline:document.getElementById("goal-deadline").value||null,goal_type:m,yield_rate:c,color:d,icon:r};let p;if(a){if(u.id=e.id,p=await window.api.goals.update(u),p&&p.error){toast("N\xE3o deu para salvar: "+p.error,"error");return}toast("Cofrinho atualizado")}else{if(p=await window.api.goals.create(u),p&&p.error){toast("N\xE3o deu para criar: "+p.error,"error");return}toast("Cofrinho criado! \u{1F389}")}Modal.close(),v()}}l(b,"openGoalModal");function E(e,n){const a=n.find(r=>r.id===e);if(!a)return;const t=a.suggestedMonthlyDeposit>0?Math.min(a.suggestedMonthlyDeposit,a.remainingAmount):"";Modal.open(`Guardar em ${a.icon} ${a.name}`,`
    <div style="text-align:center;margin-bottom:16px">
      <div style="font-size:36px" aria-hidden="true">${H(a.icon)}</div>
      <div style="color:var(--text-secondary);font-size:14px">${fmt.currency(a.current_amount)} guardados de ${fmt.currency(a.target_amount)}</div>
    </div>
    <div class="form-group">
      <label for="dep-amount">Quanto voc\xEA guardou? (R$)</label>
      <input type="number" id="dep-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00" value="${H(t?t.toFixed(2):"")}" autofocus>
      ${t?`<small style="display:block;margin-top:6px;color:var(--text-muted)">Sugest\xE3o do m\xEAs: ${fmt.currency(t)}</small>`:""}
    </div>
    <div class="form-group"><label for="dep-note">Anota\xE7\xE3o <small>(opcional)</small></label><input type="text" id="dep-note" placeholder="Ex: Separei do sal\xE1rio"></div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="dep-cancel">Cancelar</button>
      <button class="btn btn-primary" id="dep-save">Guardar</button>
    </div>`),document.getElementById("dep-cancel").onclick=Modal.close,document.getElementById("dep-save").onclick=async()=>{const r=parseFloat(document.getElementById("dep-amount").value);if(!r||r<=0){toast("Digite quanto voc\xEA guardou","error");return}await window.api.goals.addDeposit({goal_id:e,amount:r,note:document.getElementById("dep-note").value,date:fmt.dateDb(new Date)}),toast(r>=a.remainingAmount?"Conseguiu! Cofrinho completo \u{1F389}":"Dinheiro guardado! \u{1F389}"),Modal.close(),v()}}l(E,"openGoalDepositModal"),window.ChunkLoader.registerChunkExports("budget-goals",{renderBudget:typeof $<"u"?$:void 0,openBudgetModal:typeof y<"u"?y:void 0,renderGoals:typeof v<"u"?v:void 0,openGoalModal:typeof b<"u"?b:void 0,openGoalDepositModal:typeof E<"u"?E:void 0})})();})();
