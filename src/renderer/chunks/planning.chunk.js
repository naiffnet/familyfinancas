(()=>{var De=Object.defineProperty;var c=(S,q)=>De(S,"name",{value:q,configurable:!0});(function(){"use strict";const S={expense:{tab:"\u{1F4B8} Gastos e contas",fixed:"Contas que se repetem todo m\xEAs",fixedHint:"Aluguel, luz, escola, plano de sa\xFAde\u2026",variable:"Gastos do dia a dia",variableHint:"Mercado, farm\xE1cia, combust\xEDvel\u2026",addFixed:"+ Conta de todo m\xEAs",fixedEmpty:"Nenhuma conta de todo m\xEAs ainda. Cadastre luz, aluguel e outras para nunca esquecer o vencimento.",fixedCta:"+ Conta de todo m\xEAs",variableEmpty:"Nenhum gasto anotado neste m\xEAs.",variableCta:"+ Anotar gasto",total:"Total do m\xEAs",done:"J\xE1 paguei",left:"Falta pagar"},income:{tab:"\u{1F4B0} Dinheiro que entra",fixed:"Rendas que chegam todo m\xEAs",fixedHint:"Sal\xE1rio, aposentadoria, pens\xE3o\u2026",variable:"Outras entradas do m\xEAs",variableHint:"Bicos, vendas, presentes\u2026",addFixed:"+ Renda de todo m\xEAs",fixedEmpty:"Nenhuma renda de todo m\xEAs ainda. Cadastre o sal\xE1rio para o app prever quanto vai entrar.",fixedCta:"+ Renda de todo m\xEAs",variableEmpty:"Nenhuma entrada extra neste m\xEAs.",variableCta:"+ Anotar entrada",total:"Previsto no m\xEAs",done:"J\xE1 recebi",left:"Falta receber"}};function q(e,t,a){return`
    <div class="ps-section-title">
      <span class="ps-section-icon" aria-hidden="true">${e}</span>
      <span>${t}</span>
      <span class="ps-section-hint">${a}</span>
    </div>`}c(q,"planningSectionTitle");function te(e,t,a){return`
    <div class="ps-empty">
      <p>${e}</p>
      <button type="button" class="btn btn-secondary btn-sm" data-ps-cta="${a}">${t}</button>
    </div>`}c(te,"planningEmptyState");function Ee(e,t,a,o){if(!e)return;const n=S[t]||S.expense,s=[...a||[],...o||[]].filter(d=>d&&d.type===t&&Number(d.is_avulso)!==2),p=c(d=>d.is_paid===1||d.is_paid===!0,"paid"),i=c(d=>(Number(d.amount)||0)+(p(d)?(Number(d.penalty_amount)||0)-(Number(d.discount_amount)||0):0),"value"),u=s.reduce((d,y)=>d+i(y),0),l=s.filter(p).reduce((d,y)=>d+i(y),0),m=s.filter(d=>!p(d)),g=m.reduce((d,y)=>d+i(y),0),b=u>0?Math.min(100,Math.round(l/u*100)):0;e.innerHTML=`
    <section class="ps-summary ps-summary-${t}" aria-label="Resumo do m\xEAs">
      <div class="ps-sum-item"><span>${n.total}</span><b class="money-num">${fmt.currency(u)}</b></div>
      <div class="ps-sum-item ok"><span>${n.done}</span><b class="money-num">${fmt.currency(l)}</b></div>
      <div class="ps-sum-item ${g>0?"warn":"ok"}"><span>${n.left}${m.length?` (${m.length})`:""}</span><b class="money-num">${fmt.currency(g)}</b></div>
      <div class="ps-sum-bar" role="img" aria-label="${b}% ${t==="income"?"recebido":"pago"}">
        <span style="width:${b}%"></span>
      </div>
      <div class="ps-sum-caption">${u===0?"Nada lan\xE7ado neste m\xEAs ainda.":g===0?t==="income"?"\u2705 Tudo recebido.":"\u2705 Tudo pago. M\xEAs em dia!":`${b}% ${t==="income"?"recebido":"pago"} at\xE9 agora.`}</div>
    </section>`}c(Ee,"renderPlanningMonthSummary");function Se(e){e.querySelectorAll("[data-ps-cta]").forEach(t=>{t.onclick=()=>document.getElementById(t.dataset.psCta)?.click()})}c(Se,"bindPlanningEmptyCtas");function ae(e){return e.account_type==="credit"||!!State.planningCards?.has(e.account_id)}c(ae,"isCardEntry");function ne(e,t,a){const o=State.planningCards?.get(t),n=o?getCardInvoiceRef(e,o.closing_day,o.due_day):null,s=n&&(n.month!==Number(State.currentMonth)||n.year!==Number(State.currentYear)),p=s?`Na fatura de ${fmt.monthName(n.month).toLowerCase()}`:"Na fatura",i=s?`Esta ${a} entra na fatura que vence em ${fmt.date(n.dueDate)}`:`Esta ${a} \xE9 paga junto com a fatura do cart\xE3o`;return`<span class="transaction-status status-pending" title="${H(i)}">\u{1F4B3} ${H(p)}</span>`}c(ne,"cardInvoiceBadge");function oe(e,{isPaid:t,dueStr:a,dueDate:o,baseAmount:n,interestRule:s}){const p=new Date,i=new Date(p.getFullYear(),p.getMonth(),p.getDate()),u=o?Math.ceil((o.getTime()-i.getTime())/864e5):null,l=e?.payment_date?e.payment_date.split(" ")[0]:null,m=e?.penalty_amount||0,g=e?.discount_amount||0,b=!t&&u!==null&&u<0,d=t&&l&&a;return{isPaid:t,daysLeft:u,payStr:l,penalty:m,discount:g,baseAmount:n,isOverdue:b,isAlert:!t&&u!==null&&u>=0&&u<=(State.settings?.alert_days_before||3),isEarlyPaid:d&&l<a,isLatePaid:d&&l>a,netAmount:n+m-g,projection:b?calculateProjectedInterest(n,a,fmt.todayUtc(),s):null}}c(oe,"entrySituation");function re(e,{paidLabel:t,cardBadge:a,pendingLabel:o}){if(e.isPaid){const n=fmt.date(e.payStr);return e.isEarlyPaid&&e.discount>0?`<span class="transaction-status status-paid-discount" title="Valor da conta: ${fmt.currency(e.baseAmount)}. Desconto: ${fmt.currency(e.discount)}. Voc\xEA pagou: ${fmt.currency(e.netAmount)}">\u{1F3F7}\uFE0F Pago antes, com desconto (${n})</span>`:e.isEarlyPaid?`<span class="transaction-status status-paid-early" title="Pago antes do vencimento">\u2713 Pago antes (${n})</span>`:e.isLatePaid&&e.penalty>0?`<span class="transaction-status status-paid-penalty" title="Valor da conta: ${fmt.currency(e.baseAmount)}. Juros e multa: ${fmt.currency(e.penalty)}. Voc\xEA pagou: ${fmt.currency(e.netAmount)}">\u26A0\uFE0F Pago atrasado, com juros (${n})</span>`:e.isLatePaid?`<span class="transaction-status status-paid-late" title="Pago depois do vencimento">\u26A0\uFE0F Pago atrasado (${n})</span>`:`<span class="transaction-status status-paid">${t}</span>`}if(a)return a;if(e.isOverdue){const n=Math.abs(e.daysLeft),s=e.projection.penaltyAmount>0?`. Juros at\xE9 hoje, mais ou menos: ${fmt.currency(e.projection.penaltyAmount)}`:"";return`<span class="transaction-status" style="background:#7f1d1d;color:#f87171" title="${n} ${n===1?"dia":"dias"} de atraso${s}">\u26A0\uFE0F Atrasado ${n} ${n===1?"dia":"dias"}</span>`}return e.isAlert?`<span class="transaction-status" style="background:var(--warning-dim);color:var(--warning)">\u{1F6A8} ${e.daysLeft===0?"Vence hoje":e.daysLeft===1?"Vence amanh\xE3":`Vence em ${e.daysLeft} dias`}</span>`:`<span class="transaction-status status-pending">\u23F3 ${o}</span>`}c(re,"entryStatusBadge");function ie({canEdit:e,isPaid:t,type:a,cssClass:o,idAttr:n}){return e?`
    <button class="transaction-check-btn ${o} ${t?"checked":""}" ${n} title="Marcar como ${t?"n\xE3o ":""}${a==="income"?"recebida":"paga"}">
      ${t?"\u2713":""}
    </button>`:`
      <button class="transaction-check-btn locked ${t?"checked":""}" title="Voc\xEA s\xF3 pode ver" disabled>
        ${t?"\u2713":"\u{1F512}"}
      </button>`}c(ie,"entryCheckButton");function se(e){return e?.competence_date?`<span style="font-size:12px;padding:1px 6px;border-radius:10px;background:var(--bg-raised);color:var(--text-muted);border:1px solid var(--border);font-weight:600;margin-left:4px" title="M\xEAs a que esta conta se refere">Conta de ${H(O(e.competence_date))}</span>`:""}c(se,"competenceTag");function de(e){return ae(e)?`<span style="font-size:12px;padding:1px 6px;border-radius:6px;background:rgba(236,72,153,0.15);color:#ec4899;border:1px solid rgba(236,72,153,0.3);font-weight:600">\u{1F4B3} ${H(e.account_name)}</span>`:H(e.account_name||"\u2014")}c(de,"entryAccountLabel");function ce(e,t){return`<button class="btn btn-secondary btn-sm ${e}" data-id="${t}" title="Pagar com PIX (QR Code)" style="background:rgba(6,182,212,0.14);color:#38bdf8;border-color:rgba(6,182,212,0.4);font-size:12px;padding:2px 7px;border-radius:6px;font-weight:700">\u26A1 PIX</button>`}c(ce,"entryPixButton");const le='<span title="Voc\xEA s\xF3 pode ver" style="font-size: 12px; opacity: 0.7;">\u{1F512}</span>',pe='<span title="Voc\xEA s\xF3 pode ver" style="font-size:12px;opacity:0.6;margin-right:8px">\u{1F512} S\xF3 ver</span>';function ue(e,t,a){const o=t==="income";return`
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
      <div class="transaction-amount ${o?"income":"expense"}">${o?"+":"-"}${fmt.currency(e.isPaid?e.netAmount:e.baseAmount)}</div>
      ${e.projection?.penaltyAmount>0?`
        <div style="font-size:12px;font-weight:700;color:#f59e0b;margin-top:-2px" title="Com ${fmt.currency(e.projection.penaltyAmount)} de juros e multa at\xE9 hoje">
          Hoje, com juros: ${fmt.currency(e.projection.projectedAmount)}
        </div>
      `:""}
      ${e.isPaid&&(e.penalty>0||e.discount>0)?`
        <div style="font-size:12px;color:var(--text-muted);margin-top:-2px">
          Era ${fmt.currency(e.baseAmount)} \u2022 ${e.penalty>0?`Juros: +${fmt.currency(e.penalty)}`:`Desconto: -${fmt.currency(e.discount)}`}
        </div>
      `:""}
      ${a}
    </div>`}c(ue,"entryAmountColumn");function C(e,t,a){e.querySelectorAll(t).forEach(o=>{o.onclick=n=>(n.stopPropagation(),a(parseInt(o.dataset.id||o.dataset.txId)))})}c(C,"onEntryButton");async function me(e,t){e?.is_paid?(await window.api.transactions.togglePaid(t),toast("Marcado como n\xE3o pago"),E()):openPaymentDateModal(t,e?e.date:null,()=>E())}c(me,"toggleEntryPaid");async function E(){const e=document.getElementById("page-recurring"),[t,a]=await Promise.all([window.api.accounts.getAll(State.user.id),window.api.categories.getAll(State.user.id)]);State.planningCards=new Map((t||[]).filter(s=>s.type==="credit").map(s=>[s.id,s])),(!State.currentRecurringTab||State.currentRecurringTab==="avulso")&&(State.currentRecurringTab="expense");const o=State.currentRecurringTab;e.innerHTML=`
    <div class="page-header">
      <div><h2 class="page-title">Contas & Gastos</h2><p class="page-subtitle">Tudo o que sai e entra no m\xEAs. Marque \u2713 quando pagar ou receber.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-secondary" id="btn-scan-nfce-planning" title="Ler o QR Code do cupom fiscal"><span>\u{1F4F7}</span> Ler cupom</button>
        <button class="btn btn-secondary" id="btn-new-recurring" title="Uma conta ou renda que se repete">${S[o].addFixed}</button>
        <button class="btn btn-primary" id="btn-new-avulso">+ Anotar</button>
      </div>
    </div>
    <div class="report-tabs" id="rec-tabs">
      <button class="report-tab ${o==="expense"?"active":""}" data-tab="expense">${S.expense.tab}</button>
      <button class="report-tab ${o==="income"?"active":""}" data-tab="income">${S.income.tab}</button>
    </div>
    <div style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;" id="rec-controls-wrap">
      <div style="flex:1 1 250px;position:relative">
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
  `,document.getElementById("rec-period-wrap-main").appendChild(buildPeriodSelector(()=>E())),document.getElementById("rec-sort-select").onchange=s=>{State.currentSort=s.target.value,V(State.currentRecurringTab,t,a)},document.getElementById("btn-scan-nfce-planning").onclick=()=>openNFCeScannerModal(),document.getElementById("btn-new-avulso").onclick=()=>openAvulsoModal(t,a,null,State.currentRecurringTab),document.getElementById("btn-new-recurring").onclick=()=>N(null,t,a,State.currentRecurringTab);const n=document.querySelectorAll("#rec-tabs .report-tab");n.forEach(s=>{s.onclick=()=>{n.forEach(p=>p.classList.remove("active")),s.classList.add("active"),State.currentRecurringTab=s.dataset.tab,document.getElementById("btn-new-recurring").textContent=S[s.dataset.tab].addFixed,V(State.currentRecurringTab,t,a)}}),await V(o,t,a)}c(E,"renderRecurring");async function V(e,t,a){const o=document.getElementById("rec-content"),n=S[e]||S.expense;o.innerHTML=`
    <div id="ps-summary-container"></div>
    ${e==="expense"?'<div id="invoices-container" style="margin-bottom:24px"></div>':""}
    ${q("\u{1F4CC}",n.fixed,n.fixedHint)}
    <div id="fixed-container"></div>
    ${q("\u{1F4DD}",n.variable,n.variableHint)}
    <div id="variable-container"></div>
  `;const s={userId:State.user.id,month:State.currentMonth,year:State.currentYear},[p,i,u,l]=await Promise.all([window.api.recurring.getAll(State.user.id,e,State.currentMonth,State.currentYear),window.api.recurring.getMonthly(s),window.api.transactions.getAll({...s,avulsoOnly:!0}),e==="expense"?window.api.invoices.getMonthly(s).catch(d=>(console.error(d),[])):[]]),m=u.filter(d=>d.type===e);Ee(document.getElementById("ps-summary-container"),e,(i||[]).filter(d=>p.some(y=>y.id===d.recurring_item_id)),m);const g=document.getElementById("rec-search-input"),b=c(()=>{const d=(g?.value||"").toLowerCase().trim(),y=p.filter(r=>{const f=i.find(x=>x.recurring_item_id===r.id);return ge(d,f?f.description:r.name,r)}),h=m.filter(r=>ge(d,r.description,r));fe(y,(r,f)=>r.due_day-f.due_day),fe(h,(r,f)=>r.date.localeCompare(f.date)),e==="expense"&&Te(document.getElementById("invoices-container"),l,t),ke(document.getElementById("fixed-container"),y,i,e,t,a),He(document.getElementById("variable-container"),h,t,a,e),Se(document.getElementById("rec-content")),be(document.getElementById("recurring-list"),window.api.recurring),be(document.getElementById("avulso-list"),window.api.transactions),e==="expense"&&State.highlightCardId&&we()},"renderLists");g&&(g.oninput=b),b()}c(V,"loadPlanningTab");function ge(e,t,a){return!e||[t,String(a.amount),fmt.currency(a.amount),a.account_name,a.category_name].some(o=>(o||"").toLowerCase().includes(e))}c(ge,"matchesEntrySearch");function fe(e,t){const o={newest:c((n,s)=>t(s,n),"newest"),oldest:t,highest:c((n,s)=>s.amount-n.amount,"highest"),lowest:c((n,s)=>n.amount-s.amount,"lowest")}[State.currentSort];o&&e.sort(o)}c(fe,"sortEntries");function be(e,t){e&&(e.querySelectorAll(".transaction-item").forEach(a=>{a.addEventListener("dragstart",o=>{o.dataTransfer.effectAllowed="move",a.classList.add("dragging")}),a.addEventListener("dragend",async()=>{a.classList.remove("dragging");const o=[...e.querySelectorAll(".transaction-item")].map((n,s)=>({id:parseInt(n.dataset.id),position:s}));try{await t.updatePositions(State.user.id,o)}catch(n){console.error("Erro ao salvar nova ordena\xE7\xE3o:",n),toast("N\xE3o deu para salvar a ordem","error")}})}),e.addEventListener("dragover",a=>{a.preventDefault();const o=e.querySelector(".dragging");if(!o)return;const s=[...e.querySelectorAll(".transaction-item:not(.dragging)")].find(p=>{const i=p.getBoundingClientRect();return a.clientY<=i.top+i.height/2});e.insertBefore(o,s)}))}c(be,"setupDragAndDrop");function ke(e,t,a,o,n,s){if(t.length===0){const u=S[o]||S.expense;e.innerHTML=te(u.fixedEmpty,u.fixedCta,"btn-new-recurring");return}e.innerHTML=`
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <span style="font-size:12px;color:var(--text-muted);margin-left:auto">${t.length} ${t.length===1?"conta":"contas"}</span>
    </div>
    <div class="recurring-list" id="recurring-list"></div>`;const p=document.getElementById("recurring-list"),i=c(u=>({item:t.find(l=>l.id===u),tx:a.find(l=>l.recurring_item_id===u)}),"findPair");p.innerHTML=t.map(u=>Ce(u,i(u.id).tx,o)).join(""),C(p,".rec-pix",u=>{const l=a.find(m=>m.id==u||m.recurring_item_id==u);l&&openPixPaymentModal(l,()=>E())}),C(p,".rec-toggle-paid",u=>me(a.find(l=>l.id==u),u)),C(p,".rec-priority",async u=>{await window.api.recurring.togglePriority(u),E()}),C(p,".rec-edit",u=>{const{item:l,tx:m}=i(u);Ae(l,m,n,s,o)}),C(p,".rec-delete",u=>{const{item:l,tx:m}=i(u);ze(l,m)}),p.querySelectorAll(".recurring-item").forEach(u=>{u.onclick=l=>{if(l.target.closest(".transaction-check-btn, .rec-pix, .rec-priority, .rec-edit, .rec-delete"))return;const{item:m,tx:g}=i(parseInt(u.dataset.id));j({tx:g,item:m,accounts:n,categories:s,type:o,onUpdate:c(()=>E(),"onUpdate")})}})}c(ke,"renderRecurringList");function Ce(e,t,a){const o=!!t?.is_paid,n=canEditEntry(e),s=new Date(State.currentYear,State.currentMonth,0).getDate(),p=new Date(State.currentYear,State.currentMonth-1,Math.min(e.due_day,s)),i=t?t.date.split(" ")[0]:`${fmt.monthDb(State.currentYear,State.currentMonth)}-${String(e.due_day).padStart(2,"0")}`,u=oe(t,{isPaid:o,dueStr:i,dueDate:p,baseAmount:t?t.amount:e.amount,interestRule:{interest_rate:t?.interest_rate!==void 0?t.interest_rate:e.interest_rate,interest_type:t?.interest_type||e.interest_type,penalty_fixed_rate:t?.penalty_fixed_rate!==void 0?t.penalty_fixed_rate:e.penalty_fixed_rate}}),l=re(u,{paidLabel:a==="income"?"\u2713 Recebido":"\u2713 Pago",cardBadge:ae(e)&&ne(i,e.account_id,"parcela"),pendingLabel:`Dia ${H(e.due_day)}`});return`
    <div class="transaction-item recurring-item ${o?"recurring-paid":""} ${e.is_priority?"recurring-priority":""}" data-id="${e.id}" data-account-id="${H(e.account_id||"")}" data-account-name="${H((e.account_name||"").toLowerCase())}" data-invoice-id="${H(t?.invoice_id||"")}" draggable="${State.currentSort==="manual"?"true":"false"}">
      ${t?ie({canEdit:n,isPaid:o,type:a,cssClass:"rec-toggle-paid",idAttr:`data-tx-id="${t.id}"`}):'<button class="transaction-check-btn disabled" title="Indispon\xEDvel" disabled></button>'}
      <div class="transaction-category-icon" style="background:${H(e.color)}22;font-size:20px">${H(e.icon||e.cat_icon||"\u{1F4CB}")}</div>
      <div class="transaction-info">
        <div class="transaction-desc" style="display:flex;align-items:center;gap:6px">
          ${e.is_priority?'<span title="Importante" style="font-size:14px">\u2B50</span>':""}
          ${H(t?t.description:e.name)}
          ${se(t)}
          ${n?"":le}
        </div>
        <div class="transaction-meta">
          ${e.category_name?`${H(e.cat_icon||"")} ${H(e.category_name)} \u2022 `:""}
          ${de(e)} \u2022 Todo dia ${H(e.due_day)}
        </div>
      </div>
      ${ue(u,a,l)}
      <div class="transaction-actions">
        ${hasPixCode(t)||hasPixCode(e)?ce("rec-pix",t?t.id:e.id):""}
        ${n?`
          <button class="btn btn-ghost btn-sm btn-icon rec-priority" data-id="${e.id}" title="${e.is_priority?"Tirar dos importantes":"Marcar como importante"}">${e.is_priority?"\u2605":"\u2606"}</button>
          <button class="btn btn-ghost btn-sm btn-icon rec-edit" data-id="${e.id}" title="Editar">\u270F\uFE0F</button>
          <button class="btn btn-danger btn-sm btn-icon rec-delete" data-id="${e.id}" title="Excluir">\u{1F5D1}</button>
        `:pe}
      </div>
    </div>`}c(Ce,"recurringRowHtml");function He(e,t,a,o,n){e.innerHTML=`
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px">
      <span style="font-size:12px;color:var(--text-muted);margin-left:auto">${t.length} ${t.length===1?"lan\xE7amento":"lan\xE7amentos"}</span>
    </div>
    <div class="transactions-list" id="avulso-list"></div>`;const s=document.getElementById("avulso-list");if(t.length===0){const i=S[n]||S.expense;s.innerHTML=te(i.variableEmpty,i.variableCta,"btn-new-avulso");return}s.innerHTML=t.map(Me).join("");const p=c(i=>t.find(u=>u.id==i),"findTx");C(s,".avl-pix",i=>{const u=p(i);u&&openPixPaymentModal(u,()=>E())}),C(s,".avl-toggle",i=>me(p(i),i)),C(s,".avl-edit",i=>openAvulsoModal(a,o,p(i))),C(s,".avl-delete",i=>Ne(p(i),i)),s.querySelectorAll(".transaction-item").forEach(i=>{i.onclick=u=>{if(u.target.closest(".transaction-check-btn, .avl-pix, .avl-edit, .avl-delete"))return;const l=p(parseInt(i.dataset.id));l&&j({tx:l,item:null,accounts:a,categories:o,type:l.type,onUpdate:c(()=>E(),"onUpdate")})}})}c(He,"renderAvulsosList");function Me(e){const t=e.is_paid===1,a=canEditEntry(e),o=e.date?e.date.split(" ")[0]:null,[n,s,p]=(o||"").split("-").map(Number),i=oe(e,{isPaid:t,dueStr:o,dueDate:o?new Date(n,s-1,p):null,baseAmount:e.amount,interestRule:e}),u=re(i,{paidLabel:`\u2713 ${e.type==="income"?"Recebido":"Pago"}${i.payStr?` (${fmt.date(i.payStr)})`:""}`,cardBadge:e.type==="expense"&&State.planningCards?.has(e.account_id)&&ne(e.date,e.account_id,"compra"),pendingLabel:e.type==="income"?"A receber":"Falta pagar"}),l=!t&&isWeekendOrHoliday(e.date)?fmt.date(getNextBusinessDay(e.date)):null;return`
    <div class="transaction-item" data-id="${e.id}" data-account-id="${H(e.account_id||"")}" data-account-name="${H((e.account_name||"").toLowerCase())}" data-invoice-id="${H(e.invoice_id||"")}" draggable="${State.currentSort==="manual"?"true":"false"}">
      ${ie({canEdit:a,isPaid:t,type:e.type,cssClass:"avl-toggle",idAttr:`data-id="${e.id}"`})}
      <div class="transaction-category-icon" style="background:${e.category_color?H(e.category_color)+"22":"var(--bg-raised)"}">
        ${H(e.category_icon||(e.type==="income"?"\u{1F4B0}":"\u{1F4CB}"))}
      </div>
      <div class="transaction-info">
        <div class="transaction-desc" style="display:flex;align-items:center;gap:6px">
          ${H(e.description||"Sem descri\xE7\xE3o")}
          ${se(e)}
          ${a?"":le}
        </div>
        <div class="transaction-meta">${H(fmt.date(e.date))}${l&&!State.planningCards?.has(e.account_id)?` <span style="font-size:12px;color:var(--info);font-weight:600" title="Cai em fim de semana ou feriado. D\xE1 para pagar sem juros at\xE9 ${l}">\u{1F4C5} Pague at\xE9 ${l}</span>`:""} \u2022 ${de(e)} ${e.category_name?`\u2022 ${H(e.category_name)}`:""}</div>
      </div>
      ${ue(i,e.type,u)}
      <div class="transaction-actions">
        ${hasPixCode(e)?ce("avl-pix",e.id):""}
        ${a?`
          <button class="btn btn-ghost btn-sm btn-icon avl-edit" data-id="${e.id}" title="Editar">\u270F\uFE0F</button>
          <button class="btn btn-danger btn-sm btn-icon avl-delete" data-id="${e.id}" title="Excluir">\u{1F5D1}</button>
        `:pe}
      </div>
    </div>`}c(Me,"avulsoRowHtml");const ye={emerald:{rgb:"16, 185, 129",ink:"#10b981"},indigo:{rgb:"139, 92, 246",ink:"#c084fc"},amber:{rgb:"245, 158, 11",ink:"#fbbf24"},danger:{rgb:"239, 68, 68",ink:"#f87171"},sky:{rgb:"14, 165, 233",ink:"#38bdf8"}};function ve(e){const{rgb:t,ink:a}=ye[e];return{background:`background: rgba(${t}, 0.12); color: ${a};`,border:`border: 1px solid rgba(${t}, 0.25);`}}c(ve,"choiceToneStyle");function xe(e,t){const a=ve(e);return`<div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 12px; ${a.background} font-size: 20px; margin-bottom: 10px; ${a.border}">${t}</div>`}c(xe,"choiceHeaderIcon");function Be({id:e,tone:t,icon:a,title:o,desc:n}){const s=ve(t);return`
    <div class="choice-option-card card-accent-${t}" id="${e}">
      <div class="choice-icon-wrap" style="${s.background} ${s.border}">${a}</div>
      <div class="choice-body">
        <div class="choice-title"><span${t==="danger"?` style="color: ${ye.danger.ink};"`:""}>${o}</span></div>
        <div class="choice-desc">${n}</div>
      </div>
      <div class="choice-chevron">\u203A</div>
    </div>`}c(Be,"choiceCard");function Y(e,{tone:t,icon:a,question:o,name:n,choices:s,cancelId:p}){Modal.open(e,`
    <div style="padding: 4px 2px;">
      <div style="text-align: center; margin-bottom: 18px;">
        ${xe(t,a)}
        <h3 style="font-size: 15.5px; font-weight: 700; color: var(--text-primary); margin: 0 0 6px 0;">${o}</h3>
        <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 20px; font-size: 12px; color: var(--text-secondary); max-width: 90%;">
          <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600;">\u{1F4CC} ${H(n)}</span>
        </div>
      </div>
      <div class="choice-options-container">${s.map(Be).join("")}</div>
      <div style="margin-top: 16px; text-align: center;">
        <button class="btn btn-secondary" id="${p}" style="min-width: 120px; font-size: 12.5px; border-radius: 8px;">Cancelar</button>
      </div>
    </div>
  `),document.getElementById(p).onclick=Modal.close;for(const{id:i,onPick:u}of s)document.getElementById(i).onclick=u}c(Y,"openChoiceModal");const he=c(()=>fmt.monthYear(State.currentMonth,State.currentYear),"viewedMonthLabel");function Ae(e,t,a,o,n){if(!t){N(e,a,o,n);return}Y("Editar conta de todo m\xEAs",{tone:"emerald",icon:"\u270F\uFE0F",question:"O que voc\xEA quer mudar?",name:t.description||e.name,cancelId:"btn-edit-cancel",choices:[{id:"btn-edit-month",tone:"emerald",icon:"\u{1F4C5}",title:`S\xF3 este m\xEAs (${he()})`,desc:"Muda o valor, a data ou o tipo s\xF3 deste m\xEAs. Os outros continuam iguais.",onPick:c(()=>{Modal.close(),G(t,e,a,o,n)},"onPick")},{id:"btn-edit-all",tone:"indigo",icon:"\u2699\uFE0F",title:"A conta de todos os meses",desc:"Muda o valor, o dia, a conta ou a repeti\xE7\xE3o para os pr\xF3ximos meses.",onPick:c(()=>{Modal.close(),N(e,a,o,n)},"onPick")}]})}c(Ae,"askEditRecurring");function ze(e,t){const a=[{id:"btn-del-all",tone:"danger",icon:"\u{1F6AB}",title:"Parar de repetir esta conta",desc:"Apaga deste m\xEAs em diante. N\xE3o d\xE1 para desfazer.",onPick:c(async()=>{await window.api.recurring.delete(e.id,`${fmt.monthDb(State.currentYear,State.currentMonth)}-01`),D("Pronto! Esta conta n\xE3o se repete mais.")},"onPick")}];t&&a.unshift({id:"btn-del-month",tone:"amber",icon:"\u{1F5D3}\uFE0F",title:`S\xF3 este m\xEAs (${he()})`,desc:"Apaga s\xF3 deste m\xEAs. Nos pr\xF3ximos a conta continua aparecendo.",onPick:c(async()=>{if(e.repeat_months>0){Pe(e,t);return}await window.api.transactions.delete(t.id),D("Exclu\xEDdo deste m\xEAs")},"onPick")}),Y("Excluir conta de todo m\xEAs",{tone:"danger",icon:"\u{1F5D1}\uFE0F",question:"O que voc\xEA quer excluir?",name:e.name,cancelId:"btn-del-cancel",choices:a})}c(ze,"askDeleteRecurring");function Pe(e,t){Y("Esta compra \xE9 parcelada",{tone:"sky",icon:"\u23F3",question:"O que fazer com esta parcela?",name:t.description,cancelId:"btn-postpone-cancel",choices:[{id:"btn-postpone",tone:"emerald",icon:"\u27A1\uFE0F",title:"Deixar para o m\xEAs que vem",desc:"Esta parcela e as pr\xF3ximas andam um m\xEAs. O n\xFAmero de parcelas n\xE3o muda.",onPick:c(async()=>{await window.api.recurring.postponeInstallment({txId:t.id,itemId:e.id}),D("Parcela passada para o m\xEAs que vem!")},"onPick")},{id:"btn-skip",tone:"amber",icon:"\u23ED\uFE0F",title:"Pular esta parcela",desc:"Apaga a parcela deste m\xEAs. As pr\xF3ximas continuam nas mesmas datas.",onPick:c(async()=>{await window.api.transactions.delete(t.id),D("Parcela deste m\xEAs exclu\xEDda")},"onPick")}]})}c(Pe,"askInstallmentTreatment");function D(e){toast(e),Modal.close(),E()}c(D,"finishRecurringChange");function Ne(e,t){const a=e&&e.description?`"${H(e.description)}"`:"este lan\xE7amento",o=e?fmt.currency(e.amount):"";Modal.open("Excluir lan\xE7amento",`
    <div style="padding: 4px 2px;">
      <div style="text-align: center; margin-bottom: 18px;">
        ${xe("danger","\u{1F5D1}\uFE0F")}
        <h3 style="font-size: 15.5px; font-weight: 700; color: var(--text-primary); margin: 0 0 6px 0;">Excluir este lan\xE7amento?</h3>
        <p style="font-size: 13px; color: var(--text-muted); margin: 0 0 12px 0;">
          N\xE3o d\xE1 para desfazer.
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
          <span>\u{1F5D1}\uFE0F</span> Excluir
        </button>
      </div>
    </div>
  `),document.getElementById("btn-cancel-delete-avl").onclick=Modal.close,document.getElementById("btn-confirm-delete-avl").onclick=async()=>{Modal.close();const n=await window.api.transactions.delete(t);n&&n.error?toast(n.error,"error"):(toast("Lan\xE7amento exclu\xEDdo!","success"),E())}}c(Ne,"confirmDeleteAvulso");function Le(e,t,a,o){State.highlightCardId===e||o&&State.highlightInvoiceId===o?(State.highlightCardId=null,State.highlightCardColor=null,State.highlightCardName=null,State.highlightInvoiceId=null,toast("Mostrando todos os lan\xE7amentos de novo")):(State.highlightCardId=e||null,State.highlightCardColor=t||"#3b82f6",State.highlightCardName=a||"Cart\xE3o",State.highlightInvoiceId=o||null),document.querySelectorAll(".invoice-card-item").forEach(n=>{const s=n.dataset.bankColor||"#3b82f6",p=$e(parseInt(n.dataset.cardId),parseInt(n.dataset.invoiceId));n.classList.toggle("invoice-card-selected",p),n.style.background=`${s}${p?"25":"15"}`,n.style.borderColor=p?s:`${s}44`,n.style.boxShadow=p?`0 0 22px ${s}55, inset 0 0 10px ${s}22`:"none"}),we()}c(Le,"toggleInvoiceHighlight");function $e(e,t){return!!(State.highlightCardId&&State.highlightCardId===e||State.highlightInvoiceId&&State.highlightInvoiceId===t)}c($e,"isInvoiceHighlighted");function we(){const e=State.highlightCardId,t=State.highlightInvoiceId,a=State.highlightCardName||"Cart\xE3o",o=State.highlightCardColor||"#3b82f6",n=a.toLowerCase().trim();let s=null,p=0;document.querySelectorAll("#fixed-container .transaction-item, #variable-container .transaction-item").forEach(i=>{i.classList.remove("card-highlight-active","card-highlight-dimmed");for(const b of["border","border-color","border-left","background","box-shadow","transform"])i.style.removeProperty(b);if(i.querySelector(".card-highlight-pill")?.remove(),!e&&!t)return;const u=(i.dataset.accountName||"").toLowerCase().trim();if(!(e&&parseInt(i.dataset.accountId)===e||t&&parseInt(i.dataset.invoiceId)===t||n&&u&&(n.includes(u)||u.includes(n)))){i.classList.add("card-highlight-dimmed");return}p++,s||(s=i),i.classList.add("card-highlight-active"),i.style.setProperty("border",`2px solid ${o}`,"important"),i.style.setProperty("border-left",`8px solid ${o}`,"important"),i.style.setProperty("background",`${o}18`,"important"),i.style.setProperty("box-shadow",`0 4px 20px ${o}48`,"important");const m=i.querySelector(".transaction-desc");if(!m)return;const g=document.createElement("span");g.className="card-highlight-pill",g.style.cssText=`font-size: 12px; font-weight: 800; padding: 2px 8px; border-radius: 12px; background: ${o}; color: #ffffff; margin-left: 6px;`,g.textContent=`\u{1F4B3} Fatura ${a}`,m.appendChild(g)}),!(!e&&!t)&&(s?(s.scrollIntoView({behavior:"smooth",block:"center"}),toast(p===1?`1 compra do cart\xE3o ${a} em destaque`:`${p} compras do cart\xE3o ${a} em destaque`)):toast(`Nenhuma compra deste m\xEAs no cart\xE3o ${a}.`))}c(we,"applyTransactionCardHighlight");function Te(e,t,a){if(!e)return;if(!Array.isArray(t)||t.length===0){e.innerHTML="";return}const o=c(l=>l.reduce((m,g)=>m+(g.amount||0)+(g.penalty_amount||0)-(g.discount_amount||0),0),"sumNet"),n=t.filter(l=>l.is_paid),s=t.filter(l=>!l.is_paid);e.innerHTML=`
    <div class="invoices-section-wrap" style="margin-top: 20px; margin-bottom: 24px;">
      <!-- T\xEDtulo e totais -->
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
        <div style="font-size: 15.5px; font-weight: 800; color: var(--text-primary); display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 20px;">\u{1F4B3}</span> Faturas dos cart\xF5es
          <span style="font-size: 12px; font-weight: 600; color: var(--text-muted); background: var(--bg-surface); padding: 3px 9px; border-radius: 12px; border: 1px solid var(--border);">
            ${t.length} ${t.length===1?"cart\xE3o":"cart\xF5es"} \u2022 ${MONTHS[State.currentMonth-1]||""}/${State.currentYear}
          </span>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 6px; background: var(--bg-surface); border: 1px solid var(--border); padding: 5px 12px; border-radius: 8px; font-size: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.03);">
            <span style="color: var(--text-muted);">Total:</span>
            <strong style="color: var(--text-primary); font-weight: 800;">${fmt.currency(o(t))}</strong>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); padding: 5px 12px; border-radius: 8px; font-size: 12px;">
            <span style="color: #10b981; font-weight: 700;">\u2713 Pago (${n.length}):</span>
            <strong style="color: #10b981; font-weight: 800;">${fmt.currency(o(n))}</strong>
          </div>
          ${s.length>0?`
          <div style="display: flex; align-items: center; gap: 6px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.25); padding: 5px 12px; border-radius: 8px; font-size: 12px;">
            <span style="color: #f59e0b; font-weight: 700;">\u23F3 Falta pagar (${s.length}):</span>
            <strong style="color: #f87171; font-weight: 800;">${fmt.currency(o(s))}</strong>
          </div>`:""}
        </div>
      </div>

      <div class="invoices-list" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 350px), 1fr)); gap: 14px;">
        ${t.map(qe).join("")}
      </div>
    </div>
  `;const p=c(({dataset:l})=>Le(parseInt(l.cardId),l.bankColor,l.cardName,parseInt(l.invoiceId)),"toggleHighlight");e.querySelectorAll(".invoice-card-item").forEach(l=>{l.onclick=m=>{m.target.closest(".pay-invoice-btn, .renegotiate-invoice-btn, .reopen-invoice-btn, .invoice-highlight-btn, .advance-invoice-btn")||p(l)}});const i=c((l,m)=>e.querySelectorAll(l).forEach(g=>{g.onclick=b=>{b.stopPropagation(),m(g)}}),"onButton"),u=c((l,m)=>i(l,g=>{const b=t.find(d=>d.id===parseInt(g.dataset.id));b&&m(b,g)}),"onInvoice");i(".invoice-highlight-btn",l=>p(l.closest(".invoice-card-item"))),u(".advance-invoice-btn",(l,m)=>Q(parseInt(m.dataset.cardId),l)),u(".pay-invoice-btn",l=>J(l,a)),u(".renegotiate-invoice-btn",l=>X(l,a)),u(".reopen-invoice-btn",l=>U(l))}c(Te,"renderInvoicesList");function qe(e){const t=BANKS[e.bank]||BANKS.outro,a=e.amount+(e.penalty_amount||0)-(e.discount_amount||0),o=H(e.user_avatar_color||"#10b981"),n=e.user_name?`<span class="profile-badge" style="background:${o}18;color:${o};border:1px solid ${o}33;padding:2px 7px;border-radius:10px;font-size:12px;font-weight:700">${H(e.user_name)}</span>`:"",s=e.card_account_id||e.card_id||e.account_id,p=$e(s,e.id),i=!e.is_paid&&e.due_date&&e.due_date<fmt.todayUtc();return`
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
            <span class="invoice-ref-tag">${H(fmt.monthName(e.month))} de ${H(e.year)}</span>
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
              <span>\u{1F91D}</span> Parcelada
            </span>
          `:e.is_paid?`
            <span class="invoice-status-pill status-paid" title="${e.payment_account_name?"Conta: "+H(e.payment_account_name):""}">
              <span>\u2713</span> Paga ${e.payment_date?"em "+H(fmt.date(e.payment_date)):""}
            </span>
          `:`
            <span class="invoice-status-pill status-pending ${i?"status-overdue":""}">
              <span>${i?"\u26A0\uFE0F":"\u23F3"}</span> ${i?"Atrasada":"Falta pagar"} \u2022 Vence ${H(fmt.date(e.due_date))}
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
            <button class="btn btn-sm btn-secondary reopen-invoice-btn" data-id="${H(e.id)}" title="A fatura volta a ficar para pagar" style="font-size: 12px; border-radius: 8px; padding: 6px 12px;">
              ${e.is_renegotiated?"\u21A9\uFE0F Desfazer parcelamento":"\u21A9\uFE0F Desfazer pagamento"}
            </button>
          `:`
            <button class="btn btn-sm advance-invoice-btn" data-id="${H(e.id)}" data-card-id="${H(s)}" style="background: rgba(139, 92, 246, 0.1); color: #c084fc; border: 1px solid rgba(139, 92, 246, 0.35); font-weight: 700; border-radius: 8px; padding: 6px 12px;" title="Pagar parcelas dos pr\xF3ximos meses antes, com desconto">
              \u26A1 Adiantar parcelas
            </button>
            <button class="btn btn-sm renegotiate-invoice-btn" data-id="${H(e.id)}" style="background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.35); font-weight: 700; border-radius: 8px; padding: 6px 12px;">
              \u{1F91D} Parcelar
            </button>
            <button class="btn btn-sm btn-primary pay-invoice-btn" data-id="${H(e.id)}" style="background:${t.color};border-color:${t.color}; color:#fff; font-weight: 700; border-radius: 8px; padding: 6px 14px; box-shadow: 0 2px 8px ${t.color}44;">
              \u{1F4B3} Pagar fatura
            </button>
          `}
        </div>
      </div>
    </div>
  `}c(qe,"invoiceCardHtml");function Ie(e){return optionsHtml(e.filter(t=>t.type!=="credit"),null,t=>`${H(t.name)} (tem ${fmt.currency(t.balance)})`)}c(Ie,"payerAccountOptions");function R(){E(),renderDashboard(),renderAccounts()}c(R,"refreshAfterInvoiceChange");function J(e,t){const a=BANKS[e.bank]||BANKS.outro;Modal.open(`Pagar fatura de ${fmt.monthName(e.month).toLowerCase()}: ${e.card_name}`,`
    <div style="padding: 16px;">
      <div style="padding:12px;border-radius:var(--radius-sm);background:${a.color}15;border:1px solid ${a.color}44;margin-bottom:16px;text-align:center">
        <div style="font-size:12px;color:var(--text-muted)">Valor da fatura</div>
        <div style="font-size:22px;font-weight:900;color:var(--text-primary);margin-top:2px">${fmt.currency(e.amount)}</div>
        <div style="font-size:12px;color:var(--text-muted);margin-top:2px">De ${H(e.user_name)} \u2022 Vence em ${H(fmt.date(e.due_date))}</div>
      </div>

      <div class="form-group" style="margin-bottom: 14px;">
        <label>De qual conta saiu o dinheiro?</label>
        <select id="pay-inv-account" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--bg-raised);color:var(--text-primary)">
          ${Ie(t)}
        </select>
      </div>

      <div class="form-group" style="margin-bottom: 14px;">
        <label>Que dia voc\xEA pagou?</label>
        <input type="date" id="pay-inv-date" value="${fmt.todayUtc()}" style="width: 100%; padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-raised); color: var(--text-primary); text-align: center; font-weight: 600;">
      </div>

      ${moreOptionsHtml(`
        <div class="form-row">
          <div class="form-group">
            <label>Pagou juros ou multa? Quanto? (R$)</label>
            <input type="number" step="0.01" min="0" id="pay-inv-penalty" placeholder="0,00">
          </div>
          <div class="form-group">
            <label>Teve desconto? Quanto? (R$)</label>
            <input type="number" step="0.01" min="0" id="pay-inv-discount" placeholder="0,00">
          </div>
        </div>`)}

      <p style="font-size:12px;color:var(--text-muted);margin-bottom:16px;text-align:center">
        O app s\xF3 anota: o pagamento \xE9 feito no seu banco. O valor sai da conta escolhida e as compras desta fatura ficam marcadas como pagas.
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="pay-inv-cancel">Cancelar</button>
        <button class="btn btn-primary" id="pay-inv-confirm" style="background: ${a.color}; border-color: ${a.color}; font-weight: 600;">
          J\xE1 paguei a fatura
        </button>
      </div>
    </div>
  `),document.getElementById("pay-inv-cancel").onclick=Modal.close,document.getElementById("pay-inv-confirm").onclick=async()=>{const o=parseInt(document.getElementById("pay-inv-account").value),n=document.getElementById("pay-inv-date").value,s=parseFloat(document.getElementById("pay-inv-penalty").value)||0,p=parseFloat(document.getElementById("pay-inv-discount").value)||0;if(!o){toast("Escolha de qual conta saiu o dinheiro","error");return}if(!n){toast("Informe a data de pagamento","error");return}try{const i=await window.api.invoices.pay({invoiceId:e.id,paymentAccountId:o,paymentDate:n,penaltyAmount:s,discountAmount:p,userId:State.user.id});if(i&&i.error){toast(i.error,"error");return}toast(`Fatura do ${e.card_name} paga! O limite do cart\xE3o voltou.`),Modal.close(),R()}catch(i){console.error(i),toast("N\xE3o deu para pagar a fatura: "+i.message,"error")}}}c(J,"openPayInvoiceModal");function U(e){const t=e.is_renegotiated===1;Modal.open(t?"Desfazer o parcelamento da fatura":"Desfazer o pagamento da fatura",`
    <div style="padding: 16px;">
      <p style="font-size:14px;color:var(--text-primary);margin-bottom:14px;line-height:1.5">
        A fatura do cart\xE3o <strong>${H(e.card_name)}</strong> de <strong>${H(fmt.monthYear(e.month,e.year))}</strong> vai voltar a ficar para pagar. Quer continuar?
      </p>

      <div style="background:var(--bg-raised);border:1px solid var(--border);border-radius:var(--radius-sm);padding:14px;font-size:13px;color:var(--text-secondary);line-height:1.6;margin-bottom:20px">
        ${t?`
          <div style="color:#f59e0b;font-weight:700;margin-bottom:6px">O que vai acontecer:</div>
          \u2022 O parcelamento desta fatura \xE9 cancelado.<br>
          \u2022 As compras da fatura voltam a ficar <strong>para pagar</strong>.<br>
          \u2022 O app <strong>soma de novo</strong> as compras para achar o valor da fatura.<br>
          \u2022 Se voc\xEA pagou uma entrada, o dinheiro volta para a conta.<br>
          \u2022 As parcelas que ainda n\xE3o foram pagas s\xE3o apagadas.
        `:`
          <div style="color:var(--accent-light);font-weight:700;margin-bottom:6px">O que vai acontecer:</div>
          \u2022 O pagamento de <strong>${fmt.currency(e.amount)}</strong> \xE9 cancelado.<br>
          \u2022 O dinheiro volta para a conta que pagou.<br>
          \u2022 A fatura e as compras voltam a ficar <strong>para pagar</strong>.
        `}
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
        <button type="button" class="btn btn-danger" id="btn-confirm-reopen-invoice" style="background:#ef4444;border-color:#ef4444;color:#fff;font-weight:700;padding:8px 16px;border-radius:8px">
          Sim, desfazer
        </button>
      </div>
    </div>
  `);const a=document.getElementById("btn-confirm-reopen-invoice");a.onclick=async()=>{const o=c(n=>{a.disabled=!1,a.innerHTML="Sim, desfazer",toast(n,"error")},"showError");a.disabled=!0,a.innerHTML="Desfazendo\u2026";try{const n=await window.api.invoices.reopen({invoiceId:e.id,userId:State.user?.id||e.user_id||1});n&&n.success?(Modal.close(),toast("Pronto! A fatura voltou a ficar para pagar."),R()):o(n?.error||"N\xE3o deu para desfazer")}catch(n){o("N\xE3o deu para desfazer: "+n.message)}}}c(U,"confirmReopenInvoice");function X(e,t){const a=e.amount,o=e.month===12?fmt.monthDb(e.year+1,1):fmt.monthDb(e.year,e.month+1);Modal.open(`\u{1F91D} Parcelar a fatura: ${e.card_name}`,`
    <div style="padding: 16px;">
      <!-- Resumo da fatura -->
      <div style="padding:14px;border-radius:var(--radius-sm);background:#f59e0b15;border:1px solid #f59e0b44;border-left:5px solid #f59e0b;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <div style="font-size:12px;color:var(--text-muted)">Fatura de ${H(fmt.monthYear(e.month,e.year))}</div>
            <div style="font-size:22px;font-weight:900;color:#ef4444;margin-top:2px">${fmt.currency(a)}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px">De ${H(e.user_name)}</div>
          </div>
          <span style="font-size:32px">\u{1F91D}</span>
        </div>
      </div>

      <div class="form-group">
        <label>Vai pagar uma parte agora? (entrada, R$)</label>
        <input type="number" step="0.01" min="0" max="${H(a)}" id="reneg-down-payment" placeholder="0,00" value="0">
      </div>
      <div class="form-group" id="group-down-account" style="display: none;">
        <label>De qual conta sai a entrada</label>
        <select id="reneg-down-account">${Ie(t)}</select>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>Em quantas vezes</label>
          <select id="reneg-count">
            ${[2,3,4,5,6,7,8,9,10,11,12,15,18,24,36].map(m=>`<option value="${m}" ${m===6?"selected":""}>${m} vezes</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label>Valor de cada parcela (R$)</label>
          <input type="number" step="0.01" min="0" id="reneg-installment-amount" placeholder="0,00" style="font-weight:800">
        </div>
      </div>
      <p class="more-options-hint">Copie do banco o valor da parcela. O app come\xE7a sugerindo a conta sem juros.</p>
      <div class="form-group">
        <label>M\xEAs da 1\xAA parcela</label>
        <input type="month" id="reneg-first-month" value="${o}">
      </div>

      <div id="reneg-simulation-box" aria-live="polite" style="padding:14px;border-radius:var(--radius-sm);background:var(--bg-raised);border:1px solid var(--border);margin-bottom:14px;font-size:14px;line-height:1.6"></div>

      ${moreOptionsHtml(`
        <div class="form-row">
          <div class="form-group">
            <label>Dia em que pagou a entrada</label>
            <input type="date" id="reneg-down-date" value="${fmt.todayUtc()}">
          </div>
          <div class="form-group">
            <label>Juros por m\xEAs (%)</label>
            <input type="number" step="0.01" min="0" id="reneg-interest-rate" placeholder="0,00" value="0">
          </div>
        </div>
        <div class="form-group">
          <label>Anota\xE7\xE3o</label>
          <input type="text" id="reneg-notes" placeholder="Ex: combinado pelo app do banco">
        </div>`)}

      <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:16px;text-align:center">
        Esta fatura fica resolvida e as parcelas entram nas pr\xF3ximas faturas do cart\xE3o.
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="reneg-cancel">Cancelar</button>
        <button class="btn" id="reneg-confirm" style="background: #f59e0b; border-color: #f59e0b; color: #000; font-weight: 700; padding: 10px 20px; border-radius: 8px">
          Salvar acordo
        </button>
      </div>
    </div>
  `);const n=document.getElementById("reneg-down-payment"),s=document.getElementById("reneg-count"),p=document.getElementById("reneg-installment-amount"),i=document.getElementById("reneg-interest-rate"),u=c(()=>{const m=parseFloat(n.value)||0,g=(parseFloat(p.value)||0)*(parseInt(s.value,10)||6),b=m+g,d=b-a;document.getElementById("reneg-simulation-box").innerHTML=g<=0?"Digite o valor da parcela para ver quanto vai pagar no total.":`Voc\xEA paga ${m>0?`<b>${fmt.currency(m)}</b> de entrada e mais `:""}<b>${s.value} vezes de ${fmt.currency(parseFloat(p.value))}</b>.<br>
         No total s\xE3o <b>${fmt.currency(b)}</b>${d>=.1?`, <b style="color:var(--danger)">${fmt.currency(d)} a mais</b> que a fatura.`:d<=-.1?`, ${fmt.currency(-d)} a menos que a fatura.`:", o mesmo valor da fatura."}`},"updateSummary"),l=c(()=>{const m=parseFloat(n.value)||0,g=parseInt(s.value,10)||6,b=Math.max(0,a-m),d=(parseFloat(i.value)||0)/100,y=Math.pow(1+d,g),h=d>0?b*(d*y)/(y-1):b/g;document.getElementById("group-down-account").style.display=m>0?"block":"none",p.value=h>0?h.toFixed(2):"",u()},"recalcInstallment");n.oninput=l,s.onchange=l,i.oninput=l,p.oninput=u,l(),document.getElementById("reneg-cancel").onclick=Modal.close,document.getElementById("reneg-confirm").onclick=async()=>{const m=parseFloat(n.value)||0,g=document.getElementById("reneg-down-date").value,b=m>0?parseInt(document.getElementById("reneg-down-account").value,10):null,d=parseInt(s.value,10),y=parseFloat(p.value)||0,h=document.getElementById("reneg-first-month").value,r=(document.getElementById("reneg-notes").value||"").trim();if(m>0&&!b){toast("Escolha de qual conta sai a entrada","error");return}if(!d||d<2){toast("Escolha em quantas vezes (2 ou mais)","error");return}if(y<=0){toast("Informe o valor de cada parcela","error");return}if(!h){toast("Informe o m\xEAs da 1\xAA parcela","error");return}try{const f=await window.api.invoices.renegotiate({invoiceId:e.id,downPayment:m,downPaymentAccountId:b,downPaymentDate:g,installmentsCount:d,installmentAmount:y,firstInstallmentMonth:h,notes:r,userId:State.user.id});if(f&&f.error){toast(f.error,"error");return}toast(`Pronto! Fatura do ${e.card_name} parcelada em ${d} vezes.`),Modal.close(),R()}catch(f){console.error(f),toast("N\xE3o deu para parcelar: "+f.message,"error")}}}c(X,"openRenegotiateInvoiceModal");async function Q(e,t){try{const a=await window.api.invoices.getAdvanceable(e);if(!a||a.length===0){toast("Este cart\xE3o n\xE3o tem parcelas dos pr\xF3ximos meses para adiantar.","info");return}const o=t?.card_name||"Cart\xE3o de Cr\xE9dito",n=t?.month||State.currentMonth,s=t?.year||State.currentYear,p="font-size: 12px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; display: block;",i="font-size: 13px; width: 100%; padding: 8px 12px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); color: var(--text-primary);";Modal.open(`\u26A1 Adiantar parcelas: ${o}`,`
      <div style="padding: 16px;">
        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.5;">
          Pague antes as parcelas dos pr\xF3ximos meses, na fatura de <strong>${H(fmt.monthYear(n,s))}</strong>. O banco costuma dar desconto e o limite do cart\xE3o volta.
        </p>

        <div class="form-group" style="margin-bottom: 14px;">
          <label style="${p}">
            Qual compra?
          </label>
          <select id="adv-item-select" class="form-control" style="${i}">
            ${a.map(r=>`
              <option value="${H(r.id)}" data-amount="${H(r.amount)}" data-remaining="${H(r.remaining_installments)}" data-name="${H(r.name)}">
                ${H(r.name)}: faltam ${H(r.remaining_installments)} de ${fmt.currency(r.amount)}
              </option>
            `).join("")}
          </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
          <div class="form-group">
            <label style="${p}">
              Quantas parcelas?
            </label>
            <input type="number" id="adv-count-input" class="form-control" min="1" max="${H(a[0].remaining_installments)}" value="1" style="${i}">
          </div>

          <div class="form-group">
            <label style="${p}">
              Desconto que o banco deu (R$)
            </label>
            <input type="number" step="0.01" min="0" id="adv-discount" class="form-control" placeholder="0,00" style="${i}">
          </div>
        </div>

        <!-- Simula\xE7\xE3o do desconto -->
        <div id="adv-summary-card" style="padding: 14px 18px; border-radius: 8px; background: rgba(139, 92, 246, 0.08); border: 1px solid rgba(139, 92, 246, 0.25); margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: var(--text-secondary);">
            <span>Sem desconto:</span>
            <strong id="adv-nominal-val" style="color: var(--text-primary);">R$ 0,00</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #10b981;">
            <span>Desconto:</span>
            <strong id="adv-discount-val">- R$ 0,00</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 800; border-top: 1px solid rgba(139, 92, 246, 0.2); padding-top: 8px; color: #c084fc;">
            <span>Vai para a fatura:</span>
            <strong id="adv-final-val">R$ 0,00</strong>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
          <button type="button" class="btn btn-primary" id="btn-confirm-advance" style="background: linear-gradient(135deg, #8b5cf6, #6d28d9); border-color: #8b5cf6; color: #fff; font-weight: 700; padding: 8px 20px; border-radius: 8px;">
            Confirmar
          </button>
        </div>
      </div>
    `);const u=document.getElementById("adv-item-select"),l=document.getElementById("adv-count-input"),m=document.getElementById("adv-discount"),g=document.getElementById("btn-confirm-advance"),b=c((r,f,x)=>{let v=0;for(let $=1;$<=f;$++)v+=r/Math.pow(1+x,$);return v},"presentValue"),d=c((r,f,x)=>{const v=r*f-x;if(x<=0)return 0;let $=0,w=1;for(;b(r,f,w)>v;)w*=2;for(let I=0;I<60;I++){const _=($+w)/2;b(r,f,_)>v?$=_:w=_}return w},"monthlyRateFor");let y=0;const h=c(()=>{const r=u.options[u.selectedIndex];if(!r)return;const f=parseFloat(r.dataset.amount)||0,x=parseInt(r.dataset.remaining,10)||1;l.max=x;let v=parseInt(l.value,10)||1;v>x&&(v=x,l.value=x),v<1&&(v=1,l.value=1);const $=v*f,w=Math.max(0,parseFloat(m.value)||0),I=w<$;g.disabled=!I,I&&(y=d(f,v,w)),document.getElementById("adv-nominal-val").textContent=fmt.currency($),document.getElementById("adv-discount-val").textContent=I?`- ${fmt.currency(w)}`:"maior que as parcelas",document.getElementById("adv-final-val").textContent=I?fmt.currency($-w):"\u2014"},"updateSimulation");u.onchange=()=>{l.value="1",h()},l.oninput=h,m.oninput=h,h(),g.onclick=async()=>{g.disabled=!0,g.innerHTML="Salvando\u2026";const r=await window.api.invoices.advance({cardAccountId:e,recurringItemId:parseInt(u.value,10),countToAdvance:parseInt(l.value,10)||1,discountRateMonthly:y*100,currentMonth:n,currentYear:s,userId:State.user.id});r&&r.success?(Modal.close(),toast("Pronto! As parcelas foram para esta fatura."),R()):(toast(r?.error||"N\xE3o deu para adiantar as parcelas","error"),g.disabled=!1,g.innerHTML="Confirmar")}}catch(a){toast(`N\xE3o deu para abrir as parcelas: ${a.message}`,"error")}}c(Q,"openAdvanceInstallmentsModal");function j({tx:e,item:t,accounts:a=[],categories:o=[],type:n="expense",onUpdate:s=null}){const p=!!e?.is_paid,i=n==="income",u=e?.description||t?.name||"Lan\xE7amento",l=(e||t)?.amount||0,m=e?.penalty_amount||0,g=e?.discount_amount||0,b=l+(p?m-g:0),d=e?e.date:t?`${fmt.monthDb(State.currentYear,State.currentMonth)}-${String(t.due_day||1).padStart(2,"0")}`:null,y=a.find(k=>k.id===(e?.account_id||t?.account_id))||{},h=y.type==="credit"||t?.account_type==="credit",r=o.find(k=>k.id===(e?.category_id||t?.category_id))||{},f=r.name||e?.category_name||t?.category_name||"Sem tipo",x=r.icon||e?.category_icon||t?.icon||(i?"\u{1F4B0}":"\u{1F4CB}"),v=H(r.color||t?.color||"#94a3b8"),$=e?.user_name||y.user_name||t?.user_name||State.user.name,w=e?.user_avatar_color||y.user_avatar_color||"#10b981",I=e?.notes||t?.notes||"",_=e?.pix_code||t?.pix_code||(I.includes("000201")?I:null),M=fmt.todayUtc(),B=!p&&d&&d<M,z=d&&isWeekendOrHoliday(d)?getNextBusinessDay(d):null;let P="Uma vez s\xF3";t&&(P=t.repeat_months>0?`Em ${t.repeat_months} vezes`:"Todo m\xEAs");const A=State.user.profile_type===1||State.permissions?.can_edit_all||e?.user_id===State.user.id||t?.user_id===State.user.id?"":"disabled",K=c((k,T)=>`<span class="badge ${k}" style="font-size: 12px; padding: 4px 10px; display: inline-flex; align-items: center; gap: 4px;">${T}</span>`,"statusBadge");let W=K("badge-yellow",i?"\u23F3 A receber":"\u23F3 Falta pagar");p?W=K("badge-green",`\u2713 ${i?"Recebido":"Pago"}${e.payment_date?" em "+H(fmt.date(e.payment_date)):""}`):B&&(W=K("badge-danger","\u26A0\uFE0F Atrasado"));const F=c((k,T)=>`
    <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px;">
      <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-bottom: 4px;">${k}</div>
      ${T}
    </div>`,"infoTile"),Z=c(k=>`<div style="font-size: 13px; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 6px;">${k}</div>`,"inlineValue");Modal.open(i?"Detalhes da entrada":"Detalhes do gasto",`
    <div style="padding: 2px;">
      <!-- Cabe\xE7alho: nome, situa\xE7\xE3o e valor -->
      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 18px; margin-bottom: 16px; position: relative; overflow: hidden;">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 14px;">
          <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: ${v}22; border: 1px solid ${v}44; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0;">
              ${H(x)}
            </div>
            <div style="min-width: 0;">
              <h3 style="font-size: 16px; font-weight: 800; color: var(--text-primary); margin: 0 0 4px 0; line-height: 1.3; word-break: break-word;">
                ${t?.is_priority?'<span title="Importante" style="margin-right: 4px;">\u2B50</span>':""}${H(u)}
              </h3>
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span class="badge ${i?"badge-green":"badge-red"}" style="font-size: 12px;">
                  ${i?"Entrada":"Gasto"}
                </span>
                <span class="badge" style="font-size: 12px; background: rgba(255,255,255,0.06); color: var(--text-secondary); border: 1px solid var(--border);">
                  ${P}
                </span>
                ${W}
              </div>
            </div>
          </div>
        </div>

        <div style="padding-top: 12px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 10px;">
          <div>
            <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 2px;">
              ${p?i?"Voc\xEA recebeu":"Voc\xEA pagou":"Valor"}
            </div>
            <div style="font-size: 26px; font-weight: 900; color: ${i?"var(--accent-light)":"#f87171"}; letter-spacing: -0.02em;">
              ${i?"+":"-"}${fmt.currency(b)}
            </div>
          </div>
          ${(m>0||g>0)&&p?`
            <div style="text-align: right; font-size: 12px; color: var(--text-muted); background: rgba(255,255,255,0.02); padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border);">
              <div>Valor da conta: <strong>${fmt.currency(l)}</strong></div>
              ${m>0?`<div style="color: #f87171;">Juros e multa: +${fmt.currency(m)}</div>`:""}
              ${g>0?`<div style="color: var(--accent-light);">Desconto: -${fmt.currency(g)}</div>`:""}
            </div>
          `:""}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px;">
        ${F(i?"\u{1F4C5} Data":"\u{1F4C5} Vence em",`
          <div style="font-size: 13px; font-weight: 700; color: var(--text-primary);">${d?H(fmt.date(d)):"\u2014"}</div>
          ${z&&!p?`
            <div style="font-size: 12px; color: #60a5fa; font-weight: 600; margin-top: 2px;">
              Pode pagar at\xE9 ${fmt.date(z)}, porque o dia ${Number(d.slice(8,10))} \xE9 fim de semana ou feriado
            </div>
          `:""}
          ${e?.competence_date?`
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
              \xC9 de ${H(O(e.competence_date))}
            </div>
          `:""}
        `)}
        ${F("\u{1F4B3} Conta ou cart\xE3o",`
          ${Z(`${h?"\u{1F4B3}":"\u{1F3E6}"} ${H(y.name||"N\xE3o informada")}`)}
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
            ${[y.bank&&(BANKS[y.bank]?.name||y.bank),ACCOUNT_TYPES[h?"credit":y.type]].filter(Boolean).map(H).join(" \u2022 ")}
          </div>
        `)}
        ${F(i?"\u{1F4C1} Tipo de entrada":"\u{1F4C1} Tipo de gasto",Z(`<span>${H(x)}</span> ${H(f)}`))}
        ${F("\u{1F464} De quem \xE9",Z(`
          <span style="width: 8px; height: 8px; border-radius: 50%; background: ${H(w)}; display: inline-block;"></span>
          ${H($)}
        `))}
      </div>

      ${I?`
        <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px; margin-bottom: 16px;">
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-bottom: 4px;">\u{1F4DD} Anota\xE7\xE3o</div>
          <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.5; word-break: break-word;">${H(I)}</div>
        </div>
      `:""}

      ${_?`
        <div style="background: rgba(6,182,212,0.08); border: 1px solid rgba(6,182,212,0.3); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px;">
          <div style="min-width: 0; flex: 1;">
            <div style="font-size: 12px; font-weight: 700; color: #38bdf8; display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
              <span>\u26A1</span> C\xF3digo PIX
            </div>
            <div style="font-size: 12px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: monospace;">
              ${H(_)}
            </div>
          </div>
          <button class="btn btn-sm" id="tdm-btn-copy-pix" style="background: rgba(6,182,212,0.2); color: #38bdf8; border-color: rgba(6,182,212,0.5); font-size: 12px; font-weight: 700; flex-shrink: 0; padding: 4px 10px; border-radius: 6px;">
            \u{1F4CB} Copiar
          </button>
        </div>
      `:""}

      ${t&&!A?`<button type="button" class="btn btn-secondary btn-sm" id="tdm-btn-priority" style="margin-bottom: 14px;">${t.is_priority?"\u2605 Tirar dos importantes":"\u2606 Marcar como importante"}</button>`:""}
      <div style="display: flex; gap: 10px; align-items: center; padding-top: 14px; border-top: 1px solid var(--border); flex-wrap: wrap;">
        <button type="button" class="btn btn-secondary" id="tdm-btn-delete" style="border-color: rgba(239,68,68,0.4); color: #f87171; font-weight: 700; display: flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${A}>
          <span>\u{1F5D1}\uFE0F</span> Excluir
        </button>
        <button type="button" class="btn btn-secondary" id="tdm-btn-edit" style="border-color: rgba(139,92,246,0.4); color: #c084fc; font-weight: 700; display: flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${A}>
          <span>\u270F\uFE0F</span> Editar
        </button>
        ${p?`
          <button type="button" class="btn btn-secondary" id="tdm-btn-pay" style="flex: 1 0 auto; min-width: 150px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 16px; border-radius: 8px; background: rgba(255,255,255,0.06);" ${A}>
            <span>\u21A9\uFE0F</span> ${i?"Marcar como n\xE3o recebido":"Desfazer pagamento"}
          </button>
        `:`
          <button type="button" class="btn btn-primary" id="tdm-btn-pay" style="flex: 1 0 auto; min-width: 150px; background: #10b981; border-color: #10b981; color: #fff; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${A}>
            <span>\u2705</span> ${i?"J\xE1 recebi":"Marcar como pago"}
          </button>
        `}
      </div>
    </div>
  `),_&&(document.getElementById("tdm-btn-copy-pix").onclick=()=>{navigator.clipboard.writeText(_),toast("C\xF3digo PIX copiado! Cole no app do seu banco.","success")});const ee=c(k=>{Modal.close();const T=t?`.rec-${k}[data-id="${t.id}"]`:`.avl-${k}[data-id="${e.id}"]`;document.querySelector(T)?.click()},"clickRowButton");document.getElementById("tdm-btn-priority")?.addEventListener("click",()=>ee("priority")),document.getElementById("tdm-btn-delete").onclick=()=>ee("delete"),document.getElementById("tdm-btn-edit").onclick=()=>ee("edit"),document.getElementById("tdm-btn-pay").onclick=async()=>{Modal.close(),p?(await window.api.transactions.togglePaid(e.id),toast("Desfeito!"),s?.()):openPaymentDateModal((e||t).id,d,()=>s?.())}}c(j,"openTransactionDetailsModal");function _e(e,t){const a=document.getElementById(`${e}-scanned-info`);a&&(a.style.display="block",document.getElementById(`${e}-scanned-text`).innerHTML=`\u2705 <strong>Preenchemos para voc\xEA:</strong> ${t.map(H).join(" \u2022 ")}`)}c(_e,"showScannedFields");async function N(e,t,a,o){if(typeof e=="string"&&(o=e,e=null),o||(o="expense"),!Array.isArray(t)||t.length===0)try{const r=await window.api.accounts.getAll(State.user?.id||1);t=Array.isArray(r)?r:[]}catch{t=[]}if(!Array.isArray(a)||a.length===0)if(Array.isArray(State.categories)&&State.categories.length>0)a=State.categories;else try{const r=await window.api.categories.getAll(State.user?.id||1);a=Array.isArray(r)?r:[]}catch{a=[]}const n=!!e;if(n&&!canEditOwned(e)){toast("Voc\xEA s\xF3 pode ver este lan\xE7amento","error");return}const s=a.filter(r=>r.type===o||r.type==="both"),p=Array.from({length:31},(r,f)=>f+1),i=fmt.monthDb(State.currentYear,State.currentMonth),u=n&&e.created_at?e.created_at.slice(0,7):i;let l=u;if(n&&e.competence_offset!==void 0&&e.competence_offset!==null){const[r,f]=u.split("-").map(Number);let x=f+e.competence_offset;const v=r+Math.floor((x-1)/12);x=((x-1)%12+12)%12+1,l=fmt.monthDb(v,x)}let m=e?.icon||(o==="income"?"\u{1F4B0}":"\u{1F4CB}"),g=e?.color||"#10b981";Modal.open(`${n?"Editar":"Nova"} ${o==="income"?"renda":"conta"} de todo m\xEAs`,`
    <div style="margin-bottom: 14px;">
      <button type="button" class="btn btn-outline" id="rec-scan-qr" style="width: 100%; border-color: rgba(16, 185, 129, 0.4); background: rgba(16, 185, 129, 0.08); color: var(--accent-light); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 8px; font-size: 13px;">
        <span>\u{1F4F7}</span> Ler cupom, boleto ou PIX
      </button>
    </div>
    <div id="rec-scanned-info" style="display:none; margin-bottom:12px; padding:8px 12px; border-radius:6px; background:rgba(6,182,212,0.1); border:1px solid rgba(6,182,212,0.3); font-size:12px; color:#38bdf8; animation:fadeIn 0.25s ease;">
      <div id="rec-scanned-text">\u26A1 Leitura feita!</div>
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
        <label>${o==="income"?"Tipo de entrada":"Tipo de gasto"}</label>
        <select id="rec-category">
          <option value="">Sem tipo</option>
          ${optionsHtml(s,e?.category_id,r=>`${H(r.icon)} ${H(r.name)}`)}
        </select>
      </div>
      <div class="form-group">
        <label>${o==="income"?"Entra em":"Paga com"}</label>
        <select id="rec-account">
          <option value="">Escolha\u2026</option>
          ${optionsHtml(t,e?.account_id,r=>`${H(r.name)} (${H(ACCOUNT_TYPES[r.type])})`)}
        </select>
      </div>
    </div>
    ${n?"":`
    <div class="form-group">
      <label><input type="checkbox" id="rec-paid"> ${o==="income"?"\u{1F4B0} J\xE1 foi recebida este m\xEAs":"\u{1F4B8} J\xE1 foi paga este m\xEAs"}</label>
    </div>
    `}
    ${moreOptionsHtml(`
      <div class="form-row">
        <div class="form-group">
          <label>Come\xE7a em</label>
          <input type="month" id="rec-start-month" value="${H(u)}">
        </div>
        <div class="form-group">
          <label>\xC9 de qual m\xEAs?</label>
          <input type="month" id="rec-competence-month" value="${H(l)}" title="Exemplo: a luz de mar\xE7o que vence em abril se refere a mar\xE7o">
        </div>
      </div>
      <div class="form-group">
        <label>Por quantos meses? (deixe vazio se n\xE3o tem fim)</label>
        <input type="number" id="rec-repeat-months" min="0" placeholder="Sem fim" value="${H(e?.repeat_months||"")}">
      </div>
      <div class="form-group" id="row-start-installment" style="display: ${e?.repeat_months>0?"block":"none"};">
        <label>A primeira que vai aparecer \xE9 qual parcela?</label>
        <input type="number" id="rec-start-installment" min="1" placeholder="Se j\xE1 pagou 4, coloque 5" value="${H(e?.start_installment||1)}">
      </div>
      <div class="form-group">
        <label><input type="checkbox" id="rec-priority" ${e?.is_priority?"checked":""}> \u2B50 Conta importante (aparece com estrela)</label>
      </div>
      ${lateFeesFieldsHtml("rec",e)}
      <div class="form-group">
        <label>Anota\xE7\xE3o</label>
        <input type="text" id="rec-notes" placeholder="O que quiser lembrar" value="${H(e?.notes||"")}">
      </div>
      <div class="form-group">
        <label>Desenho</label>
        <div class="icon-picker" id="rec-icon-picker">
          ${(o==="income"?ICONS_INCOME:ICONS_EXPENSE).map(r=>`<button type="button" class="icon-btn ${m===r?"selected":""}" data-icon="${r}">${r}</button>`).join("")}
        </div>
      </div>
      <div class="form-group">
        <label>Cor</label>
        <div class="color-picker" id="rec-color-picker">${colorSwatchesHtml(g)}</div>
      </div>`,n&&!!(e.repeat_months||e.interest_rate||e.penalty_fixed_rate||e.competence_offset))}
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="rec-cancel">Cancelar</button>
      <button class="btn btn-primary" id="rec-save">Salvar</button>
    </div>
  `),document.getElementById("rec-scan-qr").onclick=()=>{openNFCeScannerModal(r=>{if(!r)return;const f=[],x=c((I,_,M)=>{const B=document.getElementById(I);B&&(B.value=_,f.push(M))},"fill"),v=document.getElementById("rec-name")?.value;r.description&&(!v||v.startsWith("Nova "))&&x("rec-name",r.description,`Nome: "${r.description}"`),r.amount>0&&x("rec-amount",r.amount,`Valor: ${fmt.currency(r.amount)}`);const $=parseInt((r.dueDate||r.date||"").split("-")[2],10);if($>=1&&$<=31&&x("rec-due-day",$,`Dia: ${$}`),r.competence&&x("rec-competence-month",r.competence,`M\xEAs: ${O(r.competence)}`),r.suggestedCategory){const I=r.suggestedCategory.toLowerCase(),_=s.find(M=>M.name.toLowerCase().includes(I)||I.includes(M.name.toLowerCase()));_&&x("rec-category",_.id,`Tipo: ${_.name}`)}const w=document.getElementById("rec-notes");if(w&&(r.pixCode||r.notes)){const I=r.pixCode?`PIX: ${r.pixCode}`:r.notes;w.value=(w.value?w.value+" | ":"")+I}_e("rec",f),toast("\u2705 Pronto! Confira os campos e salve.","success")})},bindPicker("rec-icon-picker",r=>{m=r}),bindPicker("rec-color-picker",r=>{g=r});const b=document.getElementById("rec-repeat-months");b.oninput=()=>{document.getElementById("row-start-installment").style.display=parseInt(b.value)>0?"block":"none"};const d=document.getElementById("rec-start-month"),y=document.getElementById("rec-competence-month");let h=n&&e.competence_offset!==0&&e.competence_offset!==void 0;y.onchange=()=>{h=!0},d.onchange=()=>{!h&&d.value&&(y.value=d.value)},attachRealtimeDuplicateChecker({amountInput:document.getElementById("rec-amount"),dateInput:{get value(){const r=document.getElementById("rec-start-month")?.value||i,f=String(document.getElementById("rec-due-day")?.value||1).padStart(2,"0");return`${r}-${f}`},addEventListener(r,f){document.getElementById("rec-start-month")?.addEventListener(r,f),document.getElementById("rec-due-day")?.addEventListener(r,f)}},descInput:document.getElementById("rec-name"),accountSelect:document.getElementById("rec-account"),typeGetter:c(()=>o,"typeGetter"),excludeId:e?.id,containerEl:document.getElementById("rec-dup-warning")}),document.getElementById("rec-cancel").onclick=Modal.close,document.getElementById("rec-save").onclick=async()=>{try{const r=document.getElementById("rec-name").value.trim(),f=parseFloat(document.getElementById("rec-amount").value),x=parseInt(document.getElementById("rec-account").value)||null;if(!r){toast("Informe o nome","error");return}if(!f||f<=0){toast("Informe um valor","error");return}if(!x){toast("Escolha a conta","error");return}const v=document.getElementById("rec-start-month").value,$=document.getElementById("rec-competence-month")?.value||v,w=v?`${v}-01 00:00:00`:null;let I=0;if(v&&$){const[z,P]=v.split("-").map(Number),[L,A]=$.split("-").map(Number);I=(L-z)*12+(A-P)}let _=document.getElementById("rec-notes").value;if($&&$!==v&&!_.includes("Ref.:")){const[z,P]=$.split("-"),L=`${MONTHS[parseInt(P,10)-1]}/${z}`;_=_?`${_} | Ref.: ${L}`:`Ref.: ${L}`}const M={user_id:State.user.id,name:r,type:o,amount:f,category_id:parseInt(document.getElementById("rec-category").value)||null,account_id:x,due_day:parseInt(document.getElementById("rec-due-day").value),is_priority:document.getElementById("rec-priority").checked?1:0,icon:m,color:g,notes:_,repeat_months:parseInt(document.getElementById("rec-repeat-months").value)||0,start_installment:parseInt(document.getElementById("rec-start-installment").value)||1,competence_offset:I,interest_rate:parseFloat(document.getElementById("rec-interest-rate")?.value)||0,interest_type:document.getElementById("rec-interest-type")?.value||"daily",penalty_fixed_rate:parseFloat(document.getElementById("rec-penalty-fixed-rate")?.value)||0,created_at:w},B=n?await window.api.recurring.update({...M,id:e.id}):await window.api.recurring.create({...M,is_paid:document.getElementById("rec-paid").checked?1:0});if(B&&B.error){toast(B.error,"error");return}toast(n?"Salvo!":"Salvo! J\xE1 aparece neste m\xEAs."),Modal.close(),E()}catch(r){console.error(r),toast("N\xE3o deu para salvar: "+r.message,"error")}}}c(N,"openRecurringModal");function O(e){if(!e)return"";const[t,a]=e.split("-");return a===void 0?e:`${MONTHS[parseInt(a,10)-1]?.slice(0,3)}/${t}`}c(O,"fmtCompetence");function G(e,t,a,o,n){const s=e.date?e.date.split(" ")[0]:fmt.todayUtc(),p=e.amount||t.amount,i=e.description||t.name,u=e.account_id||t.account_id||a[0]?.id||"",l=e.category_id||t.category_id||"",m=e.competence_date?e.competence_date.slice(0,7):fmt.monthDb(State.currentYear,State.currentMonth);let g=e.pix_code||t&&t.pix_code||null,b=e.notes||t&&t.notes||"";Modal.open(`Editar s\xF3 ${fmt.monthYear(State.currentMonth,State.currentYear)}`,`
    <div style="margin-bottom: 14px;">
      <button type="button" class="btn btn-outline" id="mod-tx-scan-qr" style="width: 100%; border-color: rgba(16, 185, 129, 0.4); background: rgba(16, 185, 129, 0.08); color: var(--accent-light); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 8px; font-size: 13px;">
        <span>\u{1F4F7}</span> Ler cupom, boleto ou PIX
      </button>
    </div>
    <div id="mod-tx-scanned-info" style="display: ${g?"block":"none"}; margin-bottom: 12px; padding: 8px 12px; border-radius: 6px; background: rgba(6, 182, 212, 0.1); border: 1px solid rgba(6, 182, 212, 0.3); font-size: 12px; color: #38bdf8; animation: fadeIn 0.25s ease;">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;">
        <span id="mod-tx-scanned-text">${g?"\u26A1 Esta conta tem c\xF3digo PIX":"\u26A1 Leitura feita!"}</span>
        ${g?'<span class="badge badge-cyan" style="font-size: 12px; padding: 2px 6px;">PIX guardado</span>':""}
      </div>
    </div>
    <div id="mod-tx-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor deste m\xEAs (R$)</label>
        <input type="number" id="mod-tx-amount" step="0.01" min="0" placeholder="0,00" value="${H(p)}">
      </div>
      <div class="form-group">
        <label>Vence em</label>
        <input type="date" id="mod-tx-date" value="${H(s)}">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Nome</label>
        <input type="text" id="mod-tx-desc" placeholder="Ex: Conta de luz" value="${H(i)}">
      </div>
      <div class="form-group">
        <label>\xC9 de qual m\xEAs?</label>
        <input type="month" id="mod-tx-competence" value="${H(m)}" title="Exemplo: a luz de mar\xE7o que vence em abril se refere a mar\xE7o">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>${n==="income"?"Entra em":"Paga com"}</label>
        <select id="mod-tx-account">
          <option value="">Escolha\u2026</option>
          ${optionsHtml(a,u)}
        </select>
      </div>
      <div class="form-group">
        <label>${n==="income"?"Tipo de entrada":"Tipo de gasto"}</label>
        <select id="mod-tx-category">
          <option value="">Sem tipo</option>
          ${optionsHtml(o.filter(d=>d.type===n||d.type==="both"),l,d=>`${H(d.icon)} ${H(d.name)}`)}
        </select>
      </div>
    </div>
    <p style="font-size:12px;color:var(--text-muted);margin-top:8px;margin-bottom:16px;">
      \u{1F512} <em>A mudan\xE7a vale <strong>s\xF3 para este m\xEAs</strong>. Os outros meses continuam iguais.</em>
    </p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="mod-tx-cancel">Cancelar</button>
      <button class="btn btn-primary" id="mod-tx-save">Salvar este m\xEAs</button>
    </div>
  `),document.getElementById("mod-tx-scan-qr").onclick=()=>{openNFCeScannerModal(d=>{if(!d)return;const y=[],h=c((x,v,$)=>{const w=document.getElementById(x);w&&(w.value=v,w.style.borderColor="var(--accent)",y.push($))},"fill");d.amount>0&&h("mod-tx-amount",d.amount,`Valor: ${fmt.currency(d.amount)}`);const r=d.dueDate||d.date;r&&h("mod-tx-date",r,`Vencimento: ${fmt.date(r)}`);const f=d.competence||(r?r.slice(0,7):null);f&&h("mod-tx-competence",f,`M\xEAs: ${O(f)}`),d.pixCode&&(g=d.pixCode,y.push("c\xF3digo PIX")),d.notes&&(b=(b?b+`
`:"")+d.notes),_e("mod-tx",y),toast("\u2705 Pronto! Confira os campos e salve.","success")})},attachRealtimeDuplicateChecker({amountInput:document.getElementById("mod-tx-amount"),dateInput:document.getElementById("mod-tx-date"),descInput:document.getElementById("mod-tx-desc"),accountSelect:document.getElementById("mod-tx-account"),typeGetter:c(()=>n,"typeGetter"),excludeId:e?.id,containerEl:document.getElementById("mod-tx-dup-warning")}),document.getElementById("mod-tx-cancel").onclick=Modal.close,document.getElementById("mod-tx-save").onclick=async()=>{const d=parseFloat(document.getElementById("mod-tx-amount").value),y=document.getElementById("mod-tx-date").value,h=document.getElementById("mod-tx-desc").value.trim(),r=document.getElementById("mod-tx-competence").value,f=parseInt(document.getElementById("mod-tx-account").value),x=parseInt(document.getElementById("mod-tx-category").value)||null;if(!d||isNaN(d)||d<=0){toast("Informe um valor v\xE1lido","error");return}if(!h){toast("Informe o nome","error");return}try{const v=await window.api.transactions.update({id:e.id,user_id:e.user_id,account_id:f,category_id:x,type:e.type,amount:d,description:h,date:y,competence_date:r,is_paid:e.is_paid,notes:b||e.notes,pix_code:g||e.pix_code||null});if(v&&v.error){toast(v.error,"error");return}toast("Salvo!"),Modal.close(),E()}catch(v){console.error(v),toast("N\xE3o deu para salvar: "+v.message,"error")}}}c(G,"openEditMonthTransactionModal"),window.ChunkLoader.registerChunkExports("planning",{renderRecurring:typeof E<"u"?E:void 0,openRecurringModal:typeof N<"u"?N:void 0,openPayInvoiceModal:typeof J<"u"?J:void 0,openEditMonthTransactionModal:typeof G<"u"?G:void 0,confirmReopenInvoice:typeof U<"u"?U:void 0,openRenegotiateInvoiceModal:typeof X<"u"?X:void 0,openTransactionDetailsModal:typeof j<"u"?j:void 0,openAdvanceInstallmentsModal:typeof Q<"u"?Q:void 0})})();})();
