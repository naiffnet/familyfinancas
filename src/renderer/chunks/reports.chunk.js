(()=>{var ft=Object.defineProperty;var d=(I,T)=>ft(I,"name",{value:T,configurable:!0});(function(){"use strict";async function I(s){s.innerHTML='<div class="rs-loading">Preparando o resumo\u2026</div>';const t=j(),{userId:o,month:i,year:c}=t,a=d(e=>Promise.resolve(e).catch(()=>null),"safe"),[p,n,m,u,b]=await Promise.all([a(window.api.reports.getCashflow(t)),a(window.api.reports.getPredictiveCashflow({userId:o,days:30})),a(window.api.recurring.getSubscriptionRadar(o)),a(window.api.reports.getInterestAudit(t)),a(window.api.dashboard.getSummary(t))]),l=Array.isArray(p)?p:[],h=d(e=>(Number(e.amount)||0)+(Number(e.penalty_amount)||0)-(Number(e.discount_amount)||0),"net"),r=d(e=>e.is_paid===1||e.is_paid===!0,"paid"),f=l.filter(e=>e.type==="income"&&r(e)).reduce((e,g)=>e+h(g),0),w=l.filter(e=>e.type==="expense"&&r(e)).reduce((e,g)=>e+h(g),0),_=l.filter(e=>e.type==="expense"&&!r(e)).reduce((e,g)=>e+(Number(g.amount)||0),0),S=f-w,O=fmt.monthYear(i,c),v={};let C=0;for(const e of l){if(e.type!=="expense")continue;const g=Number(e.amount)||0;if(g<=0)continue;C+=g;const $=e.category_name||"Outros";v[$]=v[$]||{name:$,icon:e.category_icon||"\u{1F4B8}",color:e.category_color||"#10b981",amount:0},v[$].amount+=g}const y=Object.values(v).sort((e,g)=>g.amount-e.amount).slice(0,3),A=d(e=>C>0?Math.round(e/C*100):0,"pct"),{totalPenalty:z=0,totalDiscount:W=0,penaltyCount:B=0}=u?.summary||{},rt=fmt.dateDb(new Date),st=new Map((b?.accounts||[]).filter(e=>e.type==="credit").map(e=>[e.id,e])),nt=d(e=>{const g=st.get(e.account_id),$=g?getCardInvoiceRef(e.date,g.closing_day,g.due_day):null;return $?$.dueDate:String(e.date||"").split(" ")[0]},"dueDateOf"),M=[...l,...b?.overduePreviousItems||[]].some(e=>e.type==="expense"&&!r(e)&&Number(e.amount)>0&&nt(e)<rt),it=b?M?"Voc\xEA tem contas atrasadas que podem gerar juros.":"Nenhuma conta em atraso.":"Nenhum juro ou multa registrado neste m\xEAs.",dt=Number(m?.totalMonthly||0),N=Number(m?.totalAnnual||0),L=(m?.subscriptions||[]).length,D=f>0?Math.round(S/f*100):0,R=!!n?.hasNegativeRisk,E=Object.values(v).filter(e=>!/moradia|aluguel|casa|sa[uú]de|educa|escola|imposto|d[ií]vida/i.test(e.name)).sort((e,g)=>g.amount-e.amount)[0],V=Number(n?.minProjectedBalance||0),ct=Number(n?.finalProjectedBalance||0),lt=z>0?`Voc\xEA pagou <b class="money-num">${fmt.currency(z)}</b> s\xF3 de juros e multas. Pagar as contas no dia certo \xE9 dinheiro que fica com voc\xEA.`:R?`Em ${H(fmt.date(n.firstNegativeDate))} pode faltar <b class="money-num">${fmt.currency(Math.abs(V))}</b>. Veja o que d\xE1 para adiar.`:y[0]&&A(y[0].amount)>=40?E&&E.name!==y[0].name?`<b>${escapeHtml(y[0].name)}</b> \xE9 seu maior gasto. Para economizar, comece por <b>${escapeHtml(E.name)}</b>: <b class="money-num">${fmt.currency(E.amount)}</b> no m\xEAs.`:`<b>${escapeHtml(y[0].name)}</b> \xE9 seu maior gasto: de cada R$ 100, R$ ${A(y[0].amount)} foram para l\xE1.`:N>0?`As assinaturas custam <b class="money-num">${fmt.currency(N)}</b> por ano. Vale conferir se todas ainda s\xE3o usadas.`:"Continue anotando os gastos do dia a dia: quanto mais completo, mais certeiro fica o resumo.",pt=(E||y[0])?.name,k=z>0?["tab","interest","Ver os juros"]:R?["tab","forecast","Ver os pr\xF3ximos 30 dias"]:y[0]&&A(y[0].amount)>=40?["category",pt,"Ver esses gastos"]:N>0?["tab","subscriptions","Ver assinaturas"]:null,P=d(({q:e,a:g,cls:$="",detail:mt,tab:ut,action:gt})=>`
    <article class="rs-q ${$}">
      <div class="rs-q-title">${e}</div>
      <div class="rs-q-answer">${g}</div>
      <div class="rs-q-detail">${mt}</div>
      ${gt||`<button type="button" class="rs-q-link" data-goto-tab="${ut}">Ver detalhes</button>`}
    </article>`,"card");s.innerHTML=`
    <section class="rs-hero ${S>=0?"ok":"bad"}">
      <div class="rs-hero-label">Em ${escapeHtml(O)}${_>0?", at\xE9 agora":""}</div>
      <div class="rs-hero-value money-num">${S>=0?"Sobrou":"Faltou"} ${fmt.currency(Math.abs(S))}</div>
      <div class="rs-hero-row">
        <span>Entrou <b class="money-num">${fmt.currency(f)}</b></span>
        <span>Saiu <b class="money-num">${fmt.currency(w)}</b></span>
        ${_>0?`<span>Ainda falta pagar <b class="money-num">${fmt.currency(_)}</b></span>`:""}
      </div>
    </section>

    <div class="rs-grid">
      ${P({q:"Onde mais gastei?",a:y[0]?`${H(y[0].icon)} ${escapeHtml(y[0].name)}`:"Nenhum gasto ainda",detail:y.length?y.map(e=>`<button type="button" class="rs-cat" data-spending-category="${H(e.name)}">${escapeHtml(e.name)}: <b class="money-num">${fmt.currency(e.amount)}</b> \u203A</button>`).join(""):"Anote seus gastos para ver para onde o dinheiro vai.",tab:"categories"})}
      ${P({q:"Vai faltar dinheiro?",a:n?R?"\u26A0\uFE0F Pode faltar":"\u2705 N\xE3o, pelo que est\xE1 previsto":"Sem previs\xE3o",cls:R?"bad":"ok",detail:n?R?`Em ${H(fmt.date(n.firstNegativeDate))} o saldo pode ficar em <b class="money-num">${fmt.currency(V)}</b>.`:`No dia mais apertado dos pr\xF3ximos 30 dias voc\xEA deve ter <b class="money-num">${fmt.currency(V)}</b>. Daqui a 30 dias, <b class="money-num">${fmt.currency(ct)}</b>.`:"Cadastre suas contas para o app prever o saldo.",tab:"forecast"})}
      ${P({q:"Quanto sobrou?",a:f>0?`${D>0?`R$ ${D} de cada R$ 100`:"Nada ainda"}`:"\u2014",cls:D>=10?"ok":D<0?"bad":"warn",detail:f>0?S>=0?`Sobraram <b class="money-num">${fmt.currency(S)}</b>${_>0?` at\xE9 agora, mas ainda faltam <b class="money-num">${fmt.currency(_)}</b> para pagar`:""}. Guardar 10% ou mais por m\xEAs j\xE1 \xE9 um \xF3timo come\xE7o.`:"Saiu mais do que entrou. Vale olhar os maiores gastos para equilibrar.":"Anote o que voc\xEA recebe para calcular.",tab:"dre"})}
      ${P({q:"Quanto pago de assinaturas?",a:`<span class="money-num">${fmt.currency(dt)}</span> por m\xEAs`,detail:L?`${L} servi\xE7o${L>1?"s":""} \xB7 <b class="money-num">${fmt.currency(N)}</b> por ano.`:"Nenhuma assinatura cadastrada.",tab:"subscriptions"})}
      ${P({q:"Paguei juros por atraso?",a:z>0?`Sim, <span class="money-num">${fmt.currency(z)}</span>`:M?"Cuidado":"\u{1F389} N\xE3o",cls:z>0?"bad":M?"warn":"ok",detail:z>0?`${B} conta${B>1?"s":""} paga${B>1?"s":""} com atraso neste m\xEAs.`:`${it}${W>0?` E voc\xEA ainda economizou <b class="money-num">${fmt.currency(W)}</b> com descontos.`:""}`,tab:"interest",action:!(z>0)&&M?'<button type="button" class="rs-q-link" data-action="navigate" data-page="dashboard">Ver contas atrasadas</button>':""})}
    </div>

    <section class="rs-tip">
      <span class="rs-tip-icon" aria-hidden="true">\u{1F4A1}</span>
      <div><b>Dica do m\xEAs</b><br>${lt}
        ${k?`<button type="button" class="rs-q-link" ${k[0]==="tab"?`data-goto-tab="${k[1]}"`:`data-spending-category="${H(k[1])}"`}>${k[2]}</button>`:""}</div>
    </section>
  `,s.querySelectorAll("[data-spending-category]").forEach(e=>{e.onclick=()=>openCategorySpendingModal(e.dataset.spendingCategory,l,[])}),s.querySelectorAll("[data-goto-tab]").forEach(e=>{e.addEventListener("click",()=>{document.querySelector(`.report-tab[data-tab="${e.dataset.gotoTab}"]`)?.click(),window.scrollTo({top:0,behavior:"smooth"})})})}d(I,"renderReportsSummary");async function T(s){const t=await window.api.reports.getCashflow(j()),o=d(n=>t.filter(m=>m.type===n).reduce((m,u)=>m+(u.amount||0)+(u.penalty_amount||0)-(u.discount_amount||0),0),"sumOf"),i=o("income"),c=o("expense"),a=t.some(n=>!n.is_paid),p=d((n,m,u)=>`
    <div class="card" style="text-align:center"><div style="color:var(--text-muted);font-size:12px;margin-bottom:6px">${n}</div><div style="font-size:20px;font-weight:800;color:${u}">${fmt.currency(m)}</div></div>`,"total");s.innerHTML=`
    ${x("Tudo o que entra e sai no m\xEAs, j\xE1 contando o que falta pagar.")}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px">
      ${p(a?"Entra no m\xEAs":"Entrou",i,"var(--accent-light)")}
      ${p(a?"Sai no m\xEAs":"Saiu",c,"#f87171")}
      ${p(a?"Vai sobrar depois de pagar tudo":"Sobrou",i-c,i-c>=0?"var(--accent-light)":"#f87171")}
    </div>
    <div class="card"><div class="table-wrapper"><table class="table-cards">
      <thead><tr><th>Dia</th><th>O que foi</th><th>Tipo</th><th>Conta</th><th>Entrou ou saiu</th><th class="text-right">Valor</th></tr></thead>
      <tbody>${t.length===0?'<tr><td colspan="6" class="no-data">Nada anotado neste m\xEAs</td></tr>':t.map(n=>{const m=n.type==="income",u=(n.amount||0)+(n.is_paid?(n.penalty_amount||0)-(n.discount_amount||0):0),b=n.is_paid&&(n.penalty_amount>0||n.discount_amount>0);return`<tr>
            <td style="color:var(--text-muted)">${H(fmt.date(n.date))}</td>
            <td class="tc-main">
              ${H(n.description||"\u2014")}
              <div class="tc-sub">${H(fmt.date(n.date))} \xB7 ${H(n.category_name||"Sem tipo")} \xB7 ${H(n.account_name||"\u2014")}</div>
              ${b?`<div style="font-size:12px;color:var(--text-muted)">Valor da conta: ${fmt.currency(n.amount)}${n.penalty_amount>0?` (+${fmt.currency(n.penalty_amount)} juros)`:""}${n.discount_amount>0?` (-${fmt.currency(n.discount_amount)} desconto)`:""}</div>`:""}
            </td>
            <td>${H(n.category_icon||"")} ${H(n.category_name||"\u2014")}</td>
            <td>${H(n.account_name||"\u2014")}</td>
            <td><span class="badge ${m?"badge-green":"badge-red"}">${m?"Entrada":"Sa\xEDda"}</span></td>
            <td class="tc-val text-right" style="font-weight:700;color:${m?"var(--accent-light)":"#f87171"}">${m?"+":"-"}${fmt.currency(u)}</td>
          </tr>`}).join("")}
      </tbody></table></div></div>`}d(T,"renderReportsCashflow");async function U(s){const t=await window.api.reports.getCashflow(j());s.innerHTML=`
    ${x("Em que tipo de coisa o dinheiro foi gasto (mercado, casa, lazer\u2026).")}
    <div class="card" id="categories-report-interactive-wrapper"></div>`,setupCategoryInteractiveChart("categories-report-interactive-wrapper","repCat",t)}d(U,"renderReportsCategories");async function K(s){const t=await window.api.reports.getPersonalDRE(j()),o=t.isSurplus?"#34d399":"#f87171",i=t.isSurplus?"#10b981":"#ef4444",c=t.financialResult.net,a=d(m=>t.grossIncome>0?Math.round(m/t.grossIncome*100):0,"pctOfIncome"),p=d((m,u,b,l)=>`
    <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
      <td style="padding: 10px 16px 10px 32px; color: var(--text-muted);">${m}</td>
      <td class="text-right" style="padding: 10px 16px; color: ${b}; font-weight: 600;">${u}</td>
      <td class="text-right" style="padding: 10px 16px; color: var(--text-muted);">${l}</td>
    </tr>`,"itemRow"),n=d((m,u,b,l)=>`
    <tr style="background: ${l}; font-weight: 700; border-bottom: 1px solid var(--border);">
      <td style="padding: 10px 16px;">${m}</td>
      <td class="text-right" style="padding: 10px 16px; color: ${b}; font-size: 14px;">${fmt.currency(u)}</td>
      <td class="text-right" style="padding: 10px 16px; color: var(--text-muted);">${a(u)}%</td>
    </tr>`,"subtotalRow");s.innerHTML=`
    ${x("O m\xEAs em etapas: o que entrou, quanto foi para o essencial, quanto foi para o resto e quanto sobrou.")}

    ${q([{label:"\u{1F4B5} Tudo o que entrou",value:fmt.currency(t.grossIncome||0),note:"Sal\xE1rios e outras entradas",color:"#34d399",border:"#10b981"},{label:"\u{1F6E1}\uFE0F Sobra depois do essencial",value:fmt.currency(t.contributionMargin1||0),note:"Depois de casa, mercado, sa\xFAde e escola",color:"#60a5fa",border:"#3b82f6"},{label:"\u{1F3AF} Quanto sobrou no m\xEAs",value:fmt.currency(t.netResult||0),note:`${H(Math.round(t.savingsRatePct))} de cada R$ 100 que entraram`,color:o,border:i}])}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
        <span>\u{1F4D1} O m\xEAs passo a passo</span>
        <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">${H(fmt.monthYear(State.currentMonth,State.currentYear))}</span>
      </h3>

      <div class="table-wrapper">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            <tr style="background: rgba(16,185,129,0.06); font-weight: 800; border-bottom: 1px solid var(--border);">
              <td style="padding: 12px 16px;">(+) Tudo o que entrou</td>
              <td class="text-right" style="padding: 12px 16px; color: #34d399; font-size: 15px;">${fmt.currency(t.grossIncome)}</td>
              <td class="text-right" style="padding: 12px 16px; color: var(--text-muted); width: 90px;">100%</td>
            </tr>
            ${p("(\u2212) Gastos essenciais (casa, mercado, sa\xFAde, escola)",`-${fmt.currency(t.totalEssential)}`,"#f87171",`${H(Math.round(t.essentialPct))}%`)}
            ${n("(=) Sobra depois do essencial",t.contributionMargin1,"#60a5fa","rgba(59,130,246,0.06)")}
            ${p("(\u2212) Outros gastos (lazer, assinaturas, compras)",`-${fmt.currency(t.totalLifestyle)}`,"#f87171",`${H(Math.round(t.lifestylePct))}%`)}
            ${n("(=) Sobra antes de juros e descontos",t.operatingResult,"var(--text-primary)","rgba(255,255,255,0.02)")}
            ${p("(\xB1) Descontos menos juros",c>=0?`+${fmt.currency(c)}`:`-${fmt.currency(Math.abs(c))}`,c>=0?"#34d399":"#f87171","\u2014")}
            <tr style="background: ${t.isSurplus?"rgba(16,185,129,0.12)":"rgba(239,68,68,0.12)"}; font-weight: 900; border-top: 2px solid ${i};">
              <td style="padding: 14px 16px; font-size: 14.5px;">(=) Quanto sobrou (ou faltou) no m\xEAs</td>
              <td class="text-right" style="padding: 14px 16px; color: ${o}; font-size: 17px;">${fmt.currency(t.netResult)}</td>
              <td class="text-right" style="padding: 14px 16px; color: var(--text-primary); font-weight: 800;">${H(Math.round(t.savingsRatePct))}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>`}d(K,"renderReportsDre");async function X(s){const t=await window.api.reports.getInterestAudit(j())||{},{totalPenalty:o=0,totalDiscount:i=0,penaltyCount:c=0,discountCount:a=0,avgDaysLate:p=0,avgDailyRate:n=0}=t.summary||{},m=t.byCategory||[],u=t.transactions||[],b=d((r,f,w,{nameOf:_,colorOf:S,showPct:O=!1})=>`
    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
        <span>${r}</span>
        <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">${f}</span>
      </h3>
      ${w.length===0?'<div style="color:var(--text-muted);font-size:12px;text-align:center;padding:16px">Nenhum juro registrado no per\xEDodo.</div>':`
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${w.map((v,C)=>{const y=o>0?Math.round((v.total_penalty||0)/o*100):0;return`
              <div>
                <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
                  <span>${_(v,C)} <span style="color:var(--text-muted);font-size:12px">(${H(v.count||0)}x)</span></span>
                  <span style="font-weight: 700; color: #f87171;">${fmt.currency(v.total_penalty||0)}${O?` <span style="font-size:12px;color:var(--text-muted)">(${y}%)</span>`:""}</span>
                </div>
                <div style="height: 6px; background: rgba(255,255,255,0.06); border-radius: 4px; overflow: hidden;">
                  <div style="height: 100%; width: ${y}%; background: ${S(v)}; border-radius: 4px;"></div>
                </div>
              </div>`}).join("")}
        </div>`}
    </div>`,"breakdown"),l=d(r=>r>0?`<span style="color:#f87171;font-weight:700">${H(r)} dia(s) de atraso</span>`:r<0?`<span style="color:var(--accent-light);font-weight:700">${Math.abs(r)} dia(s) adiantado</span>`:'<span style="color:var(--text-muted)">no dia</span>',"delayLabel"),h=d(r=>{const f=(r.penalty_amount||0)>0,w=(r.discount_amount||0)>0;return`
      <tr>
        <td style="color:var(--text-muted)">${H(fmt.date(r.due_date||r.date))}</td>
        <td style="font-weight:600;color:var(--text-primary)">${H(fmt.date(r.payment_date||r.date))}</td>
        <td>${l(r.days_late||0)}</td>
        <td class="tc-main" style="font-weight:600">${H(r.description||"\u2014")}
          <div class="tc-sub">Vencia ${H(fmt.date(r.due_date||r.date))} \xB7 pago ${H(fmt.date(r.payment_date||r.date))}<br>${f?`Juros: ${fmt.currency(r.penalty_amount)}`:`Desconto: ${fmt.currency(r.discount_amount)}`} \xB7 ${l(r.days_late||0)}</div>
        </td>
        <td>${H(r.category_icon||"")} ${H(r.category_name||"\u2014")}</td>
        <td>${H(r.account_name||"\u2014")}</td>
        <td class="text-right" style="color:var(--text-muted)">${fmt.currency(r.amount)}</td>
        <td class="text-right" style="font-weight:700;color:${f?"#f87171":w?"var(--accent-light)":"var(--text-muted)"}">
          ${f?`+${fmt.currency(r.penalty_amount)}`:w?`-${fmt.currency(r.discount_amount)}`:"R$ 0,00"}
        </td>
        <td class="text-right" style="font-size:12px;color:${f?"#fbbf24":"var(--text-muted)"}">
          ${f&&r.daily_interest_pct?`${r.daily_interest_pct.toFixed(3)}% por dia`:"\u2014"}
        </td>
        <td class="tc-val text-right" style="font-weight:800;color:var(--text-primary)">${fmt.currency(r.net_paid)}</td>
      </tr>`},"auditRow");if(o<=0&&i<=0&&u.length===0){s.innerHTML=`
      ${x("Quanto voc\xEA pagou a mais por atrasar contas, e quanto economizou com descontos.")}
      <div class="card no-data">Voc\xEA n\xE3o pagou juros neste m\xEAs \u{1F389}</div>`;return}s.innerHTML=`
    ${x("Quanto voc\xEA pagou a mais por atrasar contas, e quanto economizou com descontos.")}

    ${q([{label:"\u26A0\uFE0F Pago a mais por atraso",value:fmt.currency(o),note:`Em ${c} pagamento(s)`,color:"#f87171",border:"#ef4444"},{label:"\u{1F3F7}\uFE0F Economizado com descontos",value:fmt.currency(i),note:`Em ${a} pagamento(s)`,color:"var(--accent-light)",border:"#10b981"},{label:"\u{1F4C5} Atraso m\xE9dio",value:`${Math.round(p)} <span style="font-size: 13px; font-weight: 600;">dias</span>`,note:"Dias de atraso, em m\xE9dia",color:"#fbbf24",border:"#f59e0b"},{label:"\u{1F4C8} Juros por dia de atraso",value:`${n.toFixed(2).replace(".",",")}%`,note:"M\xE9dia por dia de atraso",color:"#38bdf8",border:"#06b6d4"}])}

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 20px;">
      ${b("\u{1F4C2} Juros por tipo de gasto","",m,{nameOf:d(r=>`${H(r.category_icon||"\u{1F4C1}")} <strong>${H(r.category_name)}</strong>`,"nameOf"),colorOf:d(r=>H(r.category_color||"#ef4444"),"colorOf"),showPct:!0})}
      ${b("\u{1F3E2} Juros por empresa","Onde pagou mais juros",(t.bySupplier||[]).slice(0,6),{nameOf:d((r,f)=>`<strong style="color:var(--text-primary)">${f+1}. ${H(r.supplier)}</strong>`,"nameOf"),colorOf:d(()=>"#f59e0b","colorOf")})}
      ${b("\u{1F3E6} Juros por conta","De qual conta saiu",t.byAccount||[],{nameOf:d(r=>`\u{1F4B3} <strong>${H(r.account_name)}</strong>`,"nameOf"),colorOf:d(r=>H(r.account_color||"#3b82f6"),"colorOf")})}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">\u{1F4CB} Contas pagas com juros ou desconto</h3>
      <div class="table-wrapper">
        <table class="table-cards">
          <thead>
            <tr>
              <th>Vencia em</th>
              <th>Pago em</th>
              <th>Atraso</th>
              <th>Conta paga</th>
              <th>Tipo</th>
              <th>Saiu de</th>
              <th class="text-right">Valor da conta</th>
              <th class="text-right">Juros ou desconto</th>
              <th class="text-right">Juros por dia</th>
              <th class="text-right">Total pago</th>
            </tr>
          </thead>
          <tbody>
            ${u.length===0?'<tr><td colspan="10" class="no-data" style="padding:24px;text-align:center">Nenhum pagamento com juros ou desconto neste m\xEAs. \u{1F389}</td></tr>':u.map(h).join("")}
          </tbody>
        </table>
      </div>
    </div>`}d(X,"renderReportsInterest");async function Z(s){const[t,o]=await Promise.all([window.api.reports.getPatrimony({userId:State.user.id}),window.api.reports.getPatrimonyAllocation({userId:State.user.id})]),i=o?.distribution||[],c=o?.netWorth||0;s.innerHTML=`
    ${x("O que a fam\xEDlia tem (contas, investimentos, bens) menos o que deve (faturas e d\xEDvidas).")}

    ${q([{label:"\u{1F4B0} O que sobra depois das d\xEDvidas",value:fmt.currency(c),note:"Se pagasse tudo hoje",color:c>=0?"#10b981":"#f87171",border:"#10b981"},{label:"\u{1F3E6} Dinheiro e bens",value:fmt.currency(o?.totalAssets||0),note:"Contas, aplica\xE7\xF5es e bens",color:"#60a5fa",border:"#3b82f6"},{label:"\u{1F4B3} O que a fam\xEDlia deve",value:fmt.currency(o?.totalLiabilities||0),note:"O que falta pagar",color:"#f87171",border:"#ef4444"}])}

    <div class="card" style="margin-bottom: 20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 14px; flex-wrap:wrap; gap:8px;">
        <h3 style="font-size: 14.5px; font-weight: 700; margin: 0; display:flex; align-items:center; gap:8px;">
          <span>\u{1F6E1}\uFE0F</span> Onde o dinheiro est\xE1 guardado
        </h3>
        <span style="font-size: 12px; color: var(--text-muted);">
          ${o?.diversificationDiagnosis?`\u{1F4A1} <em>${H(o.diversificationDiagnosis)}</em>`:""}
        </span>
      </div>

      ${i.length===0?'<div style="color:var(--text-muted);font-size:12.5px;padding:16px;text-align:center">Nenhuma conta com dinheiro ainda.</div>':`
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
          ${i.map(a=>`
            <div style="background: var(--bg-surface); padding: 12px 14px; border-radius: var(--radius-sm); border: 1px solid var(--border); border-left: 3px solid ${H(a.color)};">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 6px;">
                <span style="font-size: 12.5px; font-weight: 700; color: var(--text-primary);">${H(a.icon)} ${H(a.name)}</span>
                <span style="font-size: 12px; font-weight: 800; color: ${H(a.color)};">${H(Math.round(a.percentage))}%</span>
              </div>
              <div style="font-size: 16px; font-weight: 800; color: var(--text-primary);">${fmt.currency(a.amount)}</div>
              <div style="height: 5px; background: rgba(255,255,255,0.06); border-radius: 3px; overflow: hidden; margin-top: 8px;">
                <div style="height: 100%; width: ${H(a.percentage)}%; background: ${H(a.color)}; border-radius: 3px;"></div>
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">\u{1F4C8} Como o que temos mudou (12 meses)</h3>
      <div class="chart-card" style="height:300px"><canvas id="chart-patrimony"></canvas></div>
    </div>`,State.charts.patrimony&&State.charts.patrimony.destroy(),State.charts.patrimony=new Chart(document.getElementById("chart-patrimony"),{type:"line",data:{labels:(t||[]).map(a=>a.month),datasets:[{label:"O que sobra depois das d\xEDvidas",data:(t||[]).map(a=>a.net),borderColor:"#10b981",backgroundColor:"rgba(16,185,129,0.1)",fill:!0,tension:.4,pointBackgroundColor:"#10b981",pointRadius:4}]},options:{...chartOptions("bar"),maintainAspectRatio:!1}})}d(Z,"renderReportsPatrimony");async function tt(s){const t=await window.api.recurring.getSubscriptionRadar(State.user.id),o=t?.subscriptions||[];s.innerHTML=`
    ${x("Servi\xE7os que cobram todo m\xEAs (streaming, academia, plano de sa\xFAde) e quanto custam no ano.")}

    ${q([{label:"\u{1F4F1} Assinaturas por m\xEAs",value:fmt.currency(t?.totalMonthly||0),note:`${o.length} assinatura(s) ativas`,color:"#c084fc",border:"#c084fc"},{label:"\u{1F4C5} Quanto custam no ano",value:`${fmt.currency(t?.totalAnnual||0)}<span style="font-size: 13px;">/ano</span>`,note:"Somando 12 meses",color:"#fbbf24",border:"#fbbf24"}])}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px;">\u{1F4CB} Seus servi\xE7os</h3>
      ${o.length===0?'<div style="color:var(--text-muted);font-size:12.5px;padding:16px;text-align:center">Nenhuma assinatura cadastrada em Contas & Gastos.</div>':`
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px;">
          ${o.map(i=>`
            <div style="padding: 12px 14px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 22px;">${H(i.category_icon||"\u{1F4F1}")}</span>
                <div>
                  <div style="font-weight: 700; font-size: 13px; color: var(--text-primary);">${H(i.name)}</div>
                  <div style="font-size: 12px; color: var(--text-muted);">Dia ${H(i.due_day||"\u2014")} \u2022 ${fmt.currency(i.annual_cost)}/ano</div>
                  ${i.price_change_alert?`<div style="font-size: 12px; color: #f87171; font-weight: 600; margin-top: 2px;">\u26A0\uFE0F ${H(i.price_change_alert)}</div>`:""}
                </div>
              </div>
              <div style="font-weight: 800; font-size: 14px; color: var(--text-primary);">
                ${fmt.currency(i.monthly_amount)}/m\xEAs
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>`}d(tt,"renderReportsSubscriptions");function et(s){return s>.01?{text:`Tem a receber: ${fmt.currency(s)}`,bg:"rgba(16,185,129,0.1)",color:"#34d399",border:"rgba(16,185,129,0.25)"}:s<-.01?{text:`Precisa passar: ${fmt.currency(Math.abs(s))}`,bg:"rgba(239,68,68,0.1)",color:"#f87171",border:"rgba(239,68,68,0.25)"}:{text:"Tudo certo",bg:"rgba(255,255,255,0.03)",color:"var(--text-muted)",border:"var(--border)"}}d(et,"_fairShareStatus");function at(s){const t=et(s.balance),o=H(s.avatarColor||"#3b82f6");return`
    <div class="card" style="border-top: 3px solid ${o}; position: relative;">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
        <div style="width: 38px; height: 38px; border-radius: 50%; background: ${o}; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px;">
          ${H((s.name||s.username||"?").charAt(0).toUpperCase())}
        </div>
        <div>
          <div style="font-weight: 700; font-size: 14px; color: var(--text-primary);">${H(s.name)}</div>
          <div style="font-size: 12px; color: var(--text-muted);">De cada R$ 100 da casa, traz <strong>R$ ${Math.round(s.incomeSharePct)}</strong></div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Recebe no m\xEAs:</span>
          <strong style="color: #10b981;">${fmt.currency(s.income)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Contas no nome da pessoa:</span>
          <strong>${fmt.currency(s.paidExpenses)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Parte justa de cada um:</span>
          <strong style="color: #3b82f6;">${fmt.currency(s.targetFairShare)}</strong>
        </div>
      </div>

      <div style="padding: 10px; border-radius: 6px; text-align: center; font-size: 12.5px; font-weight: 700; background: ${t.bg}; color: ${t.color}; border: 1px solid ${t.border};">
        ${t.text}
      </div>
    </div>`}d(at,"_fairShareMemberCard");async function Q(s){const t=State.fairShareMode||"proportional",o=await window.api.reports.getFamilyFairShare({...j(),mode:t}),i=o.settlements||[],c=d((p,n,m)=>`
    <button id="${p}" class="btn btn-sm ${t===n?"btn-primary":"btn-secondary"}" style="font-size: 12px;">
      ${m}
    </button>`,"modeBtn");s.innerHTML=`
    ${x("Uma divis\xE3o justa das contas da casa: quem ganha mais paga mais, ou partes iguais.")}

    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; background: rgba(255,255,255,0.03); padding: 4px; border-radius: 8px; border: 1px solid var(--border);">
        ${c("btn-fair-prop","proportional","Quem ganha mais paga mais")}
        ${c("btn-fair-equal","equal","Partes iguais")}
      </div>
      <div style="font-size: 12.5px; color: var(--text-muted);">
        Entra na casa: <strong style="color:#10b981;">${fmt.currency(o.totalIncome||0)}</strong> \u2022 Contas da casa: <strong style="color:#f87171;">${fmt.currency(o.totalExpenses||0)}</strong>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px;">
      ${(o.members||[]).map(at).join("")}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; gap: 8px;">
        <span>\u{1F4B8}</span> Acerto de contas
      </h3>
      ${i.length===0?`
        <div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 13px;">
          \u{1F389} Tudo certo entre voc\xEAs neste m\xEAs.
        </div>
      `:`
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${i.map(p=>`
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-radius: 8px; background: rgba(59,130,246,0.06); border: 1px solid rgba(59,130,246,0.2);">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 20px;">\u{1F504}</span>
                <div>
                  <div style="font-weight: 700; font-size: 13.5px; color: var(--text-primary);">
                    <strong>${H(p.fromName)}</strong> passa para <strong>${H(p.toName)}</strong>
                  </div>
                  <div style="font-size: 12px; color: var(--text-muted);">Para dividir as contas do m\xEAs de forma justa</div>
                </div>
              </div>
              <div style="font-size: 16px; font-weight: 800; color: #60a5fa;">
                ${fmt.currency(p.amount)}
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>`;const a=d(p=>()=>{State.fairShareMode=p,Q(s)},"switchTo");document.getElementById("btn-fair-prop").addEventListener("click",a("proportional")),document.getElementById("btn-fair-equal").addEventListener("click",a("equal"))}d(Q,"renderReportsFairShare");async function ot(s){const t=await window.api.reports.getPredictiveCashflow({userId:State.user.id,days:30}),o=t.timeline||[],i=t.hasNegativeRisk,c=d(a=>{const[,p,n]=a.split("-");return`${n}/${p}`},"dayMonth");s.innerHTML=`
    ${x("Como o saldo das contas deve ficar nos pr\xF3ximos 30 dias, contando o que vai entrar e as contas a pagar.")}

    ${q([{label:"\u{1F3E6} Quanto tem hoje",value:fmt.currency(t.initialBalance||0),note:"Bancos e dinheiro na m\xE3o",color:"#60a5fa",border:"#3b82f6"},{label:"\u{1F4C9} Dia mais apertado",value:fmt.currency(t.minProjectedBalance||0),note:i?`\u26A0\uFE0F Pode faltar em ${H(fmt.date(t.firstNegativeDate))}`:"\u{1F7E2} N\xE3o deve faltar",color:i?"#f87171":"#34d399",border:i?"#ef4444":"#10b981"},{label:"\u{1F3AF} Daqui a 30 dias",value:fmt.currency(t.finalProjectedBalance||0),note:"Quanto deve ter",color:t.finalProjectedBalance>=0?"#10b981":"#f87171",border:"#10b981"}])}

    ${t.overdueExpense>0?`<p class="rs-intro">\u26A0\uFE0F J\xE1 conta <strong class="money-num">${fmt.currency(t.overdueExpense)}</strong> de contas atrasadas, como se fossem pagas hoje.</p>`:""}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">\u{1F4C5} Dia a dia (pr\xF3ximos 30 dias)</h3>
      <div style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px;">
        ${o.map(a=>`
          <div style="flex: 0 0 112px; padding: 10px 8px; border-radius: 8px; background: ${a.isNegative?"rgba(239,68,68,0.08)":"rgba(255,255,255,0.02)"}; border: 1px solid ${a.isNegative?"rgba(239,68,68,0.25)":"rgba(255,255,255,0.05)"}; text-align: center;">
            <div style="font-size: 12px; color: var(--text-muted); text-transform: uppercase;">${H(a.dayOfWeek)}</div>
            <div style="font-size: 12px; font-weight: 700; color: var(--text-primary); margin: 3px 0;">${H(c(a.date))}</div>
            <div style="font-size: 12px; font-weight: 800; color: ${a.isNegative?"#f87171":"#34d399"};">
              ${fmt.currency(a.projectedBalance)}
            </div>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">\u{1F4C8} Quanto deve ter em cada dia</h3>
      <div class="chart-card" style="height:300px"><canvas id="chart-forecast"></canvas></div>
    </div>`,State.charts.forecast&&State.charts.forecast.destroy(),State.charts.forecast=new Chart(document.getElementById("chart-forecast"),{type:"line",data:{labels:o.map(a=>c(a.date)),datasets:[{label:"Quanto deve ter (R$)",data:o.map(a=>a.projectedBalance),borderColor:i?"#f87171":"#8b5cf6",backgroundColor:i?"rgba(239,68,68,0.1)":"rgba(139,92,246,0.1)",fill:!0,tension:.3,pointBackgroundColor:o.map(a=>a.isNegative?"#ef4444":"#8b5cf6"),pointRadius:4}]},options:{...chartOptions("line"),maintainAspectRatio:!1}})}d(ot,"renderReportsForecast");const F=[{id:"slider-shock-income",arg:"incomeShockPct",label:"\u{1F4C9} Se entrar menos dinheiro:",sign:"-",color:"#f87171",max:60,marks:["Normal","Aperto m\xE9dio","Aperto forte"]},{id:"slider-shock-fixed",arg:"fixedExpenseShockPct",label:"\u{1F4C8} Se as contas subirem:",sign:"+",color:"#fbbf24",max:50,marks:["Normal","Sobem um pouco","Sobem muito"]},{id:"slider-shock-var",arg:"variableExpenseShockPct",label:"\u2702\uFE0F Se cortar gastos extras (lazer):",sign:"-",color:"#34d399",max:70,marks:["Sem cortar","Cortar um pouco","Cortar quase tudo"]}];async function J(s,t={incomeShockPct:0,fixedExpenseShockPct:0,variableExpenseShockPct:0}){const{base:o,simulated:i,stressStatus:c,stressDiagnosis:a}=await window.api.reports.simulateStressScenarios({userId:State.user.id,...t}),p=o.income-o.essential-o.lifestyle,n={critical:"239,68,68",warning:"245,158,11"}[c]||"16,185,129",m=d(l=>l>=0?"#34d399":"#f87171","netColor"),u=d((l,h,r="",f="")=>`
    <div style="display: flex; justify-content: space-between;${f}">
      <span>${l}</span>
      <strong${r?` style="${r}"`:""}>${fmt.currency(h)}</strong>
    </div>`,"row"),b=" padding-top: 8px; border-top: 1px solid var(--border);";s.innerHTML=`
    ${x("E se entrar menos dinheiro ou as contas subirem? Mexa nas barras e veja por quanto tempo o dinheiro dura.")}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 16px;">\u{1F39B}\uFE0F Escolha o imprevisto</h3>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
        ${F.map(l=>`
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 6px;">
              <span>${l.label}</span>
              <strong style="color: ${l.color};">${l.sign}${t[l.arg]}%</strong>
            </div>
            <input type="range" id="${l.id}" min="0" max="${l.max}" step="5" value="${t[l.arg]}" style="width: 100%; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-top: 2px;">
              ${l.marks.map(h=>`<span>${h}</span>`).join(" ")}
            </div>
          </div>`).join("")}
      </div>
    </div>

    <div class="card" style="margin-bottom: 20px; background: rgba(${n},0.08); border: 1px solid rgba(${n},0.25);">
      <div style="font-size: 15px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px;">
        ${H(a)}
      </div>
      <div style="font-size: 12.5px; color: var(--text-muted);">
        Dinheiro que voc\xEA tem hoje: <strong style="color: var(--text-primary);">${fmt.currency(o.liquidReserve)}</strong>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
      <div class="card">
        <h4 style="font-size: 13px; font-weight: 700; color: var(--text-muted); margin-bottom: 12px; text-transform: uppercase;">\u{1F4CA} Como est\xE1 hoje</h4>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px;">
          ${u("O que entra:",o.income,"color: #34d399;")}
          ${u("Contas b\xE1sicas:",o.essential)}
          ${u("Gastos extras:",o.lifestyle)}
          ${u("Sobra no m\xEAs:",p,`color: ${m(p)};`,b)}
        </div>
      </div>

      <div class="card" style="border: 2px solid ${i.netMonthly>=0?"#10b981":"#ef4444"};">
        <h4 style="font-size: 13px; font-weight: 700; color: var(--accent-light); margin-bottom: 12px; text-transform: uppercase;">\u{1F9EA} Com o imprevisto</h4>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px;">
          ${u("O que entraria:",i.income,"color: #34d399;")}
          ${u("Contas b\xE1sicas:",i.essential)}
          ${u("Gastos extras:",i.lifestyle)}
          ${u("Sobraria no m\xEAs:",i.netMonthly,`color: ${m(i.netMonthly)}; font-size: 15px;`,b)}
          ${i.netMonthly<0?`
            <div style="padding: 8px 10px; border-radius: 6px; background: rgba(239,68,68,0.1); color: #f87171; font-weight: 700; font-size: 12px; text-align: center; margin-top: 6px;">
              \u23F1\uFE0F O dinheiro dura ${H(i.emergencyRunwayMonths)} meses
            </div>
          `:""}
        </div>
      </div>
    </div>`,F.forEach(l=>{document.getElementById(l.id).addEventListener("change",h=>{t[l.arg]=Number(h.target.value),J(s,t)})})}d(J,"renderReportsStressTest");const G=[{id:"summary",label:"\u2728 Resumo",group:"main",render:I},{id:"cashflow",label:"\u{1F4CB} Entradas e sa\xEDdas",group:"main",render:T},{id:"categories",label:"\u{1F3F7}\uFE0F Gastos por tipo",group:"main",render:U},{id:"forecast",label:"\u{1F52E} Pr\xF3ximos 30 dias",group:"main",render:ot},{id:"subscriptions",label:"\u{1F4F1} Assinaturas",group:"more",render:tt},{id:"interest",label:"\u26A0\uFE0F Juros e multas",group:"more",render:X},{id:"fair_share",label:"\u{1F91D} Quem paga o qu\xEA",group:"more",render:Q},{id:"patrimony",label:"\u{1F3E0} Tudo o que temos",group:"more",render:Z},{id:"dre",label:"\u{1F4D1} Resultado do m\xEAs",group:"more",render:K},{id:"stress_test",label:"\u{1F9EA} E se\u2026?",group:"more",render:J}];function j(){return{userId:State.user.id,month:State.currentMonth,year:State.currentYear}}d(j,"reportPeriodArgs");function x(s){return`<p class="rs-intro">\u{1F4A1} ${s}</p>`}d(x,"reportIntro");function q(s){return`
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
      ${s.map(({label:t,value:o,note:i,color:c,border:a})=>`
        <div class="card" style="text-align: center; border-top: 3px solid ${a};">
          <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">${t}</div>
          <div style="font-size: 22px; font-weight: 800; color: ${c};">${o}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">${i}</div>
        </div>`).join("")}
    </div>`}d(q,"reportKpis");async function Y(){let s="summary";const t=d(()=>G.find(c=>c.id===s).render(document.getElementById("report-content")),"loadTab"),o=d(c=>G.filter(a=>a.group===c).map(a=>`<button type="button" class="report-tab ${a.id===s?"active":""}" data-tab="${a.id}">${a.label}</button>`).join(""),"tabButtons");document.getElementById("page-reports").innerHTML=`
    <div class="page-header">
      <div><h2 class="page-title">An\xE1lises</h2><p class="rs-page-sub">Respostas simples sobre o dinheiro da fam\xEDlia</p></div>
      <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px">
        <button class="btn btn-secondary btn-sm" id="btn-print-report" style="display:flex;align-items:center;gap:6px" title="Imprimir ou salvar em PDF">
          <span>\u{1F5A8}\uFE0F</span> Imprimir / PDF
        </button>
        <div id="report-period"></div>
      </div>
    </div>
    <div class="report-tabs rs-tabs">
      ${o("main")}
      <details class="rs-tabs-more" id="rs-tabs-more"><summary>Mais</summary><div>${o("more")}</div></details>
    </div>
    <div id="report-content"></div>`,document.getElementById("report-period").appendChild(buildPeriodSelector(t)),document.getElementById("btn-print-report").addEventListener("click",()=>window.print());const i=document.querySelectorAll(".report-tab");i.forEach(c=>{c.onclick=()=>{i.forEach(p=>p.classList.toggle("active",p===c)),s=c.dataset.tab;const a=document.getElementById("rs-tabs-more");a.open=a.contains(c),t()}}),await t()}d(Y,"renderReports"),window.ChunkLoader.registerChunkExports("reports",{renderReports:typeof Y<"u"?Y:void 0})})();})();
