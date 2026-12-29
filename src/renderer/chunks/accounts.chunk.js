(()=>{var K=Object.defineProperty;var d=(k,S)=>K(k,"name",{value:S,configurable:!0});(function(){"use strict";function k(e,s,o,a="smart"){const n=d((f,y)=>f.reduce((v,t)=>v+(Number(t[y])||0),0),"sum"),r=fmt.monthName(State.currentMonth).toLowerCase(),c=n(o,"month_invoice");if(a==="monthly"){const f=[...e,...s],y=n(f,"forecasted_income"),v=n(f,"month_expenses"),t=y-v-c;return`
      <section class="as-summary" aria-label="Resumo mensal das contas">
        <div class="as-sum-item ok">
          <span>Entrou em ${r}</span>
          <b class="money-num">${fmt.currency(y)}</b>
          <small>Receitas nas contas e carteiras no m\xEAs</small>
        </div>
        <div class="as-sum-item warn">
          <span>Saiu em ${r}</span>
          <b class="money-num">${fmt.currency(v)}</b>
          <small>Pagamentos em contas/carteiras${c>0?` \xB7 + ${fmt.currency(c)} em faturas`:""}</small>
        </div>
        <div class="as-sum-item ${t>=0?"ok":"bad"}">
          <span>Resultado s\xF3 de ${r}</span>
          <b class="money-num">${t>=0?"+":""}${fmt.currency(t)}</b>
          <small>Sem considerar saldos acumulados de meses anteriores</small>
        </div>
      </section>`}const l=n(e,"balance"),u=n(s,"balance"),m=l-c;return`
    <section class="as-summary" aria-label="Resumo das contas">
      <div class="as-sum-item">
        <span>Dinheiro nas contas</span>
        <b class="money-num">${fmt.currency(l)}</b>
        <small>${e.length} conta${e.length===1?"":"s"}${u>0?` \xB7 + ${fmt.currency(u)} em benef\xEDcios`:""}</small>
      </div>
      ${o.length?`
      <div class="as-sum-item warn">
        <span>Faturas de ${r}</span>
        <b class="money-num">${fmt.currency(c)}</b>
        <small>${o.length} cart\xE3o${o.length===1?"":"\xF5es"}</small>
      </div>
      <div class="as-sum-item ${m>=0?"ok":"bad"}">
        <span>Sobra depois de pagar as faturas</span>
        <b class="money-num">${fmt.currency(m)}</b>
        <small>${m>=0?"D\xE1 para pagar os cart\xF5es com o que tem nas contas.":"O dinheiro nas contas n\xE3o cobre as faturas."}</small>
      </div>`:""}
    </section>`}d(k,"renderAccountsSummarySimple");function S(e,s,o,a){return`
    <h3 class="as-section-title">
      <span aria-hidden="true">${e}</span> ${s}
      <span class="as-count">${a}</span>
      <span class="as-section-hint">${o}</span>
    </h3>`}d(S,"accountsSectionTitle");function _(e,s,o=a=>a){return Object.entries(e).map(([a,n])=>`<option value="${a}" ${s===a?"selected":""}>${o(n)}</option>`).join("")}d(_,"catalogOptionsHtml");const M=d(e=>`${e.emoji} ${e.name}`,"bankOptionLabel");function E(e,s){const o=s==="credit"?"credit":s==="voucher"?"benefit":"debit";for(const a of["credit","benefit","debit"])document.getElementById(`${e}-${a}-fields`).hidden=a!==o}d(E,"showAccountTypeFields");const A=d(e=>e.user_name?e.user_name.split(" ")[0].toUpperCase():"TITULAR","_ownerFirstName");function I(e,{headerRight:s,chip:o,number:a,holderMeta:n,footer:r,openLabel:c,noun:l=""}){const u=canEditOwned(e),m=getPhysicalCardSkin(e),f=H(e.id);return`
    <div class="account-card account-card-interactive phys-bank-card phys-bank-card-full" data-id="${f}" style="background:${H(m.bg)}; border-color:${H(m.border)};">
      <div class="phys-card-sheen"></div>
      <div class="phys-card-header">
        ${renderOfficialInstitutionLogo(e.bank,e.name)}
        ${s}
      </div>
      <div class="phys-card-chip-row">
        <div style="display:flex;align-items:center;gap:10px;">
          ${o}
          <div class="phys-card-number">${a}</div>
        </div>
        ${!u&&e.type!=="voucher"?'<span title="Voc\xEA s\xF3 pode ver" style="font-size:12px;">\u{1F512}</span>':""}
      </div>
      <div class="phys-card-holder-row">
        <span class="phys-holder-name">${H(e.name.toUpperCase())}</span>
        <span class="phys-holder-meta">${n}</span>
      </div>
      <div class="phys-card-footer-glass">${r}</div>
      <div class="phys-card-actions">
        <button class="phys-act-btn phys-act-primary acc-open-hub" data-id="${f}">\u{1F4CA} ${c}</button>
        ${u?`<button class="phys-act-btn acc-edit" data-id="${f}" title="Editar${l}">\u270F\uFE0F</button>
             <button class="phys-act-btn phys-act-danger acc-delete" data-id="${f}" title="Excluir${l}">\u{1F5D1}</button>`:'<button class="phys-act-btn acc-edit" disabled style="opacity:0.5;cursor:not-allowed;">\u{1F512}</button>'}
      </div>
    </div>`}d(I,"_accountCardHtml");function j(){try{return localStorage.getItem("ff_accounts_view_mode")==="monthly"?"monthly":"smart"}catch{return"smart"}}d(j,"_getAccountsViewMode");function P(e){try{localStorage.setItem("ff_accounts_view_mode",e==="monthly"?"monthly":"smart")}catch{}}d(P,"_setAccountsViewMode");function q(e,s){const o=Number(e.forecasted_income)||0,a=Number(e.month_expenses)||0,n=o-a,r=Number(e.balance)||0;return`
    <div class="phys-footer-nums">
      <div>
        <span class="phys-f-lbl">Entrou em ${s}</span>
        <strong class="phys-f-val-lg money-num" style="color:#6ee7b7;">${fmt.currency(o)}</strong>
      </div>
      <div style="text-align:right;">
        <span class="phys-f-lbl">Saiu em ${s}</span>
        <strong class="phys-f-val money-num" style="color:#fca5a5;">${fmt.currency(a)}</strong>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.78);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
      <span>Saldo s\xF3 do m\xEAs: <strong class="money-num" style="color:${n>=0?"#6ee7b7":"#fca5a5"};">${n>=0?"+":""}${fmt.currency(n)}</strong></span>
      ${e.type!=="wallet"?`<span title="Saldo acumulado desde a abertura">Acumulado: <strong class="money-num" style="color:#fff;">${fmt.currency(r)}</strong></span>`:""}
    </div>`}d(q,"_monthlyCardFooterHtml");function z(e,s="smart"){const o=Number(e.balance)||0,a=Number(e.overdraft_limit)||0,n=Number(e.forecasted_income)||0,r=Number(e.month_expenses)||0,c=n-r,l=fmt.monthName(State.currentMonth).toLowerCase();let u="";if(s==="monthly")u=q(e,l);else if(e.type==="wallet")u=`
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Gasto em ${l}</span>
          <strong class="phys-f-val-lg money-num" style="color:${r>0?"#fca5a5":"#6ee7b7"};">${fmt.currency(r)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl">Entrou no m\xEAs</span>
          <strong class="phys-f-val money-num" style="color:#6ee7b7;">${fmt.currency(n)}</strong>
        </div>
      </div>
      ${o>0?`
      <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.78);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
        <span>Saldo em carteira: <strong class="money-num" style="color:#6ee7b7;">${fmt.currency(o)}</strong></span>
      </div>`:""}`;else if(e.type==="savings"||e.type==="investment"){const m=e.type==="investment"?"Patrim\xF4nio acumulado":"Total guardado",f=e.type==="investment"?"Aporte / Resgate no m\xEAs":"Aporte no m\xEAs";u=`
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">${m}</span>
          <strong class="phys-f-val-lg money-num" style="color:${o>=0?"#6ee7b7":"#fca5a5"};">${fmt.currency(o)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl" title="Entradas menos sa\xEDdas nesta conta em ${l}">${f}</span>
          <strong class="phys-f-val money-num" style="color:${c>=0?"#a7f3d0":"#fca5a5"};">${c>=0?"+":""}${fmt.currency(c)}</strong>
        </div>
      </div>`}else u=`
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Saldo hoje</span>
          <strong class="phys-f-val-lg money-num" style="color:${o>=0?"#6ee7b7":"#fca5a5"};">${fmt.currency(o)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl" title="Saldo de hoje + o que ainda vai entrar \u2212 o que ainda falta pagar nesta conta">No fim do m\xEAs</span>
          <strong class="phys-f-val money-num" style="color:${e.projected_balance>=0?"#a7f3d0":"#fca5a5"};">${fmt.currency(e.projected_balance)}</strong>
        </div>
      </div>
      ${n>0||a>0?`
      <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.75);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
        <span>Entradas do m\xEAs: <strong style="color:#fff;">${fmt.currency(n)}</strong></span>
        ${a>0?`<span title="Saldo somado ao limite do cheque especial">Com cheque especial: <strong style="color:#6ee7b7;">${fmt.currency(o+a)}</strong></span>`:""}
      </div>`:""}`;return I(e,{headerRight:`<span class="phys-debit-badge">${(ACCOUNT_TYPES[e.type]||"CONTA").toUpperCase()}</span>`,chip:e.type==="wallet"?'<span style="font-size:26px;">\u{1F4B5}</span>':renderEmvChipSvg(getPhysicalCardSkin(e).chip),number:e.agency?`AG ${H(e.agency)}${e.account_number?" \u2022 "+H(e.account_number):""}`:H(A(e)),holderMeta:H(A(e)),footer:u,openLabel:"Ver extrato",noun:" conta"})}d(z,"_bankCardHtml");function O(e){const s=getPhysicalCardSkin(e),o=e.card_last_digits?String(e.card_last_digits).slice(-4):String(1e3+e.id*317%8999),a=e.credit_used,n=Number(e.credit_limit)||0,r=n-a,c=r<0,l=n>0?Math.min(100,Math.max(0,Math.round(a/n*100))):0,u=c||l>85?"#f87171":l>65?"#fbbf24":"#34d399";return I(e,{headerRight:`<div class="phys-card-header-right">${renderNfcWaveSvg()} ${renderCardNetworkBrand(s.network)}</div>`,chip:renderEmvChipSvg(s.chip),number:`\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 ${H(o)}`,holderMeta:`${H(A(e))} \u2022 FECHA ${H(e.closing_day||"\u2014")} / VENCE ${H(e.due_day||"\u2014")}`,footer:`
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Fatura de ${fmt.monthName(State.currentMonth).toLowerCase()}</span>
          <strong class="phys-f-val money-num" style="color:#fecaca;">${fmt.currency(e.month_invoice)}</strong>
        </div>
        <div style="text-align:center;">
          <span class="phys-f-lbl" title="Compras e parcelas que ainda v\xE3o cair nas faturas">J\xE1 usado</span>
          <strong class="phys-f-val money-num" style="color:#fde68a;">${fmt.currency(a)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl">${c?"Passou do limite":"Ainda pode usar"}</span>
          <strong class="phys-f-val money-num" style="color:${c?"#fca5a5":"#6ee7b7"};">${fmt.currency(r)}</strong>
        </div>
      </div>
      <div class="phys-bar-bg">
        <div class="phys-bar-fill" style="width:${l}%;background:${u};"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.72);">
        <span>Limite total: <strong style="color:#fff;">${fmt.currency(n)}</strong></span>
        <span>${l}% do limite usado</span>
      </div>`,openLabel:"Ver fatura e compras",noun:" cart\xE3o"})}d(O,"_creditCardHtml");function D(e,s="smart"){const o=e.card_last_digits?String(e.card_last_digits).slice(-4):"0000",a=fmt.monthName(State.currentMonth).toLowerCase(),n=Number(e.month_expenses)||0,r=s==="monthly"?q(e,a):`
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Saldo dispon\xEDvel</span>
          <strong class="phys-f-val-lg money-num" style="color:#6ee7b7;">${fmt.currency(e.balance||0)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl">Gasto em ${a}</span>
          <strong class="phys-f-val money-num" style="color:${n>0?"#fde68a":"#fff"};">${fmt.currency(n)}</strong>
        </div>
      </div>
      ${e.benefit_monthly_credit?`
      <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.75);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
        <span>Recarga mensal: <strong class="money-num" style="color:#fff;">${fmt.currency(e.benefit_monthly_credit)}</strong></span>
      </div>`:""}`;return I(e,{headerRight:`<span class="phys-debit-badge">${H(BENEFIT_TYPES[e.benefit_type]||"BENEF\xCDCIO")}</span>`,chip:renderEmvChipSvg("silver"),number:`\u2022\u2022\u2022\u2022 ${H(o)}`,holderMeta:`RECARGA DIA ${H(e.benefit_credit_day||1)}`,footer:r,openLabel:"Ver extrato"})}d(D,"_voucherCardHtml");async function x(){const e=document.getElementById("page-accounts"),s={userId:State.user.id,month:State.currentMonth,year:State.currentYear},[o]=await Promise.all([window.api.accounts.getAll(s),window.api.dashboard.getSummary(s)]),a=o.filter(t=>t.type!=="credit"&&t.type!=="voucher"),n=o.filter(t=>t.type==="voucher"),r=o.filter(t=>t.type==="credit"),c=j(),l=fmt.monthName(State.currentMonth);e.innerHTML=`
    <div class="page-header">
      <div>
        <h2 class="page-title">Bancos & Cart\xF5es</h2>
        <p class="page-subtitle">Onde est\xE1 o dinheiro da fam\xEDlia e quanto j\xE1 foi usado de cada cart\xE3o.</p>
      </div>
      <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
        <div id="accounts-period-slot"></div>
        <div class="as-view-toggle" role="group" aria-label="Modo de visualiza\xE7\xE3o dos saldos">
          <button type="button" class="as-vt-btn ${c==="smart"?"active":""}" data-view-mode="smart" title="Cada modalidade mostra o indicador ideal (Conta = saldo real, Carteira = gasto do m\xEAs, Poupan\xE7a = total guardado)">Vis\xE3o padr\xE3o</button>
          <button type="button" class="as-vt-btn ${c==="monthly"?"active":""}" data-view-mode="monthly" title="Mostra apenas entradas e sa\xEDdas de ${H(l)}/${H(State.currentYear)} em todas as contas">S\xF3 ${H(l.toLowerCase())}</button>
        </div>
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
      ${k(a,n,r,c)}

      <div style="margin-bottom: 30px;">
        ${S("\u{1F3E6}","Contas e carteiras",c==="monthly"?`Movimento exclusivo de ${l.toLowerCase()}/${State.currentYear}`:"Saldo real nos bancos, gastos do m\xEAs na carteira e patrim\xF4nio guardado",a.length)}
        <div class="phys-wallet-grid">
          ${a.map(t=>z(t,c)).join("")||`
            <div class="empty-state" style="grid-column: 1/-1; padding: 24px;">Nenhuma conta ainda. Cadastre a conta do banco ou o dinheiro da carteira.</div>`}
        </div>
      </div>

      ${r.length>0?`
      <div style="margin-bottom: 30px;">
        ${S("\u{1F4B3}","Cart\xF5es de cr\xE9dito","Quanto j\xE1 foi usado e quanto vem na fatura",r.length)}
        <div class="phys-wallet-grid">${r.map(O).join("")}</div>
      </div>`:""}

      ${n.length>0?`
      <div style="margin-bottom: 24px;">
        ${S("\u{1F39F}\uFE0F","Vale-alimenta\xE7\xE3o e benef\xEDcios",c==="monthly"?`Consumo em ${l.toLowerCase()}/${State.currentYear}`:"Saldo dispon\xEDvel e consumo do m\xEAs",n.length)}
        <div class="phys-wallet-grid">${n.map(t=>D(t,c)).join("")}</div>
      </div>`:""}
    `}
  `;const u=e.querySelector("#accounts-period-slot");u&&typeof buildPeriodSelector=="function"&&u.appendChild(buildPeriodSelector(()=>x())),e.querySelectorAll(".as-vt-btn").forEach(t=>{t.onclick=()=>{P(t.dataset.viewMode),x()}});const m=d((t,b)=>e.querySelectorAll(t).forEach(p=>{p.onclick=i=>(i.stopPropagation(),b(parseInt(p.dataset.id)))}),"onCardButton"),f=d(t=>o.find(b=>b.id===t),"findAccount");m(".acc-open-hub",t=>w(t)),m(".acc-edit",t=>C(f(t))),m(".acc-delete",async t=>{await Modal.confirm(`Excluir conta "${f(t)?.name}"?`)&&(await window.api.accounts.delete(t),toast("Conta exclu\xEDda com sucesso"),x())}),e.querySelectorAll(".account-card").forEach(t=>{t.onclick=b=>{b.target.closest("button")||w(parseInt(t.dataset.id))}});const y=e.querySelector("#btn-new-account");y.onclick=()=>C(),e.querySelectorAll("[data-as-cta]").forEach(t=>{t.onclick=()=>y.click()}),e.querySelector("#btn-import-statement").onclick=()=>B(o);const v=e.querySelector("#btn-transfer");v&&(v.onclick=()=>T(o))}d(x,"renderAccounts");const R=["txs","chart","edit"];function $(e,s,o="",a=""){return`
    <div class="ah-stat ${o}"${a?` title="${H(a)}"`:""}>
      <span>${e}</span>
      <b class="money-num">${fmt.currency(s)}</b>
    </div>`}d($,"_hubStat");function F(e){const s=e.type==="income",o=e.is_paid===1,a=o?s?"\u2713 Recebido":"\u2713 Pago":s?"Falta receber":"Falta pagar";return`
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
        <b class="money-num ${s?"is-in":"is-out"}">${s?"+":"\u2212"} ${fmt.currency(e.amount)}</b>
        <span class="ah-tx-status ${o?"is-paid":"is-pending"}">${a}</span>
      </div>
      <div class="ah-tx-actions">
        <button type="button" class="btn btn-secondary btn-sm hub-tx-edit" data-id="${H(e.id)}" title="Editar" aria-label="Editar ${H(e.description)}">\u270F\uFE0F</button>
        <button type="button" class="btn btn-danger btn-sm hub-tx-del" data-id="${H(e.id)}" title="Excluir" aria-label="Excluir ${H(e.description)}">\u{1F5D1}</button>
      </div>
    </li>`}d(F,"_hubTxRow");function V(e,s,o){const a=e.user_name?`\u{1F464} De <strong>${H(e.user_name)}</strong>`:"",n=d(u=>[a,u].filter(Boolean).join(" \xB7 "),"details"),r=Number(e.balance)||0;if(e.type==="credit"){const u=e.credit_limit||0,m=u-e.credit_used;return{icon:"\u{1F4B3}",details:n(`Fatura fecha dia <strong>${H(e.closing_day||"\u2014")}</strong> e vence dia <strong>${H(e.due_day||"\u2014")}</strong>`),stats:[$(`Fatura de ${s}`,e.month_invoice,"warn"),$("J\xE1 usado",e.credit_used,"","Compras e parcelas que ainda v\xE3o cair nas faturas"),$(m<0?"Passou do limite":"Ainda pode usar",m,m<0?"bad":"ok"),$("Limite do cart\xE3o",u)],listTab:"Compras",listTitle:"Compras de",emptyPlace:"neste cart\xE3o",newTx:"+ Compra no cart\xE3o",chartTitle:"Quanto foi gasto no cart\xE3o"}}const c={listTab:"Extrato",listTitle:"Movimentos de",emptyPlace:"nesta conta"};if(e.type==="voucher")return{...c,icon:"\u{1F39F}\uFE0F",details:n(`Recarga todo dia <strong>${H(e.benefit_credit_day||1)}</strong>${e.card_last_digits?` \xB7 final ${H(e.card_last_digits)}`:""}`),stats:[$("Saldo",r,"ok"),$("Recarga por m\xEAs",Number(e.benefit_monthly_credit)||0),$(`Gasto em ${s}`,o,"bad")],newTx:"+ Gasto no benef\xEDcio",chartTitle:"Quanto foi gasto do benef\xEDcio"};const l=r+(Number(e.overdraft_limit)||0);return{...c,icon:"\u{1F3E6}",details:n(e.agency?`Ag\xEAncia ${H(e.agency)} \xB7 conta ${H(e.account_number||"")}`:H((BANKS[e.bank]||BANKS.outro).name)),stats:[$("Saldo hoje",r,r>=0?"":"bad"),$("No fim do m\xEAs",e.projected_balance,e.projected_balance>=0?"ok":"bad","Saldo de hoje + o que ainda vai entrar \u2212 o que ainda falta pagar nesta conta"),$("Entradas do m\xEAs",e.forecasted_income,"ok"),$("Sa\xEDdas do m\xEAs",e.month_expenses,"bad"),e.overdraft_limit>0?$("Com cheque especial",l,l>=0?"":"bad","Saldo somado ao limite do cheque especial"):""],newTx:"+ Anotar nesta conta",chartTitle:"Quanto entrou e saiu"}}d(V,"_hubTexts");function U(e,s){const o=d((n,r,c,l="")=>`
    <li${l}>
      <span>${H(n)}</span>
      ${s?`<span class="is-in">+ ${fmt.currency(r)}</span>`:""}
      <span class="is-out">\u2212 ${fmt.currency(c)}</span>
    </li>`,"row"),a=e.totalIncome-e.totalExpense;return`
    <ul class="ah-periods">
      ${e.labels.map((n,r)=>o(n,e.incomes[r]||0,e.expenses[r]||0)).join("")}
      ${o("Total",e.totalIncome,e.totalExpense,' class="ah-periods-total"')}
    </ul>
    ${s?`<p class="ah-net ${a>=0?"is-in":"is-out"}">${a>=0?`Sobrou ${fmt.currency(a)} no per\xEDodo.`:`Saiu ${fmt.currency(-a)} a mais do que entrou no per\xEDodo.`}</p>`:""}`}d(U,"_hubPeriodsHtml");async function w(e,s="txs",o="month"){try{const a={month:State.currentMonth,year:State.currentYear},[n,r,c]=await Promise.all([window.api.accounts.getAll({userId:State.user.id,...a}),window.api.categories.getAll(State.user.id),window.api.auth.getUsers().catch(()=>[]),window.api.dashboard.getSummary({userId:State.user.id,...a}).catch(()=>null)]),l=(n||[]).find(i=>i.id===e);if(!l)return toast("Conta n\xE3o encontrada","error");let u={labels:[],incomes:[],expenses:[],totalIncome:0,totalExpense:0},m=[];try{const[i,h]=await Promise.all([window.api.accounts.getAnalytics({accountId:e,periodMode:o,...a}),window.api.accounts.getTransactions({accountId:e,...a})]);i&&Array.isArray(i.labels)&&(u=i),Array.isArray(h)&&(m=h)}catch(i){console.warn("[Janela da conta] Aviso ao carregar gr\xE1fico/extrato:",i)}const f=l.type!=="credit"&&l.type!=="voucher",y=fmt.monthName(State.currentMonth).toLowerCase(),v=V(l,y,u.totalExpense),t=d((i,h,g)=>`<button type="button" role="tab" class="ah-tab" id="hub-tab-${i}"><span aria-hidden="true">${h}</span> ${g}</button>`,"tabBtn");Modal.open(`${v.icon} ${l.name}`,`
    <div class="ah-hub">
      <div class="ah-head">
        ${bankLogo(l.bank,42)}
        <div class="ah-head-text">
          <div class="ah-head-name">${H(l.name)} <span class="account-type-badge">${ACCOUNT_TYPES[l.type]||"Conta"}</span></div>
          <div class="ah-head-details">${v.details}</div>
        </div>
      </div>

      <div class="ah-stats">${v.stats.join("")}</div>

      <div class="ah-tabs" role="tablist">
        ${t("txs","\u{1F4DD}",`${v.listTab} (${m.length})`)}
        ${t("chart","\u{1F4CA}","Gr\xE1fico")}
        ${t("edit","\u2699\uFE0F","Editar")}
      </div>

      <div id="hub-content-txs">
        <div class="ah-bar">
          <div class="ah-bar-title">${v.listTitle} ${y} de ${H(State.currentYear)}</div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-hub-new-tx">${v.newTx}</button>
        </div>
        ${m.length===0?`<div class="ah-empty">\u{1F4ED} Nada anotado em ${y} ${v.emptyPlace}. Use o bot\xE3o acima para anotar.</div>`:`<ul class="ah-tx-list">${m.map(F).join("")}</ul>`}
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
        ${U(u,f)}
      </div>

      <div id="hub-content-edit">${G(l,c||[])}</div>
    </div>`,!0);const b=d(i=>{for(const h of R){const g=document.getElementById(`hub-tab-${h}`);g.classList.toggle("active",h===i),g.setAttribute("aria-selected",String(h===i)),document.getElementById(`hub-content-${h}`).hidden=h!==i}i==="chart"&&setTimeout(()=>Y(u,!f),50)},"selectTab");for(const i of R)document.getElementById(`hub-tab-${i}`).onclick=()=>b(i);b(s),document.getElementById("hub-toggle-month").onclick=()=>w(e,"chart","month"),document.getElementById("hub-toggle-year").onclick=()=>w(e,"chart","year"),document.getElementById("btn-hub-new-tx").onclick=()=>{Modal.close(),openAvulsoModal(n,r,null,"expense",{accountId:l.id})};const p=d((i,h)=>document.querySelectorAll(i).forEach(g=>{g.onclick=()=>h(m.find(N=>N.id===parseInt(g.dataset.id)))}),"onTxButton");p(".hub-tx-edit",i=>{Modal.close(),openAvulsoModal(n,r,i,i.type)}),p(".hub-tx-del",async i=>{await Modal.confirm(`Excluir o lan\xE7amento "${i.description}"?`)&&(await window.api.transactions.delete(i.id),toast("Lan\xE7amento exclu\xEDdo"),x(),w(e,"txs",o))}),W(l,()=>{x(),w(e,"edit",o)})}catch(a){console.error("[openAccountHubModal] Erro ao abrir modal:",a),toast("N\xE3o deu para abrir a conta: "+(a.message||a),"error")}}d(w,"openAccountHubModal");function Y(e,s){const o=document.getElementById("hub-chart-canvas");if(!o||typeof Chart>"u")return;window._currentHubChart&&window._currentHubChart.destroy();const a=o.getContext("2d"),n=d((c,l,u,m)=>{const f=a.createLinearGradient(0,0,0,200);return f.addColorStop(0,`rgba(${m}, 0.35)`),f.addColorStop(1,`rgba(${m}, 0)`),{label:c,data:l,borderColor:u,backgroundColor:f,borderWidth:2.5,tension:.3,fill:!0,pointRadius:3,pointHoverRadius:6,pointBackgroundColor:u}},"line"),r=s?[n("Gasto",e.expenses,"#f87171","248, 113, 113")]:[n("Entrou",e.incomes,"#10b981","16, 185, 129"),n("Saiu",e.expenses,"#f87171","248, 113, 113")];window._currentHubChart=new Chart(a,{type:"line",data:{labels:e.labels,datasets:r},options:{responsive:!0,maintainAspectRatio:!1,interaction:{mode:"index",intersect:!1},plugins:{legend:{display:!s,position:"top",labels:{color:"#94a3b8",font:{size:12,weight:"600"},boxWidth:12}},tooltip:{callbacks:{label:d(c=>` ${c.dataset.label}: ${fmt.currency(c.parsed.y)}`,"label")}}},scales:{x:{grid:{color:"rgba(255,255,255,0.05)"},ticks:{color:"#94a3b8",font:{size:11}}},y:{grid:{color:"rgba(255,255,255,0.05)"},ticks:{color:"#94a3b8",font:{size:11},callback:d(c=>"R$ "+Number(c).toLocaleString("pt-BR"),"callback")}}}}})}d(Y,"renderHubChart");const L={checking:"\u{1F3E6} Conta do banco",cash:"\u{1F4B5} Dinheiro vivo",cdb_di:"\u{1F6E1}\uFE0F Poupan\xE7a / aplica\xE7\xE3o segura",stocks_fii:"\u{1F4C8} A\xE7\xF5es e fundos",crypto:"\u{1FA99} Criptomoedas",real_estate:"\u{1F3E0} Bens e im\xF3veis"};function G(e,s){return`
    <form id="form-hub-edit-account" data-prevent-submit="1">
      <div class="form-group">
        <label for="hub-acc-name">Nome</label>
        <input type="text" id="hub-acc-name" value="${H(e.name||"")}" required placeholder="Ex: Conta do banco, Nubank, Vale-alimenta\xE7\xE3o">
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="hub-acc-type">Tipo</label>
          <select id="hub-acc-type">
            ${_(ACCOUNT_TYPES,e.type)}
          </select>
        </div>
        <div class="form-group">
          <label for="hub-acc-bank">Banco</label>
          <select id="hub-acc-bank">
            ${_(BANKS,e.bank,M)}
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="hub-acc-user-id">De quem \xE9</label>
          <select id="hub-acc-user-id">
            ${optionsHtml(s,e.user_id)}
          </select>
        </div>
        <div class="form-group">
          <label for="hub-acc-asset-class" title="Usado na tela Tudo o que temos">Onde o dinheiro fica</label>
          <select id="hub-acc-asset-class">
            ${_(L,e.asset_class||"checking")}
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
              ${_(BENEFIT_TYPES,e.benefit_type||"va")}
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

        <details class="more-options" ${e.overdraft_limit||e.banricompras_limit||e.credit_minuto_limit?"open":""}>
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
    </form>`}d(G,"hubEditFormHtml");function Q(e){const s=d(u=>document.getElementById(u).value.trim(),"text"),o=d(u=>parseFloat(s(u))||0,"money"),a=d(u=>parseInt(s(u))||null,"int"),n=s("hub-acc-type"),r=n==="credit",c=n==="voucher",l=!r&&!c;return{id:e.id,name:s("hub-acc-name"),type:n,bank:s("hub-acc-bank"),user_id:a("hub-acc-user-id")||State.user.id,asset_class:s("hub-acc-asset-class"),balance:c?o("hub-acc-benefit-balance"):l?o("hub-acc-balance"):0,credit_limit:r?o("hub-acc-credit-limit"):null,closing_day:r?a("hub-acc-closing-day"):null,due_day:r?a("hub-acc-due-day"):null,benefit_type:c?s("hub-acc-benefit-type"):null,benefit_monthly_credit:c?o("hub-acc-benefit-credit"):null,benefit_credit_day:c?a("hub-acc-benefit-day")||1:null,card_last_digits:c&&s("hub-acc-card-last-digits")||null,agency:l&&s("hub-acc-agency")||null,account_number:l&&s("hub-acc-number")||null,overdraft_limit:l?o("hub-acc-overdraft"):0,banricompras_limit:l?o("hub-acc-banricompras"):0,credit_minuto_limit:l?o("hub-acc-credit-minuto"):0}}d(Q,"_readHubEditForm");function W(e,s){E("hub",e.type),document.getElementById("hub-acc-type").onchange=o=>E("hub",o.target.value),document.getElementById("btn-hub-save-account").onclick=async()=>{const o=Q(e);if(!o.name)return toast("Digite um nome para a conta","error");try{await window.api.accounts.update(o),toast("Dados salvos!"),s()}catch(a){toast("N\xE3o deu para salvar: "+(a.message||a),"error")}}}d(W,"bindHubEditForm");async function C(e){const s=!!e;if(s&&!canEditOwned(e)){toast("Voc\xEA s\xF3 pode ver esta conta","error");return}const o=await window.api.auth.getUsers();let a=e?.color||"#10b981";Modal.open(s?"Editar conta ou cart\xE3o":"Adicionar banco ou cart\xE3o",`
    <div class="form-group">
      <label>Que nome quer dar?</label>
      <input type="text" id="acc-name" placeholder="Ex: Nubank, conta do banco, vale-alimenta\xE7\xE3o" value="${H(e?.name||"")}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Tipo</label>
        <select id="acc-type">
          ${_(ACCOUNT_TYPES,e?.type)}
        </select>
      </div>
      <div class="form-group">
        <label>Banco</label>
        <select id="acc-bank">
          ${_(BANKS,e?.bank,M)}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>De quem \xE9?</label>
        <select id="acc-user-id">
          ${optionsHtml(o,e?e.user_id:State.user.id,n=>H(n.name))}
        </select>
      </div>
    </div>

    <!-- Conta de banco, poupan\xE7a, carteira -->
    <div id="acc-debit-fields">
      <div class="form-group">
        <label>Quanto tem hoje? (R$)</label>
        <input type="number" id="acc-balance" step="0.01" placeholder="0,00" value="${H(e?.balance||0)}">
      </div>
      ${moreOptionsHtml(`
        <div class="form-group">
          <label>Onde o dinheiro fica</label>
          <select id="acc-asset-class">${_(L,e?.asset_class||"checking")}</select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Ag\xEAncia</label>
            <input type="text" id="acc-agency" placeholder="0001" value="${H(e?.agency||"")}">
          </div>
          <div class="form-group">
            <label>N\xFAmero da conta</label>
            <input type="text" id="acc-account-number" placeholder="00000-0" value="${H(e?.account_number||"")}">
          </div>
        </div>
        <div class="more-options-title">Dinheiro extra que o banco empresta</div>
        <p class="more-options-hint">N\xE3o \xE9 seu saldo. O app s\xF3 guarda o limite para voc\xEA acompanhar.</p>
        <div class="form-row form-row-3">
          <div class="form-group">
            <label>Cheque especial (R$)</label>
            <input type="number" id="acc-overdraft" step="0.01" min="0" placeholder="0,00" value="${H(e?.overdraft_limit||"")}">
          </div>
          <div class="form-group">
            <label>Banricompras (R$)</label>
            <input type="number" id="acc-banricompras" step="0.01" min="0" placeholder="0,00" value="${H(e?.banricompras_limit||"")}">
          </div>
          <div class="form-group">
            <label>Cr\xE9dito Minuto (R$)</label>
            <input type="number" id="acc-credit-minuto" step="0.01" min="0" placeholder="0,00" value="${H(e?.credit_minuto_limit||"")}">
          </div>
        </div>`,!!(e?.overdraft_limit||e?.banricompras_limit||e?.credit_minuto_limit))}
    </div>

    <!-- Vale (alimenta\xE7\xE3o, refei\xE7\xE3o\u2026) -->
    <div id="acc-benefit-fields">
      <div class="form-row">
        <div class="form-group">
          <label>Tipo de vale</label>
          <select id="acc-benefit-type">
            ${_(BENEFIT_TYPES,e?.benefit_type||"va")}
          </select>
        </div>
        <div class="form-group">
          <label>Quanto tem hoje? (R$)</label>
          <input type="number" id="acc-benefit-balance" step="0.01" placeholder="0,00" value="${H(e?.type==="voucher"?e.balance||0:"")}">
        </div>
      </div>
      <div class="form-row form-row-3">
        <div class="form-group">
          <label>Quanto entra por m\xEAs (R$)</label>
          <input type="number" id="acc-benefit-credit" step="0.01" placeholder="Ex: 800,00" value="${H(e?.benefit_monthly_credit||"")}">
        </div>
        <div class="form-group">
          <label>Dia em que entra</label>
          <input type="number" id="acc-benefit-day" min="1" max="31" placeholder="1" value="${H(e?.benefit_credit_day||1)}">
        </div>
        <div class="form-group">
          <label>4 \xFAltimos n\xFAmeros</label>
          <input type="text" id="acc-card-last-digits" maxlength="4" placeholder="Ex: 4321" value="${H(e?.card_last_digits||"")}">
        </div>
      </div>
    </div>

    <!-- Cart\xE3o de cr\xE9dito -->
    <div id="acc-credit-fields">
      <div class="form-row form-row-3">
        <div class="form-group">
          <label>Limite do cart\xE3o (R$)</label>
          <input type="number" id="acc-limit" placeholder="0,00" value="${H(e?.credit_limit||"")}">
        </div>
        <div class="form-group">
          <label>Dia que a fatura fecha</label>
          <input type="number" id="acc-closing" min="1" max="31" placeholder="15" value="${H(e?.closing_day||"")}">
        </div>
        <div class="form-group">
          <label>Dia que a fatura vence</label>
          <input type="number" id="acc-due" min="1" max="31" placeholder="22" value="${H(e?.due_day||"")}">
        </div>
      </div>
    </div>

    <div class="form-group" style="margin-top:12px">
      <label>Cor</label>
      <div class="color-picker" id="acc-color-picker">
        ${colorSwatchesHtml(a)}
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="acc-cancel">Cancelar</button>
      <button class="btn btn-primary" id="acc-save">${s?"Salvar":"Adicionar"}</button>
    </div>
  `),bindPicker("acc-color-picker",n=>{a=n}),E("acc",e?.type),document.getElementById("acc-type").onchange=n=>E("acc",n.target.value),document.getElementById("acc-cancel").onclick=Modal.close,document.getElementById("acc-save").onclick=async()=>{const n=d(t=>document.getElementById(t).value.trim(),"text"),r=d((t,b=0)=>{const p=parseFloat(n(t));return isNaN(p)?b:p},"money"),c=d((t,b=null)=>{const p=parseInt(n(t));return isNaN(p)?b:p},"int"),l=n("acc-name");if(!l){toast("Informe o nome","error");return}const u=n("acc-type"),m=u==="voucher",f=!m&&u!=="credit",y={user_id:parseInt(n("acc-user-id")),name:l,type:u,bank:n("acc-bank"),balance:r(m?"acc-benefit-balance":"acc-balance"),color:a,credit_limit:r("acc-limit",null),closing_day:c("acc-closing"),due_day:c("acc-due"),agency:m?null:n("acc-agency")||null,account_number:m?null:n("acc-account-number")||null,overdraft_limit:f?r("acc-overdraft"):0,banricompras_limit:f?r("acc-banricompras"):0,credit_minuto_limit:f?r("acc-credit-minuto"):0,benefit_type:m?n("acc-benefit-type"):null,benefit_monthly_credit:m?r("acc-benefit-credit"):0,benefit_credit_day:m?c("acc-benefit-day",1):1,card_last_digits:n("acc-card-last-digits")||null,asset_class:n("acc-asset-class")};s&&(y.id=e.id);const v=await(s?window.api.accounts.update(y):window.api.accounts.create(y));if(v&&v.error){toast(`N\xE3o deu para salvar: ${v.error}`,"error");return}toast("Salvo!"),Modal.close(),x()}}d(C,"openAccountModal");function T(e){Modal.open("Passar dinheiro entre contas",`
    <p class="more-options-hint">Isso n\xE3o conta como gasto. O app s\xF3 anota: a transfer\xEAncia \xE9 feita no seu banco.</p>
    <div class="form-group"><label>Saiu de</label><select id="tf-from">${optionsHtml(e,null,s=>`${H(s.name)} (${fmt.currency(s.balance)})`)}</select></div>
    <div class="form-group"><label>Entrou em</label><select id="tf-to"><option value="">Escolha\u2026</option>${optionsHtml(e)}</select></div>
    <div class="form-row">
      <div class="form-group"><label>Valor (R$)</label><input type="number" id="tf-amount" step="0.01" min="0" placeholder="0,00"></div>
      <div class="form-group"><label>Data</label><input type="date" id="tf-date" value="${fmt.todayUtc()}"></div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="tf-cancel">Cancelar</button>
      <button class="btn btn-primary" id="tf-save">Passar</button>
    </div>
  `),document.getElementById("tf-cancel").onclick=Modal.close,document.getElementById("tf-save").onclick=async()=>{const s=parseInt(document.getElementById("tf-from").value),o=parseInt(document.getElementById("tf-to").value),a=parseFloat(document.getElementById("tf-amount").value),n=document.getElementById("tf-date").value;if(!o){toast("Escolha a conta onde o dinheiro entrou","error");return}if(s===o){toast("Escolha duas contas diferentes","error");return}if(!a||a<=0){toast("Informe o valor","error");return}const r=await window.api.accounts.transfer({from_account_id:s,to_account_id:o,amount:a,date:n,user_id:State.user.id});if(r?.error){toast(r.error,"error");return}toast("Dinheiro passado de uma conta para a outra!"),Modal.close(),x()}}d(T,"openTransferModal");async function B(e){const s=e.filter(t=>t.type!=="credit"),o=await window.api.categories.getAll(State.user.id);let a=[];Modal.open("\u{1F4E5} Trazer extrato do banco",`
    <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px; line-height: 1.5;">
      Baixe o extrato no site ou app do banco e escolha o arquivo aqui (termina em .ofx ou .csv). O app anota tudo e avisa o que j\xE1 estava anotado.
    </div>

    <div class="form-row" style="margin-bottom: 14px;">
      <div class="form-group" style="flex: 1;">
        <label style="font-size: 12px; font-weight: 700;">De qual conta \xE9?</label>
        <select id="import-target-account" style="width: 100%; padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary);">
          ${optionsHtml(s,null,t=>`${H(t.name)} (${fmt.currency(t.balance)})`)}
        </select>
      </div>
      <div class="form-group" style="flex: 1;">
        <label style="font-size: 12px; font-weight: 700;">Arquivo do extrato</label>
        <input type="file" id="import-file-input" accept=".ofx,.csv,.txt" style="width: 100%; padding: 6px; font-size: 12px;">
      </div>
    </div>

    <div id="import-preview-container" style="display: none; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-surface); padding: 12px; max-height: 320px; overflow-y: auto; margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <span id="import-count-badge" style="font-weight: 700; color: var(--text-primary); font-size: 12.5px;">0 lan\xE7amentos encontrados</span>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-all-import" style="font-size: 12px;">Marcar ou desmarcar todos</button>
      </div>
      <div id="import-table-wrapper" style="overflow-x: auto;"></div>
    </div>

    <div class="modal-footer" style="padding: 0; border: none; margin-top: 14px; display: flex; justify-content: flex-end; gap: 10px;">
      <button class="btn btn-secondary" id="import-cancel">Cancelar</button>
      <button class="btn btn-primary" id="import-confirm" disabled style="opacity: 0.5;">Trazer lan\xE7amentos</button>
    </div>
  `,!0);const n=document.getElementById("import-target-account"),r=document.getElementById("import-preview-container"),c=document.getElementById("import-count-badge"),l=document.getElementById("import-table-wrapper"),u=document.getElementById("import-confirm");document.getElementById("import-cancel").onclick=Modal.close,document.getElementById("import-file-input").onchange=t=>{const b=t.target.files[0];if(!b)return;const p=new FileReader;p.onload=async()=>{try{await m(p.result,b.name.toLowerCase().endsWith(".ofx"))}catch(i){console.error("Erro ao ler extrato:",i),toast("N\xE3o deu para ler o arquivo: "+i.message,"error")}},p.readAsText(b)};async function m(t,b){const i=(b?await window.api.importer.parseOfx(t):await window.api.importer.parseCsv(t))?.transactions||[];if(i.length===0){toast("N\xE3o achamos lan\xE7amentos neste arquivo.","warning");return}let h=[];try{h=await window.api.accounts.reconcileOfx({accountId:parseInt(n.value)||e[0]?.id,transactions:i,userId:State.user.id})}catch(g){console.warn("Erro ao rodar fuzzy reconciliation:",g)}a=(h?.length>0?h:i).map((g,N)=>({...g,id_temp:N,selected:!0,action:g.suggested_action||(g.match_candidate?"match":"create"),candidate_id:g.match_candidate?.id||null,category_id:(o.find(J=>J.name.toLowerCase()===(g.suggestedCategory||"").toLowerCase())||o[0])?.id||null})),y(),r.style.display="block",v()}d(m,"loadStatement");function f(t){return`
      <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); background: ${t.selected?t.action==="match"?"rgba(16,185,129,0.05)":"transparent":"rgba(0,0,0,0.2)"}; opacity: ${t.selected?"1":"0.5"};">
        <td style="padding: 6px 8px;">
          <input type="checkbox" class="import-chk" data-idx="${t.id_temp}" ${t.selected?"checked":""}>
        </td>
        <td style="padding: 6px 8px; white-space: nowrap; color: var(--text-muted);">${H(fmt.date(t.date))}</td>
        <td style="padding: 6px 8px; font-weight: 500;">
          <input type="text" class="import-desc-edit" data-idx="${t.id_temp}" value="${H(t.description||"")}" style="background: transparent; border: 1px solid transparent; color: var(--text-primary); width: 100%; font-size: 12px;">
        </td>
        <td style="padding: 6px 8px;">
          ${t.match_candidate?`
            <select class="import-action-select" data-idx="${t.id_temp}" style="padding: 3px 6px; font-size: 12px; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3); border-radius: 4px; color: #34d399; font-weight: 600;">
              <option value="match" ${t.action==="match"?"selected":""}>\u{1F7E2} J\xE1 estava anotado: "${H(t.match_candidate.description)}" (${fmt.currency(t.match_candidate.amount)})</option>
              <option value="create" ${t.action==="create"?"selected":""}>\u{1F535} \xC9 outro, anotar novo</option>
            </select>
          `:`
            <span class="badge badge-blue" style="font-size: 12px; padding: 3px 6px; border-radius: 4px; background: rgba(59,130,246,0.12); color: #60a5fa;">\u2795 Anotar novo</span>
          `}
        </td>
        <td style="padding: 6px 8px;">
          <select class="import-cat-select" data-idx="${t.id_temp}" style="padding: 3px 6px; font-size: 12px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 4px; color: var(--text-primary);">
            ${optionsHtml(o,t.category_id,p=>`${H(p.icon)} ${H(p.name)}`)}
          </select>
        </td>
        <td style="padding: 6px 8px; text-align: right; font-weight: 700; color: ${t.type==="income"?"var(--accent-light)":"#f87171"};">
          ${t.type==="income"?"+":"-"}${fmt.currency(t.amount)}
        </td>
      </tr>`}d(f,"previewRowHtml");function y(){const t=a.filter(p=>p.match_candidate).length;c.innerHTML=`
      <span>${a.length} lan\xE7amentos encontrados no extrato</span>
      ${t>0?`<span style="background: rgba(16,185,129,0.15); color: #34d399; padding: 2px 8px; border-radius: 10px; font-weight: 700; margin-left: 8px;">\u2728 ${t} ${t===1?"j\xE1 estava anotado":"j\xE1 estavam anotados"}</span>`:""}
    `,l.innerHTML=`
      <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); text-align: left; color: var(--text-muted);">
            <th style="padding: 6px 8px; width: 30px;">\u2713</th>
            <th style="padding: 6px 8px;">Data</th>
            <th style="padding: 6px 8px;">No extrato</th>
            <th style="padding: 6px 8px;">O que fazer</th>
            <th style="padding: 6px 8px;">Tipo</th>
            <th style="padding: 6px 8px; text-align: right;">Valor</th>
          </tr>
        </thead>
        <tbody>${a.map(f).join("")}</tbody>
      </table>
    `;const b=d((p,i)=>l.querySelectorAll(p).forEach(h=>{h.onchange=()=>i(a[parseInt(h.dataset.idx)],h)}),"onFieldChange");b(".import-chk",(p,i)=>{p.selected=i.checked,y(),v()}),b(".import-action-select",(p,i)=>{p.action=i.value,y()}),b(".import-desc-edit",(p,i)=>{p.description=i.value.trim()}),b(".import-cat-select",(p,i)=>{p.category_id=parseInt(i.value)})}d(y,"renderPreviewTable");function v(){const t=a.filter(b=>b.selected).length;u.disabled=t===0,u.style.opacity=t===0?"0.5":"1",u.textContent=`Trazer ${t} ${t===1?"lan\xE7amento":"lan\xE7amentos"}`}d(v,"updateConfirmButton"),document.getElementById("btn-toggle-all-import").onclick=()=>{const t=a.some(b=>!b.selected);a.forEach(b=>{b.selected=t}),y(),v()},u.onclick=async()=>{const t=a.filter(p=>p.selected);if(t.length===0)return;const b=parseInt(n.value);if(!b){toast("Escolha de qual conta \xE9 o extrato.","error");return}try{u.disabled=!0,u.textContent="Trazendo\u2026";const p=await window.api.accounts.executeReconciliation({accountId:b,reconciliations:t.map(i=>({fitid:i.fitid,date:i.date,amount:i.amount,type:i.type,description:i.description,categoryId:i.category_id,action:i.action,candidateId:i.action==="match"?i.candidate_id:null})),userId:State.user.id});p&&p.success?(toast(`Pronto! ${t.length} ${t.length===1?"lan\xE7amento trazido":"lan\xE7amentos trazidos"}.`),Modal.close(),x(),renderDashboard()):(toast("N\xE3o deu para trazer: "+(p?.error||"tente de novo"),"error"),v())}catch(p){toast("N\xE3o deu para trazer: "+p.message,"error"),v()}}}d(B,"openImportStatementModal"),window.ChunkLoader.registerChunkExports("accounts",{renderAccounts:typeof x<"u"?x:void 0,openAccountHubModal:typeof w<"u"?w:void 0,openAccountModal:typeof C<"u"?C:void 0,openTransferModal:typeof T<"u"?T:void 0,openImportStatementModal:typeof B<"u"?B:void 0})})();})();
