(()=>{var W=Object.defineProperty;var u=(M,I)=>W(M,"name",{value:I,configurable:!0});(function(){"use strict";const M=["\u2708\uFE0F","\u{1F3E0}","\u{1F384}","\u{1F393}","\u{1F697}","\u{1F389}","\u{1F476}","\u{1F6E0}\uFE0F","\u{1F3D6}\uFE0F","\u{1F381}"];function I(e,n){const a=Math.min(100,Math.max(0,Number(e.pct)||0)),t=Math.min(100,Math.max(0,Number(e.idealPct)||0)),o=e.remaining<0,i=!o&&(e.pct>=80||t>0&&e.pct>t+12),s=o?"bad":i?"warn":"ok",d=o?"Passou do teto":i?"Aten\xE7\xE3o ao ritmo":"Dentro do plano",l=u(r=>String(r||"").split("-").reverse().join("/"),"fmtDate"),m=e.daysLeft>0?o?`Passou ${fmt.currency(-e.remaining)} \xB7 restam ${e.daysLeft} ${e.daysLeft===1?"dia":"dias"}`:`Pode gastar <strong>${fmt.currency(e.dailyAllowance)}/dia</strong> nos pr\xF3ximos ${e.daysLeft} ${e.daysLeft===1?"dia":"dias"}`:"Per\xEDodo encerrado",b=(e.entries||[]).slice(0,4);return`
    <article class="bs-card cf-event-card ${s}">
      <header class="bs-card-head">
        <span class="bs-card-icon" aria-hidden="true">${H(e.icon||"\u2708\uFE0F")}</span>
        <div class="bs-card-name">
          ${H(e.name)}
          <small class="cf-event-dates">${H(l(e.start_date))} \u2192 ${H(l(e.end_date))}</small>
        </div>
        <span class="bs-chip ${s}">${d}</span>
      </header>

      <div class="bs-card-main">
        ${o?`<b class="money-num is-bad">${fmt.currency(-e.remaining)}</b><span>acima do teto de ${fmt.currency(e.target_amount)}</span>`:`<b class="money-num">${fmt.currency(e.remaining)}</b><span>restantes de ${fmt.currency(e.target_amount)}</span>`}
      </div>

      <div class="bs-bar cf-bar-paced" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(a)}">
        <span class="${s}" style="width:${a.toFixed(1)}%"></span>
        ${t>0&&t<100?`<i class="cf-pace-marker" style="left:${t.toFixed(1)}%" title="Ritmo esperado hoje (${Math.round(t)}%)"></i>`:""}
      </div>

      <div class="cf-pace-row">
        <span>Gastou <strong class="money-num">${fmt.currency(e.spent)}</strong> (${e.pct.toFixed(0)}%)</span>
        <span>${m}</span>
      </div>

      ${b.length?`
        <ul class="cf-event-entries">
          ${b.map(r=>`
            <li>
              <span>${H(r.description)} <small>${H(l(r.entry_date))}</small></span>
              <strong class="money-num">${fmt.currency(r.amount)}</strong>
            </li>`).join("")}
        </ul>`:""}

      <footer class="bs-card-foot">
        <button type="button" class="btn btn-primary btn-sm cf-ev-add" data-id="${H(e.id)}">+ Anotar gasto</button>
        ${n?`<button type="button" class="btn btn-ghost btn-sm cf-ev-del" data-id="${H(e.id)}" title="Excluir projeto">\u{1F5D1} Excluir</button>`:""}
      </footer>
    </article>`}u(I,"_eventBudgetCardHtml");async function f(e,n){const a=await window.api.eventBudgets.getAll(State.user.id).catch(()=>[]),t=Array.isArray(a)?a:[];if(t.length===0){e.innerHTML=`
      <div class="bs-empty">
        <div class="bs-empty-icon" aria-hidden="true">\u2708\uFE0F</div>
        <div class="bs-empty-title">Nenhum projeto ou evento criado</div>
        <p>Ideal para gastos com come\xE7o e fim \u2014 como <strong>viagem de f\xE9rias, reforma, Natal ou material escolar</strong>. O app acompanha o teto e calcula quanto ainda pode gastar por dia.</p>
        <button type="button" class="btn btn-primary" id="cf-ev-empty-cta">+ Criar primeiro projeto</button>
      </div>`;const o=e.querySelector("#cf-ev-empty-cta");o&&(o.onclick=()=>k(()=>f(e,n)));return}e.innerHTML=`<div class="bs-grid">${t.map(o=>I(o,n||o.user_id===State.user.id)).join("")}</div>`,e.querySelectorAll(".cf-ev-add").forEach(o=>{o.onclick=()=>{const i=t.find(s=>s.id===Number(o.dataset.id));i&&L(i,()=>f(e,n))}}),e.querySelectorAll(".cf-ev-del").forEach(o=>{o.onclick=async()=>{const i=t.find(s=>s.id===Number(o.dataset.id));i&&await Modal.confirm(`Excluir o projeto "${i.name}" e seus gastos anotados?`)&&(await window.api.eventBudgets.delete(i.id),toast("Projeto exclu\xEDdo"),f(e,n))}})}u(f,"renderEventBudgetsSection");function k(e){let n="\u2708\uFE0F";const a=fmt.dateDb(new Date),t=new Date;t.setDate(t.getDate()+30);const o=fmt.dateDb(t);Modal.open("Novo or\xE7amento de projeto / evento",`
    <div class="form-group">
      <label for="ev-name">Nome do projeto ou evento</label>
      <input type="text" id="ev-name" placeholder="Ex: Viagem de F\xE9rias, Reforma, Natal">
    </div>
    <div class="form-group">
      <label for="ev-target">Teto total para gastar (R$)</label>
      <input type="number" id="ev-target" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 4000,00">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="ev-start">Data de in\xEDcio</label>
        <input type="date" id="ev-start" value="${H(a)}">
      </div>
      <div class="form-group">
        <label for="ev-end">Data final</label>
        <input type="date" id="ev-end" value="${H(o)}">
      </div>
    </div>
    <div class="form-group">
      <label>\xCDcone</label>
      <div class="icon-picker" id="ev-icon-picker">
        ${M.map(i=>`<button type="button" class="icon-btn ${n===i?"selected":""}" data-icon="${i}">${i}</button>`).join("")}
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:8px">
      <button type="button" class="btn btn-secondary" id="ev-cancel">Cancelar</button>
      <button type="button" class="btn btn-primary" id="ev-save">Criar projeto</button>
    </div>
  `),bindPicker("ev-icon-picker",i=>{n=i}),document.getElementById("ev-cancel").onclick=Modal.close,document.getElementById("ev-save").onclick=async()=>{const i=document.getElementById("ev-name").value.trim(),s=parseFloat(document.getElementById("ev-target").value),d=document.getElementById("ev-start").value,l=document.getElementById("ev-end").value;if(!i||!(s>0)||!d||!l){toast("Preencha nome, teto e datas do projeto","error");return}const m=await window.api.eventBudgets.create({user_id:State.user.id,name:i,icon:n,target_amount:s,start_date:d,end_date:l});if(m&&m.error){toast(m.error,"error");return}toast("Projeto criado!"),Modal.close(),e&&e()}}u(k,"openEventBudgetModal");function L(e,n){const a=fmt.dateDb(new Date);Modal.open(`Anotar gasto em ${e.icon||"\u2708\uFE0F"} ${e.name}`,`
    <div class="form-group">
      <label for="eve-desc">O que foi pago?</label>
      <input type="text" id="eve-desc" placeholder="Ex: Passagens, Hotel, Material\u2026" autofocus>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="eve-amount">Valor (R$)</label>
        <input type="number" id="eve-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00">
      </div>
      <div class="form-group">
        <label for="eve-date">Data</label>
        <input type="date" id="eve-date" value="${H(a)}">
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:8px">
      <button type="button" class="btn btn-secondary" id="eve-cancel">Cancelar</button>
      <button type="button" class="btn btn-primary" id="eve-save">Salvar gasto</button>
    </div>
  `),document.getElementById("eve-cancel").onclick=Modal.close,document.getElementById("eve-save").onclick=async()=>{const t=document.getElementById("eve-desc").value.trim(),o=parseFloat(document.getElementById("eve-amount").value),i=document.getElementById("eve-date").value;if(!t||!(o>0)){toast("Informe descri\xE7\xE3o e valor","error");return}const s=await window.api.eventBudgets.addEntry({event_budget_id:e.id,description:t,amount:o,entry_date:i});if(s&&s.error){toast(s.error,"error");return}toast("Gasto anotado no projeto!"),Modal.close(),n&&n()}}u(L,"openEventEntryModal");const N={over:{label:"Passou do limite",cls:"bad"},near:{label:"Quase no fim",cls:"warn"},ok:{label:"Tranquilo",cls:"ok"}},P={essential:{icon:"\u{1F3E0}",name:"Contas b\xE1sicas",desc:"Casa, mercado, sa\xFAde, transporte e escola",ideal:"at\xE9 metade do que entra"},lifestyle:{icon:"\u{1F389}",name:"Lazer e vontades",desc:"Passeios, delivery, roupas, assinaturas",ideal:"at\xE9 30% do que entra"},financial:{icon:"\u{1F437}",name:"Guardado para o futuro",desc:"Cofrinhos, reserva e investimentos",ideal:"pelo menos 20% do que entra"}};function $(e){const n=Number(e.amount)||0,a=Number(e.spent)||0,t=n>0?a/n*100:0,o=t>=100?"over":t>=80?"near":"ok";return{amount:n,spent:a,pct:t,left:n-a,key:o}}u($,"_budgetState");function T(e){const n=e.map($),a=n.reduce((r,c)=>r+c.amount,0),t=n.reduce((r,c)=>r+c.spent,0),o=n.filter(r=>r.key==="over").length,i=n.filter(r=>r.key==="near").length,s=a-t,d=a>0?Math.min(100,t/a*100):0,l=u((r,c,g)=>`${r} ${r===1?c:g}`,"plural"),m=e.map(r=>({name:r.category_name,left:$(r).left})).sort((r,c)=>r.left-c.left)[0],b=o?`\u{1F534} ${H(m.name)} ${m.left<0?`passou <b class="money-num">${fmt.currency(-m.left)}</b> do limite`:"chegou no limite"}${o>1?`, e mais ${l(o-1,"limite tamb\xE9m passou","limites tamb\xE9m passaram")}`:""}. Segure esse gasto at\xE9 o fim do m\xEAs.`:i?`\u{1F7E1} ${l(i,"limite est\xE1","limites est\xE3o")} quase no fim. V\xE1 com calma nesses gastos.`:"\u{1F7E2} Tudo dentro do combinado at\xE9 agora.";return`
    <section class="bs-summary" aria-label="Resumo dos limites">
      <div class="bs-sum-item"><span>Limite do m\xEAs</span><b class="money-num">${fmt.currency(a)}</b></div>
      <div class="bs-sum-item"><span>J\xE1 gasto</span><b class="money-num">${fmt.currency(t)}</b></div>
      <div class="bs-sum-item ${s>=0?"ok":"bad"}"><span>${s>=0?"Ainda cabe nos limites":"Passou"}</span><b class="money-num">${fmt.currency(Math.abs(s))}</b></div>
      <div class="bs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(d)}" aria-label="Quanto do limite total j\xE1 foi gasto"><span class="${s<0?"bad":o||i?"warn":""}" style="width:${d.toFixed(1)}%"></span></div>
      <p class="bs-sum-caption">${b}</p>
    </section>`}u(T,"_budgetSummary");function R(){const e=new Date;if(!(State.currentYear===e.getFullYear()&&State.currentMonth===e.getMonth()+1))return null;const a=new Date(State.currentYear,State.currentMonth,0).getDate(),t=e.getDate(),o=Math.max(1,a-t+1),i=Math.min(100,Math.round(t/a*1e3)/10);return{todayDay:t,daysInMonth:a,daysLeft:o,idealPct:i}}u(R,"_monthPacingInfo");function G(e,n){const a=$(e),t=N[a.key],o=R(),i=o?a.left<0?"bad":a.pct>o.idealPct+12?"warn":"ok":null,s=o&&a.left>0?a.left/o.daysLeft:0;return`
    <article class="bs-card ${t.cls}">
      <header class="bs-card-head">
        <span class="bs-card-icon" aria-hidden="true">${H(e.icon||"\u{1F3F7}\uFE0F")}</span>
        <div class="bs-card-name">${H(e.category_name)}</div>
        <span class="bs-chip ${t.cls}">${t.label}</span>
      </header>
      <div class="bs-card-main">
        ${a.left>=0?`<b class="money-num">${fmt.currency(a.left)}</b><span>ainda pode gastar</span>`:`<b class="money-num is-bad">${fmt.currency(-a.left)}</b><span>acima do limite</span>`}
      </div>
      <div class="bs-bar cf-bar-paced">
        <span class="${t.cls}" style="width:${Math.min(100,a.pct).toFixed(1)}%"></span>
        ${o?`<i class="cf-pace-marker" style="left:${o.idealPct}%" title="Hoje: dia ${o.todayDay} de ${o.daysInMonth} (${Math.round(o.idealPct)}% do m\xEAs)"></i>`:""}
      </div>
      ${o?`
      <div class="cf-pace-row">
        <span class="cf-pace-badge ${i}">${i==="ok"?"No ritmo do m\xEAs":i==="warn"?"Acima do ritmo":"Limite estourado"}</span>
        <span>${a.left>0?`Dispon\xEDvel: <strong class="money-num">${fmt.currency(s)}/dia</strong> (${o.daysLeft}d)`:`Faltam ${o.daysLeft}d para virar o m\xEAs`}</span>
      </div>`:""}
      <footer class="bs-card-foot">
        <span>Gastou ${fmt.currency(a.spent)} de ${fmt.currency(a.amount)} (${a.pct.toFixed(0)}%)</span>
        <button type="button" class="btn btn-ghost btn-sm bs-spending" data-category="${H(e.category_name)}">Ver gastos</button>
        ${n?`<button type="button" class="btn btn-ghost btn-sm bs-edit" data-cat-id="${Number(e.category_id)||0}" data-amount="${Number(e.amount)||0}" data-cat-name="${H(e.category_name)}">\u270F\uFE0F Mudar</button>`:""}
      </footer>
    </article>`}u(G,"_budgetCard");function O(e){if(!e||!Array.isArray(e.groups))return"";const n=e.totalIncome>0?e.totalIncome:e.totalExpense;if(!(n>0))return"";const a=e.groups.map(t=>{const o=P[t.id]||{icon:"\u2022",name:t.name,desc:"",ideal:""},i=t.status==="safe",s=i?"ok":t.status==="warning"?"warn":"bad",d=t.id==="financial"?i?"Bom":"Abaixo do ideal":i?"Bom":t.status==="warning"?"Um pouco acima":"Bem acima",l=Math.min(100,Number(t.currentPct)||0),m=Number(t.targetPct)||0;return`
      <li class="bs-split-row">
        <div class="bs-split-top">
          <span><span aria-hidden="true">${o.icon}</span> <strong>${o.name}</strong> <small>${o.desc}</small></span>
          <span class="bs-chip ${s}">${d}</span>
        </div>
        <div class="bs-split-bar"><span class="${s}" style="width:${l}%"></span><i style="left:${m}%" title="Ideal"></i></div>
        <div class="bs-split-foot">${fmt.currency(t.spent)} \xB7 ${Math.round(Number(t.currentPct)||0)}% do que entrou <span>\xB7 ideal: ${o.ideal}</span></div>
      </li>`}).join("");return`
    <details class="bs-split">
      <summary>
        <span><span aria-hidden="true">\u2696\uFE0F</span> Como o dinheiro do m\xEAs foi dividido</span>
        <small>Uma regra simples: metade para o b\xE1sico, 30% para vontades, 20% guardado</small>
      </summary>
      <p class="bs-split-base">Base: ${fmt.currency(n)} ${e.totalIncome>0?"que entraram":"gastos"} no m\xEAs.</p>
      <ul>${a}</ul>
    </details>`}u(O,"_budgetSplit");async function h(){const e=document.getElementById("page-budget"),a=(await window.api.categories.getAll(State.user.id)).filter(l=>l.type==="expense"||l.type==="both"),t=State.permissions.can_edit_all===1;let o=[];t?(o=await window.api.auth.getUsers(),State.budgetUserId||(State.budgetUserId=State.user.id)):State.budgetUserId=State.user.id;const i=t&&o.length>1?`
    <label class="bs-user">
      <span>Limites de</span>
      <select id="budget-user-select">
        ${optionsHtml(o,State.budgetUserId)}
      </select>
    </label>`:"",s=State.currentBudgetTab==="events"?"events":"monthly";if(e.innerHTML=`
    <div class="page-header">
      <div>
        <h2 class="page-title">Limites de Gasto</h2>
        <p class="page-subtitle">Combine quanto pode gastar no m\xEAs ou em projetos com prazo (viagens, reformas, festas).</p>
      </div>
      <div class="bs-actions">
        <div id="budget-period" ${s==="events"?'style="display:none"':""}></div>
        ${s==="monthly"?i:""}
        ${s==="events"?'<button class="btn btn-primary" id="btn-new-event-budget">+ Novo projeto</button>':t?'<button class="btn btn-primary" id="btn-set-budget">+ Criar limite</button>':""}
      </div>
    </div>
    <div class="report-tabs" id="budget-tabs" style="margin-bottom:16px;">
      <button type="button" class="report-tab ${s==="monthly"?"active":""}" data-btab="monthly">\u{1F4CA} Limites do m\xEAs</button>
      <button type="button" class="report-tab ${s==="events"?"active":""}" data-btab="events">\u2708\uFE0F Projetos & Eventos</button>
    </div>
    <div id="budget-summary"></div>
    <div class="bs-grid" id="budget-grid"><div class="bs-loading">Carregando\u2026</div></div>
    <div id="budget-503020-container"></div>
    <div id="budget-events-container" ${s==="events"?"":"hidden"}></div>`,e.querySelectorAll("#budget-tabs .report-tab").forEach(l=>{l.onclick=()=>{State.currentBudgetTab=l.dataset.btab,h()}}),s==="events"){document.getElementById("budget-summary").innerHTML="",document.getElementById("budget-grid").style.display="none",document.getElementById("budget-503020-container").innerHTML="";const l=document.getElementById("budget-events-container"),m=document.getElementById("btn-new-event-budget");m&&(m.onclick=()=>k(()=>f(l,t))),await f(l,t);return}if(document.getElementById("budget-period").appendChild(buildPeriodSelector(h)),t){document.getElementById("btn-set-budget").onclick=()=>w(a);const l=document.getElementById("budget-user-select");l&&(l.onchange=async()=>{State.budgetUserId=parseInt(l.value),await d()})}await d();async function d(){const l=State.budgetUserId||State.user.id,[m,b]=await Promise.all([window.api.budgets.getAll({userId:l,month:State.currentMonth,year:State.currentYear}),window.api.reports.getBudget503020({userId:l,month:State.currentMonth,year:State.currentYear}).catch(()=>null)]),r=Array.isArray(m)?m:[],c=document.getElementById("budget-grid"),g=document.getElementById("budget-summary"),S=document.getElementById("budget-503020-container");if(!c)return;if(S&&(S.innerHTML=O(b)),r.length===0){g.innerHTML="",c.innerHTML=`
        <div class="bs-empty">
          <div class="bs-empty-icon" aria-hidden="true">\u{1F3AF}</div>
          <div class="bs-empty-title">Nenhum limite combinado ainda</div>
          <p>${t?"Comece pelos gastos que mais fogem do controle, como mercado, delivery ou lazer. Basta escolher o tipo de gasto e quanto pode gastar no m\xEAs.":"Ainda n\xE3o h\xE1 limites para voc\xEA. Quem cuida das finan\xE7as da fam\xEDlia pode criar."}</p>
          ${t?'<button type="button" class="btn btn-primary" id="bs-empty-cta">+ Criar o primeiro limite</button>':""}
        </div>`;const p=document.getElementById("bs-empty-cta");p&&(p.onclick=()=>w(a));return}const A={over:0,near:1,ok:2},K=r.slice().sort((p,_)=>{const D=$(p),j=$(_);return A[D.key]-A[j.key]||j.pct-D.pct});g.innerHTML=T(r),c.innerHTML=K.map(p=>G(p,t)).join(""),c.querySelectorAll(".bs-spending").forEach(p=>{p.onclick=async()=>{const _=await window.api.reports.getCashflow({userId:l,month:State.currentMonth,year:State.currentYear});openCategorySpendingModal(p.dataset.category,Array.isArray(_)?_:[],r)}}),c.querySelectorAll(".bs-edit").forEach(p=>{p.onclick=()=>w(null,Number(p.dataset.catId)||0,Number(p.dataset.amount)||0,p.dataset.catName)})}u(d,"loadBudgets")}u(h,"renderBudget");function w(e,n=null,a=null,t=""){const o=fmt.monthName(State.currentMonth).toLowerCase(),i=!e&&n;Modal.open(i?"Mudar limite":"Criar limite de gasto",`
    <div class="form-group">
      <label for="budget-cat">Para qual gasto?</label>
      ${e?`<select id="budget-cat">${optionsHtml(e,null,s=>`${H(s.icon)} ${H(s.name)}`)}</select>`:`<input type="text" disabled value="${H(t||"Categoria escolhida")}" id="budget-cat" data-id="${H(n)}">`}
    </div>
    <div class="form-group">
      <label for="budget-amount">Quanto pode gastar por m\xEAs (R$)</label>
      <input type="number" id="budget-amount" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 800,00" value="${H(a||"")}">
      <small style="display:block;margin-top:6px;color:var(--text-muted)">Vale para ${H(o)} de ${State.currentYear}. O app avisa quando passar de 80%.</small>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="budget-cancel">Cancelar</button>
      <button class="btn btn-primary" id="budget-save">Salvar</button>
    </div>
  `),document.getElementById("budget-cancel").onclick=Modal.close,document.getElementById("budget-save").onclick=async()=>{const s=document.getElementById("budget-cat"),d=n||parseInt(s.value),l=parseFloat(document.getElementById("budget-amount").value);if(!d||!l||l<=0){toast("Escolha o gasto e digite um valor","error");return}const m=await window.api.budgets.set({user_id:State.budgetUserId||State.user.id,category_id:d,month:State.currentMonth,year:State.currentYear,amount:l});if(m&&m.error){toast("N\xE3o deu para salvar: "+m.error,"error");return}toast("Limite salvo"),Modal.close(),h()}}u(w,"openBudgetModal");function q(e){const n=e.direction==="lent",a=e.status==="settled",t=u(i=>i?String(i).split("-").reverse().join("/"):"\u2014","fmtDate"),o=e.amount>0?Math.min(100,Math.round(e.settled_amount/e.amount*100)):0;return`
    <article class="cf-loan-card ${n?"is-lent":"is-borrowed"}${a?" is-settled":""}">
      <header class="cf-loan-head">
        <div>
          <span class="cf-loan-badge ${n?"lent":"borrowed"}">
            ${n?"\u2197 Emprestei (a receber)":"\u2199 Peguei emprestado (a devolver)"}
          </span>
          <h4 class="cf-loan-person">${H(e.person_name)}</h4>
        </div>
        <span class="cf-loan-status ${a?"done":"open"}">
          ${a?"\u2705 Quitado":"\u23F3 Em aberto"}
        </span>
      </header>

      ${e.description?`<p class="cf-loan-desc">${H(e.description)}</p>`:""}

      <div class="cf-loan-nums">
        <div>
          <span class="cf-loan-lbl">${a?"Valor total":"Falta acertar"}</span>
          <strong class="money-num cf-loan-val ${n?"is-pos":"is-neg"}">
            ${fmt.currency(a?e.amount:e.remaining)}
          </strong>
        </div>
        <div style="text-align:right;">
          <span class="cf-loan-lbl">${e.due_date?"Combinado para":"Data"}</span>
          <strong class="cf-loan-date">${H(t(e.due_date||e.loan_date))}</strong>
        </div>
      </div>

      ${e.settled_amount>0&&!a?`
        <div class="gs-bar"><span style="width:${o}%"></span></div>
        <div class="cf-loan-partial">J\xE1 acertado: ${fmt.currency(e.settled_amount)} de ${fmt.currency(e.amount)} (${o}%)</div>`:""}

      <footer class="cf-loan-actions">
        ${a?`<span class="cf-loan-settled-at">Quitado em ${H(t(e.settled_date))}</span>`:`<button type="button" class="btn btn-primary btn-sm cf-loan-settle" data-id="${H(e.id)}">\u2713 ${n?"Registrar devolu\xE7\xE3o":"Registrar pagamento"}</button>`}
        <button type="button" class="btn btn-ghost btn-sm cf-loan-del" data-id="${H(e.id)}" title="Excluir registro">\u{1F5D1}</button>
      </footer>
    </article>`}u(q,"_loanCardHtml");async function E(e,n){const a=await window.api.loans.getAll(State.user.id).catch(()=>({items:[],totalLentOpen:0,totalBorrowedOpen:0,openCount:0})),t=Array.isArray(a?.items)?a.items:[];typeof n=="function"&&n(a?.openCount||0);const o=t.filter(s=>s.status==="open"),i=t.filter(s=>s.status==="settled");if(t.length===0){e.innerHTML=`
      <div class="gs-empty">
        <div class="gs-empty-icon" aria-hidden="true">\u{1F91D}</div>
        <div class="gs-empty-title">Nenhum empr\xE9stimo entre pessoas registrado</div>
        <p>Anote aqui quando emprestar dinheiro (ou o cart\xE3o) para algu\xE9m da fam\xEDlia ou amigo, ou quando pegar emprestado \u2014 sem bagun\xE7ar o seu or\xE7amento do m\xEAs.</p>
        <button type="button" class="btn btn-primary" id="cf-loan-empty-cta">+ Registrar empr\xE9stimo</button>
      </div>`;const s=e.querySelector("#cf-loan-empty-cta");s&&(s.onclick=()=>C(()=>E(e,n)));return}e.innerHTML=`
    <section class="gs-summary" aria-label="Resumo de empr\xE9stimos">
      <div class="gs-sum-item ok"><span>Emprestei (a receber)</span><b class="money-num">${fmt.currency(a.totalLentOpen||0)}</b></div>
      <div class="gs-sum-item ${a.totalBorrowedOpen>0?"bad":""}"><span>Peguei emprestado (a devolver)</span><b class="money-num">${fmt.currency(a.totalBorrowedOpen||0)}</b></div>
      <div class="gs-sum-item"><span>Em aberto</span><b>${o.length} ${o.length===1?"registro":"registros"}</b></div>
    </section>

    ${o.length?`<div class="cf-loans-grid">${o.map(q).join("")}</div>`:'<p class="cf-loans-all-settled">\u{1F389} Tudo acertado! Nenhum valor em aberto.</p>'}

    ${i.length?`
      <details class="cf-loans-history">
        <summary>\u2705 Hist\xF3rico quitado (${i.length})</summary>
        <div class="cf-loans-grid" style="margin-top:12px;">${i.map(q).join("")}</div>
      </details>`:""}
  `,e.querySelectorAll(".cf-loan-settle").forEach(s=>{s.onclick=()=>{const d=t.find(l=>l.id===Number(s.dataset.id));d&&F(d,()=>E(e,n))}}),e.querySelectorAll(".cf-loan-del").forEach(s=>{s.onclick=async()=>{const d=t.find(l=>l.id===Number(s.dataset.id));d&&await Modal.confirm(`Excluir o registro com "${d.person_name}"?`)&&(await window.api.loans.delete(d.id),toast("Registro exclu\xEDdo"),E(e,n))}})}u(E,"renderLoansSection");function C(e){const n=fmt.dateDb(new Date);Modal.open("Registrar empr\xE9stimo entre pessoas",`
    <div class="form-group">
      <label for="loan-direction">Tipo</label>
      <select id="loan-direction">
        <option value="lent">\u2197 Emprestei para algu\xE9m (tenho a receber)</option>
        <option value="borrowed">\u2199 Peguei emprestado (preciso devolver)</option>
      </select>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="loan-person">Quem?</label>
        <input type="text" id="loan-person" placeholder="Ex: Jo\xE3o, Irm\xE3, Amigo\u2026" autofocus>
      </div>
      <div class="form-group">
        <label for="loan-amount">Valor (R$)</label>
        <input type="number" id="loan-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00">
      </div>
    </div>
    <div class="form-group">
      <label for="loan-desc">Motivo / anota\xE7\xE3o <small>(opcional)</small></label>
      <input type="text" id="loan-desc" placeholder="Ex: Passou no meu cart\xE3o, conserto do carro\u2026">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="loan-date">Data</label>
        <input type="date" id="loan-date" value="${H(n)}">
      </div>
      <div class="form-group">
        <label for="loan-due">Combinado para <small>(opcional)</small></label>
        <input type="date" id="loan-due">
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:8px">
      <button type="button" class="btn btn-secondary" id="loan-cancel">Cancelar</button>
      <button type="button" class="btn btn-primary" id="loan-save">Salvar</button>
    </div>
  `),document.getElementById("loan-cancel").onclick=Modal.close,document.getElementById("loan-save").onclick=async()=>{const a=document.getElementById("loan-direction").value,t=document.getElementById("loan-person").value.trim(),o=parseFloat(document.getElementById("loan-amount").value),i=document.getElementById("loan-desc").value.trim(),s=document.getElementById("loan-date").value,d=document.getElementById("loan-due").value||null;if(!t||!(o>0)){toast("Informe o nome da pessoa e o valor","error");return}const l=await window.api.loans.create({user_id:State.user.id,direction:a,person_name:t,description:i,amount:o,loan_date:s,due_date:d});if(l&&l.error){toast(l.error,"error");return}toast("Empr\xE9stimo registrado!"),Modal.close(),e&&e()}}u(C,"openLoanModal");function F(e,n){const a=e.direction==="lent",t=fmt.dateDb(new Date);Modal.open(a?`Receber de ${e.person_name}`:`Pagar para ${e.person_name}`,`
    <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">
      Faltam <strong class="money-num">${fmt.currency(e.remaining)}</strong>. Voc\xEA pode quitar tudo ou registrar uma devolu\xE7\xE3o parcial.
    </p>
    <div class="form-row">
      <div class="form-group">
        <label for="settle-amount">Valor acertado (R$)</label>
        <input type="number" id="settle-amount" step="0.01" min="0" inputmode="decimal" value="${H(e.remaining.toFixed(2))}" autofocus>
      </div>
      <div class="form-group">
        <label for="settle-date">Data</label>
        <input type="date" id="settle-date" value="${H(t)}">
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:8px">
      <button type="button" class="btn btn-secondary" id="settle-cancel">Cancelar</button>
      <button type="button" class="btn btn-primary" id="settle-save">Confirmar</button>
    </div>
  `),document.getElementById("settle-cancel").onclick=Modal.close,document.getElementById("settle-save").onclick=async()=>{const o=parseFloat(document.getElementById("settle-amount").value),i=document.getElementById("settle-date").value;if(!(o>0)){toast("Informe um valor positivo","error");return}const s=await window.api.loans.settle({id:e.id,amount:o,settled_date:i});if(s&&s.error){toast(s.error,"error");return}toast(s.status==="settled"?"Quitado com sucesso! \u{1F389}":"Valor parcial registrado!"),Modal.close(),n&&n()}}u(F,"openSettleLoanModal");const x={general:{label:"\u{1F3AF} Outro objetivo"},emergency_fund:{label:"\u{1F6E1}\uFE0F Reserva para emerg\xEAncias"},dream:{label:"\u2728 Sonho ou viagem"},purchase:{label:"\u{1F697} Compra grande"},debt_payoff:{label:"\u{1F4B3} Pagar d\xEDvida"},investment:{label:"\u{1F4C8} Investimento"}},Q=[{name:"Reserva para emerg\xEAncias",goal_type:"emergency_fund",icon:"\u{1F6E1}\uFE0F",color:"#3b82f6"},{name:"Viagem da fam\xEDlia",goal_type:"dream",icon:"\u2708\uFE0F",color:"#f59e0b"},{name:"Carro ou moto",goal_type:"purchase",icon:"\u{1F697}",color:"#ec4899"},{name:"Reforma da casa",goal_type:"purchase",icon:"\u{1F3E0}",color:"#10b981"}],V=[{name:"Jogo",goal_type:"purchase",icon:"\u{1F3AE}",color:"#8b5cf6"},{name:"Celular",goal_type:"purchase",icon:"\u{1F4F1}",color:"#3b82f6"},{name:"Passeio",goal_type:"dream",icon:"\u{1F3D6}\uFE0F",color:"#f59e0b"},{name:"Presente",goal_type:"purchase",icon:"\u{1F381}",color:"#ec4899"}];function U(e){if(!e.deadline)return"Sem data marcada";const[n,a]=String(e.deadline).split("-").map(Number),t=`${(MONTHS[a-1]||"").toLowerCase()} de ${n}`;if(e.deadline<fmt.dateDb(new Date))return`A data (${t}) j\xE1 passou`;const o=Number(e.monthsRemaining)||0;return`At\xE9 ${t} \xB7 ${o===1?"falta 1 m\xEAs":`faltam ${o} meses`}`}u(U,"_goalDeadlineText");function Y(e){if(e.is_completed||e.remainingAmount<=0)return'<div class="gs-tip ok">\u{1F389} Conseguiu! O dinheiro todo j\xE1 est\xE1 guardado.</div>';if(!e.deadline)return'<div class="gs-tip">Guarde quando puder. Se marcar uma data, o app diz quanto separar por m\xEAs.</div>';if(e.deadline<fmt.dateDb(new Date))return'<div class="gs-tip warn">A data j\xE1 passou. Que tal marcar uma nova data em \u270F\uFE0F?</div>';const n=e.yield_rate>0&&e.projectedYield>0?`<small>Rendendo ${H(e.yield_rate)}% ao ano, o dinheiro ganha cerca de ${fmt.currency(e.projectedYield)} at\xE9 l\xE1.</small>`:"";return e.suggestedMonthlyDeposit>0?`<div class="gs-tip">Guarde <strong>${fmt.currency(e.suggestedMonthlyDeposit)} por m\xEAs</strong> para chegar l\xE1 na data. ${n}</div>`:`<div class="gs-tip ok">S\xF3 com o rendimento j\xE1 chega l\xE1 no prazo. ${n}</div>`}u(Y,"_goalTip");function z(e){const n=Number(e.progressPct)||0,a=!!e.is_completed||e.remainingAmount<=0,t=x[e.goal_type]||x.general;return`
    <article class="gs-card${a?" is-done":""}" style="--goal:${H(e.color||"#10b981")}">
      <header class="gs-card-head">
        <span class="gs-card-icon" aria-hidden="true">${H(e.icon||"\u{1F3AF}")}</span>
        <div class="gs-card-title">
          <div class="gs-card-name">${H(e.name)}</div>
          <div class="gs-card-type">${e.is_family?"\u{1F3E1} Meta da fam\xEDlia":t.label}</div>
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
        <span>${U(e)}</span>
      </div>
      ${Y(e)}
      ${e.helpers?.length?`<div class="gs-card-meta"><span>Quem ajudou: ${e.helpers.map(o=>`${H(o.name.split(" ")[0])} ${fmt.currency(o.amount)}`).join(" \xB7 ")}</span></div>`:""}
      ${canEditOwned(e)?"":`
      <footer class="gs-card-actions">${a?"":`<button type="button" class="btn btn-primary btn-sm goal-help" data-id="${H(e.id)}">Quero ajudar</button>`}</footer>`}
      <footer class="gs-card-actions" ${canEditOwned(e)?"":"hidden"}>
        ${a?"":`<button type="button" class="btn btn-primary btn-sm goal-deposit" data-id="${H(e.id)}">+ Guardar dinheiro</button>`}
        <button type="button" class="btn btn-ghost btn-sm btn-icon goal-edit" data-id="${H(e.id)}" title="Editar" aria-label="Editar ${H(e.name)}">\u270F\uFE0F</button>
        <button type="button" class="btn btn-ghost btn-sm btn-icon goal-delete" data-id="${H(e.id)}" title="Excluir" aria-label="Excluir ${H(e.name)}">\u{1F5D1}</button>
      </footer>
    </article>`}u(z,"_goalCard");function J(e){const n=e.filter(d=>!d.is_completed&&d.remainingAmount>0),a=e.reduce((d,l)=>d+(Number(l.current_amount)||0),0),t=n.reduce((d,l)=>d+(Number(l.remainingAmount)||0),0),o=fmt.dateDb(new Date),i=n.filter(d=>d.deadline&&d.deadline>=o).reduce((d,l)=>d+(Number(l.suggestedMonthlyDeposit)||0),0),s=e.length-n.length;return`
    <section class="gs-summary" aria-label="Resumo dos cofrinhos">
      <div class="gs-sum-item ok"><span>J\xE1 guardado</span><b class="money-num">${fmt.currency(a)}</b></div>
      <div class="gs-sum-item"><span>Falta juntar</span><b class="money-num">${fmt.currency(t)}</b></div>
      <div class="gs-sum-item"><span>Separar por m\xEAs</span><b class="money-num">${fmt.currency(i)}</b></div>
      <p class="gs-sum-caption">${n.length?`${n.length} ${n.length===1?"cofrinho em andamento":"cofrinhos em andamento"}${s?` e ${s} j\xE1 ${s===1?"conseguido":"conseguidos"} \u{1F389}`:""}. ${i>0?"Separe esse valor logo que o dinheiro entrar, antes de gastar.":""}`:"Todos os cofrinhos chegaram l\xE1! \u{1F389} Que tal criar o pr\xF3ximo sonho?"}</p>
    </section>`}u(J,"_goalSummary");async function v(){const e=document.getElementById("page-goals"),n=await window.api.goals.getSimulations(State.user.id),a=Array.isArray(n)?n:[],t=State.user.profile_type>2,o=t?a.filter(r=>r.user_id===State.user.id):a,i=t?V:Q,s=t||a.some(r=>r.goal_type==="emergency_fund"||/reserva|emerg[eê]ncia/i.test(r.name||"")),d=u(r=>`
    <div class="gs-starters">
      ${r.map((c,g)=>`<button type="button" class="gs-starter" data-starter="${g}"><span aria-hidden="true">${c.icon}</span> ${H(c.name)}</button>`).join("")}
    </div>`,"starters"),l=State.currentGoalsTab==="loans"?"loans":"goals";e.innerHTML=`
    <div class="page-header">
      <div>
        <h2 class="page-title">Cofrinhos & Sonhos</h2>
        <p class="page-subtitle">Junte dinheiro para cada sonho e acompanhe valores emprestados ou a receber.</p>
      </div>
      ${l==="loans"?'<button class="btn btn-primary" id="btn-new-loan">+ Registrar empr\xE9stimo</button>':'<button class="btn btn-primary" id="btn-new-goal">+ Novo cofrinho</button>'}
    </div>
    <div class="report-tabs" id="goals-tabs" style="margin-bottom:16px;">
      <button type="button" class="report-tab ${l==="goals"?"active":""}" data-gtab="goals">\u{1F3AF} Cofrinhos & Sonhos</button>
      <button type="button" class="report-tab ${l==="loans"?"active":""}" data-gtab="loans">\u{1F91D} Emprestado / A Receber <span id="goals-loans-badge"></span></button>
    </div>
    <div id="goals-loans-container" ${l==="loans"?"":"hidden"}></div>
    <div id="goals-main-container" ${l==="loans"?"hidden":""}>
    ${a.length===0?`
      <div class="gs-empty">
        <div class="gs-empty-icon" aria-hidden="true">\u{1F437}</div>
        <div class="gs-empty-title">${t?"O que voc\xEA quer comprar?":"Para o que a fam\xEDlia quer juntar dinheiro?"}</div>
        <p>Escolha um come\xE7o r\xE1pido ou crie o seu. Voc\xEA diz quanto quer juntar e at\xE9 quando; o app calcula quanto guardar por m\xEAs.</p>
        ${d(i)}
        <button type="button" class="btn btn-secondary" id="btn-new-goal-empty">+ Criar outro cofrinho</button>
      </div>`:`
      ${o.length?J(o):""}
      ${s?"":`
        <div class="gs-hint">
          <span>\u{1F6E1}\uFE0F <strong>Dica:</strong> antes dos sonhos, tenha uma reserva para emerg\xEAncias (o ideal s\xE3o 3 meses das contas b\xE1sicas). Ela evita juros quando algo d\xE1 errado.</span>
          <button type="button" class="btn btn-secondary btn-sm gs-starter" data-starter="0">Criar reserva</button>
        </div>`}
      <div class="gs-grid">${a.map(z).join("")}</div>`}
    </div>`,e.querySelectorAll("#goals-tabs .report-tab").forEach(r=>{r.onclick=()=>{State.currentGoalsTab=r.dataset.gtab,v()}});const m=u(r=>{const c=document.getElementById("goals-loans-badge");c&&(c.textContent=r>0?`(${r})`:"")},"updateLoansBadge");if(l==="loans"){const r=document.getElementById("goals-loans-container"),c=document.getElementById("btn-new-loan");c&&(c.onclick=()=>C(()=>E(r,m))),await E(r,m);return}window.api.loans?.getAll?.(State.user.id).then(r=>m(r?.openCount||0)).catch(()=>{}),e.querySelector("#btn-new-goal").onclick=()=>y(null);const b=e.querySelector("#btn-new-goal-empty");b&&(b.onclick=()=>y(null)),e.querySelectorAll(".gs-starter").forEach(r=>{r.onclick=()=>y(null,i[Number(r.dataset.starter)]||null)}),e.querySelectorAll(".goal-deposit").forEach(r=>{r.onclick=()=>B(parseInt(r.dataset.id),a)}),e.querySelectorAll(".goal-help").forEach(r=>{r.onclick=()=>openHouseHelpModal({goal:a.find(c=>c.id===Number(r.dataset.id)),noAccount:State.permissions.private_space!==1})}),e.querySelectorAll(".goal-edit").forEach(r=>{r.onclick=()=>y(a.find(c=>c.id===parseInt(r.dataset.id)))}),e.querySelectorAll(".goal-delete").forEach(r=>{r.onclick=async()=>{const c=a.find(S=>S.id===parseInt(r.dataset.id));await Modal.confirm(`Excluir o cofrinho "${c?.name||""}"? O hist\xF3rico do que foi guardado nele tamb\xE9m some.`)&&(await window.api.goals.delete(parseInt(r.dataset.id)),toast("Cofrinho exclu\xEDdo"),v())}})}u(v,"renderGoals");function y(e,n=null){const a=!!e,t=e||n||{};let o=t.icon||"\u{1F3AF}",i=t.color||"#10b981";const s=Object.entries(x).map(([d,l])=>`<option value="${d}" ${(t.goal_type||"general")===d?"selected":""}>${l.label}</option>`).join("");Modal.open(a?"Editar cofrinho":"Novo cofrinho",`
    <div class="form-group"><label for="goal-name">Para qu\xEA?</label><input type="text" id="goal-name" placeholder="Ex: Viagem de f\xE9rias, Reserva, Reforma" value="${H(t.name||"")}"></div>

    <div class="form-row">
      <div class="form-group"><label for="goal-target">Quanto quer juntar (R$)</label><input type="number" id="goal-target" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 5000,00" value="${H(t.target_amount||"")}"></div>
      <div class="form-group"><label for="goal-deadline">At\xE9 quando? <small>(opcional)</small></label><input type="date" id="goal-deadline" value="${H(t.deadline||"")}"></div>
    </div>

    ${State.user.profile_type<=2?`
    <label class="terms-gate-check">
      <input type="checkbox" id="goal-family" ${t.is_family?"checked":""}>
      <span>\xC9 uma meta da fam\xEDlia: todos acompanham e podem ajudar</span>
    </label>`:""}

    <details class="more-options" ${t.yield_rate?"open":""}>
      <summary>Mais op\xE7\xF5es</summary>
      <div class="form-group"><label for="goal-type">Tipo de cofrinho</label><select id="goal-type">${s}</select></div>
      <div class="form-group">
        <label for="goal-yield">O dinheiro rende? Quanto por ano (%)</label>
        <input type="number" id="goal-yield" step="0.1" min="0" inputmode="decimal" placeholder="Ex: 6" value="${H(t.yield_rate||"")}">
        <small style="display:block;margin-top:6px;color:var(--text-muted)">Se o dinheiro fica na poupan\xE7a ou numa conta que rende, coloque o % ao ano que o banco informa. Se n\xE3o souber, deixe em branco.</small>
      </div>
      <div class="form-group"><label>Desenho</label><div class="icon-picker" id="goal-icon-picker">${["\u{1F3AF}","\u{1F6E1}\uFE0F","\u2708\uFE0F","\u{1F697}","\u{1F3E0}","\u{1F48A}","\u{1F4DA}","\u{1F48D}","\u{1F393}","\u{1F3D6}\uFE0F","\u{1F4BB}","\u{1F3B8}","\u{1F30D}","\u{1F4F1}","\u{1F415}","\u{1F4C8}"].map(d=>`<button type="button" class="icon-btn ${o===d?"selected":""}" data-icon="${d}">${d}</button>`).join("")}</div></div>
    <div class="form-group"><label>Cor</label><div class="color-picker" id="goal-color-picker">${colorSwatchesHtml(i)}</div></div>
    </details>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="goal-cancel">Cancelar</button>
      <button class="btn btn-primary" id="goal-save">${a?"Salvar":"Criar cofrinho"}</button>
    </div>`),bindPicker("goal-icon-picker",d=>{o=d}),bindPicker("goal-color-picker",d=>{i=d}),document.getElementById("goal-cancel").onclick=Modal.close,document.getElementById("goal-save").onclick=async()=>{const d=document.getElementById("goal-name").value.trim(),l=parseFloat(document.getElementById("goal-target").value),m=document.getElementById("goal-type").value,b=parseFloat(document.getElementById("goal-yield").value)||0;if(!d||!l||l<=0){toast("Diga para qu\xEA e quanto quer juntar","error");return}const r={user_id:State.user.id,name:d,target_amount:l,current_amount:e?.current_amount||0,deadline:document.getElementById("goal-deadline").value||null,goal_type:m,is_family:document.getElementById("goal-family")?.checked?1:0,yield_rate:b,color:i,icon:o};let c;if(a){if(r.id=e.id,c=await window.api.goals.update(r),c&&c.error){toast("N\xE3o deu para salvar: "+c.error,"error");return}toast("Cofrinho atualizado")}else{if(c=await window.api.goals.create(r),c&&c.error){toast("N\xE3o deu para criar: "+c.error,"error");return}toast("Cofrinho criado! \u{1F389}")}Modal.close(),v()}}u(y,"openGoalModal");function B(e,n){const a=n.find(o=>o.id===e);if(!a)return;const t=a.suggestedMonthlyDeposit>0?Math.min(a.suggestedMonthlyDeposit,a.remainingAmount):"";Modal.open(`Guardar em ${a.icon} ${a.name}`,`
    <div style="text-align:center;margin-bottom:16px">
      <div style="font-size:36px" aria-hidden="true">${H(a.icon)}</div>
      <div style="color:var(--text-secondary);font-size:14px">${fmt.currency(a.current_amount)} guardados de ${fmt.currency(a.target_amount)}</div>
    </div>
    <div class="form-group">
      <label for="dep-amount">Quanto voc\xEA guardou? (R$)</label>
      <input type="number" id="dep-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00" value="${H(t?t.toFixed(2):"")}" autofocus>
      ${t?`<small style="display:block;margin-top:6px;color:var(--text-muted)">Sugest\xE3o do m\xEAs: ${fmt.currency(t)}</small>`:""}
    </div>
    <p class="more-options-hint">Aqui voc\xEA s\xF3 anota o que separou. O saldo da conta n\xE3o muda.</p>
    <div class="form-group"><label for="dep-note">Anota\xE7\xE3o <small>(opcional)</small></label><input type="text" id="dep-note" placeholder="Ex: Separei do sal\xE1rio"></div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="dep-cancel">Cancelar</button>
      <button class="btn btn-primary" id="dep-save">Guardar</button>
    </div>`),document.getElementById("dep-cancel").onclick=Modal.close,document.getElementById("dep-save").onclick=async()=>{const o=parseFloat(document.getElementById("dep-amount").value);if(!o||o<=0){toast("Digite quanto voc\xEA guardou","error");return}await window.api.goals.addDeposit({goal_id:e,amount:o,note:document.getElementById("dep-note").value,date:fmt.dateDb(new Date)}),toast(o>=a.remainingAmount?"Conseguiu! Cofrinho completo \u{1F389}":"Dinheiro guardado! \u{1F389}"),Modal.close(),v()}}u(B,"openGoalDepositModal"),window.ChunkLoader.registerChunkExports("budget-goals",{renderBudget:typeof h<"u"?h:void 0,openBudgetModal:typeof w<"u"?w:void 0,renderGoals:typeof v<"u"?v:void 0,openGoalModal:typeof y<"u"?y:void 0,openGoalDepositModal:typeof B<"u"?B:void 0})})();})();
