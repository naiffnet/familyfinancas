(()=>{var Re=Object.defineProperty;var c=(E,D)=>Re(E,"name",{value:D,configurable:!0});(function(){"use strict";const E={expense:{tab:"\u{1F4B8} Gastos e contas",fixed:"Contas que se repetem todo m\xEAs",fixedHint:"Aluguel, luz, escola, plano de sa\xFAde\u2026",variable:"Gastos do dia a dia",variableHint:"Mercado, farm\xE1cia, combust\xEDvel\u2026",addFixed:"+ Conta de todo m\xEAs",fixedEmpty:"Nenhuma conta de todo m\xEAs ainda. Cadastre luz, aluguel e outras para nunca esquecer o vencimento.",fixedCta:"+ Conta de todo m\xEAs",variableEmpty:"Nenhum gasto anotado neste m\xEAs.",variableCta:"+ Anotar gasto",total:"Total do m\xEAs",done:"J\xE1 paguei",left:"Falta pagar"},income:{tab:"\u{1F4B0} Dinheiro que entra",fixed:"Rendas que chegam todo m\xEAs",fixedHint:"Sal\xE1rio, aposentadoria, pens\xE3o\u2026",variable:"Outras entradas do m\xEAs",variableHint:"Bicos, vendas, presentes\u2026",addFixed:"+ Renda de todo m\xEAs",fixedEmpty:"Nenhuma renda de todo m\xEAs ainda. Cadastre o sal\xE1rio para o app prever quanto vai entrar.",fixedCta:"+ Renda de todo m\xEAs",variableEmpty:"Nenhuma entrada extra neste m\xEAs.",variableCta:"+ Anotar entrada",total:"Previsto no m\xEAs",done:"J\xE1 recebi",left:"Falta receber"}};function D(e,t,a){return`
    <div class="ps-section-title">
      <span class="ps-section-icon" aria-hidden="true">${e}</span>
      <span>${t}</span>
      <span class="ps-section-hint">${a}</span>
    </div>`}c(D,"planningSectionTitle");function te(e,t,a){return`
    <div class="ps-empty">
      <p>${e}</p>
      <button type="button" class="btn btn-secondary btn-sm" data-ps-cta="${a}">${t}</button>
    </div>`}c(te,"planningEmptyState");function Se(e,t,a,o){if(!e)return;const n=E[t]||E.expense,s=[...a||[],...o||[]].filter(p=>p&&p.type===t&&Number(p.is_avulso)!==2),l=c(p=>p.is_paid===1||p.is_paid===!0,"paid"),i=c(p=>(Number(p.amount)||0)+(l(p)?(Number(p.penalty_amount)||0)-(Number(p.discount_amount)||0):0),"value"),u=s.reduce((p,h)=>p+i(h),0),d=s.filter(l).reduce((p,h)=>p+i(h),0),g=s.filter(p=>!l(p)),f=g.reduce((p,h)=>p+i(h),0),v=u>0?Math.min(100,Math.round(d/u*100)):0;e.innerHTML=`
    <section class="ps-summary ps-summary-${t}" aria-label="Resumo do m\xEAs">
      <div class="ps-sum-item"><span>${n.total}</span><b class="money-num">${fmt.currency(u)}</b></div>
      <div class="ps-sum-item ok"><span>${n.done}</span><b class="money-num">${fmt.currency(d)}</b></div>
      <div class="ps-sum-item ${f>0?"warn":"ok"}"><span>${n.left}${g.length?` (${g.length})`:""}</span><b class="money-num">${fmt.currency(f)}</b></div>
      <div class="ps-sum-bar" role="img" aria-label="${v}% ${t==="income"?"recebido":"pago"}">
        <span style="width:${v}%"></span>
      </div>
      <div class="ps-sum-caption">${u===0?"Nada lan\xE7ado neste m\xEAs ainda.":f===0?t==="income"?"\u2705 Tudo recebido.":"\u2705 Tudo pago. M\xEAs em dia!":`${v}% ${t==="income"?"recebido":"pago"} at\xE9 agora.`}</div>
    </section>`}c(Se,"renderPlanningMonthSummary");function Ee(e){e.querySelectorAll("[data-ps-cta]").forEach(t=>{t.onclick=()=>document.getElementById(t.dataset.psCta)?.click()})}c(Ee,"bindPlanningEmptyCtas");function ae(e){return e.account_type==="credit"||!!State.planningCards?.has(e.account_id)}c(ae,"isCardEntry");function ne(e,t,a){const o=State.planningCards?.get(t),n=o?getCardInvoiceRef(e,o.closing_day,o.due_day):null,s=n&&(n.month!==Number(State.currentMonth)||n.year!==Number(State.currentYear)),l=s?`Na fatura de ${fmt.monthName(n.month).toLowerCase()}`:"Na fatura",i=s?`Esta ${a} entra na fatura que vence em ${fmt.date(n.dueDate)}`:`Esta ${a} \xE9 paga junto com a fatura do cart\xE3o`;return`<span class="transaction-status status-pending" title="${H(i)}">\u{1F4B3} ${H(l)}</span>`}c(ne,"cardInvoiceBadge");function oe(e,{isPaid:t,dueStr:a,dueDate:o,baseAmount:n,interestRule:s}){const l=new Date,i=new Date(l.getFullYear(),l.getMonth(),l.getDate()),u=o?Math.ceil((o.getTime()-i.getTime())/864e5):null,d=e?.payment_date?e.payment_date.split(" ")[0]:null,g=e?.penalty_amount||0,f=e?.discount_amount||0,v=!t&&u!==null&&u<0,p=t&&d&&a;return{isPaid:t,daysLeft:u,payStr:d,penalty:g,discount:f,baseAmount:n,isOverdue:v,isAlert:!t&&u!==null&&u>=0&&u<=(State.settings?.alert_days_before||3),isEarlyPaid:p&&d<a,isLatePaid:p&&d>a,netAmount:n+g-f,projection:v?calculateProjectedInterest(n,a,fmt.todayUtc(),s):null}}c(oe,"entrySituation");function re(e,{paidLabel:t,cardBadge:a,pendingLabel:o}){if(e.isPaid){const n=fmt.date(e.payStr);return e.isEarlyPaid&&e.discount>0?`<span class="transaction-status status-paid-discount" title="Valor da conta: ${fmt.currency(e.baseAmount)}. Desconto: ${fmt.currency(e.discount)}. Voc\xEA pagou: ${fmt.currency(e.netAmount)}">\u{1F3F7}\uFE0F Pago antes, com desconto (${n})</span>`:e.isEarlyPaid?`<span class="transaction-status status-paid-early" title="Pago antes do vencimento">\u2713 Pago antes (${n})</span>`:e.isLatePaid&&e.penalty>0?`<span class="transaction-status status-paid-penalty" title="Valor da conta: ${fmt.currency(e.baseAmount)}. Juros e multa: ${fmt.currency(e.penalty)}. Voc\xEA pagou: ${fmt.currency(e.netAmount)}">\u26A0\uFE0F Pago atrasado, com juros (${n})</span>`:e.isLatePaid?`<span class="transaction-status status-paid-late" title="Pago depois do vencimento">\u26A0\uFE0F Pago atrasado (${n})</span>`:`<span class="transaction-status status-paid">${t}</span>`}if(a)return a;if(e.isOverdue){const n=Math.abs(e.daysLeft),s=e.projection.penaltyAmount>0?`. Juros at\xE9 hoje, mais ou menos: ${fmt.currency(e.projection.penaltyAmount)}`:"";return`<span class="transaction-status" style="background:#7f1d1d;color:#f87171" title="${n} ${n===1?"dia":"dias"} de atraso${s}">\u26A0\uFE0F Atrasado ${n} ${n===1?"dia":"dias"}</span>`}return e.isAlert?`<span class="transaction-status" style="background:var(--warning-dim);color:var(--warning)">\u{1F6A8} ${e.daysLeft===0?"Vence hoje":e.daysLeft===1?"Vence amanh\xE3":`Vence em ${e.daysLeft} dias`}</span>`:`<span class="transaction-status status-pending">\u23F3 ${o}</span>`}c(re,"entryStatusBadge");function ie({canEdit:e,isPaid:t,type:a,cssClass:o,idAttr:n}){return e?`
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
    </div>`}c(ue,"entryAmountColumn");function B(e,t,a){e.querySelectorAll(t).forEach(o=>{o.onclick=n=>(n.stopPropagation(),a(parseInt(o.dataset.id||o.dataset.txId)))})}c(B,"onEntryButton");async function me(e,t){e?.is_paid?(await window.api.transactions.togglePaid(t),toast("Marcado como n\xE3o pago"),k()):openPaymentDateModal(t,e?e.date:null,()=>k())}c(me,"toggleEntryPaid");async function ke(e,t,a){const o={userId:State.user.id,month:State.currentMonth,year:State.currentYear};e.innerHTML='<div class="bs-loading">Montando calend\xE1rio\u2026</div>';const n=await window.api.reports.getCashflow(o).catch(()=>[]),s=(Array.isArray(n)?n:[]).filter(m=>m.is_avulso!==2&&m.type!=="transfer"),l=State.currentYear,i=State.currentMonth,u=new Date(l,i-1,1).getDay(),d=new Date(l,i,0).getDate(),g=fmt.dateDb(new Date),f=new Map;let v=0;for(const m of s){const I=String(m.date||"").slice(0,10),$=parseInt(I.slice(8,10),10);if(!$||$<1||$>d)continue;f.has($)||f.set($,{income:0,expense:0,pending:0,list:[]});const x=f.get($),S=(Number(m.amount)||0)+(Number(m.penalty_amount)||0)-(Number(m.discount_amount)||0);m.type==="income"?x.income+=S:m.type==="expense"&&(x.expense+=S),m.is_paid===0&&x.pending++,x.list.push(m)}for(const m of f.values())m.expense>v&&(v=m.expense);const p=["Dom","Seg","Ter","Qua","Qui","Sex","S\xE1b"],h=[];for(let m=0;m<u;m++)h.push('<div class="cf-cal-cell is-empty" aria-hidden="true"></div>');const _=c(m=>String(m).padStart(2,"0"),"pad2");let r=null;for(let m=1;m<=d;m++){const $=`${l}-${_(i)}-${_(m)}`===g;$&&(r=m);const x=f.get(m),S=x&&v>0&&x.expense>0?x.expense/v>=.65?"heat-high":x.expense/v>=.25?"heat-mid":"heat-low":"";h.push(`
      <button type="button" class="cf-cal-cell ${$?"is-today":""} ${x?"has-tx":""} ${S}" data-day="${m}">
        <span class="cf-cal-day">${m}${x&&x.pending>0?'<i class="cf-cal-dot" title="Tem conta pendente"></i>':""}</span>
        ${x?`
          <div class="cf-cal-vals">
            ${x.income>0?`<span class="cf-cal-in">+${fmt.currency(x.income)}</span>`:""}
            ${x.expense>0?`<span class="cf-cal-out">-${fmt.currency(x.expense)}</span>`:""}
          </div>`:""}
      </button>`)}e.innerHTML=`
    <div class="cf-cal-wrap">
      <div class="cf-cal-legend">
        <span><i class="cf-leg-dot in"></i> Entradas</span>
        <span><i class="cf-leg-dot out"></i> Sa\xEDdas</span>
        <span><i class="cf-leg-dot pend"></i> Conta pendente</span>
        <span class="cf-cal-hint">Clique em um dia para ver os detalhes</span>
      </div>
      <div class="cf-cal-grid">
        ${p.map(m=>`<div class="cf-cal-head">${m}</div>`).join("")}
        ${h.join("")}
      </div>
      <div class="cf-cal-detail" id="cf-cal-detail"></div>
    </div>`;const b=e.querySelector("#cf-cal-detail"),w=c(m=>{e.querySelectorAll(".cf-cal-cell.is-selected").forEach(S=>S.classList.remove("is-selected"));const I=e.querySelector(`.cf-cal-cell[data-day="${m}"]`);I&&I.classList.add("is-selected");const $=f.get(m),x=`${_(m)}/${_(i)}/${l}`;if(!$||$.list.length===0){b.innerHTML=`<div class="cf-cal-empty-day">Nenhum lan\xE7amento no dia <strong>${H(x)}</strong>.</div>`;return}b.innerHTML=`
      <div class="cf-cal-detail-head">
        <strong>Dia ${H(x)}</strong>
        <span>${$.list.length} ${$.list.length===1?"lan\xE7amento":"lan\xE7amentos"}</span>
      </div>
      <ul class="cf-cal-day-list">
        ${$.list.map(S=>{const M=(Number(S.amount)||0)+(Number(S.penalty_amount)||0)-(Number(S.discount_amount)||0);return`
            <li class="cf-cal-day-row">
              <div class="cf-cal-day-main">
                <span class="cf-cal-day-desc">${H(S.category_icon||(S.type==="income"?"\u{1F4B0}":"\u{1F4B8}"))} ${H(S.description||"Lan\xE7amento")}</span>
                <small>${H(S.account_name||"Conta")} \xB7 ${S.is_paid?"\u2705 Pago":"\u23F3 Pendente"}</small>
              </div>
              <strong class="money-num ${S.type==="income"?"cf-cal-in":"cf-cal-out"}">
                ${S.type==="income"?"+":"-"}${fmt.currency(M)}
              </strong>
            </li>`}).join("")}
      </ul>`},"showDay");e.querySelectorAll(".cf-cal-cell[data-day]").forEach(m=>{m.onclick=()=>w(Number(m.dataset.day))});const y=[...f.keys()].sort((m,I)=>m-I)[0];r?w(r):y?w(y):b.innerHTML='<div class="cf-cal-empty-day">Sem lan\xE7amentos neste m\xEAs.</div>'}c(ke,"renderPlanningCalendarTab");async function k(){const e=document.getElementById("page-recurring"),[t,a]=await Promise.all([window.api.accounts.getAll(State.user.id),window.api.categories.getAll(State.user.id)]);State.planningCards=new Map((t||[]).filter(s=>s.type==="credit").map(s=>[s.id,s])),(!State.currentRecurringTab||State.currentRecurringTab==="avulso")&&(State.currentRecurringTab="expense");const o=State.currentRecurringTab;e.innerHTML=`
    <div class="page-header">
      <div><h2 class="page-title">Contas & Gastos</h2><p class="page-subtitle">Tudo o que sai e entra no m\xEAs. Marque \u2713 quando pagar ou receber.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-secondary" id="btn-scan-nfce-planning" title="Ler o QR Code do cupom fiscal"><span>\u{1F4F7}</span> Ler cupom</button>
        <button class="btn btn-secondary" id="btn-new-recurring" title="Uma conta ou renda que se repete">${(E[o]||E.expense).addFixed}</button>
        <button class="btn btn-primary" id="btn-new-avulso">+ Anotar</button>
      </div>
    </div>
    <div class="report-tabs" id="rec-tabs">
      <button class="report-tab ${o==="expense"?"active":""}" data-tab="expense">${E.expense.tab}</button>
      <button class="report-tab ${o==="income"?"active":""}" data-tab="income">${E.income.tab}</button>
      <button class="report-tab ${o==="calendar"?"active":""}" data-tab="calendar">\u{1F4C5} Calend\xE1rio</button>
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
  `,document.getElementById("rec-period-wrap-main").appendChild(buildPeriodSelector(()=>k())),document.getElementById("rec-sort-select").onchange=s=>{State.currentSort=s.target.value,V(State.currentRecurringTab,t,a)},document.getElementById("btn-scan-nfce-planning").onclick=()=>openNFCeScannerModal(),document.getElementById("btn-new-avulso").onclick=()=>openAvulsoModal(t,a,null,State.currentRecurringTab==="income"?"income":"expense"),document.getElementById("btn-new-recurring").onclick=()=>N(null,t,a,State.currentRecurringTab==="income"?"income":"expense");const n=document.querySelectorAll("#rec-tabs .report-tab");n.forEach(s=>{s.onclick=()=>{n.forEach(l=>l.classList.remove("active")),s.classList.add("active"),State.currentRecurringTab=s.dataset.tab,document.getElementById("btn-new-recurring").textContent=(E[s.dataset.tab]||E.expense).addFixed,V(State.currentRecurringTab,t,a)}}),await V(o,t,a)}c(k,"renderRecurring");async function V(e,t,a){const o=document.getElementById("rec-content"),n=document.getElementById("rec-controls-wrap"),s=n?.querySelector("#rec-search-input")?.parentElement,l=n?.querySelector("#rec-sort-select")?.parentElement;if(e==="calendar"){s&&(s.style.display="none"),l&&(l.style.display="none"),await ke(o,t,a);return}s&&(s.style.display=""),l&&(l.style.display="");const i=E[e]||E.expense;o.innerHTML=`
    <div id="ps-summary-container"></div>
    ${e==="expense"?'<div id="invoices-container" style="margin-bottom:24px"></div>':""}
    ${D("\u{1F4CC}",i.fixed,i.fixedHint)}
    <div id="fixed-container"></div>
    ${D("\u{1F4DD}",i.variable,i.variableHint)}
    <div id="variable-container"></div>
  `;const u={userId:State.user.id,month:State.currentMonth,year:State.currentYear},[d,g,f,v]=await Promise.all([window.api.recurring.getAll(State.user.id,e,State.currentMonth,State.currentYear),window.api.recurring.getMonthly(u),window.api.transactions.getAll({...u,avulsoOnly:!0}),e==="expense"?window.api.invoices.getMonthly(u).catch(r=>(console.error(r),[])):[]]),p=f.filter(r=>r.type===e);Se(document.getElementById("ps-summary-container"),e,(g||[]).filter(r=>d.some(b=>b.id===r.recurring_item_id)),p);const h=document.getElementById("rec-search-input"),_=c(()=>{const r=(h?.value||"").toLowerCase().trim(),b=d.filter(y=>{const m=g.find(I=>I.recurring_item_id===y.id);return ge(r,m?m.description:y.name,y)}),w=p.filter(y=>ge(r,y.description,y));fe(b,(y,m)=>y.due_day-m.due_day),fe(w,(y,m)=>y.date.localeCompare(m.date)),e==="expense"&&De(document.getElementById("invoices-container"),v,t),Ce(document.getElementById("fixed-container"),b,g,e,t,a),Me(document.getElementById("variable-container"),w,t,a,e),Ee(document.getElementById("rec-content")),ye(document.getElementById("recurring-list"),window.api.recurring),ye(document.getElementById("avulso-list"),window.api.transactions),e==="expense"&&State.highlightCardId&&we()},"renderLists");h&&(h.oninput=_),_()}c(V,"loadPlanningTab");function ge(e,t,a){return!e||[t,String(a.amount),fmt.currency(a.amount),a.account_name,a.category_name].some(o=>(o||"").toLowerCase().includes(e))}c(ge,"matchesEntrySearch");function fe(e,t){const o={newest:c((n,s)=>t(s,n),"newest"),oldest:t,highest:c((n,s)=>s.amount-n.amount,"highest"),lowest:c((n,s)=>n.amount-s.amount,"lowest")}[State.currentSort];o&&e.sort(o)}c(fe,"sortEntries");function ye(e,t){e&&(e.querySelectorAll(".transaction-item").forEach(a=>{a.addEventListener("dragstart",o=>{o.dataTransfer.effectAllowed="move",a.classList.add("dragging")}),a.addEventListener("dragend",async()=>{a.classList.remove("dragging");const o=[...e.querySelectorAll(".transaction-item")].map((n,s)=>({id:parseInt(n.dataset.id),position:s}));try{await t.updatePositions(State.user.id,o)}catch(n){console.error("Erro ao salvar nova ordena\xE7\xE3o:",n),toast("N\xE3o deu para salvar a ordem","error")}})}),e.addEventListener("dragover",a=>{a.preventDefault();const o=e.querySelector(".dragging");if(!o)return;const s=[...e.querySelectorAll(".transaction-item:not(.dragging)")].find(l=>{const i=l.getBoundingClientRect();return a.clientY<=i.top+i.height/2});e.insertBefore(o,s)}))}c(ye,"setupDragAndDrop");function Ce(e,t,a,o,n,s){if(t.length===0){const u=E[o]||E.expense;e.innerHTML=te(u.fixedEmpty,u.fixedCta,"btn-new-recurring");return}e.innerHTML=`
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <span style="font-size:12px;color:var(--text-muted);margin-left:auto">${t.length} ${t.length===1?"conta":"contas"}</span>
    </div>
    <div class="recurring-list" id="recurring-list"></div>`;const l=document.getElementById("recurring-list"),i=c(u=>({item:t.find(d=>d.id===u),tx:a.find(d=>d.recurring_item_id===u)}),"findPair");l.innerHTML=t.map(u=>He(u,i(u.id).tx,o)).join(""),B(l,".rec-pix",u=>{const d=a.find(g=>g.id==u||g.recurring_item_id==u);d&&openPixPaymentModal(d,()=>k())}),B(l,".rec-toggle-paid",u=>me(a.find(d=>d.id==u),u)),B(l,".rec-priority",async u=>{await window.api.recurring.togglePriority(u),k()}),B(l,".rec-edit",u=>{const{item:d,tx:g}=i(u);Pe(d,g,n,s,o)}),B(l,".rec-delete",u=>{const{item:d,tx:g}=i(u);ze(d,g)}),l.querySelectorAll(".recurring-item").forEach(u=>{u.onclick=d=>{if(d.target.closest(".transaction-check-btn, .rec-pix, .rec-priority, .rec-edit, .rec-delete"))return;const{item:g,tx:f}=i(parseInt(u.dataset.id));j({tx:f,item:g,accounts:n,categories:s,type:o,onUpdate:c(()=>k(),"onUpdate")})}})}c(Ce,"renderRecurringList");function He(e,t,a){const o=!!t?.is_paid,n=canEditEntry(e),s=new Date(State.currentYear,State.currentMonth,0).getDate(),l=new Date(State.currentYear,State.currentMonth-1,Math.min(e.due_day,s)),i=t?t.date.split(" ")[0]:`${fmt.monthDb(State.currentYear,State.currentMonth)}-${String(e.due_day).padStart(2,"0")}`,u=oe(t,{isPaid:o,dueStr:i,dueDate:l,baseAmount:t?t.amount:e.amount,interestRule:{interest_rate:t?.interest_rate!==void 0?t.interest_rate:e.interest_rate,interest_type:t?.interest_type||e.interest_type,penalty_fixed_rate:t?.penalty_fixed_rate!==void 0?t.penalty_fixed_rate:e.penalty_fixed_rate}}),d=re(u,{paidLabel:a==="income"?"\u2713 Recebido":"\u2713 Pago",cardBadge:ae(e)&&ne(i,e.account_id,"parcela"),pendingLabel:`Dia ${H(e.due_day)}`});return`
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
      ${ue(u,a,d)}
      <div class="transaction-actions">
        ${hasPixCode(t)||hasPixCode(e)?ce("rec-pix",t?t.id:e.id):""}
        ${n?`
          <button class="btn btn-ghost btn-sm btn-icon rec-priority" data-id="${e.id}" title="${e.is_priority?"Tirar dos importantes":"Marcar como importante"}">${e.is_priority?"\u2605":"\u2606"}</button>
          <button class="btn btn-ghost btn-sm btn-icon rec-edit" data-id="${e.id}" title="Editar">\u270F\uFE0F</button>
          <button class="btn btn-danger btn-sm btn-icon rec-delete" data-id="${e.id}" title="Excluir">\u{1F5D1}</button>
        `:pe}
      </div>
    </div>`}c(He,"recurringRowHtml");function Me(e,t,a,o,n){e.innerHTML=`
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px">
      <span style="font-size:12px;color:var(--text-muted);margin-left:auto">${t.length} ${t.length===1?"lan\xE7amento":"lan\xE7amentos"}</span>
    </div>
    <div class="transactions-list" id="avulso-list"></div>`;const s=document.getElementById("avulso-list");if(t.length===0){const i=E[n]||E.expense;s.innerHTML=te(i.variableEmpty,i.variableCta,"btn-new-avulso");return}s.innerHTML=t.map(Be).join("");const l=c(i=>t.find(u=>u.id==i),"findTx");B(s,".avl-pix",i=>{const u=l(i);u&&openPixPaymentModal(u,()=>k())}),B(s,".avl-toggle",i=>me(l(i),i)),B(s,".avl-edit",i=>openAvulsoModal(a,o,l(i))),B(s,".avl-delete",i=>Le(l(i),i)),s.querySelectorAll(".transaction-item").forEach(i=>{i.onclick=u=>{if(u.target.closest(".transaction-check-btn, .avl-pix, .avl-edit, .avl-delete"))return;const d=l(parseInt(i.dataset.id));d&&j({tx:d,item:null,accounts:a,categories:o,type:d.type,onUpdate:c(()=>k(),"onUpdate")})}})}c(Me,"renderAvulsosList");function Be(e){const t=e.is_paid===1,a=canEditEntry(e),o=e.date?e.date.split(" ")[0]:null,[n,s,l]=(o||"").split("-").map(Number),i=oe(e,{isPaid:t,dueStr:o,dueDate:o?new Date(n,s-1,l):null,baseAmount:e.amount,interestRule:e}),u=re(i,{paidLabel:`\u2713 ${e.type==="income"?"Recebido":"Pago"}${i.payStr?` (${fmt.date(i.payStr)})`:""}`,cardBadge:e.type==="expense"&&State.planningCards?.has(e.account_id)&&ne(e.date,e.account_id,"compra"),pendingLabel:e.type==="income"?"A receber":"Falta pagar"}),d=!t&&isWeekendOrHoliday(e.date)?fmt.date(getNextBusinessDay(e.date)):null;return`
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
        <div class="transaction-meta">${H(fmt.date(e.date))}${d&&!State.planningCards?.has(e.account_id)?` <span style="font-size:12px;color:var(--info);font-weight:600" title="Cai em fim de semana ou feriado. D\xE1 para pagar sem juros at\xE9 ${d}">\u{1F4C5} Pague at\xE9 ${d}</span>`:""} \u2022 ${de(e)} ${e.category_name?`\u2022 ${H(e.category_name)}`:""}</div>
      </div>
      ${ue(i,e.type,u)}
      <div class="transaction-actions">
        ${hasPixCode(e)?ce("avl-pix",e.id):""}
        ${a?`
          <button class="btn btn-ghost btn-sm btn-icon avl-edit" data-id="${e.id}" title="Editar">\u270F\uFE0F</button>
          <button class="btn btn-danger btn-sm btn-icon avl-delete" data-id="${e.id}" title="Excluir">\u{1F5D1}</button>
        `:pe}
      </div>
    </div>`}c(Be,"avulsoRowHtml");const be={emerald:{rgb:"16, 185, 129",ink:"#10b981"},indigo:{rgb:"139, 92, 246",ink:"#c084fc"},amber:{rgb:"245, 158, 11",ink:"#fbbf24"},danger:{rgb:"239, 68, 68",ink:"#f87171"},sky:{rgb:"14, 165, 233",ink:"#38bdf8"}};function ve(e){const{rgb:t,ink:a}=be[e];return{background:`background: rgba(${t}, 0.12); color: ${a};`,border:`border: 1px solid rgba(${t}, 0.25);`}}c(ve,"choiceToneStyle");function xe(e,t){const a=ve(e);return`<div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 12px; ${a.background} font-size: 20px; margin-bottom: 10px; ${a.border}">${t}</div>`}c(xe,"choiceHeaderIcon");function Ae({id:e,tone:t,icon:a,title:o,desc:n}){const s=ve(t);return`
    <div class="choice-option-card card-accent-${t}" id="${e}">
      <div class="choice-icon-wrap" style="${s.background} ${s.border}">${a}</div>
      <div class="choice-body">
        <div class="choice-title"><span${t==="danger"?` style="color: ${be.danger.ink};"`:""}>${o}</span></div>
        <div class="choice-desc">${n}</div>
      </div>
      <div class="choice-chevron">\u203A</div>
    </div>`}c(Ae,"choiceCard");function Y(e,{tone:t,icon:a,question:o,name:n,choices:s,cancelId:l}){Modal.open(e,`
    <div style="padding: 4px 2px;">
      <div style="text-align: center; margin-bottom: 18px;">
        ${xe(t,a)}
        <h3 style="font-size: 15.5px; font-weight: 700; color: var(--text-primary); margin: 0 0 6px 0;">${o}</h3>
        <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 20px; font-size: 12px; color: var(--text-secondary); max-width: 90%;">
          <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600;">\u{1F4CC} ${H(n)}</span>
        </div>
      </div>
      <div class="choice-options-container">${s.map(Ae).join("")}</div>
      <div style="margin-top: 16px; text-align: center;">
        <button class="btn btn-secondary" id="${l}" style="min-width: 120px; font-size: 12.5px; border-radius: 8px;">Cancelar</button>
      </div>
    </div>
  `),document.getElementById(l).onclick=Modal.close;for(const{id:i,onPick:u}of s)document.getElementById(i).onclick=u}c(Y,"openChoiceModal");const he=c(()=>fmt.monthYear(State.currentMonth,State.currentYear),"viewedMonthLabel");function Pe(e,t,a,o,n){if(!t){N(e,a,o,n);return}Y("Editar conta de todo m\xEAs",{tone:"emerald",icon:"\u270F\uFE0F",question:"O que voc\xEA quer mudar?",name:t.description||e.name,cancelId:"btn-edit-cancel",choices:[{id:"btn-edit-month",tone:"emerald",icon:"\u{1F4C5}",title:`S\xF3 este m\xEAs (${he()})`,desc:"Muda o valor, a data ou o tipo s\xF3 deste m\xEAs. Os outros continuam iguais.",onPick:c(()=>{Modal.close(),G(t,e,a,o,n)},"onPick")},{id:"btn-edit-all",tone:"indigo",icon:"\u2699\uFE0F",title:"A conta de todos os meses",desc:"Muda o valor, o dia, a conta ou a repeti\xE7\xE3o para os pr\xF3ximos meses.",onPick:c(()=>{Modal.close(),N(e,a,o,n)},"onPick")}]})}c(Pe,"askEditRecurring");function ze(e,t){const a=[{id:"btn-del-all",tone:"danger",icon:"\u{1F6AB}",title:"Parar de repetir esta conta",desc:"Apaga deste m\xEAs em diante. N\xE3o d\xE1 para desfazer.",onPick:c(async()=>{await window.api.recurring.delete(e.id,`${fmt.monthDb(State.currentYear,State.currentMonth)}-01`),q("Pronto! Esta conta n\xE3o se repete mais.")},"onPick")}];t&&a.unshift({id:"btn-del-month",tone:"amber",icon:"\u{1F5D3}\uFE0F",title:`S\xF3 este m\xEAs (${he()})`,desc:"Apaga s\xF3 deste m\xEAs. Nos pr\xF3ximos a conta continua aparecendo.",onPick:c(async()=>{if(e.repeat_months>0){Ne(e,t);return}await window.api.transactions.delete(t.id),q("Exclu\xEDdo deste m\xEAs")},"onPick")}),Y("Excluir conta de todo m\xEAs",{tone:"danger",icon:"\u{1F5D1}\uFE0F",question:"O que voc\xEA quer excluir?",name:e.name,cancelId:"btn-del-cancel",choices:a})}c(ze,"askDeleteRecurring");function Ne(e,t){Y("Esta compra \xE9 parcelada",{tone:"sky",icon:"\u23F3",question:"O que fazer com esta parcela?",name:t.description,cancelId:"btn-postpone-cancel",choices:[{id:"btn-postpone",tone:"emerald",icon:"\u27A1\uFE0F",title:"Deixar para o m\xEAs que vem",desc:"Esta parcela e as pr\xF3ximas andam um m\xEAs. O n\xFAmero de parcelas n\xE3o muda.",onPick:c(async()=>{await window.api.recurring.postponeInstallment({txId:t.id,itemId:e.id}),q("Parcela passada para o m\xEAs que vem!")},"onPick")},{id:"btn-skip",tone:"amber",icon:"\u23ED\uFE0F",title:"Pular esta parcela",desc:"Apaga a parcela deste m\xEAs. As pr\xF3ximas continuam nas mesmas datas.",onPick:c(async()=>{await window.api.transactions.delete(t.id),q("Parcela deste m\xEAs exclu\xEDda")},"onPick")}]})}c(Ne,"askInstallmentTreatment");function q(e){toast(e),Modal.close(),k()}c(q,"finishRecurringChange");function Le(e,t){const a=e&&e.description?`"${H(e.description)}"`:"este lan\xE7amento",o=e?fmt.currency(e.amount):"";Modal.open("Excluir lan\xE7amento",`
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
  `),document.getElementById("btn-cancel-delete-avl").onclick=Modal.close,document.getElementById("btn-confirm-delete-avl").onclick=async()=>{Modal.close();const n=await window.api.transactions.delete(t);n&&n.error?toast(n.error,"error"):(toast("Lan\xE7amento exclu\xEDdo!","success"),k())}}c(Le,"confirmDeleteAvulso");function Te(e,t,a,o){State.highlightCardId===e||o&&State.highlightInvoiceId===o?(State.highlightCardId=null,State.highlightCardColor=null,State.highlightCardName=null,State.highlightInvoiceId=null,toast("Mostrando todos os lan\xE7amentos de novo")):(State.highlightCardId=e||null,State.highlightCardColor=t||"#3b82f6",State.highlightCardName=a||"Cart\xE3o",State.highlightInvoiceId=o||null),document.querySelectorAll(".invoice-card-item").forEach(n=>{const s=n.dataset.bankColor||"#3b82f6",l=$e(parseInt(n.dataset.cardId),parseInt(n.dataset.invoiceId));n.classList.toggle("invoice-card-selected",l),n.style.background=`${s}${l?"25":"15"}`,n.style.borderColor=l?s:`${s}44`,n.style.boxShadow=l?`0 0 22px ${s}55, inset 0 0 10px ${s}22`:"none"}),we()}c(Te,"toggleInvoiceHighlight");function $e(e,t){return!!(State.highlightCardId&&State.highlightCardId===e||State.highlightInvoiceId&&State.highlightInvoiceId===t)}c($e,"isInvoiceHighlighted");function we(){const e=State.highlightCardId,t=State.highlightInvoiceId,a=State.highlightCardName||"Cart\xE3o",o=State.highlightCardColor||"#3b82f6",n=a.toLowerCase().trim();let s=null,l=0;document.querySelectorAll("#fixed-container .transaction-item, #variable-container .transaction-item").forEach(i=>{i.classList.remove("card-highlight-active","card-highlight-dimmed");for(const v of["border","border-color","border-left","background","box-shadow","transform"])i.style.removeProperty(v);if(i.querySelector(".card-highlight-pill")?.remove(),!e&&!t)return;const u=(i.dataset.accountName||"").toLowerCase().trim();if(!(e&&parseInt(i.dataset.accountId)===e||t&&parseInt(i.dataset.invoiceId)===t||n&&u&&(n.includes(u)||u.includes(n)))){i.classList.add("card-highlight-dimmed");return}l++,s||(s=i),i.classList.add("card-highlight-active"),i.style.setProperty("border",`2px solid ${o}`,"important"),i.style.setProperty("border-left",`8px solid ${o}`,"important"),i.style.setProperty("background",`${o}18`,"important"),i.style.setProperty("box-shadow",`0 4px 20px ${o}48`,"important");const g=i.querySelector(".transaction-desc");if(!g)return;const f=document.createElement("span");f.className="card-highlight-pill",f.style.cssText=`font-size: 12px; font-weight: 800; padding: 2px 8px; border-radius: 12px; background: ${o}; color: #ffffff; margin-left: 6px;`,f.textContent=`\u{1F4B3} Fatura ${a}`,g.appendChild(f)}),!(!e&&!t)&&(s?(s.scrollIntoView({behavior:"smooth",block:"center"}),toast(l===1?`1 compra do cart\xE3o ${a} em destaque`:`${l} compras do cart\xE3o ${a} em destaque`)):toast(`Nenhuma compra deste m\xEAs no cart\xE3o ${a}.`))}c(we,"applyTransactionCardHighlight");function De(e,t,a){if(!e)return;if(!Array.isArray(t)||t.length===0){e.innerHTML="";return}const o=c(d=>d.reduce((g,f)=>g+(f.amount||0)+(f.penalty_amount||0)-(f.discount_amount||0),0),"sumNet"),n=t.filter(d=>d.is_paid),s=t.filter(d=>!d.is_paid);e.innerHTML=`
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
  `;const l=c(({dataset:d})=>Te(parseInt(d.cardId),d.bankColor,d.cardName,parseInt(d.invoiceId)),"toggleHighlight");e.querySelectorAll(".invoice-card-item").forEach(d=>{d.onclick=g=>{g.target.closest(".pay-invoice-btn, .renegotiate-invoice-btn, .reopen-invoice-btn, .invoice-highlight-btn, .advance-invoice-btn")||l(d)}});const i=c((d,g)=>e.querySelectorAll(d).forEach(f=>{f.onclick=v=>{v.stopPropagation(),g(f)}}),"onButton"),u=c((d,g)=>i(d,f=>{const v=t.find(p=>p.id===parseInt(f.dataset.id));v&&g(v,f)}),"onInvoice");i(".invoice-highlight-btn",d=>l(d.closest(".invoice-card-item"))),u(".advance-invoice-btn",(d,g)=>Q(parseInt(g.dataset.cardId),d)),u(".pay-invoice-btn",d=>J(d,a)),u(".renegotiate-invoice-btn",d=>X(d,a)),u(".reopen-invoice-btn",d=>U(d))}c(De,"renderInvoicesList");function qe(e){const t=BANKS[e.bank]||BANKS.outro,a=e.amount+(e.penalty_amount||0)-(e.discount_amount||0),o=H(e.user_avatar_color||"#10b981"),n=e.user_name?`<span class="profile-badge" style="background:${o}18;color:${o};border:1px solid ${o}33;padding:2px 7px;border-radius:10px;font-size:12px;font-weight:700">${H(e.user_name)}</span>`:"",s=e.card_account_id||e.card_id||e.account_id,l=$e(s,e.id),i=!e.is_paid&&e.due_date&&e.due_date<fmt.todayUtc();return`
    <div class="invoice-card-item ${l?"invoice-card-selected":""}"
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
        <button type="button" class="btn invoice-highlight-btn ${l?"btn-highlight-active":""}">
          ${l?"\u2728 Compras destacadas":"\u{1F50D} Ver compras desta fatura"}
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
  `}c(qe,"invoiceCardHtml");function Ie(e){return optionsHtml(e.filter(t=>t.type!=="credit"),null,t=>`${H(t.name)} (tem ${fmt.currency(t.balance)})`)}c(Ie,"payerAccountOptions");function R(){k(),renderDashboard(),renderAccounts()}c(R,"refreshAfterInvoiceChange");function J(e,t){const a=BANKS[e.bank]||BANKS.outro;Modal.open(`Pagar fatura de ${fmt.monthName(e.month).toLowerCase()}: ${e.card_name}`,`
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
  `),document.getElementById("pay-inv-cancel").onclick=Modal.close,document.getElementById("pay-inv-confirm").onclick=async()=>{const o=parseInt(document.getElementById("pay-inv-account").value),n=document.getElementById("pay-inv-date").value,s=parseFloat(document.getElementById("pay-inv-penalty").value)||0,l=parseFloat(document.getElementById("pay-inv-discount").value)||0;if(!o){toast("Escolha de qual conta saiu o dinheiro","error");return}if(!n){toast("Informe a data de pagamento","error");return}try{const i=await window.api.invoices.pay({invoiceId:e.id,paymentAccountId:o,paymentDate:n,penaltyAmount:s,discountAmount:l,userId:State.user.id});if(i&&i.error){toast(i.error,"error");return}toast(`Fatura do ${e.card_name} paga! O limite do cart\xE3o voltou.`),Modal.close(),R()}catch(i){console.error(i),toast("N\xE3o deu para pagar a fatura: "+i.message,"error")}}}c(J,"openPayInvoiceModal");function U(e){const t=e.is_renegotiated===1;Modal.open(t?"Desfazer o parcelamento da fatura":"Desfazer o pagamento da fatura",`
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
            ${[2,3,4,5,6,7,8,9,10,11,12,15,18,24,36].map(g=>`<option value="${g}" ${g===6?"selected":""}>${g} vezes</option>`).join("")}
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
  `);const n=document.getElementById("reneg-down-payment"),s=document.getElementById("reneg-count"),l=document.getElementById("reneg-installment-amount"),i=document.getElementById("reneg-interest-rate"),u=c(()=>{const g=parseFloat(n.value)||0,f=(parseFloat(l.value)||0)*(parseInt(s.value,10)||6),v=g+f,p=v-a;document.getElementById("reneg-simulation-box").innerHTML=f<=0?"Digite o valor da parcela para ver quanto vai pagar no total.":`Voc\xEA paga ${g>0?`<b>${fmt.currency(g)}</b> de entrada e mais `:""}<b>${s.value} vezes de ${fmt.currency(parseFloat(l.value))}</b>.<br>
         No total s\xE3o <b>${fmt.currency(v)}</b>${p>=.1?`, <b style="color:var(--danger)">${fmt.currency(p)} a mais</b> que a fatura.`:p<=-.1?`, ${fmt.currency(-p)} a menos que a fatura.`:", o mesmo valor da fatura."}`},"updateSummary"),d=c(()=>{const g=parseFloat(n.value)||0,f=parseInt(s.value,10)||6,v=Math.max(0,a-g),p=(parseFloat(i.value)||0)/100,h=Math.pow(1+p,f),_=p>0?v*(p*h)/(h-1):v/f;document.getElementById("group-down-account").style.display=g>0?"block":"none",l.value=_>0?_.toFixed(2):"",u()},"recalcInstallment");n.oninput=d,s.onchange=d,i.oninput=d,l.oninput=u,d(),document.getElementById("reneg-cancel").onclick=Modal.close,document.getElementById("reneg-confirm").onclick=async()=>{const g=parseFloat(n.value)||0,f=document.getElementById("reneg-down-date").value,v=g>0?parseInt(document.getElementById("reneg-down-account").value,10):null,p=parseInt(s.value,10),h=parseFloat(l.value)||0,_=document.getElementById("reneg-first-month").value,r=(document.getElementById("reneg-notes").value||"").trim();if(g>0&&!v){toast("Escolha de qual conta sai a entrada","error");return}if(!p||p<2){toast("Escolha em quantas vezes (2 ou mais)","error");return}if(h<=0){toast("Informe o valor de cada parcela","error");return}if(!_){toast("Informe o m\xEAs da 1\xAA parcela","error");return}try{const b=await window.api.invoices.renegotiate({invoiceId:e.id,downPayment:g,downPaymentAccountId:v,downPaymentDate:f,installmentsCount:p,installmentAmount:h,firstInstallmentMonth:_,notes:r,userId:State.user.id});if(b&&b.error){toast(b.error,"error");return}toast(`Pronto! Fatura do ${e.card_name} parcelada em ${p} vezes.`),Modal.close(),R()}catch(b){console.error(b),toast("N\xE3o deu para parcelar: "+b.message,"error")}}}c(X,"openRenegotiateInvoiceModal");async function Q(e,t){try{const a=await window.api.invoices.getAdvanceable(e);if(!a||a.length===0){toast("Este cart\xE3o n\xE3o tem parcelas dos pr\xF3ximos meses para adiantar.","info");return}const o=t?.card_name||"Cart\xE3o de Cr\xE9dito",n=t?.month||State.currentMonth,s=t?.year||State.currentYear,l="font-size: 12px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; display: block;",i="font-size: 13px; width: 100%; padding: 8px 12px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); color: var(--text-primary);";Modal.open(`\u26A1 Adiantar parcelas: ${o}`,`
      <div style="padding: 16px;">
        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.5;">
          Pague antes as parcelas dos pr\xF3ximos meses, na fatura de <strong>${H(fmt.monthYear(n,s))}</strong>. O banco costuma dar desconto e o limite do cart\xE3o volta.
        </p>

        <div class="form-group" style="margin-bottom: 14px;">
          <label style="${l}">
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
            <label style="${l}">
              Quantas parcelas?
            </label>
            <input type="number" id="adv-count-input" class="form-control" min="1" max="${H(a[0].remaining_installments)}" value="1" style="${i}">
          </div>

          <div class="form-group">
            <label style="${l}">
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
    `);const u=document.getElementById("adv-item-select"),d=document.getElementById("adv-count-input"),g=document.getElementById("adv-discount"),f=document.getElementById("btn-confirm-advance"),v=c((r,b,w)=>{let y=0;for(let m=1;m<=b;m++)y+=r/Math.pow(1+w,m);return y},"presentValue"),p=c((r,b,w)=>{const y=r*b-w;if(w<=0)return 0;let m=0,I=1;for(;v(r,b,I)>y;)I*=2;for(let $=0;$<60;$++){const x=(m+I)/2;v(r,b,x)>y?m=x:I=x}return I},"monthlyRateFor");let h=0;const _=c(()=>{const r=u.options[u.selectedIndex];if(!r)return;const b=parseFloat(r.dataset.amount)||0,w=parseInt(r.dataset.remaining,10)||1;d.max=w;let y=parseInt(d.value,10)||1;y>w&&(y=w,d.value=w),y<1&&(y=1,d.value=1);const m=y*b,I=Math.max(0,parseFloat(g.value)||0),$=I<m;f.disabled=!$,$&&(h=p(b,y,I)),document.getElementById("adv-nominal-val").textContent=fmt.currency(m),document.getElementById("adv-discount-val").textContent=$?`- ${fmt.currency(I)}`:"maior que as parcelas",document.getElementById("adv-final-val").textContent=$?fmt.currency(m-I):"\u2014"},"updateSimulation");u.onchange=()=>{d.value="1",_()},d.oninput=_,g.oninput=_,_(),f.onclick=async()=>{f.disabled=!0,f.innerHTML="Salvando\u2026";const r=await window.api.invoices.advance({cardAccountId:e,recurringItemId:parseInt(u.value,10),countToAdvance:parseInt(d.value,10)||1,discountRateMonthly:h*100,currentMonth:n,currentYear:s,userId:State.user.id});r&&r.success?(Modal.close(),toast("Pronto! As parcelas foram para esta fatura."),R()):(toast(r?.error||"N\xE3o deu para adiantar as parcelas","error"),f.disabled=!1,f.innerHTML="Confirmar")}}catch(a){toast(`N\xE3o deu para abrir as parcelas: ${a.message}`,"error")}}c(Q,"openAdvanceInstallmentsModal");function j({tx:e,item:t,accounts:a=[],categories:o=[],type:n="expense",onUpdate:s=null}){const l=!!e?.is_paid,i=n==="income",u=e?.description||t?.name||"Lan\xE7amento",d=(e||t)?.amount||0,g=e?.penalty_amount||0,f=e?.discount_amount||0,v=d+(l?g-f:0),p=e?e.date:t?`${fmt.monthDb(State.currentYear,State.currentMonth)}-${String(t.due_day||1).padStart(2,"0")}`:null,h=a.find(C=>C.id===(e?.account_id||t?.account_id))||{},_=h.type==="credit"||t?.account_type==="credit",r=o.find(C=>C.id===(e?.category_id||t?.category_id))||{},b=r.name||e?.category_name||t?.category_name||"Sem tipo",w=r.icon||e?.category_icon||t?.icon||(i?"\u{1F4B0}":"\u{1F4CB}"),y=H(r.color||t?.color||"#94a3b8"),m=e?.user_name||h.user_name||t?.user_name||State.user.name,I=e?.user_avatar_color||h.user_avatar_color||"#10b981",$=e?.notes||t?.notes||"",x=e?.pix_code||t?.pix_code||($.includes("000201")?$:null),S=fmt.todayUtc(),M=!l&&p&&p<S,P=p&&isWeekendOrHoliday(p)?getNextBusinessDay(p):null;let z="Uma vez s\xF3";t&&(z=t.repeat_months>0?`Em ${t.repeat_months} vezes`:"Todo m\xEAs");const A=State.user.profile_type===1||State.permissions?.can_edit_all||e?.user_id===State.user.id||t?.user_id===State.user.id?"":"disabled",K=c((C,T)=>`<span class="badge ${C}" style="font-size: 12px; padding: 4px 10px; display: inline-flex; align-items: center; gap: 4px;">${T}</span>`,"statusBadge");let W=K("badge-yellow",i?"\u23F3 A receber":"\u23F3 Falta pagar");l?W=K("badge-green",`\u2713 ${i?"Recebido":"Pago"}${e.payment_date?" em "+H(fmt.date(e.payment_date)):""}`):M&&(W=K("badge-danger","\u26A0\uFE0F Atrasado"));const F=c((C,T)=>`
    <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px;">
      <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-bottom: 4px;">${C}</div>
      ${T}
    </div>`,"infoTile"),Z=c(C=>`<div style="font-size: 13px; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 6px;">${C}</div>`,"inlineValue");Modal.open(i?"Detalhes da entrada":"Detalhes do gasto",`
    <div style="padding: 2px;">
      <!-- Cabe\xE7alho: nome, situa\xE7\xE3o e valor -->
      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 18px; margin-bottom: 16px; position: relative; overflow: hidden;">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 14px;">
          <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: ${y}22; border: 1px solid ${y}44; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0;">
              ${H(w)}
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
                  ${z}
                </span>
                ${W}
              </div>
            </div>
          </div>
        </div>

        <div style="padding-top: 12px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 10px;">
          <div>
            <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 2px;">
              ${l?i?"Voc\xEA recebeu":"Voc\xEA pagou":"Valor"}
            </div>
            <div style="font-size: 26px; font-weight: 900; color: ${i?"var(--accent-light)":"#f87171"}; letter-spacing: -0.02em;">
              ${i?"+":"-"}${fmt.currency(v)}
            </div>
          </div>
          ${(g>0||f>0)&&l?`
            <div style="text-align: right; font-size: 12px; color: var(--text-muted); background: rgba(255,255,255,0.02); padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border);">
              <div>Valor da conta: <strong>${fmt.currency(d)}</strong></div>
              ${g>0?`<div style="color: #f87171;">Juros e multa: +${fmt.currency(g)}</div>`:""}
              ${f>0?`<div style="color: var(--accent-light);">Desconto: -${fmt.currency(f)}</div>`:""}
            </div>
          `:""}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px;">
        ${F(i?"\u{1F4C5} Data":"\u{1F4C5} Vence em",`
          <div style="font-size: 13px; font-weight: 700; color: var(--text-primary);">${p?H(fmt.date(p)):"\u2014"}</div>
          ${P&&!l?`
            <div style="font-size: 12px; color: #60a5fa; font-weight: 600; margin-top: 2px;">
              Pode pagar at\xE9 ${fmt.date(P)}, porque o dia ${Number(p.slice(8,10))} \xE9 fim de semana ou feriado
            </div>
          `:""}
          ${e?.competence_date?`
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
              \xC9 de ${H(O(e.competence_date))}
            </div>
          `:""}
        `)}
        ${F("\u{1F4B3} Conta ou cart\xE3o",`
          ${Z(`${_?"\u{1F4B3}":"\u{1F3E6}"} ${H(h.name||"N\xE3o informada")}`)}
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
            ${[h.bank&&(BANKS[h.bank]?.name||h.bank),ACCOUNT_TYPES[_?"credit":h.type]].filter(Boolean).map(H).join(" \u2022 ")}
          </div>
        `)}
        ${F(i?"\u{1F4C1} Tipo de entrada":"\u{1F4C1} Tipo de gasto",Z(`<span>${H(w)}</span> ${H(b)}`))}
        ${F("\u{1F464} De quem \xE9",Z(`
          <span style="width: 8px; height: 8px; border-radius: 50%; background: ${H(I)}; display: inline-block;"></span>
          ${H(m)}
        `))}
      </div>

      ${$?`
        <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px; margin-bottom: 16px;">
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-bottom: 4px;">\u{1F4DD} Anota\xE7\xE3o</div>
          <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.5; word-break: break-word;">${H($)}</div>
        </div>
      `:""}

      ${x?`
        <div style="background: rgba(6,182,212,0.08); border: 1px solid rgba(6,182,212,0.3); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px;">
          <div style="min-width: 0; flex: 1;">
            <div style="font-size: 12px; font-weight: 700; color: #38bdf8; display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
              <span>\u26A1</span> C\xF3digo PIX
            </div>
            <div style="font-size: 12px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: monospace;">
              ${H(x)}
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
        ${l?`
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
  `),x&&(document.getElementById("tdm-btn-copy-pix").onclick=()=>{navigator.clipboard.writeText(x),toast("C\xF3digo PIX copiado! Cole no app do seu banco.","success")});const ee=c(C=>{Modal.close();const T=t?`.rec-${C}[data-id="${t.id}"]`:`.avl-${C}[data-id="${e.id}"]`;document.querySelector(T)?.click()},"clickRowButton");document.getElementById("tdm-btn-priority")?.addEventListener("click",()=>ee("priority")),document.getElementById("tdm-btn-delete").onclick=()=>ee("delete"),document.getElementById("tdm-btn-edit").onclick=()=>ee("edit"),document.getElementById("tdm-btn-pay").onclick=async()=>{Modal.close(),l?(await window.api.transactions.togglePaid(e.id),toast("Desfeito!"),s?.()):openPaymentDateModal((e||t).id,p,()=>s?.())}}c(j,"openTransactionDetailsModal");function _e(e,t){const a=document.getElementById(`${e}-scanned-info`);a&&(a.style.display="block",document.getElementById(`${e}-scanned-text`).innerHTML=`\u2705 <strong>Preenchemos para voc\xEA:</strong> ${t.map(H).join(" \u2022 ")}`)}c(_e,"showScannedFields");async function N(e,t,a,o){if(typeof e=="string"&&(o=e,e=null),o||(o="expense"),!Array.isArray(t)||t.length===0)try{const r=await window.api.accounts.getAll(State.user?.id||1);t=Array.isArray(r)?r:[]}catch{t=[]}if(!Array.isArray(a)||a.length===0)if(Array.isArray(State.categories)&&State.categories.length>0)a=State.categories;else try{const r=await window.api.categories.getAll(State.user?.id||1);a=Array.isArray(r)?r:[]}catch{a=[]}const n=!!e;if(n&&!canEditOwned(e)){toast("Voc\xEA s\xF3 pode ver este lan\xE7amento","error");return}const s=a.filter(r=>r.type===o||r.type==="both"),l=Array.from({length:31},(r,b)=>b+1),i=fmt.monthDb(State.currentYear,State.currentMonth),u=n&&e.created_at?e.created_at.slice(0,7):i;let d=u;if(n&&e.competence_offset!==void 0&&e.competence_offset!==null){const[r,b]=u.split("-").map(Number);let w=b+e.competence_offset;const y=r+Math.floor((w-1)/12);w=((w-1)%12+12)%12+1,d=fmt.monthDb(y,w)}let g=e?.icon||(o==="income"?"\u{1F4B0}":"\u{1F4CB}"),f=e?.color||"#10b981";Modal.open(`${n?"Editar":"Nova"} ${o==="income"?"renda":"conta"} de todo m\xEAs`,`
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
          ${l.map(r=>`<option value="${r}" ${(e?.due_day??1)===r?"selected":""}>${r}</option>`).join("")}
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
          <input type="month" id="rec-competence-month" value="${H(d)}" title="Exemplo: a luz de mar\xE7o que vence em abril se refere a mar\xE7o">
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
          ${(o==="income"?ICONS_INCOME:ICONS_EXPENSE).map(r=>`<button type="button" class="icon-btn ${g===r?"selected":""}" data-icon="${r}">${r}</button>`).join("")}
        </div>
      </div>
      <div class="form-group">
        <label>Cor</label>
        <div class="color-picker" id="rec-color-picker">${colorSwatchesHtml(f)}</div>
      </div>`,n&&!!(e.repeat_months||e.interest_rate||e.penalty_fixed_rate||e.competence_offset))}
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="rec-cancel">Cancelar</button>
      <button class="btn btn-primary" id="rec-save">Salvar</button>
    </div>
  `),document.getElementById("rec-scan-qr").onclick=()=>{openNFCeScannerModal(r=>{if(!r)return;const b=[],w=c(($,x,S)=>{const M=document.getElementById($);M&&(M.value=x,b.push(S))},"fill"),y=document.getElementById("rec-name")?.value;r.description&&(!y||y.startsWith("Nova "))&&w("rec-name",r.description,`Nome: "${r.description}"`),r.amount>0&&w("rec-amount",r.amount,`Valor: ${fmt.currency(r.amount)}`);const m=parseInt((r.dueDate||r.date||"").split("-")[2],10);if(m>=1&&m<=31&&w("rec-due-day",m,`Dia: ${m}`),r.competence&&w("rec-competence-month",r.competence,`M\xEAs: ${O(r.competence)}`),r.suggestedCategory){const $=r.suggestedCategory.toLowerCase(),x=s.find(S=>S.name.toLowerCase().includes($)||$.includes(S.name.toLowerCase()));x&&w("rec-category",x.id,`Tipo: ${x.name}`)}const I=document.getElementById("rec-notes");if(I&&(r.pixCode||r.notes)){const $=r.pixCode?`PIX: ${r.pixCode}`:r.notes;I.value=(I.value?I.value+" | ":"")+$}_e("rec",b),toast("\u2705 Pronto! Confira os campos e salve.","success")})},bindPicker("rec-icon-picker",r=>{g=r}),bindPicker("rec-color-picker",r=>{f=r});const v=document.getElementById("rec-repeat-months");v.oninput=()=>{document.getElementById("row-start-installment").style.display=parseInt(v.value)>0?"block":"none"};const p=document.getElementById("rec-start-month"),h=document.getElementById("rec-competence-month");let _=n&&e.competence_offset!==0&&e.competence_offset!==void 0;h.onchange=()=>{_=!0},p.onchange=()=>{!_&&p.value&&(h.value=p.value)},attachRealtimeDuplicateChecker({amountInput:document.getElementById("rec-amount"),dateInput:{get value(){const r=document.getElementById("rec-start-month")?.value||i,b=String(document.getElementById("rec-due-day")?.value||1).padStart(2,"0");return`${r}-${b}`},addEventListener(r,b){document.getElementById("rec-start-month")?.addEventListener(r,b),document.getElementById("rec-due-day")?.addEventListener(r,b)}},descInput:document.getElementById("rec-name"),accountSelect:document.getElementById("rec-account"),typeGetter:c(()=>o,"typeGetter"),excludeId:e?.id,containerEl:document.getElementById("rec-dup-warning")}),document.getElementById("rec-cancel").onclick=Modal.close,document.getElementById("rec-save").onclick=async()=>{try{const r=document.getElementById("rec-name").value.trim(),b=parseFloat(document.getElementById("rec-amount").value),w=parseInt(document.getElementById("rec-account").value)||null;if(!r){toast("Informe o nome","error");return}if(!b||b<=0){toast("Informe um valor","error");return}if(!w){toast("Escolha a conta","error");return}const y=document.getElementById("rec-start-month").value,m=document.getElementById("rec-competence-month")?.value||y,I=y?`${y}-01 00:00:00`:null;let $=0;if(y&&m){const[P,z]=y.split("-").map(Number),[L,A]=m.split("-").map(Number);$=(L-P)*12+(A-z)}let x=document.getElementById("rec-notes").value;if(m&&m!==y&&!x.includes("Ref.:")){const[P,z]=m.split("-"),L=`${MONTHS[parseInt(z,10)-1]}/${P}`;x=x?`${x} | Ref.: ${L}`:`Ref.: ${L}`}const S={user_id:State.user.id,name:r,type:o,amount:b,category_id:parseInt(document.getElementById("rec-category").value)||null,account_id:w,due_day:parseInt(document.getElementById("rec-due-day").value),is_priority:document.getElementById("rec-priority").checked?1:0,icon:g,color:f,notes:x,repeat_months:parseInt(document.getElementById("rec-repeat-months").value)||0,start_installment:parseInt(document.getElementById("rec-start-installment").value)||1,competence_offset:$,interest_rate:parseFloat(document.getElementById("rec-interest-rate")?.value)||0,interest_type:document.getElementById("rec-interest-type")?.value||"daily",penalty_fixed_rate:parseFloat(document.getElementById("rec-penalty-fixed-rate")?.value)||0,created_at:I},M=n?await window.api.recurring.update({...S,id:e.id}):await window.api.recurring.create({...S,is_paid:document.getElementById("rec-paid").checked?1:0});if(M&&M.error){toast(M.error,"error");return}toast(n?"Salvo!":"Salvo! J\xE1 aparece neste m\xEAs."),Modal.close(),k()}catch(r){console.error(r),toast("N\xE3o deu para salvar: "+r.message,"error")}}}c(N,"openRecurringModal");function O(e){if(!e)return"";const[t,a]=e.split("-");return a===void 0?e:`${MONTHS[parseInt(a,10)-1]?.slice(0,3)}/${t}`}c(O,"fmtCompetence");function G(e,t,a,o,n){const s=e.date?e.date.split(" ")[0]:fmt.todayUtc(),l=e.amount||t.amount,i=e.description||t.name,u=e.account_id||t.account_id||a[0]?.id||"",d=e.category_id||t.category_id||"",g=e.competence_date?e.competence_date.slice(0,7):fmt.monthDb(State.currentYear,State.currentMonth);let f=e.pix_code||t&&t.pix_code||null,v=e.notes||t&&t.notes||"";Modal.open(`Editar s\xF3 ${fmt.monthYear(State.currentMonth,State.currentYear)}`,`
    <div style="margin-bottom: 14px;">
      <button type="button" class="btn btn-outline" id="mod-tx-scan-qr" style="width: 100%; border-color: rgba(16, 185, 129, 0.4); background: rgba(16, 185, 129, 0.08); color: var(--accent-light); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 8px; font-size: 13px;">
        <span>\u{1F4F7}</span> Ler cupom, boleto ou PIX
      </button>
    </div>
    <div id="mod-tx-scanned-info" style="display: ${f?"block":"none"}; margin-bottom: 12px; padding: 8px 12px; border-radius: 6px; background: rgba(6, 182, 212, 0.1); border: 1px solid rgba(6, 182, 212, 0.3); font-size: 12px; color: #38bdf8; animation: fadeIn 0.25s ease;">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;">
        <span id="mod-tx-scanned-text">${f?"\u26A1 Esta conta tem c\xF3digo PIX":"\u26A1 Leitura feita!"}</span>
        ${f?'<span class="badge badge-cyan" style="font-size: 12px; padding: 2px 6px;">PIX guardado</span>':""}
      </div>
    </div>
    <div id="mod-tx-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor deste m\xEAs (R$)</label>
        <input type="number" id="mod-tx-amount" step="0.01" min="0" placeholder="0,00" value="${H(l)}">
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
        <input type="month" id="mod-tx-competence" value="${H(g)}" title="Exemplo: a luz de mar\xE7o que vence em abril se refere a mar\xE7o">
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
          ${optionsHtml(o.filter(p=>p.type===n||p.type==="both"),d,p=>`${H(p.icon)} ${H(p.name)}`)}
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
  `),document.getElementById("mod-tx-scan-qr").onclick=()=>{openNFCeScannerModal(p=>{if(!p)return;const h=[],_=c((w,y,m)=>{const I=document.getElementById(w);I&&(I.value=y,I.style.borderColor="var(--accent)",h.push(m))},"fill");p.amount>0&&_("mod-tx-amount",p.amount,`Valor: ${fmt.currency(p.amount)}`);const r=p.dueDate||p.date;r&&_("mod-tx-date",r,`Vencimento: ${fmt.date(r)}`);const b=p.competence||(r?r.slice(0,7):null);b&&_("mod-tx-competence",b,`M\xEAs: ${O(b)}`),p.pixCode&&(f=p.pixCode,h.push("c\xF3digo PIX")),p.notes&&(v=(v?v+`
`:"")+p.notes),_e("mod-tx",h),toast("\u2705 Pronto! Confira os campos e salve.","success")})},attachRealtimeDuplicateChecker({amountInput:document.getElementById("mod-tx-amount"),dateInput:document.getElementById("mod-tx-date"),descInput:document.getElementById("mod-tx-desc"),accountSelect:document.getElementById("mod-tx-account"),typeGetter:c(()=>n,"typeGetter"),excludeId:e?.id,containerEl:document.getElementById("mod-tx-dup-warning")}),document.getElementById("mod-tx-cancel").onclick=Modal.close,document.getElementById("mod-tx-save").onclick=async()=>{const p=parseFloat(document.getElementById("mod-tx-amount").value),h=document.getElementById("mod-tx-date").value,_=document.getElementById("mod-tx-desc").value.trim(),r=document.getElementById("mod-tx-competence").value,b=parseInt(document.getElementById("mod-tx-account").value),w=parseInt(document.getElementById("mod-tx-category").value)||null;if(!p||isNaN(p)||p<=0){toast("Informe um valor v\xE1lido","error");return}if(!_){toast("Informe o nome","error");return}try{const y=await window.api.transactions.update({id:e.id,user_id:e.user_id,account_id:b,category_id:w,type:e.type,amount:p,description:_,date:h,competence_date:r,is_paid:e.is_paid,notes:v||e.notes,pix_code:f||e.pix_code||null});if(y&&y.error){toast(y.error,"error");return}toast("Salvo!"),Modal.close(),k()}catch(y){console.error(y),toast("N\xE3o deu para salvar: "+y.message,"error")}}}c(G,"openEditMonthTransactionModal"),window.ChunkLoader.registerChunkExports("planning",{renderRecurring:typeof k<"u"?k:void 0,openRecurringModal:typeof N<"u"?N:void 0,openPayInvoiceModal:typeof J<"u"?J:void 0,openEditMonthTransactionModal:typeof G<"u"?G:void 0,confirmReopenInvoice:typeof U<"u"?U:void 0,openRenegotiateInvoiceModal:typeof X<"u"?X:void 0,openTransactionDetailsModal:typeof j<"u"?j:void 0,openAdvanceInstallmentsModal:typeof Q<"u"?Q:void 0})})();})();
