(()=>{var Fe=Object.defineProperty;var c=(S,D)=>Fe(S,"name",{value:D,configurable:!0});(function(){"use strict";const S={expense:{tab:"\u{1F4B8} Gastos e contas",fixed:"Contas que se repetem todo m\xEAs",fixedHint:"Aluguel, luz, escola, plano de sa\xFAde\u2026",variable:"Gastos do dia a dia",variableHint:"Mercado, farm\xE1cia, combust\xEDvel\u2026",fixedEmpty:"Nenhuma conta fixa ainda. Cadastre as contas que chegam todo m\xEAs para nunca esquecer o vencimento.",fixedCta:"+ Cadastrar conta fixa",variableEmpty:"Nenhum gasto lan\xE7ado neste m\xEAs.",variableCta:"+ Lan\xE7ar gasto",total:"Total do m\xEAs",done:"J\xE1 paguei",left:"Falta pagar"},income:{tab:"\u{1F4B0} Dinheiro que entra",fixed:"Rendas que chegam todo m\xEAs",fixedHint:"Sal\xE1rio, aposentadoria, pens\xE3o\u2026",variable:"Outras entradas do m\xEAs",variableHint:"Bicos, vendas, presentes\u2026",fixedEmpty:"Nenhuma renda fixa ainda. Cadastre o sal\xE1rio para o app prever quanto vai entrar.",fixedCta:"+ Cadastrar renda fixa",variableEmpty:"Nenhuma entrada extra neste m\xEAs.",variableCta:"+ Lan\xE7ar entrada",total:"Previsto no m\xEAs",done:"J\xE1 recebi",left:"Falta receber"}};function D(e,t,a){return`
    <div class="ps-section-title">
      <span class="ps-section-icon" aria-hidden="true">${e}</span>
      <span>${t}</span>
      <span class="ps-section-hint">${a}</span>
    </div>`}c(D,"planningSectionTitle");function W(e,t,a){return`
    <div class="ps-empty">
      <p>${e}</p>
      <button type="button" class="btn btn-secondary btn-sm" data-ps-cta="${a}">${t}</button>
    </div>`}c(W,"planningEmptyState");function Ce(e,t,a,o){if(!e)return;const n=S[t]||S.expense,s=[...a||[],...o||[]].filter(i=>i&&i.type===t&&Number(i.is_avulso)!==2),p=c(i=>i.is_paid===1||i.is_paid===!0,"paid"),l=c(i=>(Number(i.amount)||0)+(p(i)?(Number(i.penalty_amount)||0)-(Number(i.discount_amount)||0):0),"value"),u=s.reduce((i,v)=>i+l(v),0),d=s.filter(p).reduce((i,v)=>i+l(v),0),m=s.filter(i=>!p(i)),g=m.reduce((i,v)=>i+l(v),0),f=u>0?Math.min(100,Math.round(d/u*100)):0;e.innerHTML=`
    <section class="ps-summary ps-summary-${t}" aria-label="Resumo do m\xEAs">
      <div class="ps-sum-item"><span>${n.total}</span><b class="money-num">${fmt.currency(u)}</b></div>
      <div class="ps-sum-item ok"><span>${n.done}</span><b class="money-num">${fmt.currency(d)}</b></div>
      <div class="ps-sum-item ${g>0?"warn":"ok"}"><span>${n.left}${m.length?` (${m.length})`:""}</span><b class="money-num">${fmt.currency(g)}</b></div>
      <div class="ps-sum-bar" role="img" aria-label="${f}% ${t==="income"?"recebido":"pago"}">
        <span style="width:${f}%"></span>
      </div>
      <div class="ps-sum-caption">${u===0?"Nada lan\xE7ado neste m\xEAs ainda.":g===0?t==="income"?"\u2705 Tudo recebido.":"\u2705 Tudo pago. M\xEAs em dia!":`${f}% ${t==="income"?"recebido":"pago"} at\xE9 agora.`}</div>
    </section>`}c(Ce,"renderPlanningMonthSummary");function ke(e){e.querySelectorAll("[data-ps-cta]").forEach(t=>{t.onclick=()=>document.getElementById(t.dataset.psCta)?.click()})}c(ke,"bindPlanningEmptyCtas");function Z(e){return e.account_type==="credit"||!!State.planningCards?.has(e.account_id)}c(Z,"isCardEntry");function ee(e,t,a){const o=State.planningCards?.get(t),n=o?getCardInvoiceRef(e,o.closing_day,o.due_day):null,s=n&&(n.month!==Number(State.currentMonth)||n.year!==Number(State.currentYear)),p=s?`Na fatura de ${fmt.monthName(n.month).toLowerCase()}`:"Na fatura",l=s?`Esta ${a} entra na fatura que vence em ${fmt.date(n.dueDate)}`:`Esta ${a} \xE9 paga junto com a fatura do cart\xE3o`;return`<span class="transaction-status status-pending" title="${H(l)}">\u{1F4B3} ${H(p)}</span>`}c(ee,"cardInvoiceBadge");function te(e,{isPaid:t,dueStr:a,dueDate:o,baseAmount:n,interestRule:s}){const p=new Date,l=new Date(p.getFullYear(),p.getMonth(),p.getDate()),u=o?Math.ceil((o.getTime()-l.getTime())/864e5):null,d=e?.payment_date?e.payment_date.split(" ")[0]:null,m=e?.penalty_amount||0,g=e?.discount_amount||0,f=!t&&u!==null&&u<0,i=t&&d&&a;return{isPaid:t,daysLeft:u,payStr:d,penalty:m,discount:g,baseAmount:n,isOverdue:f,isAlert:!t&&u!==null&&u>=0&&u<=(State.settings?.alert_days_before||3),isEarlyPaid:i&&d<a,isLatePaid:i&&d>a,netAmount:n+m-g,projection:f?calculateProjectedInterest(n,a,fmt.todayUtc(),s):null}}c(te,"entrySituation");function ae(e,{paidLabel:t,cardBadge:a,pendingLabel:o}){if(e.isPaid){const n=fmt.date(e.payStr);return e.isEarlyPaid&&e.discount>0?`<span class="transaction-status status-paid-discount" title="Valor base: ${fmt.currency(e.baseAmount)} | Desconto: -${fmt.currency(e.discount)} | Total Pago: ${fmt.currency(e.netAmount)}">\u{1F3F7}\uFE0F Pago Antecipado c/ Desconto (${n})</span>`:e.isEarlyPaid?`<span class="transaction-status status-paid-early" title="Pago antecipado em ${n}">\u2713 Pago Antecipado (${n})</span>`:e.isLatePaid&&e.penalty>0?`<span class="transaction-status status-paid-penalty" title="Valor base: ${fmt.currency(e.baseAmount)} | Juros: +${fmt.currency(e.penalty)} | Total Pago: ${fmt.currency(e.netAmount)}">\u26A0\uFE0F Pago em Atraso c/ Juros (${n})</span>`:e.isLatePaid?`<span class="transaction-status status-paid-late" title="Pago em atraso em ${n}">\u26A0\uFE0F Pago em Atraso (${n})</span>`:`<span class="transaction-status status-paid">${t}</span>`}if(a)return a;if(e.isOverdue){const n=Math.abs(e.daysLeft),s=e.projection.penaltyAmount>0?` \u2022 Juros estimados: +${fmt.currency(e.projection.penaltyAmount)}`:"";return`<span class="transaction-status" style="background:#7f1d1d;color:#f87171" title="${n}d de atraso${s}">\u26A0\uFE0F Atrasado (${n}d)</span>`}return e.isAlert?`<span class="transaction-status" style="background:var(--warning-dim);color:var(--warning)">\u{1F6A8} Vence em ${e.daysLeft}d</span>`:`<span class="transaction-status status-pending">\u23F3 ${o}</span>`}c(ae,"entryStatusBadge");function ne({canEdit:e,isPaid:t,type:a,cssClass:o,idAttr:n}){return e?`
    <button class="transaction-check-btn ${o} ${t?"checked":""}" ${n} title="Marcar como ${t?"n\xE3o ":""}${a==="income"?"recebida":"paga"}">
      ${t?"\u2713":""}
    </button>`:`
      <button class="transaction-check-btn locked ${t?"checked":""}" title="Apenas leitura (\u{1F512})" disabled>
        ${t?"\u2713":"\u{1F512}"}
      </button>`}c(ne,"entryCheckButton");function oe(e){return e?.competence_date?`<span style="font-size:10px;padding:1px 6px;border-radius:10px;background:var(--bg-raised);color:var(--text-muted);border:1px solid var(--border);font-weight:600;margin-left:4px" title="M\xEAs de Refer\xEAncia / Consumo">Ref: ${H(Se(e.competence_date))}</span>`:""}c(oe,"competenceTag");function re(e){return Z(e)?`<span style="font-size:10px;padding:1px 6px;border-radius:6px;background:rgba(236,72,153,0.15);color:#ec4899;border:1px solid rgba(236,72,153,0.3);font-weight:600">\u{1F4B3} ${H(e.account_name)}</span>`:H(e.account_name||"\u2014")}c(re,"entryAccountLabel");function ie(e,t){return`<button class="btn btn-secondary btn-sm ${e}" data-id="${t}" title="Pagar com PIX (QR Code)" style="background:rgba(6,182,212,0.14);color:#38bdf8;border-color:rgba(6,182,212,0.4);font-size:11px;padding:2px 7px;border-radius:6px;font-weight:700">\u26A1 PIX</button>`}c(ie,"entryPixButton");const se='<span title="Apenas Leitura" style="font-size: 11px; opacity: 0.7;">\u{1F512}</span>',de='<span title="Apenas Leitura" style="font-size:12px;opacity:0.6;margin-right:8px">\u{1F512} Apenas Leitura</span>';function ce(e,t,a){const o=t==="income";return`
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
      <div class="transaction-amount ${o?"income":"expense"}">${o?"+":"-"}${fmt.currency(e.isPaid?e.netAmount:e.baseAmount)}</div>
      ${e.projection?.penaltyAmount>0?`
        <div style="font-size:10px;font-weight:700;color:#f59e0b;margin-top:-2px" title="Valor aproximado atualizado para hoje com encargos (+${fmt.currency(e.projection.penaltyAmount)})">
          Aprox. hoje: ${fmt.currency(e.projection.projectedAmount)}
        </div>
      `:""}
      ${e.isPaid&&(e.penalty>0||e.discount>0)?`
        <div style="font-size:10px;color:var(--text-muted);margin-top:-2px">
          Base: ${fmt.currency(e.baseAmount)} \u2022 ${e.penalty>0?`Juros: +${fmt.currency(e.penalty)}`:`Desconto: -${fmt.currency(e.discount)}`}
        </div>
      `:""}
      ${a}
    </div>`}c(ce,"entryAmountColumn");function k(e,t,a){e.querySelectorAll(t).forEach(o=>{o.onclick=n=>(n.stopPropagation(),a(parseInt(o.dataset.id||o.dataset.txId)))})}c(k,"onEntryButton");async function le(e,t){e?.is_paid?(await window.api.transactions.togglePaid(t),toast("Status atualizado"),w()):openPaymentDateModal(t,e?e.date:null,()=>w())}c(le,"toggleEntryPaid");async function w(){const e=document.getElementById("page-recurring"),[t,a]=await Promise.all([window.api.accounts.getAll(State.user.id),window.api.categories.getAll(State.user.id)]);State.planningCards=new Map((t||[]).filter(s=>s.type==="credit").map(s=>[s.id,s])),(!State.currentRecurringTab||State.currentRecurringTab==="avulso")&&(State.currentRecurringTab="expense");const o=State.currentRecurringTab;e.innerHTML=`
    <div class="page-header">
      <div><h2 class="page-title">Contas & Gastos</h2><p class="page-subtitle">Tudo o que sai e entra no m\xEAs. Marque \u2713 quando pagar ou receber.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-secondary" id="btn-scan-nfce-planning" title="Ler o QR Code do cupom fiscal"><span>\u{1F4F7}</span> Ler cupom</button>
        <button class="btn btn-secondary" id="btn-new-recurring" title="Conta ou renda que se repete todo m\xEAs">+ Conta fixa</button>
        <button class="btn btn-primary" id="btn-new-avulso">+ Lan\xE7ar</button>
      </div>
    </div>
    <div class="report-tabs" id="rec-tabs">
      <button class="report-tab ${o==="expense"?"active":""}" data-tab="expense">${S.expense.tab}</button>
      <button class="report-tab ${o==="income"?"active":""}" data-tab="income">${S.income.tab}</button>
    </div>
    <div style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;" id="rec-controls-wrap">
      <div style="flex:1;min-width:250px;position:relative">
        <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:14px;color:var(--text-muted);pointer-events:none">\u{1F50D}</span>
        <input type="text" id="rec-search-input" class="search-control-input" placeholder="Procurar por nome, valor, conta ou tipo de gasto\u2026">
      </div>
      <div style="display:flex;align-items:center;gap:6px">
        <span style="font-size:12px;color:var(--text-muted)">Ordem:</span>
        <select id="rec-sort-select" class="search-control-select">
          <option value="manual" ${State.currentSort==="manual"?"selected":""}>\u{1F446} Do meu jeito</option>
          <option value="newest" ${State.currentSort==="newest"?"selected":""}>\u{1F4C5} Mais recentes</option>
          <option value="oldest" ${State.currentSort==="oldest"?"selected":""}>\u{1F4C5} Mais antigos</option>
          <option value="highest" ${State.currentSort==="highest"?"selected":""}>\u{1F4C8} Maior valor</option>
          <option value="lowest" ${State.currentSort==="lowest"?"selected":""}>\u{1F4C9} Menor valor</option>
        </select>
      </div>
      <div id="rec-period-wrap-main" style="margin-left:auto"></div>
    </div>
    <div id="rec-content"></div>
  `,document.getElementById("rec-period-wrap-main").appendChild(buildPeriodSelector(()=>w())),document.getElementById("rec-sort-select").onchange=s=>{State.currentSort=s.target.value,j(State.currentRecurringTab,t,a)},document.getElementById("btn-scan-nfce-planning").onclick=()=>openNFCeScannerModal(),document.getElementById("btn-new-avulso").onclick=()=>openAvulsoModal(t,a,null,State.currentRecurringTab),document.getElementById("btn-new-recurring").onclick=()=>R(null,t,a,State.currentRecurringTab);const n=document.querySelectorAll("#rec-tabs .report-tab");n.forEach(s=>{s.onclick=()=>{n.forEach(p=>p.classList.remove("active")),s.classList.add("active"),State.currentRecurringTab=s.dataset.tab,j(State.currentRecurringTab,t,a)}}),await j(o,t,a)}c(w,"renderRecurring");async function j(e,t,a){const o=document.getElementById("rec-content"),n=S[e]||S.expense;o.innerHTML=`
    <div id="ps-summary-container"></div>
    ${e==="expense"?'<div id="invoices-container" style="margin-bottom:24px"></div>':""}
    ${D("\u{1F4CC}",n.fixed,n.fixedHint)}
    <div id="fixed-container"></div>
    ${D("\u{1F4DD}",n.variable,n.variableHint)}
    <div id="variable-container"></div>
  `;const s={userId:State.user.id,month:State.currentMonth,year:State.currentYear},[p,l,u,d]=await Promise.all([window.api.recurring.getAll(State.user.id,e,State.currentMonth,State.currentYear),window.api.recurring.getMonthly(s),window.api.transactions.getAll({...s,avulsoOnly:!0}),e==="expense"?window.api.invoices.getMonthly(s).catch(i=>(console.error(i),[])):[]]),m=u.filter(i=>i.type===e);Ce(document.getElementById("ps-summary-container"),e,(l||[]).filter(i=>p.some(v=>v.id===i.recurring_item_id)),m);const g=document.getElementById("rec-search-input"),f=c(()=>{const i=(g?.value||"").toLowerCase().trim(),v=p.filter(r=>{const y=l.find(h=>h.recurring_item_id===r.id);return pe(i,y?y.description:r.name,r)}),b=m.filter(r=>pe(i,r.description,r));ue(v,(r,y)=>r.due_day-y.due_day),ue(b,(r,y)=>r.date.localeCompare(y.date)),e==="expense"&&Ne(document.getElementById("invoices-container"),d,t),Me(document.getElementById("fixed-container"),v,l,e,t,a),He(document.getElementById("variable-container"),b,t,a,e),ke(document.getElementById("rec-content")),me(document.getElementById("recurring-list"),window.api.recurring),me(document.getElementById("avulso-list"),window.api.transactions),e==="expense"&&State.highlightCardId?xe():e==="income"&&State.highlightAccountId&&he()},"renderLists");g&&(g.oninput=f),f()}c(j,"loadPlanningTab");function pe(e,t,a){return!e||[t,String(a.amount),fmt.currency(a.amount),a.account_name,a.category_name].some(o=>(o||"").toLowerCase().includes(e))}c(pe,"matchesEntrySearch");function ue(e,t){const o={newest:c((n,s)=>t(s,n),"newest"),oldest:t,highest:c((n,s)=>s.amount-n.amount,"highest"),lowest:c((n,s)=>n.amount-s.amount,"lowest")}[State.currentSort];o&&e.sort(o)}c(ue,"sortEntries");function me(e,t){e&&(e.querySelectorAll(".transaction-item").forEach(a=>{a.addEventListener("dragstart",o=>{o.dataTransfer.effectAllowed="move",a.classList.add("dragging")}),a.addEventListener("dragend",async()=>{a.classList.remove("dragging");const o=[...e.querySelectorAll(".transaction-item")].map((n,s)=>({id:parseInt(n.dataset.id),position:s}));try{await t.updatePositions(State.user.id,o)}catch(n){console.error("Erro ao salvar nova ordena\xE7\xE3o:",n),toast("Erro ao salvar a ordena\xE7\xE3o")}})}),e.addEventListener("dragover",a=>{a.preventDefault();const o=e.querySelector(".dragging");if(!o)return;const s=[...e.querySelectorAll(".transaction-item:not(.dragging)")].find(p=>{const l=p.getBoundingClientRect();return a.clientY<=l.top+l.height/2});e.insertBefore(o,s)}))}c(me,"setupDragAndDrop");function Me(e,t,a,o,n,s){if(t.length===0){const u=S[o]||S.expense;e.innerHTML=W(u.fixedEmpty,u.fixedCta,"btn-new-recurring");return}e.innerHTML=`
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <span style="font-size:12px;color:var(--text-muted);margin-left:auto">${t.length} item(s) cadastrado(s)</span>
    </div>
    <div class="recurring-list" id="recurring-list"></div>`;const p=document.getElementById("recurring-list"),l=c(u=>({item:t.find(d=>d.id===u),tx:a.find(d=>d.recurring_item_id===u)}),"findPair");p.innerHTML=t.map(u=>Ae(u,l(u.id).tx,o)).join(""),k(p,".rec-pix",u=>{const d=a.find(m=>m.id==u||m.recurring_item_id==u);d&&openPixPaymentModal(d,()=>w())}),k(p,".rec-toggle-paid",u=>le(a.find(d=>d.id==u),u)),k(p,".rec-priority",async u=>{await window.api.recurring.togglePriority(u),w()}),k(p,".rec-edit",u=>{const{item:d,tx:m}=l(u);ze(d,m,n,s,o)}),k(p,".rec-delete",u=>{const{item:d,tx:m}=l(u);Re(d,m)}),p.querySelectorAll(".recurring-item").forEach(u=>{u.onclick=d=>{if(d.target.closest(".transaction-check-btn, .rec-pix, .rec-priority, .rec-edit, .rec-delete"))return;const{item:m,tx:g}=l(parseInt(u.dataset.id));q({tx:g,item:m,accounts:n,categories:s,type:o,onUpdate:c(()=>w(),"onUpdate")})}})}c(Me,"renderRecurringList");function Ae(e,t,a){const o=!!t?.is_paid,n=canEditEntry(e),s=new Date(State.currentYear,State.currentMonth,0).getDate(),p=new Date(State.currentYear,State.currentMonth-1,Math.min(e.due_day,s)),l=t?t.date.split(" ")[0]:`${fmt.monthDb(State.currentYear,State.currentMonth)}-${String(e.due_day).padStart(2,"0")}`,u=te(t,{isPaid:o,dueStr:l,dueDate:p,baseAmount:t?t.amount:e.amount,interestRule:{interest_rate:t?.interest_rate!==void 0?t.interest_rate:e.interest_rate,interest_type:t?.interest_type||e.interest_type,penalty_fixed_rate:t?.penalty_fixed_rate!==void 0?t.penalty_fixed_rate:e.penalty_fixed_rate}}),d=ae(u,{paidLabel:"\u2713 Pago",cardBadge:Z(e)&&ee(l,e.account_id,"parcela"),pendingLabel:`Dia ${H(e.due_day)}`});return`
    <div class="transaction-item recurring-item ${o?"recurring-paid":""} ${e.is_priority?"recurring-priority":""}" data-id="${e.id}" data-account-id="${H(e.account_id||"")}" data-account-name="${H((e.account_name||"").toLowerCase())}" data-invoice-id="${H(t?.invoice_id||"")}" draggable="${State.currentSort==="manual"?"true":"false"}">
      ${t?ne({canEdit:n,isPaid:o,type:a,cssClass:"rec-toggle-paid",idAttr:`data-tx-id="${t.id}"`}):'<button class="transaction-check-btn disabled" title="Indispon\xEDvel" disabled></button>'}
      <div class="transaction-category-icon" style="background:${H(e.color)}22;font-size:20px">${H(e.icon)}</div>
      <div class="transaction-info">
        <div class="transaction-desc" style="display:flex;align-items:center;gap:6px">
          ${e.is_priority?'<span title="Priorit\xE1rio" style="font-size:14px">\u2B50</span>':""}
          ${H(t?t.description:e.name)}
          ${oe(t)}
          ${n?"":se}
        </div>
        <div class="transaction-meta">
          ${e.category_name?`${H(e.cat_icon||"")} ${H(e.category_name)} \u2022 `:""}
          ${re(e)} \u2022 Todo dia ${H(e.due_day)}
        </div>
      </div>
      ${ce(u,a,d)}
      <div class="transaction-actions">
        ${hasPixCode(t)||hasPixCode(e)?ie("rec-pix",t?t.id:e.id):""}
        ${n?`
          <button class="btn btn-ghost btn-sm btn-icon rec-priority" data-id="${e.id}" title="${e.is_priority?"Remover prioridade":"Marcar como priorit\xE1rio"}">${e.is_priority?"\u2605":"\u2606"}</button>
          <button class="btn btn-ghost btn-sm btn-icon rec-edit" data-id="${e.id}" title="Editar">\u270F\uFE0F</button>
          <button class="btn btn-danger btn-sm btn-icon rec-delete" data-id="${e.id}" title="Excluir">\u{1F5D1}</button>
        `:de}
      </div>
    </div>`}c(Ae,"recurringRowHtml");function He(e,t,a,o,n){e.innerHTML=`
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px">
      <span style="font-size:12px;color:var(--text-muted);margin-left:auto">${t.length} lan\xE7amento(s)</span>
    </div>
    <div class="transactions-list" id="avulso-list"></div>`;const s=document.getElementById("avulso-list");if(t.length===0){const l=S[n]||S.expense;s.innerHTML=W(l.variableEmpty,l.variableCta,"btn-new-avulso");return}s.innerHTML=t.map(Be).join("");const p=c(l=>t.find(u=>u.id==l),"findTx");k(s,".avl-pix",l=>{const u=p(l);u&&openPixPaymentModal(u,()=>w())}),k(s,".avl-toggle",l=>le(p(l),l)),k(s,".avl-edit",l=>openAvulsoModal(a,o,p(l))),k(s,".avl-delete",l=>Te(p(l),l)),s.querySelectorAll(".transaction-item").forEach(l=>{l.onclick=u=>{if(u.target.closest(".transaction-check-btn, .avl-pix, .avl-edit, .avl-delete"))return;const d=p(parseInt(l.dataset.id));d&&q({tx:d,item:null,accounts:a,categories:o,type:d.type,onUpdate:c(()=>w(),"onUpdate")})}})}c(He,"renderAvulsosList");function Be(e){const t=e.is_paid===1,a=canEditEntry(e),o=e.date?e.date.split(" ")[0]:null,[n,s,p]=(o||"").split("-").map(Number),l=te(e,{isPaid:t,dueStr:o,dueDate:o?new Date(n,s-1,p):null,baseAmount:e.amount,interestRule:e}),u=ae(l,{paidLabel:`\u2713 Pago${l.payStr?` (${fmt.date(l.payStr)})`:""}`,cardBadge:e.type==="expense"&&State.planningCards?.has(e.account_id)&&ee(e.date,e.account_id,"compra"),pendingLabel:"Pendente"}),d=!t&&isWeekendOrHoliday(e.date)?fmt.date(getNextBusinessDay(e.date)):null;return`
    <div class="transaction-item" data-id="${e.id}" data-account-id="${H(e.account_id||"")}" data-account-name="${H((e.account_name||"").toLowerCase())}" data-invoice-id="${H(e.invoice_id||"")}" draggable="${State.currentSort==="manual"?"true":"false"}">
      ${ne({canEdit:a,isPaid:t,type:e.type,cssClass:"avl-toggle",idAttr:`data-id="${e.id}"`})}
      <div class="transaction-category-icon" style="background:${e.category_color?H(e.category_color)+"22":"var(--bg-raised)"}">
        ${H(e.category_icon||(e.type==="income"?"\u{1F4B0}":"\u{1F4CB}"))}
      </div>
      <div class="transaction-info">
        <div class="transaction-desc" style="display:flex;align-items:center;gap:6px">
          ${H(e.description||"Sem descri\xE7\xE3o")}
          ${oe(e)}
          ${a?"":se}
        </div>
        <div class="transaction-meta">${H(fmt.date(e.date))}${d?` <span style="font-size:10.5px;color:#60a5fa;font-weight:600" title="Vence em fim de semana ou feriado. Prorroga para o 1\xBA dia \xFAtil: ${d}">\u{1F4C5} Prorroga: ${d}</span>`:""} \u2022 ${re(e)} ${e.category_name?`\u2022 ${H(e.category_name)}`:""}</div>
      </div>
      ${ce(l,e.type,u)}
      <div class="transaction-actions">
        ${hasPixCode(e)?ie("avl-pix",e.id):""}
        ${a?`
          <button class="btn btn-ghost btn-sm btn-icon avl-edit" data-id="${e.id}" title="Editar">\u270F\uFE0F</button>
          <button class="btn btn-danger btn-sm btn-icon avl-delete" data-id="${e.id}" title="Excluir">\u{1F5D1}</button>
        `:de}
      </div>
    </div>`}c(Be,"avulsoRowHtml");const ge={emerald:{rgb:"16, 185, 129",ink:"#10b981"},indigo:{rgb:"139, 92, 246",ink:"#c084fc"},amber:{rgb:"245, 158, 11",ink:"#fbbf24"},danger:{rgb:"239, 68, 68",ink:"#f87171"},sky:{rgb:"14, 165, 233",ink:"#38bdf8"}};function fe(e){const{rgb:t,ink:a}=ge[e];return{background:`background: rgba(${t}, 0.12); color: ${a};`,border:`border: 1px solid rgba(${t}, 0.25);`}}c(fe,"choiceToneStyle");function ye(e,t){const a=fe(e);return`<div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 12px; ${a.background} font-size: 20px; margin-bottom: 10px; ${a.border}">${t}</div>`}c(ye,"choiceHeaderIcon");function Pe({id:e,tone:t,icon:a,title:o,desc:n}){const s=fe(t);return`
    <div class="choice-option-card card-accent-${t}" id="${e}">
      <div class="choice-icon-wrap" style="${s.background} ${s.border}">${a}</div>
      <div class="choice-body">
        <div class="choice-title"><span${t==="danger"?` style="color: ${ge.danger.ink};"`:""}>${o}</span></div>
        <div class="choice-desc">${n}</div>
      </div>
      <div class="choice-chevron">\u203A</div>
    </div>`}c(Pe,"choiceCard");function O(e,{tone:t,icon:a,question:o,name:n,choices:s,cancelId:p}){Modal.open(e,`
    <div style="padding: 4px 2px;">
      <div style="text-align: center; margin-bottom: 18px;">
        ${ye(t,a)}
        <h3 style="font-size: 15.5px; font-weight: 700; color: var(--text-primary); margin: 0 0 6px 0;">${o}</h3>
        <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 20px; font-size: 12px; color: var(--text-secondary); max-width: 90%;">
          <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600;">\u{1F4CC} ${H(n)}</span>
        </div>
      </div>
      <div class="choice-options-container">${s.map(Pe).join("")}</div>
      <div style="margin-top: 16px; text-align: center;">
        <button class="btn btn-secondary" id="${p}" style="min-width: 120px; font-size: 12.5px; border-radius: 8px;">Cancelar</button>
      </div>
    </div>
  `),document.getElementById(p).onclick=Modal.close;for(const{id:l,onPick:u}of s)document.getElementById(l).onclick=u}c(O,"openChoiceModal");const ve=c(()=>`${MONTHS[State.currentMonth-1]} / ${State.currentYear}`,"viewedMonthLabel");function ze(e,t,a,o,n){if(!t){R(e,a,o,n);return}O("Editar Lan\xE7amento Fixo",{tone:"emerald",icon:"\u270F\uFE0F",question:"Como deseja editar este lan\xE7amento?",name:t.description||e.name,cancelId:"btn-edit-cancel",choices:[{id:"btn-edit-month",tone:"emerald",icon:"\u{1F4C5}",title:`Apenas este m\xEAs (${ve()})`,desc:"Altera valor, vencimento ou categoria somente desta ocorr\xEAncia. As outras parcelas continuam inalteradas.",onPick:c(()=>{Modal.close(),G(t,e,a,o,n)},"onPick")},{id:"btn-edit-all",tone:"indigo",icon:"\u2699\uFE0F",title:"Cadastro Fixo Geral (Regra Mestre)",desc:"Altera a regra principal de valor, repeti\xE7\xF5es, conta ou vencimento para todas as parcelas e meses futuros.",onPick:c(()=>{Modal.close(),R(e,a,o,n)},"onPick")}]})}c(ze,"askEditRecurring");function Re(e,t){const a=[{id:"btn-del-all",tone:"danger",icon:"\u{1F6AB}",title:"Desativar Cadastro Fixo (Todos os Meses)",desc:"Desativa a regra mestre e remove todas as ocorr\xEAncias futuras de forma definitiva.",onPick:c(async()=>{await window.api.recurring.delete(e.id,`${fmt.monthDb(State.currentYear,State.currentMonth)}-01`),N("Recorr\xEAncia e lan\xE7amentos subsequentes exclu\xEDdos")},"onPick")}];t&&a.unshift({id:"btn-del-month",tone:"amber",icon:"\u{1F5D3}\uFE0F",title:`Excluir apenas neste m\xEAs (${ve()})`,desc:"Remove somente o lan\xE7amento desta compet\xEAncia. O cadastro fixo e os meses futuros continuam ativos.",onPick:c(async()=>{if(e.repeat_months>0){Le(e,t);return}await window.api.transactions.delete(t.id),N("Lan\xE7amento deste m\xEAs exclu\xEDdo")},"onPick")}),O("Excluir Lan\xE7amento Fixo",{tone:"danger",icon:"\u{1F5D1}\uFE0F",question:"Como deseja excluir este lan\xE7amento?",name:e.name,cancelId:"btn-del-cancel",choices:a})}c(Re,"askDeleteRecurring");function Le(e,t){O("Op\xE7\xF5es do Parcelamento",{tone:"sky",icon:"\u23F3",question:"Tratamento do Parcelamento",name:t.description,cancelId:"btn-postpone-cancel",choices:[{id:"btn-postpone",tone:"emerald",icon:"\u27A1\uFE0F",title:"Postergar Parcela (Adiar para o pr\xF3ximo m\xEAs)",desc:"Empurra esta parcela e todas as subsequentes em 1 m\xEAs para a frente, mantendo o total de parcelas intacto.",onPick:c(async()=>{await window.api.recurring.postponeInstallment({txId:t.id,itemId:e.id}),N("Parcela postergada para o pr\xF3ximo m\xEAs!")},"onPick")},{id:"btn-skip",tone:"amber",icon:"\u23ED\uFE0F",title:"Pular Parcela (Cancelar apenas deste m\xEAs)",desc:"Cancela a cobran\xE7a deste m\xEAs sem alterar o cronograma das parcelas dos meses seguintes.",onPick:c(async()=>{await window.api.transactions.delete(t.id),N("Lan\xE7amento deste m\xEAs cancelado")},"onPick")}]})}c(Le,"askInstallmentTreatment");function N(e){toast(e),Modal.close(),w()}c(N,"finishRecurringChange");function Te(e,t){const a=e&&e.description?`"${H(e.description)}"`:"esta despesa vari\xE1vel",o=e?fmt.currency(e.amount):"";Modal.open("Excluir Lan\xE7amento Vari\xE1vel",`
    <div style="padding: 4px 2px;">
      <div style="text-align: center; margin-bottom: 18px;">
        ${ye("danger","\u{1F5D1}\uFE0F")}
        <h3 style="font-size: 15.5px; font-weight: 700; color: var(--text-primary); margin: 0 0 6px 0;">Excluir Lan\xE7amento Vari\xE1vel</h3>
        <p style="font-size: 13px; color: var(--text-muted); margin: 0 0 12px 0;">
          Tem certeza que deseja excluir permanentemente este lan\xE7amento?
        </p>
        <div style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 20px; font-size: 12.5px; color: var(--text-secondary); max-width: 90%;">
          <span>\u{1F4CC} <strong>${a}</strong>${o?' \u2022 <strong style="color:#f87171">'+o+"</strong>":""}</span>
        </div>
      </div>

      <div style="display: flex; gap: 10px; margin-top: 20px;">
        <button class="btn btn-secondary" id="btn-cancel-delete-avl" style="flex: 1; padding: 10px; font-size: 13px; border-radius: 8px;">
          Cancelar
        </button>
        <button class="btn btn-danger" id="btn-confirm-delete-avl" style="flex: 1.3; font-weight: 700; padding: 10px; background: #ef4444; border-color: #ef4444; color: #fff; border-radius: 8px; font-size: 13px; display: flex; align-items: center; justify-content: center; gap: 6px;">
          <span>\u{1F5D1}\uFE0F</span> Confirmar Exclus\xE3o
        </button>
      </div>
    </div>
  `),document.getElementById("btn-cancel-delete-avl").onclick=Modal.close,document.getElementById("btn-confirm-delete-avl").onclick=async()=>{Modal.close();const n=await window.api.transactions.delete(t);n&&n.error?toast(n.error,"error"):(toast("Despesa vari\xE1vel exclu\xEDda com sucesso!","success"),w())}}c(Te,"confirmDeleteAvulso");function De(e,t,a,o){State.highlightCardId===e||o&&State.highlightInvoiceId===o?(State.highlightCardId=null,State.highlightCardColor=null,State.highlightCardName=null,State.highlightInvoiceId=null,toast("Destaque de fatura desativado")):(State.highlightCardId=e||null,State.highlightCardColor=t||"#3b82f6",State.highlightCardName=a||"Cart\xE3o",State.highlightInvoiceId=o||null),document.querySelectorAll(".invoice-card-item").forEach(n=>{const s=n.dataset.bankColor||"#3b82f6",p=be(parseInt(n.dataset.cardId),parseInt(n.dataset.invoiceId));n.classList.toggle("invoice-card-selected",p),n.style.background=`${s}${p?"25":"15"}`,n.style.borderColor=p?s:`${s}44`,n.style.boxShadow=p?`0 0 22px ${s}55, inset 0 0 10px ${s}22`:"none"}),xe()}c(De,"toggleInvoiceHighlight");function be(e,t){return!!(State.highlightCardId&&State.highlightCardId===e||State.highlightInvoiceId&&State.highlightInvoiceId===t)}c(be,"isInvoiceHighlighted");function xe(){const e=State.highlightCardId,t=State.highlightInvoiceId,a=State.highlightCardName||"Cart\xE3o";$e({kind:"card",accountId:e,invoiceId:t,name:a,color:State.highlightCardColor||"#3b82f6",pillText:`\u{1F4B3} ${a} \u2022 Composi\xE7\xE3o da Fatura`,foundMsg:c(o=>`\u2728 ${o} lan\xE7amento(s) do cart\xE3o ${a} destacado(s)`,"foundMsg"),emptyMsg:`Nenhum lan\xE7amento avulso ou fixo deste m\xEAs encontrado para o cart\xE3o ${a}.`})}c(xe,"applyTransactionCardHighlight");function he(){const e=State.highlightAccountName||"Conta";$e({kind:"account",accountId:State.highlightAccountId,name:e,color:State.highlightAccountColor||"#10b981",pillText:`\u{1F3E6} ${e} \u2022 Composi\xE7\xE3o do Rendimento \u2715`,foundMsg:c(t=>`\u2728 ${t} provento(s) da conta ${e} destacado(s)`,"foundMsg"),emptyMsg:`Nenhum provento deste m\xEAs encontrado para a conta ${e}.`,onPillClick:c(()=>{State.highlightAccountId=null,State.highlightAccountColor=null,State.highlightAccountName=null,he(),toast("Destaque de conta desativado")},"onPillClick")})}c(he,"applyTransactionAccountHighlight");function $e({kind:e,accountId:t,invoiceId:a,name:o,color:n,pillText:s,foundMsg:p,emptyMsg:l,onPillClick:u}){const d=o.toLowerCase().trim();let m=null,g=0;document.querySelectorAll("#fixed-container .transaction-item, #variable-container .transaction-item").forEach(f=>{f.classList.remove(`${e}-highlight-active`,"card-highlight-dimmed");for(const y of["border","border-color","border-left","background","box-shadow","transform"])f.style.removeProperty(y);if(f.querySelector(`.${e}-highlight-pill`)?.remove(),!t&&!a&&!d)return;const i=(f.dataset.accountName||"").toLowerCase().trim();if(!(t&&parseInt(f.dataset.accountId)===t||a&&parseInt(f.dataset.invoiceId)===a||d&&i&&(d.includes(i)||i.includes(d)))){f.classList.add("card-highlight-dimmed");return}g++,m||(m=f),f.classList.add(`${e}-highlight-active`),f.style.setProperty("border",`2px solid ${n}`,"important"),f.style.setProperty("border-left",`8px solid ${n}`,"important"),f.style.setProperty("background",`${n}18`,"important"),f.style.setProperty("box-shadow",`0 4px 20px ${n}48`,"important"),f.style.setProperty("transform","translateX(6px)","important");const b=f.querySelector(".transaction-desc");if(!b)return;const r=document.createElement("span");r.className=`${e}-highlight-pill`,r.style.cssText=`font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 12px; background: ${n}; color: #ffffff; margin-left: 6px; display: inline-flex; align-items: center; gap: 4px; box-shadow: 0 2px 6px ${n}66; animation: popIn 0.3s ease;`,r.textContent=s,u&&(r.style.cursor="pointer",r.title="Clique para desmarcar o destaque",r.onclick=y=>{y.stopPropagation(),u()}),b.appendChild(r)}),!(!t&&!a)&&(m?(m.scrollIntoView({behavior:"smooth",block:"center"}),toast(p(g))):toast(l))}c($e,"highlightTransactions");function Ne(e,t,a){if(!e)return;if(!Array.isArray(t)||t.length===0){e.innerHTML="";return}const o=c(d=>d.reduce((m,g)=>m+(g.amount||0)+(g.penalty_amount||0)-(g.discount_amount||0),0),"sumNet"),n=t.filter(d=>d.is_paid),s=t.filter(d=>!d.is_paid);e.innerHTML=`
    <div class="invoices-section-wrap" style="margin-top: 20px; margin-bottom: 24px;">
      <!-- T\xEDtulo e totais -->
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
        <div style="font-size: 15.5px; font-weight: 800; color: var(--text-primary); display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 20px;">\u{1F4B3}</span> Faturas dos cart\xF5es
          <span style="font-size: 11.5px; font-weight: 600; color: var(--text-muted); background: var(--bg-surface); padding: 3px 9px; border-radius: 12px; border: 1px solid var(--border);">
            ${t.length} ${t.length===1?"cart\xE3o":"cart\xF5es"} \u2022 ${MONTHS[State.currentMonth-1]||""}/${State.currentYear}
          </span>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 6px; background: var(--bg-surface); border: 1px solid var(--border); padding: 5px 12px; border-radius: 8px; font-size: 11.5px; box-shadow: 0 1px 4px rgba(0,0,0,0.03);">
            <span style="color: var(--text-muted);">Total Geral:</span>
            <strong style="color: var(--text-primary); font-weight: 800;">${fmt.currency(o(t))}</strong>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); padding: 5px 12px; border-radius: 8px; font-size: 11.5px;">
            <span style="color: #10b981; font-weight: 700;">\u2713 Pago (${n.length}):</span>
            <strong style="color: #10b981; font-weight: 800;">${fmt.currency(o(n))}</strong>
          </div>
          ${s.length>0?`
          <div style="display: flex; align-items: center; gap: 6px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.25); padding: 5px 12px; border-radius: 8px; font-size: 11.5px;">
            <span style="color: #f59e0b; font-weight: 700;">\u23F3 Aberto (${s.length}):</span>
            <strong style="color: #f87171; font-weight: 800;">${fmt.currency(o(s))}</strong>
          </div>`:""}
        </div>
      </div>

      <div class="invoices-list" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 14px;">
        ${t.map(qe).join("")}
      </div>
    </div>
  `;const p=c(({dataset:d})=>De(parseInt(d.cardId),d.bankColor,d.cardName,parseInt(d.invoiceId)),"toggleHighlight");e.querySelectorAll(".invoice-card-item").forEach(d=>{d.onclick=m=>{m.target.closest(".pay-invoice-btn, .renegotiate-invoice-btn, .reopen-invoice-btn, .invoice-highlight-btn, .advance-invoice-btn")||p(d)}});const l=c((d,m)=>e.querySelectorAll(d).forEach(g=>{g.onclick=f=>{f.stopPropagation(),m(g)}}),"onButton"),u=c((d,m)=>l(d,g=>{const f=t.find(i=>i.id===parseInt(g.dataset.id));f&&m(f,g)}),"onInvoice");l(".invoice-highlight-btn",d=>p(d.closest(".invoice-card-item"))),u(".advance-invoice-btn",(d,m)=>U(parseInt(m.dataset.cardId),d)),u(".pay-invoice-btn",d=>V(d,a)),u(".renegotiate-invoice-btn",d=>J(d,a)),u(".reopen-invoice-btn",d=>Y(d))}c(Ne,"renderInvoicesList");function qe(e){const t=BANKS[e.bank]||BANKS.outro,a=e.amount+(e.penalty_amount||0)-(e.discount_amount||0),o=H(e.user_avatar_color||"#10b981"),n=e.user_name?`<span class="profile-badge" style="background:${o}18;color:${o};border:1px solid ${o}33;padding:2px 7px;border-radius:10px;font-size:10.5px;font-weight:700">${H(e.user_name)}</span>`:"",s=e.card_account_id||e.card_id||e.account_id,p=be(s,e.id),l=!e.is_paid&&e.due_date&&e.due_date<fmt.todayUtc();return`
    <div class="invoice-card-item ${p?"invoice-card-selected":""}"
         data-card-id="${H(s||"")}"
         data-invoice-id="${H(e.id||"")}"
         data-bank-color="${t.color}"
         data-card-name="${H(e.card_name)}"
         style="--card-bank-color: ${t.color};">

      <div class="invoice-card-top-bar" style="background: linear-gradient(90deg, ${t.color}, ${t.color}88);"></div>

      <div class="invoice-card-header">
        <div class="invoice-bank-logo-wrap" style="background: ${t.color}18; border: 1px solid ${t.color}44;">
          ${bankLogo(e.bank,36)}
        </div>
        <div class="invoice-card-info">
          <div class="invoice-card-title">
            <span class="invoice-card-name">${H(String(e.card_name||"").toUpperCase())}</span>
            <span class="invoice-ref-tag">Ref: ${H(String(e.month).padStart(2,"0"))}/${H(e.year)}</span>
            ${n}
          </div>
          <div class="invoice-card-meta">
            <span class="meta-chip">\u{1F4C5} Vence dia <strong>${H(e.due_day)}</strong></span>
            <span class="meta-chip">\u{1F512} Fecha dia <strong>${H(e.closing_day)}</strong></span>
          </div>
        </div>
      </div>

      <div class="invoice-card-middle">
        <div class="invoice-card-amount-col">
          <div class="invoice-amount-label">Valor da fatura</div>
          <div class="invoice-card-amount">
            ${fmt.currency(a)}
          </div>
        </div>

        <div class="invoice-card-status-wrap">
          ${e.is_renegotiated?`
            <span class="invoice-status-pill status-reneg">
              <span>\u{1F91D}</span> Acordo / Parcelada
            </span>
          `:e.is_paid?`
            <span class="invoice-status-pill status-paid" title="${e.payment_account_name?"Conta: "+H(e.payment_account_name):""}">
              <span>\u2713</span> Quitada ${e.payment_date?"em "+H(fmt.date(e.payment_date)):""}
            </span>
          `:`
            <span class="invoice-status-pill status-pending ${l?"status-overdue":""}">
              <span>${l?"\u26A0\uFE0F":"\u23F3"}</span> ${l?"Em Atraso":"Aberta"} \u2022 Vence ${H(fmt.date(e.due_date))}
            </span>
          `}
        </div>
      </div>

      <div class="invoice-card-footer">
        <button type="button" class="btn invoice-highlight-btn ${p?"btn-highlight-active":""}">
          ${p?"\u2728 Compras destacadas":"\u{1F50D} Ver compras desta fatura"}
        </button>

        <div class="invoice-card-actions">
          ${e.is_paid?`
            <button class="btn btn-sm btn-secondary reopen-invoice-btn" data-id="${H(e.id)}" title="Reabrir fatura e restaurar lan\xE7amentos para edi\xE7\xE3o" style="font-size: 11.5px; border-radius: 8px; padding: 6px 12px;">
              ${e.is_renegotiated?"\u21A9\uFE0F Desfazer Acordo":"\u21A9\uFE0F Desfazer Pagamento"}
            </button>
          `:`
            <button class="btn btn-sm advance-invoice-btn" data-id="${H(e.id)}" data-card-id="${H(s)}" style="background: rgba(139, 92, 246, 0.1); color: #c084fc; border: 1px solid rgba(139, 92, 246, 0.35); font-weight: 700; border-radius: 8px; padding: 6px 12px;" title="Antecipar parcelas futuras com desconto">
              \u26A1 Antecipar
            </button>
            <button class="btn btn-sm renegotiate-invoice-btn" data-id="${H(e.id)}" style="background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.35); font-weight: 700; border-radius: 8px; padding: 6px 12px;">
              \u{1F91D} Acordo
            </button>
            <button class="btn btn-sm btn-primary pay-invoice-btn" data-id="${H(e.id)}" style="background:${t.color};border-color:${t.color}; color:#fff; font-weight: 700; border-radius: 8px; padding: 6px 14px; box-shadow: 0 2px 8px ${t.color}44;">
              \u{1F4B3} Pagar Fatura
            </button>
          `}
        </div>
      </div>
    </div>
  `}c(qe,"invoiceCardHtml");function we(e){return optionsHtml(e.filter(t=>t.type!=="credit"),null,t=>`${H(t.name)} (Saldo: ${fmt.currency(t.balance)})`)}c(we,"payerAccountOptions");function Ie(){w(),renderDashboard(),renderAccounts()}c(Ie,"refreshAfterInvoiceChange");function V(e,t){const a=BANKS[e.bank]||BANKS.outro;Modal.open(`Quitar Fatura: ${e.card_name} (Ref: ${String(e.month).padStart(2,"0")}/${e.year})`,`
    <div style="padding: 16px;">
      <div style="padding:12px;border-radius:var(--radius-sm);background:${a.color}15;border:1px solid ${a.color}44;margin-bottom:16px;text-align:center">
        <div style="font-size:12px;color:var(--text-muted)">Valor Bruto da Fatura</div>
        <div style="font-size:22px;font-weight:900;color:var(--text-primary);margin-top:2px">${fmt.currency(e.amount)}</div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:2px">Titular: ${H(e.user_name)} \u2022 Vencimento: ${H(fmt.date(e.due_date))}</div>
      </div>

      <div class="form-group" style="margin-bottom: 14px;">
        <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Conta Corrente Pagadora (Sa\xEDda do Dinheiro)</label>
        <select id="pay-inv-account" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--bg-raised);color:var(--text-primary)">
          ${we(t)}
        </select>
      </div>

      <div class="form-group" style="margin-bottom: 14px;">
        <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Data do Efetivo Pagamento</label>
        <input type="date" id="pay-inv-date" value="${fmt.todayUtc()}" style="width: 100%; padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-raised); color: var(--text-primary); text-align: center; font-weight: 600;">
      </div>

      <div class="form-row" style="margin-bottom: 16px;">
        <div class="form-group">
          <label style="font-size:11px;color:var(--text-muted)">Juros / Multa por Atraso (R$)</label>
          <input type="number" step="0.01" min="0" id="pay-inv-penalty" placeholder="0,00">
        </div>
        <div class="form-group">
          <label style="font-size:11px;color:var(--text-muted)">Desconto Obtido (R$)</label>
          <input type="number" step="0.01" min="0" id="pay-inv-discount" placeholder="0,00">
        </div>
      </div>

      <p style="font-size:12px;color:var(--text-muted);margin-bottom:16px;text-align:center">
        \u{1F512} <em>O valor total da fatura ser\xE1 debitado da conta corrente selecionada e todas as compras do cart\xE3o deste ciclo ser\xE3o marcadas como quitadas em lote.</em>
      </p>

      <div style="display: flex; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="pay-inv-cancel">Cancelar</button>
        <button class="btn btn-primary" id="pay-inv-confirm" style="background: ${a.color}; border-color: ${a.color}; font-weight: 600;">
          Confirmar Quita\xE7\xE3o da Fatura
        </button>
      </div>
    </div>
  `),document.getElementById("pay-inv-cancel").onclick=Modal.close,document.getElementById("pay-inv-confirm").onclick=async()=>{const o=parseInt(document.getElementById("pay-inv-account").value),n=document.getElementById("pay-inv-date").value,s=parseFloat(document.getElementById("pay-inv-penalty").value)||0,p=parseFloat(document.getElementById("pay-inv-discount").value)||0;if(!o){toast("Selecione uma conta corrente para pagamento","error");return}if(!n){toast("Informe a data de pagamento","error");return}try{const l=await window.api.invoices.pay({invoiceId:e.id,paymentAccountId:o,paymentDate:n,penaltyAmount:s,discountAmount:p,userId:State.user.id});if(l&&l.error){toast(l.error,"error");return}toast(`Fatura do cart\xE3o "${e.card_name}" quitada com sucesso! Limite liberado.`),Modal.close(),w()}catch(l){console.error(l),toast("Erro ao quitar fatura: "+l.message,"error")}}}c(V,"openPayInvoiceModal");function Y(e){const t=e.is_renegotiated===1;Modal.open(t?"Desfazer Acordo / Reabrir Fatura":"Desfazer Pagamento da Fatura",`
    <div style="padding: 16px;">
      <p style="font-size:14px;color:var(--text-primary);margin-bottom:14px;line-height:1.5">
        Tem certeza de que deseja <strong>reabrir a fatura do cart\xE3o "${H(e.card_name)}"</strong> referente ao m\xEAs <strong>${H(String(e.month).padStart(2,"0"))}/${H(e.year)}</strong>?
      </p>

      <div style="background:var(--bg-raised);border:1px solid var(--border);border-radius:var(--radius-sm);padding:14px;font-size:13px;color:var(--text-secondary);line-height:1.6;margin-bottom:20px">
        ${t?`
          <div style="color:#f59e0b;font-weight:700;margin-bottom:6px">\u26A0\uFE0F O que acontecer\xE1 ao desfazer o acordo:</div>
          \u2022 O status de <strong>Renegociada / Parcelada</strong> desta fatura ser\xE1 cancelado.<br>
          \u2022 As compras e lan\xE7amentos deste ciclo voltar\xE3o para o status <strong>Em Aberto</strong>.<br>
          \u2022 O valor total da fatura ser\xE1 <strong>recalculado automaticamente</strong> com base nos lan\xE7amentos reais existentes.<br>
          \u2022 Se houve entrada paga por conta corrente, o valor ser\xE1 estornado na conta.<br>
          \u2022 As parcelas futuras deste acordo espec\xEDfico que n\xE3o foram pagas ser\xE3o removidas.
        `:`
          <div style="color:var(--accent-light);font-weight:700;margin-bottom:6px">\u26A0\uFE0F O que acontecer\xE1 ao desfazer a quita\xE7\xE3o:</div>
          \u2022 O pagamento registrado de <strong>R$ ${fmt.currency(e.amount)}</strong> ser\xE1 cancelado.<br>
          \u2022 O saldo da conta utilizada para pagamento ser\xE1 estornado.<br>
          \u2022 A fatura e suas compras voltar\xE3o para o status <strong>Em Aberto</strong> para voc\xEA ajustar ou quitar novamente.
        `}
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
        <button type="button" class="btn btn-danger" id="btn-confirm-reopen-invoice" style="background:#ef4444;border-color:#ef4444;color:#fff;font-weight:700;padding:8px 16px;border-radius:8px">
          Sim, Reabrir Fatura
        </button>
      </div>
    </div>
  `);const a=document.getElementById("btn-confirm-reopen-invoice");a.onclick=async()=>{const o=c(n=>{a.disabled=!1,a.innerHTML="Sim, Reabrir Fatura",toast(n,"error")},"showError");a.disabled=!0,a.innerHTML="Reabrindo...";try{const n=await window.api.invoices.reopen({invoiceId:e.id,userId:State.user?.id||e.user_id||1});n&&n.success?(Modal.close(),toast(n.message||"Fatura reaberta com sucesso!"),Ie()):o(n?n.error:"Erro ao reabrir fatura")}catch(n){o("Erro ao reabrir fatura: "+n.message)}}}c(Y,"confirmReopenInvoice");function J(e,t){const a=e.amount,o=e.month===12?fmt.monthDb(e.year+1,1):fmt.monthDb(e.year,e.month+1);Modal.open(`\u{1F91D} Renegociar / Parcelar Fatura: ${e.card_name}`,`
    <div style="padding: 16px;">
      <!-- Resumo da fatura -->
      <div style="padding:14px;border-radius:var(--radius-sm);background:#f59e0b15;border:1px solid #f59e0b44;border-left:5px solid #f59e0b;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <div style="font-size:12px;color:var(--text-muted)">Fatura em Aberto (Ref: ${H(String(e.month).padStart(2,"0"))}/${H(e.year)})</div>
            <div style="font-size:22px;font-weight:900;color:#ef4444;margin-top:2px">${fmt.currency(a)}</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px">Cart\xE3o: ${H(e.card_name)} \u2022 Titular: ${H(e.user_name)}</div>
          </div>
          <span style="font-size:32px">\u{1F91D}</span>
        </div>
      </div>

      <!-- Entrada -->
      <div class="form-row" style="margin-bottom: 14px;">
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Valor da Entrada \xE0 Vista (R$)</label>
          <input type="number" step="0.01" min="0" max="${H(a)}" id="reneg-down-payment" placeholder="0,00" value="0" style="font-weight:700">
        </div>
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Data do Pagamento da Entrada</label>
          <input type="date" id="reneg-down-date" value="${fmt.todayUtc()}">
        </div>
      </div>

      <div class="form-group" id="group-down-account" style="margin-bottom: 14px; display: none;">
        <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Conta Corrente Pagadora da Entrada</label>
        <select id="reneg-down-account" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--bg-raised);color:var(--text-primary)">
          ${we(t)}
        </select>
      </div>

      <!-- Parcelas -->
      <div class="form-row" style="margin-bottom: 14px;">
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">N\xFAmero de Parcelas do Acordo</label>
          <select id="reneg-count" style="font-weight:700">
            ${[2,3,4,5,6,7,8,9,10,11,12,15,18,24,36].map(m=>`<option value="${m}" ${m===6?"selected":""}>${m} vezes (${m}x)</option>`).join("")}
          </select>
        </div>
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">M\xEAs da 1\xAA Parcela</label>
          <input type="month" id="reneg-first-month" value="${o}">
        </div>
      </div>

      <div class="form-row" style="margin-bottom: 14px;">
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Valor de Cada Parcela (R$)</label>
          <input type="number" step="0.01" min="0" id="reneg-installment-amount" placeholder="0,00" style="font-weight:900;font-size:16px;color:#f59e0b">
        </div>
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Taxa de Juros Mensal (% a.m.)</label>
          <input type="number" step="0.01" min="0" id="reneg-interest-rate" placeholder="0,00" value="0">
        </div>
      </div>

      <!-- Simula\xE7\xE3o -->
      <div id="reneg-simulation-box" style="padding:14px;border-radius:var(--radius-sm);background:rgba(255,255,255,0.03);border:1px dashed var(--border);margin-bottom:16px">
        <div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px">\u{1F4CA} Resumo do Acordo</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:10px;font-size:12px">
          <div>
            <div style="color:var(--text-muted)">Saldo Financiado:</div>
            <div id="sim-financed" style="font-weight:700;color:var(--text-primary)">R$ 0,00</div>
          </div>
          <div>
            <div style="color:var(--text-muted)">Total das Parcelas:</div>
            <div id="sim-total-installments" style="font-weight:700;color:var(--text-primary)">R$ 0,00</div>
          </div>
          <div>
            <div style="color:var(--text-muted)">Juros do Acordo:</div>
            <div id="sim-interest" style="font-weight:700;color:#ef4444">R$ 0,00</div>
          </div>
          <div>
            <div style="color:var(--text-muted)">Total do Acordo:</div>
            <div id="sim-grand-total" style="font-weight:900;color:#f59e0b">R$ 0,00</div>
          </div>
        </div>
      </div>

      <div class="form-group" style="margin-bottom: 16px;">
        <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Observa\xE7\xE3o / Detalhes do Acordo (Opcional)</label>
        <input type="text" id="reneg-notes" placeholder="Ex: Acordo realizado pelo app do banco...">
      </div>

      <p style="font-size:12px;color:var(--text-muted);margin-bottom:16px;text-align:center">
        \u{1F512} <em>A fatura antiga ser\xE1 marcada como quitada pelo acordo, a entrada (se informada) sair\xE1 da conta corrente e o parcelamento ficar\xE1 no cart\xE3o comprometendo o limite m\xEAs a m\xEAs.</em>
      </p>

      <div style="display: flex; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="reneg-cancel">Cancelar</button>
        <button class="btn" id="reneg-confirm" style="background: #f59e0b; border-color: #f59e0b; color: #000; font-weight: 700; padding: 10px 20px; border-radius: 8px">
          \u{1F91D} Confirmar e Lan\xE7ar Parcelamento
        </button>
      </div>
    </div>
  `);const n=document.getElementById("reneg-down-payment"),s=document.getElementById("reneg-count"),p=document.getElementById("reneg-installment-amount"),l=document.getElementById("reneg-interest-rate"),u=c(()=>{const m=parseFloat(n.value)||0,g=(parseFloat(p.value)||0)*(parseInt(s.value,10)||6),f=m+g;document.getElementById("sim-financed").textContent=fmt.currency(Math.max(0,a-m)),document.getElementById("sim-total-installments").textContent=fmt.currency(g),document.getElementById("sim-interest").textContent=fmt.currency(Math.max(0,f-a)),document.getElementById("sim-grand-total").textContent=fmt.currency(f)},"updateSummary"),d=c(()=>{const m=parseFloat(n.value)||0,g=parseInt(s.value,10)||6,f=Math.max(0,a-m),i=(parseFloat(l.value)||0)/100,v=Math.pow(1+i,g),b=i>0?f*(i*v)/(v-1):f/g;document.getElementById("group-down-account").style.display=m>0?"block":"none",p.value=b>0?b.toFixed(2):"",u()},"recalcInstallment");n.oninput=d,s.onchange=d,l.oninput=d,p.oninput=u,d(),document.getElementById("reneg-cancel").onclick=Modal.close,document.getElementById("reneg-confirm").onclick=async()=>{const m=parseFloat(n.value)||0,g=document.getElementById("reneg-down-date").value,f=m>0?parseInt(document.getElementById("reneg-down-account").value,10):null,i=parseInt(s.value,10),v=parseFloat(p.value)||0,b=document.getElementById("reneg-first-month").value,r=(document.getElementById("reneg-notes").value||"").trim();if(m>0&&!f){toast("Selecione a conta corrente de onde saiu o pagamento da entrada","error");return}if(!i||i<2){toast("Informe um n\xFAmero v\xE1lido de parcelas (m\xEDnimo 2x)","error");return}if(v<=0){toast("Informe o valor de cada parcela","error");return}if(!b){toast("Informe o m\xEAs da 1\xAA parcela","error");return}try{const y=await window.api.invoices.renegotiate({invoiceId:e.id,downPayment:m,downPaymentAccountId:f,downPaymentDate:g,installmentsCount:i,installmentAmount:v,firstInstallmentMonth:b,notes:r,userId:State.user.id});if(y&&y.error){toast(y.error,"error");return}toast(`Acordo da fatura "${e.card_name}" registrado com sucesso em ${i}x!`),Modal.close(),w()}catch(y){console.error(y),toast("Erro ao registrar acordo: "+y.message,"error")}}}c(J,"openRenegotiateInvoiceModal");async function U(e,t){try{const a=await window.api.invoices.getAdvanceable(e);if(!a||a.length===0){toast("Este cart\xE3o n\xE3o possui compras parceladas futuras com parcelas a antecipar.","info");return}const o=t?.card_name||"Cart\xE3o de Cr\xE9dito",n=t?.month||State.currentMonth,s=t?.year||State.currentYear,p="font-size: 12px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; display: block;",l="font-size: 13px; width: 100%; padding: 8px 12px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); color: var(--text-primary);";Modal.open(`\u26A1 Antecipa\xE7\xE3o de Parcelas \u2014 ${o}`,`
      <div style="padding: 16px;">
        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.5;">
          Antecipe parcelas futuras de compras no cart\xE3o <strong>${H(o)}</strong> para a fatura atual (<strong>${H(String(n).padStart(2,"0"))}/${H(s)}</strong>), liberando seu limite e garantindo descontos a valor presente.
        </p>

        <div class="form-group" style="margin-bottom: 14px;">
          <label style="${p}">
            \u{1F4E6} Selecione a Compra Parcelada:
          </label>
          <select id="adv-item-select" class="form-control" style="${l}">
            ${a.map(i=>`
              <option value="${H(i.id)}" data-amount="${H(i.amount)}" data-remaining="${H(i.remaining_installments)}" data-name="${H(i.name)}">
                ${H(i.name)} \u2014 Restam ${H(i.remaining_installments)}x de R$ ${fmt.currency(i.amount)}
              </option>
            `).join("")}
          </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
          <div class="form-group">
            <label style="${p}">
              \u{1F522} Parcelas a Antecipar:
            </label>
            <input type="number" id="adv-count-input" class="form-control" min="1" max="${H(a[0].remaining_installments)}" value="1" style="${l}">
          </div>

          <div class="form-group">
            <label style="${p}">
              \u{1F3F7}\uFE0F Desconto Mensal (% a.m.):
            </label>
            <input type="number" step="0.05" id="adv-discount-rate" class="form-control" value="0.85" placeholder="0.85" style="${l}">
          </div>
        </div>

        <!-- Simula\xE7\xE3o do desconto -->
        <div id="adv-summary-card" style="padding: 14px 18px; border-radius: 8px; background: rgba(139, 92, 246, 0.08); border: 1px solid rgba(139, 92, 246, 0.25); margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: var(--text-secondary);">
            <span>Valor Nominal Total:</span>
            <strong id="adv-nominal-val" style="color: var(--text-primary);">R$ 0,00</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #10b981;">
            <span>Desconto a Valor Presente:</span>
            <strong id="adv-discount-val">- R$ 0,00</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 800; border-top: 1px solid rgba(139, 92, 246, 0.2); padding-top: 8px; color: #c084fc;">
            <span>Valor L\xEDquido na Fatura:</span>
            <strong id="adv-final-val">R$ 0,00</strong>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
          <button type="button" class="btn btn-primary" id="btn-confirm-advance" style="background: linear-gradient(135deg, #8b5cf6, #6d28d9); border-color: #8b5cf6; color: #fff; font-weight: 700; padding: 8px 20px; border-radius: 8px;">
            \u26A1 Confirmar Antecipa\xE7\xE3o
          </button>
        </div>
      </div>
    `);const u=document.getElementById("adv-item-select"),d=document.getElementById("adv-count-input"),m=document.getElementById("adv-discount-rate"),g=document.getElementById("btn-confirm-advance"),f=c(()=>{const i=u.options[u.selectedIndex];if(!i)return;const v=parseFloat(i.dataset.amount)||0,b=parseInt(i.dataset.remaining,10)||1;d.max=b;let r=parseInt(d.value,10)||1;r>b&&(r=b,d.value=b),r<1&&(r=1,d.value=1);const y=Math.max(0,parseFloat(m.value)||0)/100,h=r*v;let x=0;for(let $=1;$<=r;$++)x+=v/Math.pow(1+y,$);document.getElementById("adv-nominal-val").textContent=fmt.currency(h),document.getElementById("adv-discount-val").textContent=`- ${fmt.currency(h-x)}`,document.getElementById("adv-final-val").textContent=fmt.currency(x)},"updateSimulation");u.onchange=()=>{d.value="1",f()},d.oninput=f,m.oninput=f,f(),g.onclick=async()=>{g.disabled=!0,g.innerHTML="Processando...";const i=await window.api.invoices.advance({cardAccountId:e,recurringItemId:parseInt(u.value,10),countToAdvance:parseInt(d.value,10)||1,discountRateMonthly:parseFloat(m.value)||0,currentMonth:n,currentYear:s,userId:State.user.id});i&&i.success?(Modal.close(),toast(i.message||"Parcelas antecipadas com sucesso!"),Ie()):(toast(i?.error||"Erro ao antecipar parcelas","error"),g.disabled=!1,g.innerHTML="\u26A1 Confirmar Antecipa\xE7\xE3o")}}catch(a){toast(`Erro ao carregar parcelas: ${a.message}`,"error")}}c(U,"openAdvanceInstallmentsModal");function q({tx:e,item:t,accounts:a=[],categories:o=[],type:n="expense",onUpdate:s=null}){const p=!!e?.is_paid,l=n==="income",u=e?.description||t?.name||"Lan\xE7amento",d=(e||t)?.amount||0,m=e?.penalty_amount||0,g=e?.discount_amount||0,f=d+(p?m-g:0),i=e?e.date:t?`${fmt.monthDb(State.currentYear,State.currentMonth)}-${String(t.due_day||1).padStart(2,"0")}`:null,v=a.find(C=>C.id===(e?.account_id||t?.account_id))||{},b=v.type==="credit"||t?.account_type==="credit",r=o.find(C=>C.id===(e?.category_id||t?.category_id))||{},y=r.name||e?.category_name||t?.category_name||"Sem Categoria",h=r.icon||e?.category_icon||t?.icon||(l?"\u{1F4B0}":"\u{1F4CB}"),x=H(r.color||t?.color||"#94a3b8"),$=e?.user_name||v.user_name||t?.user_name||State.user.name,E=e?.user_avatar_color||v.user_avatar_color||"#10b981",_=e?.notes||t?.notes||"",I=e?.pix_code||t?.pix_code||(_.includes("000201")?_:null),M=fmt.todayUtc(),A=!p&&i&&i<M,B=i&&isWeekendOrHoliday(i)?getNextBusinessDay(i):null;let P="Lan\xE7amento Avulso (Vari\xE1vel)";t&&(P=t.repeat_months>0?`Parcelamento (${t.repeat_months}x)`:"Lan\xE7amento Fixo Recorrente");const z=State.user.profile_type===1||State.permissions?.can_edit_all||e?.user_id===State.user.id||t?.user_id===State.user.id?"":"disabled",X=c((C,T)=>`<span class="badge ${C}" style="font-size: 11px; padding: 4px 10px; display: inline-flex; align-items: center; gap: 4px;">${T}</span>`,"statusBadge");let Q=X("badge-yellow","\u23F3 Pendente");p?Q=X("badge-green",`\u2713 Pago${e.payment_date?" em "+H(fmt.date(e.payment_date)):""}`):A&&(Q=X("badge-danger","\u26A0\uFE0F Em Atraso"));const F=c((C,T)=>`
    <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px;">
      <div style="font-size: 10.5px; color: var(--text-muted); text-transform: uppercase; font-weight: 600; margin-bottom: 4px;">${C}</div>
      ${T}
    </div>`,"infoTile"),K=c(C=>`<div style="font-size: 13px; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 6px;">${C}</div>`,"inlineValue");Modal.open("Detalhes do Lan\xE7amento",`
    <div style="padding: 2px;">
      <!-- Cabe\xE7alho: nome, situa\xE7\xE3o e valor -->
      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 18px; margin-bottom: 16px; position: relative; overflow: hidden;">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 14px;">
          <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: ${x}22; border: 1px solid ${x}44; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0;">
              ${H(h)}
            </div>
            <div style="min-width: 0;">
              <h3 style="font-size: 16px; font-weight: 800; color: var(--text-primary); margin: 0 0 4px 0; line-height: 1.3; word-break: break-word;">
                ${t?.is_priority?'<span title="Item Priorit\xE1rio" style="margin-right: 4px;">\u2B50</span>':""}${H(u)}
              </h3>
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span class="badge ${l?"badge-green":"badge-red"}" style="font-size: 10px; text-transform: uppercase;">
                  ${l?"Receita":"Despesa"}
                </span>
                <span class="badge" style="font-size: 10px; background: rgba(255,255,255,0.06); color: var(--text-secondary); border: 1px solid var(--border);">
                  ${P}
                </span>
                ${Q}
              </div>
            </div>
          </div>
        </div>

        <div style="padding-top: 12px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 10px;">
          <div>
            <div style="font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 2px;">
              ${p?"Valor L\xEDquido Liquidado":"Valor Total"}
            </div>
            <div style="font-size: 26px; font-weight: 900; color: ${l?"var(--accent-light)":"#f87171"}; letter-spacing: -0.02em;">
              ${l?"+":"-"}${fmt.currency(f)}
            </div>
          </div>
          ${(m>0||g>0)&&p?`
            <div style="text-align: right; font-size: 11px; color: var(--text-muted); background: rgba(255,255,255,0.02); padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border);">
              <div>Base: <strong>${fmt.currency(d)}</strong></div>
              ${m>0?`<div style="color: #f87171;">Juros/Multa: +${fmt.currency(m)}</div>`:""}
              ${g>0?`<div style="color: var(--accent-light);">Desconto: -${fmt.currency(g)}</div>`:""}
            </div>
          `:""}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px;">
        ${F("\u{1F4C5} Vencimento / Compet\xEAncia",`
          <div style="font-size: 13px; font-weight: 700; color: var(--text-primary);">${i?H(fmt.date(i)):"\u2014"}</div>
          ${B&&!p?`
            <div style="font-size: 10px; color: #60a5fa; font-weight: 600; margin-top: 2px;">
              \u{1F4C5} Prorroga: ${fmt.date(B)} (1\xBA dia \xFAtil)
            </div>
          `:""}
          ${e?.competence_date?`
            <div style="font-size: 10px; color: var(--text-muted); margin-top: 2px;">
              Ref: ${H(Se(e.competence_date))}
            </div>
          `:""}
        `)}
        ${F("\u{1F4B3} Conta / Cart\xE3o",`
          ${K(`${b?"\u{1F4B3}":"\u{1F3E6}"} ${H(v.name||"Conta Geral")}`)}
          <div style="font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">
            ${v.bank?H(BANKS[v.bank]?.name||v.bank):"Geral"} \u2022 ${b?"Cart\xE3o de Cr\xE9dito":ACCOUNT_TYPES[v.type]||"Conta Corrente"}
          </div>
        `)}
        ${F("\u{1F4C1} Categoria",K(`<span>${H(h)}</span> ${H(y)}`))}
        ${F("\u{1F464} Respons\xE1vel / Membro",K(`
          <span style="width: 8px; height: 8px; border-radius: 50%; background: ${H(E)}; display: inline-block;"></span>
          ${H($)}
        `))}
      </div>

      ${_?`
        <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px; margin-bottom: 16px;">
          <div style="font-size: 10.5px; color: var(--text-muted); text-transform: uppercase; font-weight: 600; margin-bottom: 4px;">\u{1F4DD} Observa\xE7\xF5es</div>
          <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.5; word-break: break-word;">${H(_)}</div>
        </div>
      `:""}

      ${I?`
        <div style="background: rgba(6,182,212,0.08); border: 1px solid rgba(6,182,212,0.3); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px;">
          <div style="min-width: 0; flex: 1;">
            <div style="font-size: 11px; font-weight: 700; color: #38bdf8; display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
              <span>\u26A1</span> Chave PIX / C\xF3digo Copia e Cola
            </div>
            <div style="font-size: 10.5px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: monospace;">
              ${H(I)}
            </div>
          </div>
          <button class="btn btn-sm" id="tdm-btn-copy-pix" style="background: rgba(6,182,212,0.2); color: #38bdf8; border-color: rgba(6,182,212,0.5); font-size: 11px; font-weight: 700; flex-shrink: 0; padding: 4px 10px; border-radius: 6px;">
            \u{1F4CB} Copiar
          </button>
        </div>
      `:""}

      <div style="display: flex; gap: 10px; align-items: center; padding-top: 14px; border-top: 1px solid var(--border); flex-wrap: wrap;">
        <button type="button" class="btn btn-outline" id="tdm-btn-delete" style="border-color: rgba(239,68,68,0.4); color: #f87171; font-weight: 700; display: flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${z}>
          <span>\u{1F5D1}\uFE0F</span> Excluir
        </button>
        <button type="button" class="btn btn-outline" id="tdm-btn-edit" style="border-color: rgba(139,92,246,0.4); color: #c084fc; font-weight: 700; display: flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${z}>
          <span>\u270F\uFE0F</span> Editar
        </button>
        ${p?`
          <button type="button" class="btn btn-secondary" id="tdm-btn-pay" style="flex: 1; min-width: 150px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 16px; border-radius: 8px; background: rgba(255,255,255,0.06);" ${z}>
            <span>\u21A9\uFE0F</span> Desfazer Pagamento
          </button>
        `:`
          <button type="button" class="btn btn-primary" id="tdm-btn-pay" style="flex: 1; min-width: 150px; background: #10b981; border-color: #10b981; color: #fff; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${z}>
            <span>\u2705</span> Liquidar / Pagar
          </button>
        `}
      </div>
    </div>
  `),I&&(document.getElementById("tdm-btn-copy-pix").onclick=()=>{navigator.clipboard.writeText(I),toast("C\xF3digo PIX copiado para a \xE1rea de transfer\xEAncia!","success")});const Ee=c(C=>{Modal.close();const T=t?`.rec-${C}[data-id="${t.id}"]`:`.avl-${C}[data-id="${e.id}"]`;document.querySelector(T)?.click()},"clickRowButton");document.getElementById("tdm-btn-delete").onclick=()=>Ee("delete"),document.getElementById("tdm-btn-edit").onclick=()=>Ee("edit"),document.getElementById("tdm-btn-pay").onclick=async()=>{Modal.close(),p?(await window.api.transactions.togglePaid(e.id),toast("Pagamento desfeito! Lan\xE7amento voltou para pendente."),s?.()):openPaymentDateModal((e||t).id,i,()=>s?.())}}c(q,"openTransactionDetailsModal");function _e(e,t){const a=document.getElementById(`${e}-scanned-info`);a&&(a.style.display="block",document.getElementById(`${e}-scanned-text`).innerHTML=`\u2705 <strong>QR Code Lido:</strong> ${t.map(H).join(" \u2022 ")}`)}c(_e,"showScannedFields");async function R(e,t,a,o){if(typeof e=="string"&&(o=e,e=null),o||(o="expense"),!Array.isArray(t)||t.length===0)try{const r=await window.api.accounts.getAll(State.user?.id||1);t=Array.isArray(r)?r:[]}catch{t=[]}if(!Array.isArray(a)||a.length===0)if(Array.isArray(State.categories)&&State.categories.length>0)a=State.categories;else try{const r=await window.api.categories.getAll(State.user?.id||1);a=Array.isArray(r)?r:[]}catch{a=[]}const n=!!e;if(n&&!canEditOwned(e)){toast("Voc\xEA n\xE3o tem permiss\xE3o para editar este item","error");return}const s=a.filter(r=>r.type===o||r.type==="both"),p=Array.from({length:31},(r,y)=>y+1),l=fmt.monthDb(State.currentYear,State.currentMonth),u=n&&e.created_at?e.created_at.slice(0,7):l;let d=u;if(n&&e.competence_offset!==void 0&&e.competence_offset!==null){const[r,y]=u.split("-").map(Number);let h=y+e.competence_offset;const x=r+Math.floor((h-1)/12);h=((h-1)%12+12)%12+1,d=fmt.monthDb(x,h)}let m=e?.icon||(o==="income"?"\u{1F4B0}":"\u{1F4CB}"),g=e?.color||"#10b981";Modal.open(n?"Editar Item Recorrente":`Nova ${o==="income"?"Receita":"Despesa"} Fixa`,`
    <div style="margin-bottom: 14px;">
      <button type="button" class="btn btn-outline" id="rec-scan-qr" style="width: 100%; border-color: rgba(16, 185, 129, 0.4); background: rgba(16, 185, 129, 0.08); color: var(--accent-light); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 8px; font-size: 13px;">
        <span>\u{1F4F7}</span> Escanear Fatura / QR Code / Pix
      </button>
    </div>
    <div id="rec-scanned-info" style="display:none; margin-bottom:12px; padding:8px 12px; border-radius:6px; background:rgba(6,182,212,0.1); border:1px solid rgba(6,182,212,0.3); font-size:11.5px; color:#38bdf8; animation:fadeIn 0.25s ease;">
      <div id="rec-scanned-text">\u26A1 Dados extra\xEDdos da fatura!</div>
    </div>
    <div id="rec-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    <div class="form-group">
      <label>Nome</label>
      <input type="text" id="rec-name" placeholder="${o==="income"?"Ex: Sal\xE1rio, Freelance...":"Ex: Aluguel, Netflix, Luz..."}" value="${H(e?.name||"")}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor (R$)</label>
        <input type="number" id="rec-amount" step="0.01" min="0" placeholder="0,00" value="${H(e?.amount||"")}">
      </div>
      <div class="form-group">
        <label>Todo dia</label>
        <select id="rec-due-day">
          ${p.map(r=>`<option value="${r}" ${(e?.due_day??1)===r?"selected":""}>${r}</option>`).join("")}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Categoria</label>
        <select id="rec-category">
          <option value="">Sem categoria</option>
          ${optionsHtml(s,e?.category_id,r=>`${H(r.icon)} ${H(r.name)}`)}
        </select>
      </div>
      <div class="form-group">
        <label>Conta / Cart\xE3o</label>
        <select id="rec-account">
          <option value="">Selecione...</option>
          ${optionsHtml(t,e?.account_id,r=>`${H(r.name)} (${H(ACCOUNT_TYPES[r.type])})`)}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label title="M\xEAs em que a primeira cobran\xE7a/lan\xE7amento ser\xE1 gerada">\u{1F4C5} M\xEAs de Vencimento <span style="font-size:11px;opacity:0.65;font-weight:400">(1\xAA ocorr\xEAncia)</span></label>
        <input type="month" id="rec-start-month" value="${H(u)}" title="M\xEAs e ano em que este item come\xE7a a ser cobrado/gerado">
      </div>
      <div class="form-group">
        <label title="M\xEAs ao qual este item se refere \u2014 ex: conta de luz de mar\xE7o, paga em abril">\u{1F4CB} M\xEAs de Refer\xEAncia <span style="font-size:11px;opacity:0.65;font-weight:400">(compet\xEAncia)</span></label>
        <input type="month" id="rec-competence-month" value="${H(d)}" title="M\xEAs de consumo/compet\xEAncia a que este item se refere. Pode ser diferente do m\xEAs de vencimento.">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group" style="flex:1">
        <label>Repetir por quantos meses? <span style="font-size:11px;opacity:0.65;font-weight:400">(0 ou vazio = indefinido)</span></label>
        <input type="number" id="rec-repeat-months" min="0" placeholder="Repetir indefinidamente" value="${H(e?.repeat_months||"")}">
      </div>
    </div>
    <div class="form-row" id="row-start-installment" style="display: ${e?.repeat_months>0?"flex":"none"};">
      <div class="form-group">
        <label>Esta \xE9 qual parcela no m\xEAs de in\xEDcio? (Padr\xE3o: 1)</label>
        <input type="number" id="rec-start-installment" min="1" placeholder="Ex: se j\xE1 pagou 4 parcelas, coloque 5" value="${H(e?.start_installment||1)}">
      </div>
    </div>
    <div class="form-group">
      <label><input type="checkbox" id="rec-priority" ${e?.is_priority?"checked":""}> \u2B50 Marcar como priorit\xE1rio (destaque no dashboard)</label>
    </div>
    ${n?"":`
    <div class="form-group">
      <label><input type="checkbox" id="rec-paid"> ${o==="income"?"\u{1F4B0} J\xE1 foi recebida este m\xEAs":"\u{1F4B8} J\xE1 foi paga este m\xEAs"}</label>
    </div>
    `}
    <!-- SE\xC7\xC3O DE JUROS E PREVISIBILIDADE CONTRATUAL -->
    <div style="background: rgba(255,255,255,0.02); border: 1px dashed var(--border); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 14px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <span style="font-size: 12px; font-weight: 700; color: var(--text-primary);">\u{1F4C8} Regra de Juros / Encargos (Opcional)</span>
        <span style="font-size: 11px; color: var(--text-muted);">Para proje\xE7\xE3o de valor atualizado</span>
      </div>
      <div class="form-row" style="margin-bottom: 8px;">
        <div class="form-group" style="flex: 1.2;">
          <label style="font-size: 11px; color: var(--text-muted);">Taxa de Juros</label>
          <input type="number" step="0.001" min="0" id="rec-interest-rate" placeholder="Ex: 0.033 ou 2.0" value="${H(e?.interest_rate||"")}">
        </div>
        <div class="form-group" style="flex: 1.5;">
          <label style="font-size: 11px; color: var(--text-muted);">Periodicidade dos Juros</label>
          <select id="rec-interest-type" style="width: 100%; padding: 8px; font-size: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary);">
            <option value="daily" ${e?.interest_type==="daily"||!e?.interest_type?"selected":""}>% ao Dia (ex: 0,033% a.d. mora)</option>
            <option value="monthly" ${e?.interest_type==="monthly"?"selected":""}>% ao M\xEAs (ex: 2,0% a.m.)</option>
            <option value="yearly" ${e?.interest_type==="yearly"?"selected":""}>% ao Ano (ex: 15% a.a.)</option>
            <option value="installment" ${e?.interest_type==="installment"?"selected":""}>Fixo por Parcela</option>
            <option value="contract" ${e?.interest_type==="contract"?"selected":""}>Fixo por Contrato</option>
          </select>
        </div>
      </div>
      <div class="form-row" style="margin-bottom: 0;">
        <div class="form-group" style="flex: 1;">
          <label style="font-size: 11px; color: var(--text-muted);">Multa Fixa por Atraso (%)</label>
          <input type="number" step="0.01" min="0" id="rec-penalty-fixed-rate" placeholder="Ex: 2.0" value="${H(e?.penalty_fixed_rate||"")}">
        </div>
      </div>
    </div>

    <div class="form-group">
      <label>Observa\xE7\xE3o (opcional)</label>
      <input type="text" id="rec-notes" placeholder="Anota\xE7\xE3o sobre este item..." value="${H(e?.notes||"")}">
    </div>
    <div class="form-group">
      <label>\xCDcone</label>
      <div class="icon-picker" id="rec-icon-picker">
        ${(o==="income"?ICONS_INCOME:ICONS_EXPENSE).map(r=>`<button class="icon-btn ${m===r?"selected":""}" data-icon="${r}">${r}</button>`).join("")}
      </div>
    </div>
    <div class="form-group">
      <label>Cor</label>
      <div class="color-picker" id="rec-color-picker">
        ${colorSwatchesHtml(g)}
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="rec-cancel">Cancelar</button>
      <button class="btn btn-primary" id="rec-save">${n?"Salvar":"Adicionar"}</button>
    </div>
  `),document.getElementById("rec-scan-qr").onclick=()=>{openNFCeScannerModal(r=>{if(!r)return;const y=[],h=c((_,I,M)=>{const A=document.getElementById(_);A&&(A.value=I,y.push(M))},"fill"),x=document.getElementById("rec-name")?.value;r.description&&(!x||x.startsWith("Nova "))&&h("rec-name",r.description,`Nome: "${r.description}"`),r.amount>0&&h("rec-amount",r.amount,`Valor: ${fmt.currency(r.amount)}`);const $=parseInt((r.dueDate||r.date||"").split("-")[2],10);if($>=1&&$<=31&&h("rec-due-day",$,`Dia: ${$}`),r.competence&&h("rec-competence-month",r.competence,`Compet\xEAncia: ${r.competence}`),r.suggestedCategory){const _=r.suggestedCategory.toLowerCase(),I=s.find(M=>M.name.toLowerCase().includes(_)||_.includes(M.name.toLowerCase()));I&&h("rec-category",I.id,`Categoria: ${I.name}`)}const E=document.getElementById("rec-notes");if(E&&(r.pixCode||r.notes)){const _=r.pixCode?`PIX: ${r.pixCode}`:r.notes;E.value=(E.value?E.value+" | ":"")+_}_e("rec",y),toast(`\u2705 Dados da fatura aplicados! (${y.join(", ")})`,"success")})},bindPicker("rec-icon-picker",r=>{m=r}),bindPicker("rec-color-picker",r=>{g=r});const f=document.getElementById("rec-repeat-months");f.oninput=()=>{document.getElementById("row-start-installment").style.display=parseInt(f.value)>0?"flex":"none"};const i=document.getElementById("rec-start-month"),v=document.getElementById("rec-competence-month");let b=n&&e.competence_offset!==0&&e.competence_offset!==void 0;v.onchange=()=>{b=!0},i.onchange=()=>{!b&&i.value&&(v.value=i.value)},attachRealtimeDuplicateChecker({amountInput:document.getElementById("rec-amount"),dateInput:{get value(){const r=document.getElementById("rec-start-month")?.value||l,y=String(document.getElementById("rec-due-day")?.value||1).padStart(2,"0");return`${r}-${y}`},addEventListener(r,y){document.getElementById("rec-start-month")?.addEventListener(r,y),document.getElementById("rec-due-day")?.addEventListener(r,y)}},descInput:document.getElementById("rec-name"),accountSelect:document.getElementById("rec-account"),typeGetter:c(()=>o,"typeGetter"),excludeId:e?.id,containerEl:document.getElementById("rec-dup-warning")}),document.getElementById("rec-cancel").onclick=Modal.close,document.getElementById("rec-save").onclick=async()=>{try{const r=document.getElementById("rec-name").value.trim(),y=parseFloat(document.getElementById("rec-amount").value),h=parseInt(document.getElementById("rec-account").value)||null;if(!r){toast("Informe o nome","error");return}if(!y||y<=0){toast("Informe um valor","error");return}if(!h){toast("Selecione uma conta","error");return}const x=document.getElementById("rec-start-month").value,$=document.getElementById("rec-competence-month")?.value||x,E=x?`${x}-01 00:00:00`:null;let _=0;if(x&&$){const[B,P]=x.split("-").map(Number),[L,z]=$.split("-").map(Number);_=(L-B)*12+(z-P)}let I=document.getElementById("rec-notes").value;if($&&$!==x&&!I.includes("Ref.:")){const[B,P]=$.split("-"),L=`${MONTHS[parseInt(P,10)-1]}/${B}`;I=I?`${I} | Ref.: ${L}`:`Ref.: ${L}`}const M={user_id:State.user.id,name:r,type:o,amount:y,category_id:parseInt(document.getElementById("rec-category").value)||null,account_id:h,due_day:parseInt(document.getElementById("rec-due-day").value),is_priority:document.getElementById("rec-priority").checked?1:0,icon:m,color:g,notes:I,repeat_months:parseInt(document.getElementById("rec-repeat-months").value)||0,start_installment:parseInt(document.getElementById("rec-start-installment").value)||1,competence_offset:_,interest_rate:parseFloat(document.getElementById("rec-interest-rate")?.value)||0,interest_type:document.getElementById("rec-interest-type")?.value||"daily",penalty_fixed_rate:parseFloat(document.getElementById("rec-penalty-fixed-rate")?.value)||0,created_at:E},A=n?await window.api.recurring.update({...M,id:e.id}):await window.api.recurring.create({...M,is_paid:document.getElementById("rec-paid").checked?1:0});if(A&&A.error){toast(A.error,"error");return}toast(n?"Item atualizado":"Item adicionado! Gerado para este m\xEAs."),Modal.close(),w()}catch(r){console.error(r),toast("Erro ao salvar item recorrente: "+r.message,"error")}}}c(R,"openRecurringModal");function Se(e){if(!e)return"";const[t,a]=e.split("-");return a===void 0?e:`${MONTHS[parseInt(a,10)-1]?.slice(0,3)}/${t}`}c(Se,"fmtCompetence");function G(e,t,a,o,n){const s=e.date?e.date.split(" ")[0]:fmt.todayUtc(),p=e.amount||t.amount,l=e.description||t.name,u=e.account_id||t.account_id||a[0]?.id||"",d=e.category_id||t.category_id||"",m=e.competence_date?e.competence_date.slice(0,7):fmt.monthDb(State.currentYear,State.currentMonth);let g=e.pix_code||t&&t.pix_code||null,f=e.notes||t&&t.notes||"";Modal.open(`Editar Lan\xE7amento do M\xEAs (${MONTHS[State.currentMonth-1]} / ${State.currentYear})`,`
    <div style="margin-bottom: 14px;">
      <button type="button" class="btn btn-outline" id="mod-tx-scan-qr" style="width: 100%; border-color: rgba(16, 185, 129, 0.4); background: rgba(16, 185, 129, 0.08); color: var(--accent-light); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 8px; font-size: 13px;">
        <span>\u{1F4F7}</span> Escanear Fatura / QR Code / Pix
      </button>
    </div>
    <div id="mod-tx-scanned-info" style="display: ${g?"block":"none"}; margin-bottom: 12px; padding: 8px 12px; border-radius: 6px; background: rgba(6, 182, 212, 0.1); border: 1px solid rgba(6, 182, 212, 0.3); font-size: 11.5px; color: #38bdf8; animation: fadeIn 0.25s ease;">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;">
        <span id="mod-tx-scanned-text">${g?"\u26A1 Chave/C\xF3digo PIX vinculado \xE0 fatura":"\u26A1 Dados atualizados via QR Code!"}</span>
        ${g?'<span class="badge badge-cyan" style="font-size: 10px; padding: 2px 6px;">PIX Anexado</span>':""}
      </div>
    </div>
    <div id="mod-tx-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor deste M\xEAs (R$)</label>
        <input type="number" id="mod-tx-amount" step="0.01" min="0" placeholder="0,00" value="${H(p)}">
      </div>
      <div class="form-group">
        <label>Data de Vencimento</label>
        <input type="date" id="mod-tx-date" value="${H(s)}">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Descri\xE7\xE3o</label>
        <input type="text" id="mod-tx-desc" placeholder="Descri\xE7\xE3o" value="${H(l)}">
      </div>
      <div class="form-group">
        <label>M\xEAs de Refer\xEAncia / Consumo</label>
        <input type="month" id="mod-tx-competence" value="${H(m)}" title="Selecione o m\xEAs/ano de consumo a que se refere esta fatura">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Conta / Cart\xE3o</label>
        <select id="mod-tx-account">
          <option value="">Selecione...</option>
          ${optionsHtml(a,u)}
        </select>
      </div>
      <div class="form-group">
        <label>Categoria</label>
        <select id="mod-tx-category">
          <option value="">Sem Categoria</option>
          ${optionsHtml(o.filter(i=>i.type===n||i.type==="both"),d,i=>`${H(i.icon)} ${H(i.name)}`)}
        </select>
      </div>
    </div>
    <p style="font-size:12px;color:var(--text-muted);margin-top:8px;margin-bottom:16px;">
      \u{1F512} <em>Esta altera\xE7\xE3o afeta <strong>exclusivamente a parcela deste m\xEAs</strong>. O m\xEAs de consumo (refer\xEAncia) fica discriminado junto do vencimento.</em>
    </p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="mod-tx-cancel">Cancelar</button>
      <button class="btn btn-primary" id="mod-tx-save">Salvar este M\xEAs</button>
    </div>
  `),document.getElementById("mod-tx-scan-qr").onclick=()=>{openNFCeScannerModal(i=>{if(!i)return;const v=[],b=c((h,x,$)=>{const E=document.getElementById(h);E&&(E.value=x,E.style.borderColor="var(--accent)",v.push($))},"fill");i.amount>0&&b("mod-tx-amount",i.amount,`Valor: ${fmt.currency(i.amount)}`);const r=i.dueDate||i.date;r&&b("mod-tx-date",r,`Vencimento: ${fmt.date(r)}`);const y=i.competence||(r?r.slice(0,7):null);y&&b("mod-tx-competence",y,`Compet\xEAncia: ${y}`),i.pixCode&&(g=i.pixCode,v.push("Chave PIX")),i.notes&&(f=(f?f+`
`:"")+i.notes),_e("mod-tx",v),toast(`\u2705 Fatura escaneada com sucesso! (${v.join(", ")})`,"success")})},attachRealtimeDuplicateChecker({amountInput:document.getElementById("mod-tx-amount"),dateInput:document.getElementById("mod-tx-date"),descInput:document.getElementById("mod-tx-desc"),accountSelect:document.getElementById("mod-tx-account"),typeGetter:c(()=>n,"typeGetter"),excludeId:e?.id,containerEl:document.getElementById("mod-tx-dup-warning")}),document.getElementById("mod-tx-cancel").onclick=Modal.close,document.getElementById("mod-tx-save").onclick=async()=>{const i=parseFloat(document.getElementById("mod-tx-amount").value),v=document.getElementById("mod-tx-date").value,b=document.getElementById("mod-tx-desc").value.trim(),r=document.getElementById("mod-tx-competence").value,y=parseInt(document.getElementById("mod-tx-account").value),h=parseInt(document.getElementById("mod-tx-category").value)||null;if(!i||isNaN(i)||i<=0){toast("Informe um valor v\xE1lido","error");return}if(!b){toast("Informe a descri\xE7\xE3o","error");return}try{const x=await window.api.transactions.update({id:e.id,user_id:e.user_id,account_id:y,category_id:h,type:e.type,amount:i,description:b,date:v,competence_date:r,is_paid:e.is_paid,notes:f||e.notes,pix_code:g||e.pix_code||null});if(x&&x.error){toast(x.error,"error");return}toast("Lan\xE7amento do m\xEAs atualizado com sucesso!"),Modal.close(),w()}catch(x){console.error(x),toast("Erro ao atualizar lan\xE7amento do m\xEAs: "+x.message,"error")}}}c(G,"openEditMonthTransactionModal"),window.ChunkLoader.registerChunkExports("planning",{renderRecurring:typeof w<"u"?w:void 0,openRecurringModal:typeof R<"u"?R:void 0,openPayInvoiceModal:typeof V<"u"?V:void 0,openEditMonthTransactionModal:typeof G<"u"?G:void 0,confirmReopenInvoice:typeof Y<"u"?Y:void 0,openRenegotiateInvoiceModal:typeof J<"u"?J:void 0,openTransactionDetailsModal:typeof q<"u"?q:void 0,openAdvanceInstallmentsModal:typeof U<"u"?U:void 0})})();})();
