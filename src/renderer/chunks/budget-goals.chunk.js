(()=>{var P=Object.defineProperty;var p=(S,_)=>P(S,"name",{value:_,configurable:!0});(function(){"use strict";const S={over:{label:"Passou do limite",cls:"bad"},near:{label:"Quase no fim",cls:"warn"},ok:{label:"Tranquilo",cls:"ok"}},_={essential:{icon:"\u{1F3E0}",name:"Contas b\xE1sicas",desc:"Casa, mercado, sa\xFAde, transporte e escola",ideal:"at\xE9 metade do que entra"},lifestyle:{icon:"\u{1F389}",name:"Lazer e vontades",desc:"Passeios, delivery, roupas, assinaturas",ideal:"at\xE9 30% do que entra"},financial:{icon:"\u{1F437}",name:"Guardado para o futuro",desc:"Cofrinhos, reserva e investimentos",ideal:"pelo menos 20% do que entra"}};function y(e){const n=Number(e.amount)||0,t=Number(e.spent)||0,a=n>0?t/n*100:0,s=a>=100?"over":a>=80?"near":"ok";return{amount:n,spent:t,pct:a,left:n-t,key:s}}p(y,"_budgetState");function x(e){const n=e.map(y),t=n.reduce((i,u)=>i+u.amount,0),a=n.reduce((i,u)=>i+u.spent,0),s=n.filter(i=>i.key==="over").length,c=n.filter(i=>i.key==="near").length,l=t-a,o=t>0?Math.min(100,a/t*100):0,d=p((i,u,$)=>`${i} ${i===1?u:$}`,"plural"),r=e.map(i=>({name:i.category_name,left:y(i).left})).sort((i,u)=>i.left-u.left)[0],m=s?`\u{1F534} ${H(r.name)} ${r.left<0?`passou <b class="money-num">${fmt.currency(-r.left)}</b> do limite`:"chegou no limite"}${s>1?`, e mais ${d(s-1,"limite tamb\xE9m passou","limites tamb\xE9m passaram")}`:""}. Segure esse gasto at\xE9 o fim do m\xEAs.`:c?`\u{1F7E1} ${d(c,"limite est\xE1","limites est\xE3o")} quase no fim. V\xE1 com calma nesses gastos.`:"\u{1F7E2} Tudo dentro do combinado at\xE9 agora.";return`
    <section class="bs-summary" aria-label="Resumo dos limites">
      <div class="bs-sum-item"><span>Limite do m\xEAs</span><b class="money-num">${fmt.currency(t)}</b></div>
      <div class="bs-sum-item"><span>J\xE1 gasto</span><b class="money-num">${fmt.currency(a)}</b></div>
      <div class="bs-sum-item ${l>=0?"ok":"bad"}"><span>${l>=0?"Ainda cabe nos limites":"Passou"}</span><b class="money-num">${fmt.currency(Math.abs(l))}</b></div>
      <div class="bs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(o)}" aria-label="Quanto do limite total j\xE1 foi gasto"><span class="${l<0?"bad":s||c?"warn":""}" style="width:${o.toFixed(1)}%"></span></div>
      <p class="bs-sum-caption">${m}</p>
    </section>`}p(x,"_budgetSummary");function A(e,n){const t=y(e),a=S[t.key];return`
    <article class="bs-card ${a.cls}">
      <header class="bs-card-head">
        <span class="bs-card-icon" aria-hidden="true">${H(e.icon||"\u{1F3F7}\uFE0F")}</span>
        <div class="bs-card-name">${H(e.category_name)}</div>
        <span class="bs-chip ${a.cls}">${a.label}</span>
      </header>
      <div class="bs-card-main">
        ${t.left>=0?`<b class="money-num">${fmt.currency(t.left)}</b><span>ainda pode gastar</span>`:`<b class="money-num is-bad">${fmt.currency(-t.left)}</b><span>acima do limite</span>`}
      </div>
      <div class="bs-bar"><span class="${a.cls}" style="width:${Math.min(100,t.pct).toFixed(1)}%"></span></div>
      <footer class="bs-card-foot">
        <span>Gastou ${fmt.currency(t.spent)} de ${fmt.currency(t.amount)} (${t.pct.toFixed(0)}%)</span>
        <button type="button" class="btn btn-ghost btn-sm bs-spending" data-category="${H(e.category_name)}">Ver gastos</button>
        ${n?`<button type="button" class="btn btn-ghost btn-sm bs-edit" data-cat-id="${Number(e.category_id)||0}" data-amount="${Number(e.amount)||0}" data-cat-name="${H(e.category_name)}">\u270F\uFE0F Mudar</button>`:""}
      </footer>
    </article>`}p(A,"_budgetCard");function C(e){if(!e||!Array.isArray(e.groups))return"";const n=e.totalIncome>0?e.totalIncome:e.totalExpense;if(!(n>0))return"";const t=e.groups.map(a=>{const s=_[a.id]||{icon:"\u2022",name:a.name,desc:"",ideal:""},c=a.status==="safe",l=c?"ok":a.status==="warning"?"warn":"bad",o=a.id==="financial"?c?"Bom":"Abaixo do ideal":c?"Bom":a.status==="warning"?"Um pouco acima":"Bem acima",d=Math.min(100,Number(a.currentPct)||0),r=Number(a.targetPct)||0;return`
      <li class="bs-split-row">
        <div class="bs-split-top">
          <span><span aria-hidden="true">${s.icon}</span> <strong>${s.name}</strong> <small>${s.desc}</small></span>
          <span class="bs-chip ${l}">${o}</span>
        </div>
        <div class="bs-split-bar"><span class="${l}" style="width:${d}%"></span><i style="left:${r}%" title="Ideal"></i></div>
        <div class="bs-split-foot">${fmt.currency(a.spent)} \xB7 ${Math.round(Number(a.currentPct)||0)}% do que entrou <span>\xB7 ideal: ${s.ideal}</span></div>
      </li>`}).join("");return`
    <details class="bs-split">
      <summary>
        <span><span aria-hidden="true">\u2696\uFE0F</span> Como o dinheiro do m\xEAs foi dividido</span>
        <small>Uma regra simples: metade para o b\xE1sico, 30% para vontades, 20% guardado</small>
      </summary>
      <p class="bs-split-base">Base: ${fmt.currency(n)} ${e.totalIncome>0?"que entraram":"gastos"} no m\xEAs.</p>
      <ul>${t}</ul>
    </details>`}p(C,"_budgetSplit");async function h(){const e=document.getElementById("page-budget"),t=(await window.api.categories.getAll(State.user.id)).filter(o=>o.type==="expense"||o.type==="both"),a=State.permissions.can_edit_all===1;let s=[];a?(s=await window.api.auth.getUsers(),State.budgetUserId||(State.budgetUserId=State.user.id)):State.budgetUserId=State.user.id;const c=a&&s.length>1?`
    <label class="bs-user">
      <span>Limites de</span>
      <select id="budget-user-select">
        ${optionsHtml(s,State.budgetUserId)}
      </select>
    </label>`:"";if(e.innerHTML=`
    <div class="page-header">
      <div>
        <h2 class="page-title">Limites de Gasto</h2>
        <p class="page-subtitle">Combine quanto pode gastar em cada coisa no m\xEAs. O app avisa quando estiver chegando perto.</p>
      </div>
      <div class="bs-actions">
        <div id="budget-period"></div>
        ${c}
        ${a?'<button class="btn btn-primary" id="btn-set-budget">+ Criar limite</button>':""}
      </div>
    </div>
    <div id="budget-summary"></div>
    <div class="bs-grid" id="budget-grid"><div class="bs-loading">Carregando\u2026</div></div>
    <div id="budget-503020-container"></div>`,document.getElementById("budget-period").appendChild(buildPeriodSelector(h)),a){document.getElementById("btn-set-budget").onclick=()=>f(t);const o=document.getElementById("budget-user-select");o&&(o.onchange=async()=>{State.budgetUserId=parseInt(o.value),await l()})}await l();async function l(){const o=State.budgetUserId||State.user.id,[d,r]=await Promise.all([window.api.budgets.getAll({userId:o,month:State.currentMonth,year:State.currentYear}),window.api.reports.getBudget503020({userId:o,month:State.currentMonth,year:State.currentYear}).catch(()=>null)]),m=Array.isArray(d)?d:[],i=document.getElementById("budget-grid"),u=document.getElementById("budget-summary"),$=document.getElementById("budget-503020-container");if(!i)return;if($&&($.innerHTML=C(r)),m.length===0){u.innerHTML="",i.innerHTML=`
        <div class="bs-empty">
          <div class="bs-empty-icon" aria-hidden="true">\u{1F3AF}</div>
          <div class="bs-empty-title">Nenhum limite combinado ainda</div>
          <p>${a?"Comece pelos gastos que mais fogem do controle, como mercado, delivery ou lazer. Basta escolher o tipo de gasto e quanto pode gastar no m\xEAs.":"Ainda n\xE3o h\xE1 limites para voc\xEA. Quem cuida das finan\xE7as da fam\xEDlia pode criar."}</p>
          ${a?'<button type="button" class="btn btn-primary" id="bs-empty-cta">+ Criar o primeiro limite</button>':""}
        </div>`;const g=document.getElementById("bs-empty-cta");g&&(g.onclick=()=>f(t));return}const M={over:0,near:1,ok:2},G=m.slice().sort((g,w)=>{const q=y(g),I=y(w);return M[q.key]-M[I.key]||I.pct-q.pct});u.innerHTML=x(m),i.innerHTML=G.map(g=>A(g,a)).join(""),i.querySelectorAll(".bs-spending").forEach(g=>{g.onclick=async()=>{const w=await window.api.reports.getCashflow({userId:o,month:State.currentMonth,year:State.currentYear});openCategorySpendingModal(g.dataset.category,Array.isArray(w)?w:[],m)}}),i.querySelectorAll(".bs-edit").forEach(g=>{g.onclick=()=>f(null,Number(g.dataset.catId)||0,Number(g.dataset.amount)||0,g.dataset.catName)})}p(l,"loadBudgets")}p(h,"renderBudget");function f(e,n=null,t=null,a=""){const s=fmt.monthName(State.currentMonth).toLowerCase(),c=!e&&n;Modal.open(c?"Mudar limite":"Criar limite de gasto",`
    <div class="form-group">
      <label for="budget-cat">Para qual gasto?</label>
      ${e?`<select id="budget-cat">${optionsHtml(e,null,l=>`${H(l.icon)} ${H(l.name)}`)}</select>`:`<input type="text" disabled value="${H(a||"Categoria escolhida")}" id="budget-cat" data-id="${H(n)}">`}
    </div>
    <div class="form-group">
      <label for="budget-amount">Quanto pode gastar por m\xEAs (R$)</label>
      <input type="number" id="budget-amount" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 800,00" value="${H(t||"")}">
      <small style="display:block;margin-top:6px;color:var(--text-muted)">Vale para ${H(s)} de ${State.currentYear}. O app avisa quando passar de 80%.</small>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="budget-cancel">Cancelar</button>
      <button class="btn btn-primary" id="budget-save">Salvar</button>
    </div>
  `),document.getElementById("budget-cancel").onclick=Modal.close,document.getElementById("budget-save").onclick=async()=>{const l=document.getElementById("budget-cat"),o=n||parseInt(l.value),d=parseFloat(document.getElementById("budget-amount").value);if(!o||!d||d<=0){toast("Escolha o gasto e digite um valor","error");return}const r=await window.api.budgets.set({user_id:State.budgetUserId||State.user.id,category_id:o,month:State.currentMonth,year:State.currentYear,amount:d});if(r&&r.error){toast("N\xE3o deu para salvar: "+r.error,"error");return}toast("Limite salvo"),Modal.close(),h()}}p(f,"openBudgetModal");const E={general:{label:"\u{1F3AF} Outro objetivo"},emergency_fund:{label:"\u{1F6E1}\uFE0F Reserva para emerg\xEAncias"},dream:{label:"\u2728 Sonho ou viagem"},purchase:{label:"\u{1F697} Compra grande"},debt_payoff:{label:"\u{1F4B3} Pagar d\xEDvida"},investment:{label:"\u{1F4C8} Investimento"}},B=[{name:"Reserva para emerg\xEAncias",goal_type:"emergency_fund",icon:"\u{1F6E1}\uFE0F",color:"#3b82f6"},{name:"Viagem da fam\xEDlia",goal_type:"dream",icon:"\u2708\uFE0F",color:"#f59e0b"},{name:"Carro ou moto",goal_type:"purchase",icon:"\u{1F697}",color:"#ec4899"},{name:"Reforma da casa",goal_type:"purchase",icon:"\u{1F3E0}",color:"#10b981"}],N=[{name:"Jogo",goal_type:"purchase",icon:"\u{1F3AE}",color:"#8b5cf6"},{name:"Celular",goal_type:"purchase",icon:"\u{1F4F1}",color:"#3b82f6"},{name:"Passeio",goal_type:"dream",icon:"\u{1F3D6}\uFE0F",color:"#f59e0b"},{name:"Presente",goal_type:"purchase",icon:"\u{1F381}",color:"#ec4899"}];function j(e){if(!e.deadline)return"Sem data marcada";const[n,t]=String(e.deadline).split("-").map(Number),a=`${(MONTHS[t-1]||"").toLowerCase()} de ${n}`;if(e.deadline<fmt.dateDb(new Date))return`A data (${a}) j\xE1 passou`;const s=Number(e.monthsRemaining)||0;return`At\xE9 ${a} \xB7 ${s===1?"falta 1 m\xEAs":`faltam ${s} meses`}`}p(j,"_goalDeadlineText");function D(e){if(e.is_completed||e.remainingAmount<=0)return'<div class="gs-tip ok">\u{1F389} Conseguiu! O dinheiro todo j\xE1 est\xE1 guardado.</div>';if(!e.deadline)return'<div class="gs-tip">Guarde quando puder. Se marcar uma data, o app diz quanto separar por m\xEAs.</div>';if(e.deadline<fmt.dateDb(new Date))return'<div class="gs-tip warn">A data j\xE1 passou. Que tal marcar uma nova data em \u270F\uFE0F?</div>';const n=e.yield_rate>0&&e.projectedYield>0?`<small>Rendendo ${H(e.yield_rate)}% ao ano, o dinheiro ganha cerca de ${fmt.currency(e.projectedYield)} at\xE9 l\xE1.</small>`:"";return e.suggestedMonthlyDeposit>0?`<div class="gs-tip">Guarde <strong>${fmt.currency(e.suggestedMonthlyDeposit)} por m\xEAs</strong> para chegar l\xE1 na data. ${n}</div>`:`<div class="gs-tip ok">S\xF3 com o rendimento j\xE1 chega l\xE1 no prazo. ${n}</div>`}p(D,"_goalTip");function L(e){const n=Number(e.progressPct)||0,t=!!e.is_completed||e.remainingAmount<=0,a=E[e.goal_type]||E.general;return`
    <article class="gs-card${t?" is-done":""}" style="--goal:${H(e.color||"#10b981")}">
      <header class="gs-card-head">
        <span class="gs-card-icon" aria-hidden="true">${H(e.icon||"\u{1F3AF}")}</span>
        <div class="gs-card-title">
          <div class="gs-card-name">${H(e.name)}</div>
          <div class="gs-card-type">${e.is_family?"\u{1F3E1} Meta da fam\xEDlia":a.label}</div>
        </div>
        ${t?'<span class="gs-chip">\u2705 Conseguiu</span>':""}
      </header>
      <div class="gs-card-amount">
        <b class="money-num">${fmt.currency(e.current_amount)}</b>
        <span>guardados de ${fmt.currency(e.target_amount)}</span>
      </div>
      <div class="gs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(n)}" aria-label="Quanto j\xE1 foi guardado"><span style="width:${n}%"></span></div>
      <div class="gs-card-meta">
        <span><strong>${n.toFixed(0)}%</strong>${t?"":` \xB7 faltam ${fmt.currency(e.remainingAmount)}`}</span>
        <span>${j(e)}</span>
      </div>
      ${D(e)}
      ${e.helpers?.length?`<div class="gs-card-meta"><span>Quem ajudou: ${e.helpers.map(s=>`${H(s.name.split(" ")[0])} ${fmt.currency(s.amount)}`).join(" \xB7 ")}</span></div>`:""}
      ${canEditOwned(e)?"":`
      <footer class="gs-card-actions">${t?"":`<button type="button" class="btn btn-primary btn-sm goal-help" data-id="${H(e.id)}">Quero ajudar</button>`}</footer>`}
      <footer class="gs-card-actions" ${canEditOwned(e)?"":"hidden"}>
        ${t?"":`<button type="button" class="btn btn-primary btn-sm goal-deposit" data-id="${H(e.id)}">+ Guardar dinheiro</button>`}
        <button type="button" class="btn btn-ghost btn-sm btn-icon goal-edit" data-id="${H(e.id)}" title="Editar" aria-label="Editar ${H(e.name)}">\u270F\uFE0F</button>
        <button type="button" class="btn btn-ghost btn-sm btn-icon goal-delete" data-id="${H(e.id)}" title="Excluir" aria-label="Excluir ${H(e.name)}">\u{1F5D1}</button>
      </footer>
    </article>`}p(L,"_goalCard");function T(e){const n=e.filter(o=>!o.is_completed&&o.remainingAmount>0),t=e.reduce((o,d)=>o+(Number(d.current_amount)||0),0),a=n.reduce((o,d)=>o+(Number(d.remainingAmount)||0),0),s=fmt.dateDb(new Date),c=n.filter(o=>o.deadline&&o.deadline>=s).reduce((o,d)=>o+(Number(d.suggestedMonthlyDeposit)||0),0),l=e.length-n.length;return`
    <section class="gs-summary" aria-label="Resumo dos cofrinhos">
      <div class="gs-sum-item ok"><span>J\xE1 guardado</span><b class="money-num">${fmt.currency(t)}</b></div>
      <div class="gs-sum-item"><span>Falta juntar</span><b class="money-num">${fmt.currency(a)}</b></div>
      <div class="gs-sum-item"><span>Separar por m\xEAs</span><b class="money-num">${fmt.currency(c)}</b></div>
      <p class="gs-sum-caption">${n.length?`${n.length} ${n.length===1?"cofrinho em andamento":"cofrinhos em andamento"}${l?` e ${l} j\xE1 ${l===1?"conseguido":"conseguidos"} \u{1F389}`:""}. ${c>0?"Separe esse valor logo que o dinheiro entrar, antes de gastar.":""}`:"Todos os cofrinhos chegaram l\xE1! \u{1F389} Que tal criar o pr\xF3ximo sonho?"}</p>
    </section>`}p(T,"_goalSummary");async function v(){const e=document.getElementById("page-goals"),n=await window.api.goals.getSimulations(State.user.id),t=Array.isArray(n)?n:[],a=State.user.profile_type>2,s=a?t.filter(r=>r.user_id===State.user.id):t,c=a?N:B,l=a||t.some(r=>r.goal_type==="emergency_fund"||/reserva|emerg[eê]ncia/i.test(r.name||"")),o=p(r=>`
    <div class="gs-starters">
      ${r.map((m,i)=>`<button type="button" class="gs-starter" data-starter="${i}"><span aria-hidden="true">${m.icon}</span> ${H(m.name)}</button>`).join("")}
    </div>`,"starters");e.innerHTML=`
    <div class="page-header">
      <div>
        <h2 class="page-title">Cofrinhos & Sonhos</h2>
        <p class="page-subtitle">Junte dinheiro para cada sonho. O app mostra quanto guardar por m\xEAs para chegar l\xE1 na data.</p>
      </div>
      <button class="btn btn-primary" id="btn-new-goal">+ Novo cofrinho</button>
    </div>
    ${t.length===0?`
      <div class="gs-empty">
        <div class="gs-empty-icon" aria-hidden="true">\u{1F437}</div>
        <div class="gs-empty-title">${a?"O que voc\xEA quer comprar?":"Para o que a fam\xEDlia quer juntar dinheiro?"}</div>
        <p>Escolha um come\xE7o r\xE1pido ou crie o seu. Voc\xEA diz quanto quer juntar e at\xE9 quando; o app calcula quanto guardar por m\xEAs.</p>
        ${o(c)}
        <button type="button" class="btn btn-secondary" id="btn-new-goal-empty">+ Criar outro cofrinho</button>
      </div>`:`
      ${s.length?T(s):""}
      ${l?"":`
        <div class="gs-hint">
          <span>\u{1F6E1}\uFE0F <strong>Dica:</strong> antes dos sonhos, tenha uma reserva para emerg\xEAncias (o ideal s\xE3o 3 meses das contas b\xE1sicas). Ela evita juros quando algo d\xE1 errado.</span>
          <button type="button" class="btn btn-secondary btn-sm gs-starter" data-starter="0">Criar reserva</button>
        </div>`}
      <div class="gs-grid">${t.map(L).join("")}</div>`}`,e.querySelector("#btn-new-goal").onclick=()=>b(null);const d=e.querySelector("#btn-new-goal-empty");d&&(d.onclick=()=>b(null)),e.querySelectorAll(".gs-starter").forEach(r=>{r.onclick=()=>b(null,c[Number(r.dataset.starter)]||null)}),e.querySelectorAll(".goal-deposit").forEach(r=>{r.onclick=()=>k(parseInt(r.dataset.id),t)}),e.querySelectorAll(".goal-help").forEach(r=>{r.onclick=()=>openHouseHelpModal({goal:t.find(m=>m.id===Number(r.dataset.id)),noAccount:State.permissions.private_space!==1})}),e.querySelectorAll(".goal-edit").forEach(r=>{r.onclick=()=>b(t.find(m=>m.id===parseInt(r.dataset.id)))}),e.querySelectorAll(".goal-delete").forEach(r=>{r.onclick=async()=>{const m=t.find(u=>u.id===parseInt(r.dataset.id));await Modal.confirm(`Excluir o cofrinho "${m?.name||""}"? O hist\xF3rico do que foi guardado nele tamb\xE9m some.`)&&(await window.api.goals.delete(parseInt(r.dataset.id)),toast("Cofrinho exclu\xEDdo"),v())}})}p(v,"renderGoals");function b(e,n=null){const t=!!e,a=e||n||{};let s=a.icon||"\u{1F3AF}",c=a.color||"#10b981";const l=Object.entries(E).map(([o,d])=>`<option value="${o}" ${(a.goal_type||"general")===o?"selected":""}>${d.label}</option>`).join("");Modal.open(t?"Editar cofrinho":"Novo cofrinho",`
    <div class="form-group"><label for="goal-name">Para qu\xEA?</label><input type="text" id="goal-name" placeholder="Ex: Viagem de f\xE9rias, Reserva, Reforma" value="${H(a.name||"")}"></div>

    <div class="form-row">
      <div class="form-group"><label for="goal-target">Quanto quer juntar (R$)</label><input type="number" id="goal-target" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 5000,00" value="${H(a.target_amount||"")}"></div>
      <div class="form-group"><label for="goal-deadline">At\xE9 quando? <small>(opcional)</small></label><input type="date" id="goal-deadline" value="${H(a.deadline||"")}"></div>
    </div>

    ${State.user.profile_type<=2?`
    <label class="terms-gate-check">
      <input type="checkbox" id="goal-family" ${a.is_family?"checked":""}>
      <span>\xC9 uma meta da fam\xEDlia: todos acompanham e podem ajudar</span>
    </label>`:""}

    <details class="more-options" ${a.yield_rate?"open":""}>
      <summary>Mais op\xE7\xF5es</summary>
      <div class="form-group"><label for="goal-type">Tipo de cofrinho</label><select id="goal-type">${l}</select></div>
      <div class="form-group">
        <label for="goal-yield">O dinheiro rende? Quanto por ano (%)</label>
        <input type="number" id="goal-yield" step="0.1" min="0" inputmode="decimal" placeholder="Ex: 6" value="${H(a.yield_rate||"")}">
        <small style="display:block;margin-top:6px;color:var(--text-muted)">Se o dinheiro fica na poupan\xE7a ou numa conta que rende, coloque o % ao ano que o banco informa. Se n\xE3o souber, deixe em branco.</small>
      </div>
      <div class="form-group"><label>Desenho</label><div class="icon-picker" id="goal-icon-picker">${["\u{1F3AF}","\u{1F6E1}\uFE0F","\u2708\uFE0F","\u{1F697}","\u{1F3E0}","\u{1F48A}","\u{1F4DA}","\u{1F48D}","\u{1F393}","\u{1F3D6}\uFE0F","\u{1F4BB}","\u{1F3B8}","\u{1F30D}","\u{1F4F1}","\u{1F415}","\u{1F4C8}"].map(o=>`<button type="button" class="icon-btn ${s===o?"selected":""}" data-icon="${o}">${o}</button>`).join("")}</div></div>
    <div class="form-group"><label>Cor</label><div class="color-picker" id="goal-color-picker">${colorSwatchesHtml(c)}</div></div>
    </details>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="goal-cancel">Cancelar</button>
      <button class="btn btn-primary" id="goal-save">${t?"Salvar":"Criar cofrinho"}</button>
    </div>`),bindPicker("goal-icon-picker",o=>{s=o}),bindPicker("goal-color-picker",o=>{c=o}),document.getElementById("goal-cancel").onclick=Modal.close,document.getElementById("goal-save").onclick=async()=>{const o=document.getElementById("goal-name").value.trim(),d=parseFloat(document.getElementById("goal-target").value),r=document.getElementById("goal-type").value,m=parseFloat(document.getElementById("goal-yield").value)||0;if(!o||!d||d<=0){toast("Diga para qu\xEA e quanto quer juntar","error");return}const i={user_id:State.user.id,name:o,target_amount:d,current_amount:e?.current_amount||0,deadline:document.getElementById("goal-deadline").value||null,goal_type:r,is_family:document.getElementById("goal-family")?.checked?1:0,yield_rate:m,color:c,icon:s};let u;if(t){if(i.id=e.id,u=await window.api.goals.update(i),u&&u.error){toast("N\xE3o deu para salvar: "+u.error,"error");return}toast("Cofrinho atualizado")}else{if(u=await window.api.goals.create(i),u&&u.error){toast("N\xE3o deu para criar: "+u.error,"error");return}toast("Cofrinho criado! \u{1F389}")}Modal.close(),v()}}p(b,"openGoalModal");function k(e,n){const t=n.find(s=>s.id===e);if(!t)return;const a=t.suggestedMonthlyDeposit>0?Math.min(t.suggestedMonthlyDeposit,t.remainingAmount):"";Modal.open(`Guardar em ${t.icon} ${t.name}`,`
    <div style="text-align:center;margin-bottom:16px">
      <div style="font-size:36px" aria-hidden="true">${H(t.icon)}</div>
      <div style="color:var(--text-secondary);font-size:14px">${fmt.currency(t.current_amount)} guardados de ${fmt.currency(t.target_amount)}</div>
    </div>
    <div class="form-group">
      <label for="dep-amount">Quanto voc\xEA guardou? (R$)</label>
      <input type="number" id="dep-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00" value="${H(a?a.toFixed(2):"")}" autofocus>
      ${a?`<small style="display:block;margin-top:6px;color:var(--text-muted)">Sugest\xE3o do m\xEAs: ${fmt.currency(a)}</small>`:""}
    </div>
    <p class="more-options-hint">Aqui voc\xEA s\xF3 anota o que separou. O saldo da conta n\xE3o muda.</p>
    <div class="form-group"><label for="dep-note">Anota\xE7\xE3o <small>(opcional)</small></label><input type="text" id="dep-note" placeholder="Ex: Separei do sal\xE1rio"></div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="dep-cancel">Cancelar</button>
      <button class="btn btn-primary" id="dep-save">Guardar</button>
    </div>`),document.getElementById("dep-cancel").onclick=Modal.close,document.getElementById("dep-save").onclick=async()=>{const s=parseFloat(document.getElementById("dep-amount").value);if(!s||s<=0){toast("Digite quanto voc\xEA guardou","error");return}await window.api.goals.addDeposit({goal_id:e,amount:s,note:document.getElementById("dep-note").value,date:fmt.dateDb(new Date)}),toast(s>=t.remainingAmount?"Conseguiu! Cofrinho completo \u{1F389}":"Dinheiro guardado! \u{1F389}"),Modal.close(),v()}}p(k,"openGoalDepositModal"),window.ChunkLoader.registerChunkExports("budget-goals",{renderBudget:typeof h<"u"?h:void 0,openBudgetModal:typeof f<"u"?f:void 0,renderGoals:typeof v<"u"?v:void 0,openGoalModal:typeof b<"u"?b:void 0,openGoalDepositModal:typeof k<"u"?k:void 0})})();})();
