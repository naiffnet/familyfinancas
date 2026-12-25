(()=>{var J=Object.defineProperty;var c=(k,C)=>J(k,"name",{value:C,configurable:!0});(function(){"use strict";function k(e,a,o){const t=c((p,b)=>p.reduce((l,h)=>l+(Number(h[b])||0),0),"sum"),n=t(e,"balance"),d=t(a,"balance"),u=t(o,"month_invoice"),s=n-u;return`
    <section class="as-summary" aria-label="Resumo das contas">
      <div class="as-sum-item">
        <span>Dinheiro nas contas</span>
        <b class="money-num">${fmt.currency(n)}</b>
        <small>${e.length} conta${e.length===1?"":"s"}${d>0?` \xB7 + ${fmt.currency(d)} em benef\xEDcios`:""}</small>
      </div>
      ${o.length?`
      <div class="as-sum-item warn">
        <span>Faturas de ${fmt.monthName(State.currentMonth).toLowerCase()}</span>
        <b class="money-num">${fmt.currency(u)}</b>
        <small>${o.length} cart\xE3o${o.length===1?"":"\xF5es"}</small>
      </div>
      <div class="as-sum-item ${s>=0?"ok":"bad"}">
        <span>Sobra depois de pagar as faturas</span>
        <b class="money-num">${fmt.currency(s)}</b>
        <small>${s>=0?"D\xE1 para pagar os cart\xF5es com o que tem nas contas.":"O dinheiro nas contas n\xE3o cobre as faturas."}</small>
      </div>`:""}
    </section>`}c(k,"renderAccountsSummarySimple");function C(e,a,o,t){return`
    <h3 class="as-section-title">
      <span aria-hidden="true">${e}</span> ${a}
      <span class="as-count">${t}</span>
      <span class="as-section-hint">${o}</span>
    </h3>`}c(C,"accountsSectionTitle");function x(e,a,o=t=>t){return Object.entries(e).map(([t,n])=>`<option value="${t}" ${a===t?"selected":""}>${o(n)}</option>`).join("")}c(x,"catalogOptionsHtml");const R=c(e=>`${e.emoji} ${e.name}`,"bankOptionLabel");function E(e,a){const o=a==="credit"?"credit":a==="voucher"?"benefit":"debit";for(const t of["credit","benefit","debit"])document.getElementById(`${e}-${t}-fields`).hidden=t!==o}c(E,"showAccountTypeFields");const I=c(e=>e.user_name?e.user_name.split(" ")[0].toUpperCase():"TITULAR","_ownerFirstName");function A(e,{headerRight:a,chip:o,number:t,holderMeta:n,footer:d,openLabel:u,noun:s=""}){const p=canEditOwned(e),b=getPhysicalCardSkin(e),l=H(e.id);return`
    <div class="account-card account-card-interactive phys-bank-card phys-bank-card-full" data-id="${l}" style="background:${H(b.bg)}; border-color:${H(b.border)};">
      <div class="phys-card-sheen"></div>
      <div class="phys-card-header">
        ${renderOfficialInstitutionLogo(e.bank,e.name)}
        ${a}
      </div>
      <div class="phys-card-chip-row">
        <div style="display:flex;align-items:center;gap:10px;">
          ${o}
          <div class="phys-card-number">${t}</div>
        </div>
        ${!p&&e.type!=="voucher"?'<span title="Apenas Leitura" style="font-size:12px;">\u{1F512}</span>':""}
      </div>
      <div class="phys-card-holder-row">
        <span class="phys-holder-name">${H(e.name.toUpperCase())}</span>
        <span class="phys-holder-meta">${n}</span>
      </div>
      <div class="phys-card-footer-glass">${d}</div>
      <div class="phys-card-actions">
        <button class="phys-act-btn phys-act-primary acc-open-hub" data-id="${l}">\u{1F4CA} ${u}</button>
        ${p?`<button class="phys-act-btn acc-edit" data-id="${l}" title="Editar${s}">\u270F\uFE0F</button>
             <button class="phys-act-btn phys-act-danger acc-delete" data-id="${l}" title="Excluir${s}">\u{1F5D1}</button>`:'<button class="phys-act-btn acc-edit" disabled style="opacity:0.5;cursor:not-allowed;">\u{1F512}</button>'}
      </div>
    </div>`}c(A,"_accountCardHtml");function q(e){const a=Number(e.balance),o=Number(e.overdraft_limit);return A(e,{headerRight:`<span class="phys-debit-badge">${(ACCOUNT_TYPES[e.type]||"CONTA").toUpperCase()}</span>`,chip:e.type==="wallet"?'<span style="font-size:26px;">\u{1F4B5}</span>':renderEmvChipSvg(getPhysicalCardSkin(e).chip),number:e.agency?`AG ${H(e.agency)}${e.account_number?" \u2022 "+H(e.account_number):""}`:H(I(e)),holderMeta:H(I(e)),footer:`
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Saldo hoje</span>
          <strong class="phys-f-val-lg money-num" style="color:${a>=0?"#6ee7b7":"#fca5a5"};">${fmt.currency(a)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl" title="Saldo de hoje + o que ainda vai entrar \u2212 o que ainda falta pagar nesta conta">No fim do m\xEAs</span>
          <strong class="phys-f-val money-num" style="color:${e.projected_balance>=0?"#a7f3d0":"#fca5a5"};">${fmt.currency(e.projected_balance)}</strong>
        </div>
      </div>
      ${e.forecasted_income>0||o>0?`
      <div style="display:flex;justify-content:space-between;font-size:10px;color:rgba(255,255,255,0.75);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
        <span>Entradas do m\xEAs: <strong style="color:#fff;">${fmt.currency(e.forecasted_income)}</strong></span>
        ${o>0?`<span title="Saldo somado ao limite do cheque especial">Com cheque especial: <strong style="color:#6ee7b7;">${fmt.currency(a+o)}</strong></span>`:""}
      </div>`:""}`,openLabel:"Ver extrato",noun:" conta"})}c(q,"_bankCardHtml");function L(e){const a=getPhysicalCardSkin(e),o=e.card_last_digits?String(e.card_last_digits).slice(-4):String(1e3+e.id*317%8999),t=e.credit_used,n=Number(e.credit_limit)||0,d=n-t,u=d<0,s=n>0?Math.min(100,Math.max(0,Math.round(t/n*100))):0,p=u||s>85?"#f87171":s>65?"#fbbf24":"#34d399";return A(e,{headerRight:`<div class="phys-card-header-right">${renderNfcWaveSvg()} ${renderCardNetworkBrand(a.network)}</div>`,chip:renderEmvChipSvg(a.chip),number:`\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 ${H(o)}`,holderMeta:`${H(I(e))} \u2022 FECHA ${H(e.closing_day||"\u2014")} / VENCE ${H(e.due_day||"\u2014")}`,footer:`
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Fatura de ${fmt.monthName(State.currentMonth).toLowerCase()}</span>
          <strong class="phys-f-val money-num" style="color:#fecaca;">${fmt.currency(e.month_invoice)}</strong>
        </div>
        <div style="text-align:center;">
          <span class="phys-f-lbl" title="Compras e parcelas que ainda v\xE3o cair nas faturas">J\xE1 usado</span>
          <strong class="phys-f-val money-num" style="color:#fde68a;">${fmt.currency(t)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl">${u?"Passou do limite":"Ainda pode usar"}</span>
          <strong class="phys-f-val money-num" style="color:${u?"#fca5a5":"#6ee7b7"};">${fmt.currency(d)}</strong>
        </div>
      </div>
      <div class="phys-bar-bg">
        <div class="phys-bar-fill" style="width:${s}%;background:${p};"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:10px;color:rgba(255,255,255,0.72);">
        <span>Limite total: <strong style="color:#fff;">${fmt.currency(n)}</strong></span>
        <span>${s}% do limite usado</span>
      </div>`,openLabel:"Ver fatura e compras",noun:" cart\xE3o"})}c(L,"_creditCardHtml");function P(e){const a=e.card_last_digits?String(e.card_last_digits).slice(-4):"0000";return A(e,{headerRight:`<span class="phys-debit-badge">${H(BENEFIT_TYPES[e.benefit_type]||"BENEF\xCDCIO")}</span>`,chip:renderEmvChipSvg("silver"),number:`\u2022\u2022\u2022\u2022 ${H(a)}`,holderMeta:`RECARGA DIA ${H(e.benefit_credit_day||1)}`,footer:`
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Saldo</span>
          <strong class="phys-f-val-lg money-num" style="color:#6ee7b7;">${fmt.currency(e.balance||0)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl">Recarga por m\xEAs</span>
          <strong class="phys-f-val money-num" style="color:#fff;">${e.benefit_monthly_credit?fmt.currency(e.benefit_monthly_credit):"\u2014"}</strong>
        </div>
      </div>`,openLabel:"Ver extrato"})}c(P,"_voucherCardHtml");async function _(){const e=document.getElementById("page-accounts"),a={userId:State.user.id,month:State.currentMonth,year:State.currentYear},[o]=await Promise.all([window.api.accounts.getAll(a),window.api.dashboard.getSummary(a)]),t=o.filter(l=>l.type!=="credit"&&l.type!=="voucher"),n=o.filter(l=>l.type==="voucher"),d=o.filter(l=>l.type==="credit");e.innerHTML=`
    <div class="page-header" style="align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px;">
      <div>
        <h2 class="page-title">Bancos & Cart\xF5es</h2>
        <p class="page-subtitle">Onde est\xE1 o dinheiro da fam\xEDlia e quanto j\xE1 foi usado de cada cart\xE3o.</p>
      </div>
      <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
        <button class="btn btn-secondary" id="btn-import-statement" title="Trazer os lan\xE7amentos do arquivo de extrato do banco (OFX ou CSV)"><span>\u{1F4E5}</span> Importar extrato</button>
        ${o.length>1?'<button class="btn btn-secondary" id="btn-transfer" title="Registrar dinheiro passado de uma conta para outra">\u{1F504} Passar entre contas</button>':""}
        <button class="btn btn-primary" id="btn-new-account">+ Adicionar banco ou cart\xE3o</button>
      </div>
    </div>

    ${o.length===0?`
      <div class="empty-state">
        <div class="empty-icon">\u{1F3E6}</div>
        <div class="empty-title">Comece cadastrando onde fica o seu dinheiro</div>
        <div class="empty-desc">Conta do banco, poupan\xE7a, dinheiro na carteira, vale-alimenta\xE7\xE3o ou cart\xE3o de cr\xE9dito. S\xF3 precisa do nome e do saldo de hoje.</div>
        <button type="button" class="btn btn-primary" style="margin-top:14px" data-as-cta="btn-new-account">+ Adicionar banco ou cart\xE3o</button>
      </div>
    `:`
      ${k(t,n,d)}

      <div style="margin-bottom: 30px;">
        ${C("\u{1F3E6}","Contas e carteiras","Onde o dinheiro est\xE1 guardado hoje",t.length)}
        <div class="phys-wallet-grid">
          ${t.map(q).join("")||`
            <div class="empty-state" style="grid-column: 1/-1; padding: 24px;">Nenhuma conta ainda. Cadastre a conta do banco ou o dinheiro da carteira.</div>`}
        </div>
      </div>

      ${d.length>0?`
      <div style="margin-bottom: 30px;">
        ${C("\u{1F4B3}","Cart\xF5es de cr\xE9dito","Quanto j\xE1 foi usado e quanto vem na fatura",d.length)}
        <div class="phys-wallet-grid">${d.map(L).join("")}</div>
      </div>`:""}

      ${n.length>0?`
      <div style="margin-bottom: 24px;">
        ${C("\u{1F39F}\uFE0F","Vale-alimenta\xE7\xE3o e benef\xEDcios","Saldo e recarga de cada cart\xE3o",n.length)}
        <div class="phys-wallet-grid">${n.map(P).join("")}</div>
      </div>`:""}
    `}
  `;const u=c((l,h)=>e.querySelectorAll(l).forEach(v=>{v.onclick=i=>(i.stopPropagation(),h(parseInt(v.dataset.id)))}),"onCardButton"),s=c(l=>o.find(h=>h.id===l),"findAccount");u(".acc-open-hub",l=>w(l)),u(".acc-edit",l=>S(s(l))),u(".acc-delete",async l=>{await Modal.confirm(`Excluir conta "${s(l)?.name}"?`)&&(await window.api.accounts.delete(l),toast("Conta exclu\xEDda com sucesso"),_())}),e.querySelectorAll(".account-card").forEach(l=>{l.onclick=h=>{h.target.closest("button")||w(parseInt(l.dataset.id))}});const p=e.querySelector("#btn-new-account");p.onclick=()=>S(),e.querySelectorAll("[data-as-cta]").forEach(l=>{l.onclick=()=>p.click()}),e.querySelector("#btn-import-statement").onclick=()=>T(o);const b=e.querySelector("#btn-transfer");b&&(b.onclick=()=>B(o))}c(_,"renderAccounts");const M=["txs","chart","edit"];function $(e,a,o="",t=""){return`
    <div class="ah-stat ${o}"${t?` title="${H(t)}"`:""}>
      <span>${e}</span>
      <b class="money-num">${fmt.currency(a)}</b>
    </div>`}c($,"_hubStat");function j(e){const a=e.type==="income",o=e.is_paid===1,t=o?a?"\u2713 Recebido":"\u2713 Pago":a?"Falta receber":"Falta pagar";return`
    <li class="ah-tx">
      <div class="ah-tx-main">
        <div class="ah-tx-desc">${H(e.description)}</div>
        <div class="ah-tx-meta">
          <span>${H(fmt.date(e.date))}</span>
          <span class="ah-tx-cat" style="--cat:${H(e.category_color||"var(--text-secondary)")}">${H(e.category_icon||"\u{1F3F7}\uFE0F")} ${H(e.category_name||"Sem categoria")}</span>
          ${e.user_name?`<span>\u{1F464} ${H(e.user_name)}</span>`:""}
        </div>
      </div>
      <div class="ah-tx-side">
        <b class="money-num ${a?"is-in":"is-out"}">${a?"+":"\u2212"} ${fmt.currency(e.amount)}</b>
        <span class="ah-tx-status ${o?"is-paid":"is-pending"}">${t}</span>
      </div>
      <div class="ah-tx-actions">
        <button type="button" class="btn btn-secondary btn-sm hub-tx-edit" data-id="${H(e.id)}" title="Editar" aria-label="Editar ${H(e.description)}">\u270F\uFE0F</button>
        <button type="button" class="btn btn-danger btn-sm hub-tx-del" data-id="${H(e.id)}" title="Excluir" aria-label="Excluir ${H(e.description)}">\u{1F5D1}</button>
      </div>
    </li>`}c(j,"_hubTxRow");function z(e,a,o){const t=e.user_name?`\u{1F464} De <strong>${H(e.user_name)}</strong>`:"",n=c(p=>[t,p].filter(Boolean).join(" \xB7 "),"details"),d=Number(e.balance)||0;if(e.type==="credit"){const p=e.credit_limit||0,b=p-e.credit_used;return{icon:"\u{1F4B3}",details:n(`Fatura fecha dia <strong>${H(e.closing_day||"\u2014")}</strong> e vence dia <strong>${H(e.due_day||"\u2014")}</strong>`),stats:[$(`Fatura de ${a}`,e.month_invoice,"warn"),$("J\xE1 usado",e.credit_used,"","Compras e parcelas que ainda v\xE3o cair nas faturas"),$(b<0?"Passou do limite":"Ainda pode usar",b,b<0?"bad":"ok"),$("Limite do cart\xE3o",p)],listTab:"Compras",listTitle:"Compras de",emptyPlace:"neste cart\xE3o",newTx:"+ Compra no cart\xE3o",chartTitle:"Quanto foi gasto no cart\xE3o"}}const u={listTab:"Extrato",listTitle:"Movimentos de",emptyPlace:"nesta conta"};if(e.type==="voucher")return{...u,icon:"\u{1F39F}\uFE0F",details:n(`Recarga todo dia <strong>${H(e.benefit_credit_day||1)}</strong>${e.card_last_digits?` \xB7 final ${H(e.card_last_digits)}`:""}`),stats:[$("Saldo",d,"ok"),$("Recarga por m\xEAs",Number(e.benefit_monthly_credit)||0),$(`Gasto em ${a}`,o,"bad")],newTx:"+ Gasto no benef\xEDcio",chartTitle:"Quanto foi gasto do benef\xEDcio"};const s=d+(Number(e.overdraft_limit)||0);return{...u,icon:"\u{1F3E6}",details:n(e.agency?`Ag\xEAncia ${H(e.agency)} \xB7 conta ${H(e.account_number||"")}`:H((BANKS[e.bank]||BANKS.outro).name)),stats:[$("Saldo hoje",d,d>=0?"":"bad"),$("No fim do m\xEAs",e.projected_balance,e.projected_balance>=0?"ok":"bad","Saldo de hoje + o que ainda vai entrar \u2212 o que ainda falta pagar nesta conta"),$("Entradas do m\xEAs",e.forecasted_income,"ok"),$("Sa\xEDdas do m\xEAs",e.month_expenses,"bad"),e.overdraft_limit>0?$("Com cheque especial",s,s>=0?"":"bad","Saldo somado ao limite do cheque especial"):""],newTx:"+ Lan\xE7ar nesta conta",chartTitle:"Quanto entrou e saiu"}}c(z,"_hubTexts");function F(e,a){const o=c((n,d,u,s="")=>`
    <li${s}>
      <span>${H(n)}</span>
      ${a?`<span class="is-in">+ ${fmt.currency(d)}</span>`:""}
      <span class="is-out">\u2212 ${fmt.currency(u)}</span>
    </li>`,"row"),t=e.totalIncome-e.totalExpense;return`
    <ul class="ah-periods">
      ${e.labels.map((n,d)=>o(n,e.incomes[d]||0,e.expenses[d]||0)).join("")}
      ${o("Total",e.totalIncome,e.totalExpense,' class="ah-periods-total"')}
    </ul>
    ${a?`<p class="ah-net ${t>=0?"is-in":"is-out"}">${t>=0?`Sobrou ${fmt.currency(t)} no per\xEDodo.`:`Saiu ${fmt.currency(-t)} a mais do que entrou no per\xEDodo.`}</p>`:""}`}c(F,"_hubPeriodsHtml");async function w(e,a="txs",o="month"){try{const t={month:State.currentMonth,year:State.currentYear},[n,d,u]=await Promise.all([window.api.accounts.getAll({userId:State.user.id,...t}),window.api.categories.getAll(State.user.id),window.api.auth.getUsers().catch(()=>[]),window.api.dashboard.getSummary({userId:State.user.id,...t}).catch(()=>null)]),s=(n||[]).find(r=>r.id===e);if(!s)return toast("Conta n\xE3o encontrada","error");let p={labels:[],incomes:[],expenses:[],totalIncome:0,totalExpense:0},b=[];try{const[r,y]=await Promise.all([window.api.accounts.getAnalytics({accountId:e,periodMode:o,...t}),window.api.accounts.getTransactions({accountId:e,...t})]);r&&Array.isArray(r.labels)&&(p=r),Array.isArray(y)&&(b=y)}catch(r){console.warn("[Janela da conta] Aviso ao carregar gr\xE1fico/extrato:",r)}const l=s.type!=="credit"&&s.type!=="voucher",h=fmt.monthName(State.currentMonth).toLowerCase(),v=z(s,h,p.totalExpense),i=c((r,y,g)=>`<button type="button" role="tab" class="ah-tab" id="hub-tab-${r}"><span aria-hidden="true">${y}</span> ${g}</button>`,"tabBtn");Modal.open(`${v.icon} ${s.name}`,`
    <div class="ah-hub">
      <div class="ah-head">
        ${bankLogo(s.bank,42)}
        <div class="ah-head-text">
          <div class="ah-head-name">${H(s.name)} <span class="account-type-badge">${ACCOUNT_TYPES[s.type]||"Conta"}</span></div>
          <div class="ah-head-details">${v.details}</div>
        </div>
      </div>

      <div class="ah-stats">${v.stats.join("")}</div>

      <div class="ah-tabs" role="tablist">
        ${i("txs","\u{1F4DD}",`${v.listTab} (${b.length})`)}
        ${i("chart","\u{1F4CA}","Gr\xE1fico")}
        ${i("edit","\u2699\uFE0F","Editar")}
      </div>

      <div id="hub-content-txs">
        <div class="ah-bar">
          <div class="ah-bar-title">${v.listTitle} ${h} de ${H(State.currentYear)}</div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-hub-new-tx">${v.newTx}</button>
        </div>
        ${b.length===0?`<div class="ah-empty">\u{1F4ED} Nada lan\xE7ado em ${h} ${v.emptyPlace}. Use o bot\xE3o acima para lan\xE7ar.</div>`:`<ul class="ah-tx-list">${b.map(j).join("")}</ul>`}
      </div>

      <div id="hub-content-chart">
        <div class="ah-bar">
          <div class="ah-bar-title">${v.chartTitle}</div>
          <div class="ah-seg" role="group" aria-label="Per\xEDodo do gr\xE1fico">
            <button type="button" class="${o==="month"?"active":""}" id="hub-toggle-month">Este m\xEAs</button>
            <button type="button" class="${o==="year"?"active":""}" id="hub-toggle-year">Ano de ${State.currentYear}</button>
          </div>
        </div>
        <div class="ah-chart"><canvas id="hub-chart-canvas"></canvas></div>
        ${F(p,l)}
      </div>

      <div id="hub-content-edit">${U(s,u||[])}</div>
    </div>`,!0);const f=c(r=>{for(const y of M){const g=document.getElementById(`hub-tab-${y}`);g.classList.toggle("active",y===r),g.setAttribute("aria-selected",String(y===r)),document.getElementById(`hub-content-${y}`).hidden=y!==r}r==="chart"&&setTimeout(()=>D(p,!l),50)},"selectTab");for(const r of M)document.getElementById(`hub-tab-${r}`).onclick=()=>f(r);f(a),document.getElementById("hub-toggle-month").onclick=()=>w(e,"chart","month"),document.getElementById("hub-toggle-year").onclick=()=>w(e,"chart","year"),document.getElementById("btn-hub-new-tx").onclick=()=>{Modal.close(),openAvulsoModal(n,d,null,"expense",{accountId:s.id})};const m=c((r,y)=>document.querySelectorAll(r).forEach(g=>{g.onclick=()=>y(b.find(N=>N.id===parseInt(g.dataset.id)))}),"onTxButton");m(".hub-tx-edit",r=>{Modal.close(),openAvulsoModal(n,d,r,r.type)}),m(".hub-tx-del",async r=>{await Modal.confirm(`Excluir o lan\xE7amento "${r.description}"?`)&&(await window.api.transactions.delete(r.id),toast("Lan\xE7amento exclu\xEDdo"),_(),w(e,"txs",o))}),Y(s,()=>{_(),w(e,"edit",o)})}catch(t){console.error("[openAccountHubModal] Erro ao abrir modal:",t),toast("N\xE3o deu para abrir a conta: "+(t.message||t),"error")}}c(w,"openAccountHubModal");function D(e,a){const o=document.getElementById("hub-chart-canvas");if(!o||typeof Chart>"u")return;window._currentHubChart&&window._currentHubChart.destroy();const t=o.getContext("2d"),n=c((u,s,p,b)=>{const l=t.createLinearGradient(0,0,0,200);return l.addColorStop(0,`rgba(${b}, 0.35)`),l.addColorStop(1,`rgba(${b}, 0)`),{label:u,data:s,borderColor:p,backgroundColor:l,borderWidth:2.5,tension:.3,fill:!0,pointRadius:3,pointHoverRadius:6,pointBackgroundColor:p}},"line"),d=a?[n("Gasto",e.expenses,"#f87171","248, 113, 113")]:[n("Entrou",e.incomes,"#10b981","16, 185, 129"),n("Saiu",e.expenses,"#f87171","248, 113, 113")];window._currentHubChart=new Chart(t,{type:"line",data:{labels:e.labels,datasets:d},options:{responsive:!0,maintainAspectRatio:!1,interaction:{mode:"index",intersect:!1},plugins:{legend:{display:!a,position:"top",labels:{color:"#94a3b8",font:{size:12,weight:"600"},boxWidth:12}},tooltip:{callbacks:{label:c(u=>` ${u.dataset.label}: ${fmt.currency(u.parsed.y)}`,"label")}}},scales:{x:{grid:{color:"rgba(255,255,255,0.05)"},ticks:{color:"#94a3b8",font:{size:11}}},y:{grid:{color:"rgba(255,255,255,0.05)"},ticks:{color:"#94a3b8",font:{size:11},callback:c(u=>"R$ "+Number(u).toLocaleString("pt-BR"),"callback")}}}}})}c(D,"renderHubChart");const O={checking:"\u{1F3E6} Conta do banco",cash:"\u{1F4B5} Dinheiro vivo",cdb_di:"\u{1F6E1}\uFE0F Poupan\xE7a / aplica\xE7\xE3o segura",stocks_fii:"\u{1F4C8} A\xE7\xF5es e fundos",crypto:"\u{1FA99} Criptomoedas",real_estate:"\u{1F3E0} Bens e im\xF3veis"};function U(e,a){return`
    <form id="form-hub-edit-account" data-prevent-submit="1">
      <div class="form-group">
        <label for="hub-acc-name">Nome</label>
        <input type="text" id="hub-acc-name" value="${H(e.name||"")}" required placeholder="Ex: Conta do banco, Nubank, Vale-alimenta\xE7\xE3o">
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="hub-acc-type">Tipo</label>
          <select id="hub-acc-type">
            ${x(ACCOUNT_TYPES,e.type)}
          </select>
        </div>
        <div class="form-group">
          <label for="hub-acc-bank">Banco</label>
          <select id="hub-acc-bank">
            ${x(BANKS,e.bank,R)}
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="hub-acc-user-id">De quem \xE9</label>
          <select id="hub-acc-user-id">
            ${optionsHtml(a,e.user_id)}
          </select>
        </div>
        <div class="form-group">
          <label for="hub-acc-asset-class" title="Usado na tela Tudo o que temos">Onde o dinheiro fica</label>
          <select id="hub-acc-asset-class">
            ${x(O,e.asset_class||"checking")}
          </select>
        </div>
      </div>

      <div id="hub-credit-fields">
        <div class="form-row form-row-3">
          <div class="form-group">
            <label for="hub-acc-credit-limit">Limite do cart\xE3o (R$)</label>
            <input type="number" id="hub-acc-credit-limit" step="0.01" min="0" value="${H(e.credit_limit||"")}" placeholder="0,00">
          </div>
          <div class="form-group">
            <label for="hub-acc-closing-day">Dia que a fatura fecha</label>
            <input type="number" id="hub-acc-closing-day" min="1" max="31" value="${H(e.closing_day||"")}" placeholder="15">
          </div>
          <div class="form-group">
            <label for="hub-acc-due-day">Dia que vence</label>
            <input type="number" id="hub-acc-due-day" min="1" max="31" value="${H(e.due_day||"")}" placeholder="22">
          </div>
        </div>
      </div>

      <div id="hub-benefit-fields">
        <div class="form-row">
          <div class="form-group">
            <label for="hub-acc-benefit-type">Tipo do benef\xEDcio</label>
            <select id="hub-acc-benefit-type">
              ${x(BENEFIT_TYPES,e.benefit_type||"va")}
            </select>
          </div>
          <div class="form-group">
            <label for="hub-acc-benefit-balance">Saldo hoje (R$)</label>
            <input type="number" id="hub-acc-benefit-balance" step="0.01" value="${H(e.balance||0)}" placeholder="0,00">
          </div>
        </div>
        <div class="form-row form-row-3">
          <div class="form-group">
            <label for="hub-acc-benefit-credit">Recarga por m\xEAs (R$)</label>
            <input type="number" id="hub-acc-benefit-credit" step="0.01" value="${H(e.benefit_monthly_credit||"")}" placeholder="Ex: 800,00">
          </div>
          <div class="form-group">
            <label for="hub-acc-benefit-day">Dia da recarga</label>
            <input type="number" id="hub-acc-benefit-day" min="1" max="31" value="${H(e.benefit_credit_day||1)}">
          </div>
          <div class="form-group">
            <label for="hub-acc-card-last-digits">\xDAltimos 4 n\xFAmeros</label>
            <input type="text" id="hub-acc-card-last-digits" maxlength="4" inputmode="numeric" value="${H(e.card_last_digits||"")}" placeholder="Ex: 1234">
          </div>
        </div>
      </div>

      <div id="hub-debit-fields">
        <div class="form-row form-row-3">
          <div class="form-group">
            <label for="hub-acc-balance">Saldo hoje (R$)</label>
            <input type="number" id="hub-acc-balance" step="0.01" value="${H(e.balance||0)}">
          </div>
          <div class="form-group">
            <label for="hub-acc-agency">Ag\xEAncia <small>(opcional)</small></label>
            <input type="text" id="hub-acc-agency" value="${H(e.agency||"")}" placeholder="0001">
          </div>
          <div class="form-group">
            <label for="hub-acc-number">N\xFAmero da conta <small>(opcional)</small></label>
            <input type="text" id="hub-acc-number" value="${H(e.account_number||"")}" placeholder="00000-0">
          </div>
        </div>

        <details class="ah-extra" ${e.overdraft_limit||e.banricompras_limit||e.credit_minuto_limit?"open":""}>
          <summary>Limites extras do banco (opcional)</summary>
          <div class="form-row form-row-3">
            <div class="form-group">
              <label for="hub-acc-overdraft">Cheque especial (R$)</label>
              <input type="number" id="hub-acc-overdraft" step="0.01" min="0" value="${H(e.overdraft_limit||"")}" placeholder="0,00">
            </div>
            <div class="form-group">
              <label for="hub-acc-banricompras">Banricompras (R$)</label>
              <input type="number" id="hub-acc-banricompras" step="0.01" min="0" value="${H(e.banricompras_limit||"")}" placeholder="0,00">
            </div>
            <div class="form-group">
              <label for="hub-acc-credit-minuto">Cr\xE9dito Minuto (R$)</label>
              <input type="number" id="hub-acc-credit-minuto" step="0.01" min="0" value="${H(e.credit_minuto_limit||"")}" placeholder="0,00">
            </div>
          </div>
        </details>
      </div>

      <div class="ah-save">
        <button type="button" class="btn btn-primary" id="btn-hub-save-account">Salvar</button>
      </div>
    </form>`}c(U,"hubEditFormHtml");function V(e){const a=c(p=>document.getElementById(p).value.trim(),"text"),o=c(p=>parseFloat(a(p))||0,"money"),t=c(p=>parseInt(a(p))||null,"int"),n=a("hub-acc-type"),d=n==="credit",u=n==="voucher",s=!d&&!u;return{id:e.id,name:a("hub-acc-name"),type:n,bank:a("hub-acc-bank"),user_id:t("hub-acc-user-id")||State.user.id,asset_class:a("hub-acc-asset-class"),balance:u?o("hub-acc-benefit-balance"):s?o("hub-acc-balance"):0,credit_limit:d?o("hub-acc-credit-limit"):null,closing_day:d?t("hub-acc-closing-day"):null,due_day:d?t("hub-acc-due-day"):null,benefit_type:u?a("hub-acc-benefit-type"):null,benefit_monthly_credit:u?o("hub-acc-benefit-credit"):null,benefit_credit_day:u?t("hub-acc-benefit-day")||1:null,card_last_digits:u&&a("hub-acc-card-last-digits")||null,agency:s&&a("hub-acc-agency")||null,account_number:s&&a("hub-acc-number")||null,overdraft_limit:s?o("hub-acc-overdraft"):0,banricompras_limit:s?o("hub-acc-banricompras"):0,credit_minuto_limit:s?o("hub-acc-credit-minuto"):0}}c(V,"_readHubEditForm");function Y(e,a){E("hub",e.type),document.getElementById("hub-acc-type").onchange=o=>E("hub",o.target.value),document.getElementById("btn-hub-save-account").onclick=async()=>{const o=V(e);if(!o.name)return toast("Digite um nome para a conta","error");try{await window.api.accounts.update(o),toast("Dados salvos!"),a()}catch(t){toast("N\xE3o deu para salvar: "+(t.message||t),"error")}}}c(Y,"bindHubEditForm");const G={checking:"\u{1F3E6} Conta Corrente / Caixa",cash:"\u{1F4B5} Dinheiro F\xEDsico",cdb_di:"\u{1F6E1}\uFE0F Renda Fixa / CDI / Poupan\xE7a",stocks_fii:"\u{1F4C8} Renda Vari\xE1vel / A\xE7\xF5es / FIIs",crypto:"\u{1FA99} Criptoativos",real_estate:"\u{1F3E0} Bens / Im\xF3veis / Patrim\xF4nio"};async function S(e){const a=!!e;if(a&&!canEditOwned(e)){toast("Voc\xEA n\xE3o tem permiss\xE3o para editar esta conta","error");return}const o=await window.api.auth.getUsers();let t=e?.color||"#10b981";Modal.open(a?"Editar Conta / Cart\xE3o":"Nova Conta / Cart\xE3o",`
    <div class="form-group">
      <label>Nome de Identifica\xE7\xE3o</label>
      <input type="text" id="acc-name" placeholder="Ex: Flash Jenny, VR Banrisul, Nubank..." value="${H(e?.name||"")}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Tipo de Conta / Cart\xE3o</label>
        <select id="acc-type">
          ${x(ACCOUNT_TYPES,e?.type)}
        </select>
      </div>
      <div class="form-group">
        <label>Banco / Operadora</label>
        <select id="acc-bank">
          ${x(BANKS,e?.bank,R)}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Perfil / Titular</label>
        <select id="acc-user-id">
          ${optionsHtml(o,e?e.user_id:State.user.id,n=>`${H(n.name)} (@${H(n.username)})`)}
        </select>
      </div>
      <div class="form-group">
        <label>Classe Patrimonial de Ativo</label>
        <select id="acc-asset-class">
          ${x(G,e?.asset_class||"checking")}
        </select>
      </div>
    </div>

    <!-- Conta corrente / poupan\xE7a / carteira -->
    <div id="acc-debit-fields">
      <div class="form-row">
        <div class="form-group">
          <label>Saldo inicial (R$)</label>
          <input type="number" id="acc-balance" step="0.01" placeholder="0,00" value="${H(e?.balance||0)}">
        </div>
        <div class="form-group">
          <label>Ag\xEAncia</label>
          <input type="text" id="acc-agency" placeholder="0001" value="${H(e?.agency||"")}">
        </div>
      </div>
      <div class="form-group">
        <label>N\xFAmero da conta</label>
        <input type="text" id="acc-account-number" placeholder="00000-0" value="${H(e?.account_number||"")}">
      </div>

      <div style="background: var(--bg-surface); padding: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border); margin-top: 12px;">
        <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px;">
          \u{1F4CB} Limites Integrados da Conta (Opcional)
        </div>
        <div class="form-row">
          <div class="form-group">
            <label style="font-size: 12px;">\u{1F534} Cheque Especial (R$)</label>
            <input type="number" id="acc-overdraft" step="0.01" min="0" placeholder="0,00" value="${H(e?.overdraft_limit||"")}">
          </div>
          <div class="form-group">
            <label style="font-size: 12px;">\u{1F6CD}\uFE0F Banricompras (R$)</label>
            <input type="number" id="acc-banricompras" step="0.01" min="0" placeholder="0,00" value="${H(e?.banricompras_limit||"")}">
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label style="font-size: 12px;">\u26A1 Cr\xE9dito Minuto (R$)</label>
          <input type="number" id="acc-credit-minuto" step="0.01" min="0" placeholder="0,00" value="${H(e?.credit_minuto_limit||"")}">
        </div>
      </div>
    </div>

    <!-- Cart\xE3o benef\xEDcio / voucher -->
    <div id="acc-benefit-fields">
      <div class="form-row">
        <div class="form-group">
          <label>Modalidade do Benef\xEDcio</label>
          <select id="acc-benefit-type">
            ${x(BENEFIT_TYPES,e?.benefit_type||"va")}
          </select>
        </div>
        <div class="form-group">
          <label>Saldo atual no cart\xE3o (R$)</label>
          <input type="number" id="acc-benefit-balance" step="0.01" placeholder="0,00" value="${H(e?.type==="voucher"?e.balance||0:"")}">
        </div>
      </div>
      <div class="form-row form-row-3">
        <div class="form-group">
          <label>Recarga mensal (R$)</label>
          <input type="number" id="acc-benefit-credit" step="0.01" placeholder="Ex: 800,00" value="${H(e?.benefit_monthly_credit||"")}">
        </div>
        <div class="form-group">
          <label>Dia da recarga</label>
          <input type="number" id="acc-benefit-day" min="1" max="31" placeholder="Dia 01" value="${H(e?.benefit_credit_day||1)}">
        </div>
        <div class="form-group">
          <label>Final do Cart\xE3o (Opcional)</label>
          <input type="text" id="acc-card-last-digits" maxlength="4" placeholder="Ex: 4321" value="${H(e?.card_last_digits||"")}">
        </div>
      </div>
    </div>

    <!-- Cart\xE3o de cr\xE9dito -->
    <div id="acc-credit-fields">
      <div class="form-row form-row-3">
        <div class="form-group">
          <label>Limite (R$)</label>
          <input type="number" id="acc-limit" placeholder="0,00" value="${H(e?.credit_limit||"")}">
        </div>
        <div class="form-group">
          <label>Fecha dia</label>
          <input type="number" id="acc-closing" min="1" max="31" placeholder="15" value="${H(e?.closing_day||"")}">
        </div>
        <div class="form-group">
          <label>Vence dia</label>
          <input type="number" id="acc-due" min="1" max="31" placeholder="22" value="${H(e?.due_day||"")}">
        </div>
      </div>
    </div>

    <div class="form-group" style="margin-top:12px">
      <label>Cor de destaque</label>
      <div class="color-picker" id="acc-color-picker">
        ${colorSwatchesHtml(t)}
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="acc-cancel">Cancelar</button>
      <button class="btn btn-primary" id="acc-save">${a?"Salvar":"Criar conta / cart\xE3o"}</button>
    </div>
  `),bindPicker("acc-color-picker",n=>{t=n}),E("acc",e?.type),document.getElementById("acc-type").onchange=n=>E("acc",n.target.value),document.getElementById("acc-cancel").onclick=Modal.close,document.getElementById("acc-save").onclick=async()=>{const n=c(i=>document.getElementById(i).value.trim(),"text"),d=c((i,f=0)=>{const m=parseFloat(n(i));return isNaN(m)?f:m},"money"),u=c((i,f=null)=>{const m=parseInt(n(i));return isNaN(m)?f:m},"int"),s=n("acc-name");if(!s){toast("Informe o nome","error");return}const p=n("acc-type"),b=p==="voucher",l=!b&&p!=="credit",h={user_id:parseInt(n("acc-user-id")),name:s,type:p,bank:n("acc-bank"),balance:d(b?"acc-benefit-balance":"acc-balance"),color:t,credit_limit:d("acc-limit",null),closing_day:u("acc-closing"),due_day:u("acc-due"),agency:b?null:n("acc-agency")||null,account_number:b?null:n("acc-account-number")||null,overdraft_limit:l?d("acc-overdraft"):0,banricompras_limit:l?d("acc-banricompras"):0,credit_minuto_limit:l?d("acc-credit-minuto"):0,benefit_type:b?n("acc-benefit-type"):null,benefit_monthly_credit:b?d("acc-benefit-credit"):0,benefit_credit_day:b?u("acc-benefit-day",1):1,card_last_digits:n("acc-card-last-digits")||null,asset_class:n("acc-asset-class")};a&&(h.id=e.id);const v=await(a?window.api.accounts.update(h):window.api.accounts.create(h));if(v&&v.error){toast(`Erro ao ${a?"atualizar":"criar"} conta: ${v.error}`,"error");return}toast(`Conta / cart\xE3o ${a?"atualizado":"criado"} com sucesso!`),Modal.close(),_()}}c(S,"openAccountModal");function B(e){Modal.open("Transfer\xEAncia entre Contas",`
    <div class="form-group"><label>Da conta</label><select id="tf-from">${optionsHtml(e,null,a=>`${H(a.name)} (${fmt.currency(a.balance)})`)}</select></div>
    <div class="form-group"><label>Para a conta</label><select id="tf-to">${optionsHtml(e)}</select></div>
    <div class="form-row">
      <div class="form-group"><label>Valor (R$)</label><input type="number" id="tf-amount" step="0.01" min="0" placeholder="0,00"></div>
      <div class="form-group"><label>Data</label><input type="date" id="tf-date" value="${fmt.todayUtc()}"></div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="tf-cancel">Cancelar</button>
      <button class="btn btn-primary" id="tf-save">Transferir</button>
    </div>
  `),document.getElementById("tf-cancel").onclick=Modal.close,document.getElementById("tf-save").onclick=async()=>{const a=parseInt(document.getElementById("tf-from").value),o=parseInt(document.getElementById("tf-to").value),t=parseFloat(document.getElementById("tf-amount").value),n=document.getElementById("tf-date").value;if(a===o){toast("Selecione contas diferentes","error");return}if(!t||t<=0){toast("Informe o valor","error");return}await window.api.accounts.transfer({from_account_id:a,to_account_id:o,amount:t,date:n,user_id:State.user.id}),toast("Transfer\xEAncia realizada"),Modal.close(),_()}}c(B,"openTransferModal");async function T(e){const a=e.filter(i=>i.type!=="credit"),o=await window.api.categories.getAll(State.user.id);let t=[];Modal.open("\u{1F4E5} Importar Extrato Banc\xE1rio (OFX / CSV)",`
    <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px; line-height: 1.5;">
      Importe arquivos <code>.ofx</code> ou <code>.csv</code> emitidos pelo seu banco (Nubank, Ita\xFA, Inter, Bradesco, etc.) para conciliar despesas e receitas automaticamente.
    </div>

    <div class="form-row" style="margin-bottom: 14px;">
      <div class="form-group" style="flex: 1;">
        <label style="font-size: 12px; font-weight: 700;">Conta de Destino</label>
        <select id="import-target-account" style="width: 100%; padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary);">
          ${optionsHtml(a,null,i=>`${H(i.name)} (${fmt.currency(i.balance)})`)}
        </select>
      </div>
      <div class="form-group" style="flex: 1;">
        <label style="font-size: 12px; font-weight: 700;">Selecionar Arquivo (.ofx ou .csv)</label>
        <input type="file" id="import-file-input" accept=".ofx,.csv,.txt" style="width: 100%; padding: 6px; font-size: 12px;">
      </div>
    </div>

    <div id="import-preview-container" style="display: none; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-surface); padding: 12px; max-height: 320px; overflow-y: auto; margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <span id="import-count-badge" style="font-weight: 700; color: var(--text-primary); font-size: 12.5px;">0 lan\xE7amentos encontrados</span>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-all-import" style="font-size: 11px;">Marcar / Desmarcar Todos</button>
      </div>
      <div id="import-table-wrapper" style="overflow-x: auto;"></div>
    </div>

    <div class="modal-footer" style="padding: 0; border: none; margin-top: 14px; display: flex; justify-content: flex-end; gap: 10px;">
      <button class="btn btn-secondary" id="import-cancel">Cancelar</button>
      <button class="btn btn-primary" id="import-confirm" disabled style="opacity: 0.5;">Confirmar Importa\xE7\xE3o (0)</button>
    </div>
  `,!0);const n=document.getElementById("import-target-account"),d=document.getElementById("import-preview-container"),u=document.getElementById("import-count-badge"),s=document.getElementById("import-table-wrapper"),p=document.getElementById("import-confirm");document.getElementById("import-cancel").onclick=Modal.close,document.getElementById("import-file-input").onchange=i=>{const f=i.target.files[0];if(!f)return;const m=new FileReader;m.onload=async()=>{try{await b(m.result,f.name.toLowerCase().endsWith(".ofx"))}catch(r){console.error("Erro ao ler extrato:",r),toast("Erro ao processar arquivo: "+r.message,"error")}},m.readAsText(f)};async function b(i,f){const r=(f?await window.api.importer.parseOfx(i):await window.api.importer.parseCsv(i))?.transactions||[];if(r.length===0){toast("Nenhuma transa\xE7\xE3o identificada no arquivo.","warning");return}let y=[];try{y=await window.api.accounts.reconcileOfx({accountId:parseInt(n.value)||e[0]?.id,transactions:r,userId:State.user.id})}catch(g){console.warn("Erro ao rodar fuzzy reconciliation:",g)}t=(y?.length>0?y:r).map((g,N)=>({...g,id_temp:N,selected:!0,action:g.suggested_action||(g.match_candidate?"match":"create"),candidate_id:g.match_candidate?.id||null,category_id:(o.find(W=>W.name.toLowerCase()===(g.suggestedCategory||"").toLowerCase())||o[0])?.id||null})),h(),d.style.display="block",v()}c(b,"loadStatement");function l(i){return`
      <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); background: ${i.selected?i.action==="match"?"rgba(16,185,129,0.05)":"transparent":"rgba(0,0,0,0.2)"}; opacity: ${i.selected?"1":"0.5"};">
        <td style="padding: 6px 8px;">
          <input type="checkbox" class="import-chk" data-idx="${i.id_temp}" ${i.selected?"checked":""}>
        </td>
        <td style="padding: 6px 8px; white-space: nowrap; color: var(--text-muted);">${H(fmt.date(i.date))}</td>
        <td style="padding: 6px 8px; font-weight: 500;">
          <input type="text" class="import-desc-edit" data-idx="${i.id_temp}" value="${H(i.description||"")}" style="background: transparent; border: 1px solid transparent; color: var(--text-primary); width: 100%; font-size: 12px;">
        </td>
        <td style="padding: 6px 8px;">
          ${i.match_candidate?`
            <select class="import-action-select" data-idx="${i.id_temp}" style="padding: 3px 6px; font-size: 11px; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3); border-radius: 4px; color: #34d399; font-weight: 600;">
              <option value="match" ${i.action==="match"?"selected":""}>\u{1F7E2} Conciliar: "${H(i.match_candidate.description)}" (${fmt.currency(i.match_candidate.amount)})</option>
              <option value="create" ${i.action==="create"?"selected":""}>\u{1F535} Criar Novo Lan\xE7amento</option>
            </select>
          `:`
            <span class="badge badge-blue" style="font-size: 10px; padding: 3px 6px; border-radius: 4px; background: rgba(59,130,246,0.12); color: #60a5fa;">\u2795 Criar Novo</span>
          `}
        </td>
        <td style="padding: 6px 8px;">
          <select class="import-cat-select" data-idx="${i.id_temp}" style="padding: 3px 6px; font-size: 11px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 4px; color: var(--text-primary);">
            ${optionsHtml(o,i.category_id,m=>`${H(m.icon)} ${H(m.name)}`)}
          </select>
        </td>
        <td style="padding: 6px 8px; text-align: right; font-weight: 700; color: ${i.type==="income"?"var(--accent-light)":"#f87171"};">
          ${i.type==="income"?"+":"-"}${fmt.currency(i.amount)}
        </td>
      </tr>`}c(l,"previewRowHtml");function h(){const i=t.filter(m=>m.match_candidate).length;u.innerHTML=`
      <span>${t.length} lan\xE7amentos encontrados no extrato</span>
      ${i>0?`<span style="background: rgba(16,185,129,0.15); color: #34d399; padding: 2px 8px; border-radius: 10px; font-weight: 700; margin-left: 8px;">\u2728 ${i} correspond\xEAncias identificadas</span>`:""}
    `,s.innerHTML=`
      <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); text-align: left; color: var(--text-muted);">
            <th style="padding: 6px 8px; width: 30px;">\u2713</th>
            <th style="padding: 6px 8px;">Data</th>
            <th style="padding: 6px 8px;">Extrato Banc\xE1rio</th>
            <th style="padding: 6px 8px;">A\xE7\xE3o / Concilia\xE7\xE3o</th>
            <th style="padding: 6px 8px;">Categoria</th>
            <th style="padding: 6px 8px; text-align: right;">Valor</th>
          </tr>
        </thead>
        <tbody>${t.map(l).join("")}</tbody>
      </table>
    `;const f=c((m,r)=>s.querySelectorAll(m).forEach(y=>{y.onchange=()=>r(t[parseInt(y.dataset.idx)],y)}),"onFieldChange");f(".import-chk",(m,r)=>{m.selected=r.checked,h(),v()}),f(".import-action-select",(m,r)=>{m.action=r.value,h()}),f(".import-desc-edit",(m,r)=>{m.description=r.value.trim()}),f(".import-cat-select",(m,r)=>{m.category_id=parseInt(r.value)})}c(h,"renderPreviewTable");function v(){const i=t.filter(f=>f.selected).length;p.disabled=i===0,p.style.opacity=i===0?"0.5":"1",p.textContent=`Confirmar Concilia\xE7\xE3o (${i} lan\xE7amentos)`}c(v,"updateConfirmButton"),document.getElementById("btn-toggle-all-import").onclick=()=>{const i=t.some(f=>!f.selected);t.forEach(f=>{f.selected=i}),h(),v()},p.onclick=async()=>{const i=t.filter(m=>m.selected);if(i.length===0)return;const f=parseInt(n.value);if(!f){toast("Selecione uma conta de destino v\xE1lida.","error");return}try{p.disabled=!0,p.textContent="Conciliando...";const m=await window.api.accounts.executeReconciliation({accountId:f,reconciliations:i.map(r=>({fitid:r.fitid,date:r.date,amount:r.amount,type:r.type,description:r.description,categoryId:r.category_id,action:r.action,candidateId:r.action==="match"?r.candidate_id:null})),userId:State.user.id});m&&m.success?(toast(m.message||"Concilia\xE7\xE3o realizada com sucesso!"),Modal.close(),_(),renderDashboard()):(toast("Erro ao conciliar: "+(m?.error||"Desconhecido"),"error"),v())}catch(m){toast("Erro ao conciliar extrato: "+m.message,"error"),v()}}}c(T,"openImportStatementModal"),window.ChunkLoader.registerChunkExports("accounts",{renderAccounts:typeof _<"u"?_:void 0,openAccountHubModal:typeof w<"u"?w:void 0,openAccountModal:typeof S<"u"?S:void 0,openTransferModal:typeof B<"u"?B:void 0,openImportStatementModal:typeof T<"u"?T:void 0})})();})();
