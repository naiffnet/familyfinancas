(()=>{var pt=Object.defineProperty;var i=(E,D)=>pt(E,"name",{value:D,configurable:!0});(function(){"use strict";async function E(r){r.innerHTML='<div class="rs-loading">Preparando o resumo\u2026</div>';const t=z(),{userId:o,month:s,year:c}=t,e=i(a=>Promise.resolve(a).catch(()=>null),"safe"),[n,l,m,u,y]=await Promise.all([e(window.api.reports.getCashflow(t)),e(window.api.reports.getPredictiveCashflow({userId:o,days:30})),e(window.api.recurring.getSubscriptionRadar(o)),e(window.api.reports.getInterestAudit(t)),e(window.api.dashboard.getSummary(t))]),p=Array.isArray(n)?n:[],x=i(a=>(Number(a.amount)||0)+(Number(a.penalty_amount)||0)-(Number(a.discount_amount)||0),"net"),d=i(a=>a.is_paid===1||a.is_paid===!0,"paid"),g=p.filter(a=>a.type==="income"&&d(a)).reduce((a,f)=>a+x(f),0),w=p.filter(a=>a.type==="expense"&&d(a)).reduce((a,f)=>a+x(f),0),P=p.filter(a=>a.type==="expense"&&!d(a)).reduce((a,f)=>a+(Number(f.amount)||0),0),S=g-w,N=fmt.monthYear(s,c),b={};let q=0;for(const a of p){if(a.type!=="expense")continue;const f=Number(a.amount)||0;if(f<=0)continue;q+=f;const $=a.category_name||"Outros";b[$]=b[$]||{name:$,icon:a.category_icon||"\u{1F4B8}",color:a.category_color||"#10b981",amount:0},b[$].amount+=f}const v=Object.values(b).sort((a,f)=>f.amount-a.amount).slice(0,3),M=i(a=>q>0?Math.round(a/q*100):0,"pct"),{totalPenalty:_=0,totalDiscount:J=0,penaltyCount:T=0}=u?.summary||{},at=fmt.dateDb(new Date),ot=new Map((y?.accounts||[]).filter(a=>a.type==="credit").map(a=>[a.id,a])),rt=i(a=>{const f=ot.get(a.account_id),$=f?getCardInvoiceRef(a.date,f.closing_day,f.due_day):null;return $?$.dueDate:String(a.date||"").split(" ")[0]},"dueDateOf"),I=[...p,...y?.overduePreviousItems||[]].some(a=>a.type==="expense"&&!d(a)&&Number(a.amount)>0&&rt(a)<at),st=y?I?"Nenhum juro ou multa registrado neste m\xEAs, mas h\xE1 contas atrasadas em aberto.":"Nenhuma conta em atraso.":"Nenhum juro ou multa registrado neste m\xEAs.",nt=Number(m?.totalMonthly||0),A=Number(m?.totalAnnual||0),L=(m?.subscriptions||[]).length,R=g>0?Math.round(S/g*100):0,k=!!l?.hasNegativeRisk,G=Number(l?.minProjectedBalance||0),it=Number(l?.finalProjectedBalance||0),dt=_>0?`Voc\xEA pagou <b class="money-num">${fmt.currency(_)}</b> s\xF3 de juros e multas. Pagar as contas no dia certo \xE9 dinheiro que fica com voc\xEA.`:k?`O saldo pode ficar negativo em ${H(fmt.date(l.firstNegativeDate))}. Se der, adie uma compra grande ou separe dinheiro para esse dia.`:v[0]&&M(v[0].amount)>=40?`<b>${escapeHtml(v[0].name)}</b> levou ${M(v[0].amount)}% dos gastos. \xC9 o lugar onde um pequeno corte faz mais diferen\xE7a.`:A>0?`As assinaturas custam <b class="money-num">${fmt.currency(A)}</b> por ano. Vale conferir se todas ainda s\xE3o usadas.`:"Continue lan\xE7ando os gastos do dia a dia: quanto mais completo, mais certeiro fica o resumo.",C=i(({q:a,a:f,cls:$="",detail:ct,tab:lt})=>`
    <article class="rs-q ${$}">
      <div class="rs-q-title">${a}</div>
      <div class="rs-q-answer">${f}</div>
      <div class="rs-q-detail">${ct}</div>
      <button type="button" class="rs-q-link" data-goto-tab="${lt}">Ver detalhes</button>
    </article>`,"card");r.innerHTML=`
    <section class="rs-hero ${S>=0?"ok":"bad"}">
      <div class="rs-hero-label">Em ${escapeHtml(N)}, at\xE9 agora</div>
      <div class="rs-hero-value money-num">${S>=0?"Sobrou":"Faltou"} ${fmt.currency(Math.abs(S))}</div>
      <div class="rs-hero-row">
        <span>Entrou <b class="money-num">${fmt.currency(g)}</b></span>
        <span>Saiu <b class="money-num">${fmt.currency(w)}</b></span>
        ${P>0?`<span>Ainda falta pagar <b class="money-num">${fmt.currency(P)}</b></span>`:""}
      </div>
    </section>

    <div class="rs-grid">
      ${C({q:"Onde mais gastei?",a:v[0]?`${H(v[0].icon)} ${escapeHtml(v[0].name)}`:"Nenhum gasto ainda",detail:v.length?v.map(a=>`${escapeHtml(a.name)}: <b class="money-num">${fmt.currency(a.amount)}</b> (${M(a.amount)}%)`).join("<br>"):"Lance seus gastos para ver para onde o dinheiro vai.",tab:"categories"})}
      ${C({q:"Vou ficar no vermelho?",a:l?k?"\u26A0\uFE0F Pode ficar":"\u2705 N\xE3o, pelo que est\xE1 previsto":"Sem previs\xE3o",cls:k?"bad":"ok",detail:l?k?`Em ${H(fmt.date(l.firstNegativeDate))} o saldo pode chegar a <b class="money-num">${fmt.currency(G)}</b>.`:`O saldo mais baixo dos pr\xF3ximos 30 dias deve ser <b class="money-num">${fmt.currency(G)}</b>. Daqui a 30 dias: <b class="money-num">${fmt.currency(it)}</b>.`:"Cadastre suas contas para o app prever o saldo.",tab:"forecast"})}
      ${C({q:"Quanto guardei?",a:g>0?`${R>0?R:0}% do que entrou`:"\u2014",cls:R>=10?"ok":R<0?"bad":"warn",detail:g>0?S>=0?`Sobraram <b class="money-num">${fmt.currency(S)}</b>. Guardar 10% ou mais por m\xEAs j\xE1 \xE9 um \xF3timo come\xE7o.`:"Saiu mais do que entrou. Vale olhar os maiores gastos para equilibrar.":"Lance o que voc\xEA recebe para calcular.",tab:"dre"})}
      ${C({q:"Quanto pago de assinaturas?",a:`<span class="money-num">${fmt.currency(nt)}</span> por m\xEAs`,detail:L?`${L} servi\xE7o${L>1?"s":""} \xB7 <b class="money-num">${fmt.currency(A)}</b> por ano.`:"Nenhuma assinatura cadastrada.",tab:"subscriptions"})}
      ${C({q:"Paguei juros por atraso?",a:_>0?`Sim, <span class="money-num">${fmt.currency(_)}</span>`:I?"Ainda n\xE3o":"\u{1F389} N\xE3o",cls:_>0?"bad":I?"warn":"ok",detail:_>0?`${T} conta${T>1?"s":""} paga${T>1?"s":""} com atraso neste m\xEAs.`:`${st}${J>0?` E voc\xEA ainda economizou <b class="money-num">${fmt.currency(J)}</b> com descontos.`:""}`,tab:"interest"})}
    </div>

    <section class="rs-tip">
      <span class="rs-tip-icon" aria-hidden="true">\u{1F4A1}</span>
      <div><b>Dica do m\xEAs</b><br>${dt}</div>
    </section>
  `,r.querySelectorAll("[data-goto-tab]").forEach(a=>{a.addEventListener("click",()=>{document.querySelector(`.report-tab[data-tab="${a.dataset.gotoTab}"]`)?.click(),window.scrollTo({top:0,behavior:"smooth"})})})}i(E,"renderReportsSummary");async function D(r){const t=await window.api.reports.getCashflow(z()),o=i(n=>t.filter(l=>l.type===n).reduce((l,m)=>l+(m.amount||0)+(m.penalty_amount||0)-(m.discount_amount||0),0),"sumOf"),s=o("income"),c=o("expense"),e=i((n,l,m)=>`
    <div class="card" style="flex:1;text-align:center"><div style="color:var(--text-muted);font-size:12px;margin-bottom:6px">${n}</div><div style="font-size:20px;font-weight:800;color:${m}">${fmt.currency(l)}</div></div>`,"total");r.innerHTML=`
    ${h("Tudo o que entrou e saiu no m\xEAs, um lan\xE7amento por linha.")}
    <div style="display:flex;gap:16px;margin-bottom:20px">
      ${e("Entrou",s,"var(--accent-light)")}
      ${e("Saiu",c,"#f87171")}
      ${e("Sobrou",s-c,s-c>=0?"var(--accent-light)":"#f87171")}
    </div>
    <div class="card"><div class="table-wrapper"><table>
      <thead><tr><th>Data</th><th>Descri\xE7\xE3o</th><th>Categoria</th><th>Conta</th><th>Tipo</th><th class="text-right">Valor</th></tr></thead>
      <tbody>${t.length===0?'<tr><td colspan="6" class="no-data">Sem lan\xE7amentos</td></tr>':t.map(n=>{const l=n.type==="income",m=(n.amount||0)+(n.is_paid?(n.penalty_amount||0)-(n.discount_amount||0):0),u=n.is_paid&&(n.penalty_amount>0||n.discount_amount>0);return`<tr>
            <td style="color:var(--text-muted)">${H(fmt.date(n.date))}</td>
            <td>
              ${H(n.description||"\u2014")}
              ${u?`<div style="font-size:10.5px;color:var(--text-muted)">Base: ${fmt.currency(n.amount)}${n.penalty_amount>0?` (+${fmt.currency(n.penalty_amount)} juros)`:""}${n.discount_amount>0?` (-${fmt.currency(n.discount_amount)} desc)`:""}</div>`:""}
            </td>
            <td>${H(n.category_icon||"")} ${H(n.category_name||"\u2014")}</td>
            <td>${H(n.account_name||"\u2014")}</td>
            <td><span class="badge ${l?"badge-green":"badge-red"}">${l?"Entrada":"Sa\xEDda"}</span></td>
            <td class="text-right" style="font-weight:600;color:${l?"var(--accent-light)":"#f87171"}">${l?"+":"-"}${fmt.currency(m)}</td>
          </tr>`}).join("")}
      </tbody></table></div></div>`}i(D,"renderReportsCashflow");async function W(r){const t=await window.api.reports.getCashflow(z());r.innerHTML=`
    ${h("Em que tipo de coisa o dinheiro foi gasto (mercado, casa, lazer\u2026).")}
    <div class="card" id="categories-report-interactive-wrapper"></div>`,setupCategoryInteractiveChart("categories-report-interactive-wrapper","repCat",t)}i(W,"renderReportsCategories");async function U(r){const t=await window.api.reports.getPersonalDRE(z()),o=t.isSurplus?"#34d399":"#f87171",s=t.isSurplus?"#10b981":"#ef4444",c=t.financialResult.net,e=i(m=>t.grossIncome>0?(m/t.grossIncome*100).toFixed(1):0,"pctOfIncome"),n=i((m,u,y,p)=>`
    <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
      <td style="padding: 10px 16px 10px 32px; color: var(--text-muted);">${m}</td>
      <td class="text-right" style="padding: 10px 16px; color: ${y}; font-weight: 600;">${u}</td>
      <td class="text-right" style="padding: 10px 16px; color: var(--text-muted);">${p}</td>
    </tr>`,"itemRow"),l=i((m,u,y,p)=>`
    <tr style="background: ${p}; font-weight: 700; border-bottom: 1px solid var(--border);">
      <td style="padding: 10px 16px;">${m}</td>
      <td class="text-right" style="padding: 10px 16px; color: ${y}; font-size: 14px;">${fmt.currency(u)}</td>
      <td class="text-right" style="padding: 10px 16px; color: var(--text-muted);">${e(u)}%</td>
    </tr>`,"subtotalRow");r.innerHTML=`
    ${h("O m\xEAs em etapas: o que entrou, quanto foi para o essencial, quanto foi para o resto e quanto sobrou.")}

    ${j([{label:"\u{1F4B5} Tudo o que entrou",value:fmt.currency(t.grossIncome||0),note:"Sal\xE1rios e proventos l\xEDquidos",color:"#34d399",border:"#10b981"},{label:"\u{1F6E1}\uFE0F Sobra depois do essencial",value:fmt.currency(t.contributionMargin1||0),note:"Depois de casa, mercado, sa\xFAde e escola",color:"#60a5fa",border:"#3b82f6"},{label:"\u{1F3AF} Quanto sobrou no m\xEAs",value:fmt.currency(t.netResult||0),note:`Guardado: <strong>${H(t.savingsRatePct)}%</strong>`,color:o,border:s}])}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
        <span>\u{1F4D1} O m\xEAs passo a passo</span>
        <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">Compet\xEAncia: ${H(t.period)}</span>
      </h3>

      <div class="table-wrapper">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            <tr style="background: rgba(16,185,129,0.06); font-weight: 800; border-bottom: 1px solid var(--border);">
              <td style="padding: 12px 16px;">(+) Tudo o que entrou</td>
              <td class="text-right" style="padding: 12px 16px; color: #34d399; font-size: 15px;">${fmt.currency(t.grossIncome)}</td>
              <td class="text-right" style="padding: 12px 16px; color: var(--text-muted); width: 90px;">100.0%</td>
            </tr>
            ${n("(\u2212) Gastos essenciais (casa, mercado, sa\xFAde, escola)",`-${fmt.currency(t.totalEssential)}`,"#f87171",`${H(t.essentialPct)}%`)}
            ${l("(=) Sobra depois do essencial",t.contributionMargin1,"#60a5fa","rgba(59,130,246,0.06)")}
            ${n("(\u2212) Outros gastos (lazer, assinaturas, compras)",`-${fmt.currency(t.totalLifestyle)}`,"#f87171",`${H(t.lifestylePct)}%`)}
            ${l("(=) Sobra antes de juros e descontos",t.operatingResult,"var(--text-primary)","rgba(255,255,255,0.02)")}
            ${n("(\xB1) Descontos ganhos menos juros pagos",c>=0?`+${fmt.currency(c)}`:`-${fmt.currency(Math.abs(c))}`,c>=0?"#34d399":"#f87171","\u2014")}
            <tr style="background: ${t.isSurplus?"rgba(16,185,129,0.12)":"rgba(239,68,68,0.12)"}; font-weight: 900; border-top: 2px solid ${s};">
              <td style="padding: 14px 16px; font-size: 14.5px;">(=) Quanto sobrou (ou faltou) no m\xEAs</td>
              <td class="text-right" style="padding: 14px 16px; color: ${o}; font-size: 17px;">${fmt.currency(t.netResult)}</td>
              <td class="text-right" style="padding: 14px 16px; color: var(--text-primary); font-weight: 800;">${H(t.savingsRatePct)}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>`}i(U,"renderReportsDre");async function Y(r){const t=await window.api.reports.getInterestAudit(z())||{},{totalPenalty:o=0,totalDiscount:s=0,penaltyCount:c=0,discountCount:e=0,avgDaysLate:n=0,avgDailyRate:l=0}=t.summary||{},m=t.byCategory||[],u=t.transactions||[],y=i((d,g,w,{nameOf:P,colorOf:S,showPct:N=!1})=>`
    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
        <span>${d}</span>
        <span style="font-size: 11px; color: var(--text-muted); font-weight: normal;">${g}</span>
      </h3>
      ${w.length===0?'<div style="color:var(--text-muted);font-size:12px;text-align:center;padding:16px">Nenhum juro registrado no per\xEDodo.</div>':`
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${w.map((b,q)=>{const v=o>0?((b.total_penalty||0)/o*100).toFixed(1):0;return`
              <div>
                <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
                  <span>${P(b,q)} <span style="color:var(--text-muted);font-size:11px">(${H(b.count||0)}x)</span></span>
                  <span style="font-weight: 700; color: #f87171;">${fmt.currency(b.total_penalty||0)}${N?` <span style="font-size:11px;color:var(--text-muted)">(${v}%)</span>`:""}</span>
                </div>
                <div style="height: 6px; background: rgba(255,255,255,0.06); border-radius: 4px; overflow: hidden;">
                  <div style="height: 100%; width: ${v}%; background: ${S(b)}; border-radius: 4px;"></div>
                </div>
              </div>`}).join("")}
        </div>`}
    </div>`,"breakdown"),p=i(d=>d>0?`<span style="color:#f87171;font-weight:700">+${H(d)}d atraso</span>`:d<0?`<span style="color:var(--accent-light);font-weight:700">${Math.abs(d)}d antecip.</span>`:'<span style="color:var(--text-muted)">no dia</span>',"delayLabel"),x=i(d=>{const g=(d.penalty_amount||0)>0,w=(d.discount_amount||0)>0;return`
      <tr>
        <td style="color:var(--text-muted)">${H(fmt.date(d.due_date||d.date))}</td>
        <td style="font-weight:600;color:var(--text-primary)">${H(fmt.date(d.payment_date||d.date))}</td>
        <td>${p(d.days_late||0)}</td>
        <td style="font-weight:600">${H(d.description||"\u2014")}</td>
        <td>${H(d.category_icon||"")} ${H(d.category_name||"\u2014")}</td>
        <td>${H(d.account_name||"\u2014")}</td>
        <td class="text-right" style="color:var(--text-muted)">${fmt.currency(d.amount)}</td>
        <td class="text-right" style="font-weight:700;color:${g?"#f87171":w?"var(--accent-light)":"var(--text-muted)"}">
          ${g?`+${fmt.currency(d.penalty_amount)}`:w?`-${fmt.currency(d.discount_amount)}`:"R$ 0,00"}
        </td>
        <td class="text-right" style="font-size:12px;color:${g?"#fbbf24":"var(--text-muted)"}">
          ${g&&d.daily_interest_pct?`${d.daily_interest_pct.toFixed(3)}% a.d.`:"\u2014"}
        </td>
        <td class="text-right" style="font-weight:800;color:var(--text-primary)">${fmt.currency(d.net_paid)}</td>
      </tr>`},"auditRow");r.innerHTML=`
    ${h("Quanto voc\xEA pagou a mais por atrasar contas, e quanto economizou com descontos.")}

    ${j([{label:"\u26A0\uFE0F Pago a mais por atraso",value:fmt.currency(o),note:`${c} pagamento(s) com acr\xE9scimo`,color:"#f87171",border:"#ef4444"},{label:"\u{1F3F7}\uFE0F Economizado com descontos",value:fmt.currency(s),note:`${e} pagamento(s) com desconto`,color:"var(--accent-light)",border:"#10b981"},{label:"\u{1F4C5} Atraso m\xE9dio",value:`${n.toFixed(1)} <span style="font-size: 13px; font-weight: 600;">dias</span>`,note:"Dias de atraso, em m\xE9dia",color:"#fbbf24",border:"#f59e0b"},{label:"\u{1F4C8} Juros por dia de atraso",value:`${l.toFixed(3)}% <span style="font-size: 13px; font-weight: 600;">a.d.</span>`,note:"M\xE9dia por dia de atraso",color:"#38bdf8",border:"#06b6d4"}])}

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 20px;">
      ${y("\u{1F4C2} Juros por Categoria",`${m.length} categorias`,m,{nameOf:i(d=>`${H(d.category_icon||"\u{1F4C1}")} <strong>${H(d.category_name)}</strong>`,"nameOf"),colorOf:i(d=>H(d.category_color||"#ef4444"),"colorOf"),showPct:!0})}
      ${y("\u{1F3E2} Juros por empresa","Top credores",(t.bySupplier||[]).slice(0,6),{nameOf:i((d,g)=>`<strong style="color:var(--text-primary)">${g+1}. ${H(d.supplier)}</strong>`,"nameOf"),colorOf:i(()=>"#f59e0b","colorOf")})}
      ${y("\u{1F3E6} Juros por conta","Origem dos pagamentos",t.byAccount||[],{nameOf:i(d=>`\u{1F4B3} <strong>${H(d.account_name)}</strong>`,"nameOf"),colorOf:i(d=>H(d.account_color||"#3b82f6"),"colorOf")})}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">\u{1F4CB} Contas pagas com juros ou desconto</h3>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Vencimento</th>
              <th>Pagamento</th>
              <th>Atraso / Ant.</th>
              <th>Descri\xE7\xE3o</th>
              <th>Categoria</th>
              <th>Conta</th>
              <th class="text-right">Valor Base</th>
              <th class="text-right">Ajuste (Juros/Desc.)</th>
              <th class="text-right">Taxa Di\xE1ria</th>
              <th class="text-right">Total Pago</th>
            </tr>
          </thead>
          <tbody>
            ${u.length===0?'<tr><td colspan="10" class="no-data" style="padding:24px;text-align:center">Nenhum pagamento com juros ou desconto registrado neste per\xEDodo. \u{1F389}</td></tr>':u.map(x).join("")}
          </tbody>
        </table>
      </div>
    </div>`}i(Y,"renderReportsInterest");async function K(r){const[t,o]=await Promise.all([window.api.reports.getPatrimony({userId:State.user.id}),window.api.reports.getPatrimonyAllocation({userId:State.user.id})]),s=o?.distribution||[],c=o?.netWorth||0;r.innerHTML=`
    ${h("O que a fam\xEDlia tem (contas, investimentos, bens) menos o que deve (faturas e d\xEDvidas).")}

    ${j([{label:"\u{1F4B0} O que a fam\xEDlia tem de verdade",value:fmt.currency(c),note:"Tudo o que tem, menos o que deve",color:c>=0?"#10b981":"#f87171",border:"#10b981"},{label:"\u{1F3E6} Dinheiro e bens",value:fmt.currency(o?.totalAssets||0),note:"Contas correntes, investimentos, bens",color:"#60a5fa",border:"#3b82f6"},{label:"\u{1F4B3} D\xEDvidas e faturas em aberto",value:fmt.currency(o?.totalLiabilities||0),note:"Faturas e saldos devedores",color:"#f87171",border:"#ef4444"}])}

    <div class="card" style="margin-bottom: 20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 14px; flex-wrap:wrap; gap:8px;">
        <h3 style="font-size: 14.5px; font-weight: 700; margin: 0; display:flex; align-items:center; gap:8px;">
          <span>\u{1F6E1}\uFE0F</span> Onde o dinheiro est\xE1 guardado
        </h3>
        <span style="font-size: 12px; color: var(--text-muted);">
          ${o?.diversificationDiagnosis?`\u{1F4A1} <em>${H(o.diversificationDiagnosis)}</em>`:""}
        </span>
      </div>

      ${s.length===0?'<div style="color:var(--text-muted);font-size:12.5px;padding:16px;text-align:center">Nenhuma conta com saldo positivo registrada.</div>':`
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
          ${s.map(e=>`
            <div style="background: var(--bg-surface); padding: 12px 14px; border-radius: var(--radius-sm); border: 1px solid var(--border); border-left: 3px solid ${H(e.color)};">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 6px;">
                <span style="font-size: 12.5px; font-weight: 700; color: var(--text-primary);">${H(e.icon)} ${H(e.name)}</span>
                <span style="font-size: 12px; font-weight: 800; color: ${H(e.color)};">${H(e.percentage)}%</span>
              </div>
              <div style="font-size: 16px; font-weight: 800; color: var(--text-primary);">${fmt.currency(e.amount)}</div>
              <div style="height: 5px; background: rgba(255,255,255,0.06); border-radius: 3px; overflow: hidden; margin-top: 8px;">
                <div style="height: 100%; width: ${H(e.percentage)}%; background: ${H(e.color)}; border-radius: 3px;"></div>
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">\u{1F4C8} Como o que temos mudou (12 meses)</h3>
      <div class="chart-card" style="height:300px"><canvas id="chart-patrimony"></canvas></div>
    </div>`,State.charts.patrimony&&State.charts.patrimony.destroy(),State.charts.patrimony=new Chart(document.getElementById("chart-patrimony"),{type:"line",data:{labels:(t||[]).map(e=>e.month),datasets:[{label:"Patrim\xF4nio L\xEDquido",data:(t||[]).map(e=>e.net),borderColor:"#10b981",backgroundColor:"rgba(16,185,129,0.1)",fill:!0,tension:.4,pointBackgroundColor:"#10b981",pointRadius:4}]},options:chartOptions("bar")})}i(K,"renderReportsPatrimony");async function X(r){const t=await window.api.recurring.getSubscriptionRadar(State.user.id),o=t?.subscriptions||[];r.innerHTML=`
    ${h("Servi\xE7os que cobram todo m\xEAs (streaming, academia, plano de sa\xFAde) e quanto custam no ano.")}

    ${j([{label:"\u{1F4F1} Assinaturas por m\xEAs",value:fmt.currency(t?.totalMonthly||0),note:`${o.length} assinatura(s) ativas`,color:"#c084fc",border:"#c084fc"},{label:"\u{1F4C5} Quanto custam no ano",value:`${fmt.currency(t?.totalAnnual||0)}<span style="font-size: 13px;">/ano</span>`,note:"Somando 12 meses",color:"#fbbf24",border:"#fbbf24"}])}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px;">\u{1F4CB} Seus servi\xE7os</h3>
      ${o.length===0?'<div style="color:var(--text-muted);font-size:12.5px;padding:16px;text-align:center">Nenhuma assinatura cadastrada no m\xF3dulo Planejamento.</div>':`
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px;">
          ${o.map(s=>`
            <div style="padding: 12px 14px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 22px;">${H(s.category_icon||"\u{1F4F1}")}</span>
                <div>
                  <div style="font-weight: 700; font-size: 13px; color: var(--text-primary);">${H(s.name)}</div>
                  <div style="font-size: 11px; color: var(--text-muted);">Dia ${H(s.due_day||"\u2014")} \u2022 ${fmt.currency(s.annual_cost)}/ano</div>
                  ${s.price_change_alert?`<div style="font-size: 10.5px; color: #f87171; font-weight: 600; margin-top: 2px;">\u26A0\uFE0F ${H(s.price_change_alert)}</div>`:""}
                </div>
              </div>
              <div style="font-weight: 800; font-size: 14px; color: var(--text-primary);">
                ${fmt.currency(s.monthly_amount)}/m\xEAs
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>`}i(X,"renderReportsSubscriptions");function Z(r){return r>.01?{text:`\u{1F7E2} Tem a receber: ${fmt.currency(r)}`,bg:"rgba(16,185,129,0.1)",color:"#34d399",border:"rgba(16,185,129,0.25)"}:r<-.01?{text:`\u{1F534} Precisa repassar: ${fmt.currency(Math.abs(r))}`,bg:"rgba(239,68,68,0.1)",color:"#f87171",border:"rgba(239,68,68,0.25)"}:{text:"\u26AA Tudo certo",bg:"rgba(255,255,255,0.03)",color:"var(--text-muted)",border:"var(--border)"}}i(Z,"_fairShareStatus");function tt(r){const t=Z(r.balance),o=H(r.avatarColor||"#3b82f6");return`
    <div class="card" style="border-top: 3px solid ${o}; position: relative;">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
        <div style="width: 38px; height: 38px; border-radius: 50%; background: ${o}; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px;">
          ${H((r.name||r.username||"?").charAt(0).toUpperCase())}
        </div>
        <div>
          <div style="font-weight: 700; font-size: 14px; color: var(--text-primary);">${H(r.name)}</div>
          <div style="font-size: 11.5px; color: var(--text-muted);">Participa\xE7\xE3o: <strong>${r.incomeSharePct.toFixed(1)}%</strong> da renda</div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Renda no m\xEAs:</span>
          <strong style="color: #10b981;">${fmt.currency(r.income)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Despesas pagas:</span>
          <strong>${fmt.currency(r.paidExpenses)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Parte justa de cada um:</span>
          <strong style="color: #3b82f6;">${fmt.currency(r.targetFairShare)}</strong>
        </div>
      </div>

      <div style="padding: 10px; border-radius: 6px; text-align: center; font-size: 12.5px; font-weight: 700; background: ${t.bg}; color: ${t.color}; border: 1px solid ${t.border};">
        ${t.text}
      </div>
    </div>`}i(tt,"_fairShareMemberCard");async function B(r){const t=State.fairShareMode||"proportional",o=await window.api.reports.getFamilyFairShare({...z(),mode:t}),s=o.settlements||[],c=i((n,l,m)=>`
    <button id="${n}" class="btn btn-sm ${t===l?"btn-primary":"btn-secondary"}" style="font-size: 12px;">
      ${m}
    </button>`,"modeBtn");r.innerHTML=`
    ${h("Uma divis\xE3o justa das despesas da casa: proporcional ao que cada um ganha, ou meio a meio.")}

    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
      <div style="display: flex; gap: 8px; background: rgba(255,255,255,0.03); padding: 4px; border-radius: 8px; border: 1px solid var(--border);">
        ${c("btn-fair-prop","proportional","\u2696\uFE0F Proporcional \xE0 Renda")}
        ${c("btn-fair-equal","equal","\u{1F465} Divis\xE3o Igualit\xE1ria (50/50)")}
      </div>
      <div style="font-size: 12.5px; color: var(--text-muted);">
        Total Renda Familiar: <strong style="color:#10b981;">${fmt.currency(o.totalIncome||0)}</strong> \u2022 Total Despesas: <strong style="color:#f87171;">${fmt.currency(o.totalExpenses||0)}</strong>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px;">
      ${(o.members||[]).map(tt).join("")}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; gap: 8px;">
        <span>\u{1F4B8}</span> Acerto de contas
      </h3>
      ${s.length===0?`
        <div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 13px;">
          \u{1F389} As contas da fam\xEDlia est\xE3o 100% equalizadas neste per\xEDodo! Nenhuma compensa\xE7\xE3o necess\xE1ria.
        </div>
      `:`
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${s.map(n=>`
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-radius: 8px; background: rgba(59,130,246,0.06); border: 1px solid rgba(59,130,246,0.2);">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 20px;">\u{1F504}</span>
                <div>
                  <div style="font-weight: 700; font-size: 13.5px; color: var(--text-primary);">
                    <strong>${H(n.fromName)}</strong> deve transferir para <strong>${H(n.toName)}</strong>
                  </div>
                  <div style="font-size: 11.5px; color: var(--text-muted);">Compensa\xE7\xE3o para equilibrar os gastos comuns do m\xEAs</div>
                </div>
              </div>
              <div style="font-size: 16px; font-weight: 800; color: #60a5fa;">
                ${fmt.currency(n.amount)}
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>`;const e=i(n=>()=>{State.fairShareMode=n,B(r)},"switchTo");document.getElementById("btn-fair-prop").addEventListener("click",e("proportional")),document.getElementById("btn-fair-equal").addEventListener("click",e("equal"))}i(B,"renderReportsFairShare");async function et(r){const t=await window.api.reports.getPredictiveCashflow({userId:State.user.id,days:30}),o=t.timeline||[],s=t.hasNegativeRisk,c=i(e=>{const[,n,l]=e.split("-");return`${l}/${n}`},"dayMonth");r.innerHTML=`
    ${h("Como o saldo das contas deve ficar nos pr\xF3ximos 30 dias, contando o que vai entrar e as contas a pagar.")}

    ${j([{label:"\u{1F3E6} Saldo hoje",value:fmt.currency(t.initialBalance||0),note:"Contas correntes e dinheiro",color:"#60a5fa",border:"#3b82f6"},{label:"\u{1F4C9} Ponto mais baixo",value:fmt.currency(t.minProjectedBalance||0),note:s?`\u26A0\uFE0F Risco em ${H(fmt.date(t.firstNegativeDate))}`:"\u{1F7E2} Saldo sempre positivo",color:s?"#f87171":"#34d399",border:s?"#ef4444":"#10b981"},{label:"\u{1F3AF} Daqui a 30 dias",value:fmt.currency(t.finalProjectedBalance||0),note:"Saldo previsto",color:t.finalProjectedBalance>=0?"#10b981":"#f87171",border:"#10b981"}])}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">\u{1F4C5} Dia a dia (pr\xF3ximos 30 dias)</h3>
      <div style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px;">
        ${o.map(e=>`
          <div style="flex: 0 0 95px; padding: 10px 8px; border-radius: 8px; background: ${e.isNegative?"rgba(239,68,68,0.08)":"rgba(255,255,255,0.02)"}; border: 1px solid ${e.isNegative?"rgba(239,68,68,0.25)":"rgba(255,255,255,0.05)"}; text-align: center;">
            <div style="font-size: 10.5px; color: var(--text-muted); text-transform: uppercase;">${H(e.dayOfWeek)}</div>
            <div style="font-size: 12px; font-weight: 700; color: var(--text-primary); margin: 3px 0;">${H(c(e.date))}</div>
            <div style="font-size: 12px; font-weight: 800; color: ${e.isNegative?"#f87171":"#34d399"};">
              ${fmt.currency(e.projectedBalance)}
            </div>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">\u{1F4C8} Saldo previsto</h3>
      <div class="chart-card" style="height:300px"><canvas id="chart-forecast"></canvas></div>
    </div>`,State.charts.forecast&&State.charts.forecast.destroy(),State.charts.forecast=new Chart(document.getElementById("chart-forecast"),{type:"line",data:{labels:o.map(e=>c(e.date)),datasets:[{label:"Saldo Estimado (R$)",data:o.map(e=>e.projectedBalance),borderColor:s?"#f87171":"#8b5cf6",backgroundColor:s?"rgba(239,68,68,0.1)":"rgba(139,92,246,0.1)",fill:!0,tension:.3,pointBackgroundColor:o.map(e=>e.isNegative?"#ef4444":"#8b5cf6"),pointRadius:4}]},options:chartOptions("line")})}i(et,"renderReportsForecast");const O=[{id:"slider-shock-income",arg:"incomeShockPct",label:"\u{1F4C9} Queda na Renda Familiar:",sign:"-",color:"#f87171",max:60,marks:["0% (Normal)","-30% (Crise)","-60% (Severo)"]},{id:"slider-shock-fixed",arg:"fixedExpenseShockPct",label:"\u{1F4C8} Contas fixas mais caras:",sign:"+",color:"#fbbf24",max:50,marks:["0% (Est\xE1vel)","+20% (Alta)","+50% (Cr\xEDtica)"]},{id:"slider-shock-var",arg:"variableExpenseShockPct",label:"\u2702\uFE0F Cortar gastos extras (lazer):",sign:"-",color:"#34d399",max:70,marks:["0% (Sem cortes)","-30% (Aperto)","-70% (Essencial)"]}];async function F(r,t={incomeShockPct:0,fixedExpenseShockPct:0,variableExpenseShockPct:0}){const{base:o,simulated:s,stressStatus:c,stressDiagnosis:e}=await window.api.reports.simulateStressScenarios({userId:State.user.id,...t}),n=o.income-o.essential-o.lifestyle,l={critical:"239,68,68",warning:"245,158,11"}[c]||"16,185,129",m=i(p=>p>=0?"#34d399":"#f87171","netColor"),u=i((p,x,d="",g="")=>`
    <div style="display: flex; justify-content: space-between;${g}">
      <span>${p}</span>
      <strong${d?` style="${d}"`:""}>${fmt.currency(x)}</strong>
    </div>`,"row"),y=" padding-top: 8px; border-top: 1px solid var(--border);";r.innerHTML=`
    ${h("Simule imprevistos, como perder parte da renda, e veja por quanto tempo a reserva aguenta.")}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 16px;">\u{1F39B}\uFE0F Escolha o imprevisto</h3>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
        ${O.map(p=>`
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 6px;">
              <span>${p.label}</span>
              <strong style="color: ${p.color};">${p.sign}${t[p.arg]}%</strong>
            </div>
            <input type="range" id="${p.id}" min="0" max="${p.max}" step="5" value="${t[p.arg]}" style="width: 100%; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 10.5px; color: var(--text-muted); margin-top: 2px;">
              ${p.marks.map(x=>`<span>${x}</span>`).join(" ")}
            </div>
          </div>`).join("")}
      </div>
    </div>

    <div class="card" style="margin-bottom: 20px; background: rgba(${l},0.08); border: 1px solid rgba(${l},0.25);">
      <div style="font-size: 15px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px;">
        ${H(e)}
      </div>
      <div style="font-size: 12.5px; color: var(--text-muted);">
        Reserva guardada hoje: <strong style="color: var(--text-primary);">${fmt.currency(o.liquidReserve)}</strong>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
      <div class="card">
        <h4 style="font-size: 13px; font-weight: 700; color: var(--text-muted); margin-bottom: 12px; text-transform: uppercase;">\u{1F4CA} Como est\xE1 hoje</h4>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px;">
          ${u("Renda Mensal:",o.income,"color: #34d399;")}
          ${u("Despesas Fixas:",o.essential)}
          ${u("Despesas Vari\xE1veis:",o.lifestyle)}
          ${u("Saldo Mensal:",n,`color: ${m(n)};`,y)}
        </div>
      </div>

      <div class="card" style="border: 2px solid ${s.netMonthly>=0?"#10b981":"#ef4444"};">
        <h4 style="font-size: 13px; font-weight: 700; color: var(--accent-light); margin-bottom: 12px; text-transform: uppercase;">\u{1F9EA} Com o imprevisto</h4>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px;">
          ${u("Nova Renda Estimada:",s.income,"color: #34d399;")}
          ${u("Novas Despesas Fixas:",s.essential)}
          ${u("Novas Despesas Vari\xE1veis:",s.lifestyle)}
          ${u("Novo Saldo L\xEDquido:",s.netMonthly,`color: ${m(s.netMonthly)}; font-size: 15px;`,y)}
          ${s.netMonthly<0?`
            <div style="padding: 8px 10px; border-radius: 6px; background: rgba(239,68,68,0.1); color: #f87171; font-weight: 700; font-size: 12px; text-align: center; margin-top: 6px;">
              \u23F1\uFE0F A reserva aguenta: ${H(s.emergencyRunwayMonths)} meses
            </div>
          `:""}
        </div>
      </div>
    </div>`,O.forEach(p=>{document.getElementById(p.id).addEventListener("change",x=>{t[p.arg]=Number(x.target.value),F(r,t)})})}i(F,"renderReportsStressTest");const V=[{id:"summary",label:"\u2728 Resumo",group:"main",render:E},{id:"cashflow",label:"\u{1F4CB} Entradas e sa\xEDdas",group:"main",render:D},{id:"categories",label:"\u{1F3F7}\uFE0F Gastos por tipo",group:"main",render:W},{id:"forecast",label:"\u{1F52E} Pr\xF3ximos 30 dias",group:"main",render:et},{id:"subscriptions",label:"\u{1F4F1} Assinaturas",group:"main",render:X},{id:"interest",label:"\u26A0\uFE0F Juros e multas",group:"main",render:Y},{id:"fair_share",label:"\u{1F91D} Quem paga o qu\xEA",group:"more",render:B},{id:"patrimony",label:"\u{1F3E0} Tudo o que temos",group:"more",render:K},{id:"dre",label:"\u{1F4D1} Resultado do m\xEAs",group:"more",render:U},{id:"stress_test",label:"\u{1F9EA} E se\u2026?",group:"more",render:F}];function z(){return{userId:State.user.id,month:State.currentMonth,year:State.currentYear}}i(z,"reportPeriodArgs");function h(r){return`<p class="rs-intro">\u{1F4A1} ${r}</p>`}i(h,"reportIntro");function j(r){return`
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
      ${r.map(({label:t,value:o,note:s,color:c,border:e})=>`
        <div class="card" style="text-align: center; border-top: 3px solid ${e};">
          <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">${t}</div>
          <div style="font-size: 22px; font-weight: 800; color: ${c};">${o}</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">${s}</div>
        </div>`).join("")}
    </div>`}i(j,"reportKpis");async function Q(){let r="summary";const t=i(()=>V.find(c=>c.id===r).render(document.getElementById("report-content")),"loadTab"),o=i(c=>V.filter(e=>e.group===c).map(e=>`<button type="button" class="report-tab ${e.id===r?"active":""}" data-tab="${e.id}">${e.label}</button>`).join(""),"tabButtons");document.getElementById("page-reports").innerHTML=`
    <div class="page-header">
      <div><h2 class="page-title">An\xE1lises</h2><p class="rs-page-sub">Respostas simples sobre o dinheiro da fam\xEDlia</p></div>
      <div style="display:flex;align-items:center;gap:10px">
        <button class="btn btn-secondary btn-sm" id="btn-print-report" style="display:flex;align-items:center;gap:6px" title="Imprimir Relat\xF3rio ou Salvar em PDF">
          <span>\u{1F5A8}\uFE0F</span> Imprimir / PDF
        </button>
        <div id="report-period"></div>
      </div>
    </div>
    <div class="report-tabs rs-tabs">
      ${o("main")}
      <span class="rs-tabs-sep">Mais:</span>
      ${o("more")}
    </div>
    <div id="report-content"></div>`,document.getElementById("report-period").appendChild(buildPeriodSelector(t)),document.getElementById("btn-print-report").addEventListener("click",()=>window.print());const s=document.querySelectorAll(".report-tab");s.forEach(c=>{c.onclick=()=>{s.forEach(e=>e.classList.toggle("active",e===c)),r=c.dataset.tab,t()}}),await t()}i(Q,"renderReports"),window.ChunkLoader.registerChunkExports("reports",{renderReports:typeof Q<"u"?Q:void 0})})();})();
