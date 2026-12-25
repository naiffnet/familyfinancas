(()=>{var L=Object.defineProperty;var i=(w,c)=>L(w,"name",{value:c,configurable:!0});(function(){"use strict";const w={pending:{label:"\u23F3 Esperando conferir",cls:"warn"},approved:{label:"\u2705 Foi para a casa",cls:"ok"},rejected:{label:"\u21A9\uFE0F Ficou como gasto seu",cls:"bad"}},c=i(e=>String(e||"").split(" ")[0],"_houseFirst"),$=i((e,a)=>a>0?Math.min(100,Math.round(e/a*100)):0,"_housePct"),b=i((e,a)=>`
  <div class="nc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${e}" aria-label="${a}"><span style="width:${e}%"></span></div>`,"_houseBar"),d=i((e,a,n,t="")=>`
  <section class="nc-card">
    <header class="nc-card-head"><div><h3>${e}</h3>${a?`<p>${a}</p>`:""}</div>${t}</header>
    ${n}
  </section>`,"_houseCard");async function j(){const e=document.getElementById("page-house"),a=State.user.profile_type>2,n={month:State.currentMonth,year:State.currentYear};e.innerHTML=`
    <div class="page-header">
      <div>
        <h2 class="page-title">Nossa Casa</h2>
        <p class="page-subtitle">${a?"O que voc\xEA ajuda na casa e como o dinheiro da fam\xEDlia \xE9 usado.":"Quem ajuda com quanto, e para onde vai o dinheiro da fam\xEDlia."}</p>
      </div>
      <div id="house-period"></div>
    </div>
    <div id="house-content"><p class="nc-empty">Carregando\u2026</p></div>`,e.querySelector("#house-period").replaceChildren(buildPeriodSelector(j));const[t,r]=await Promise.all([a?window.api.house.getMine(n):window.api.house.getFamily(n),window.api.goals.getSimulations(State.user.id)]),o=e.querySelector("#house-content");if(!t||t.error){o.innerHTML='<p class="nc-empty">N\xE3o deu para abrir agora. Tente de novo.</p>';return}const s=(Array.isArray(r)?r:[]).filter(u=>u.is_family);o.innerHTML=a?A(t,s):C(t,s),P(o,t,s)}i(j,"renderHouse");function A(e,a){return`
    <div class="nc-privacy ${e.enabled?"is-private":""}">
      <span aria-hidden="true">${e.enabled?"\u{1F512}":"\u{1F440}"}</span>
      <p>${e.enabled?"<strong>Este espa\xE7o \xE9 seu.</strong> Suas contas, seus gastos e seus cofrinhos s\xF3 voc\xEA v\xEA. A fam\xEDlia s\xF3 v\xEA o que voc\xEA marcar aqui como ajuda.":"<strong>Seus respons\xE1veis veem o que voc\xEA anota no app.</strong> Se quiser um espa\xE7o s\xF3 seu, converse com eles: eles ligam essa op\xE7\xE3o."}</p>
    </div>
    ${e.enabled?`<div class="nc-grid">${E(e)}${I(e)}</div>${N(e)}`:""}
    ${x(a,!0)}
    ${e.house?M(e.house):""}`}i(A,"_houseChildHtml");function E({target:e,approved:a,pending:n}){const t=Math.max(0,e-a),r=e>0&&t===0,o=e?r?"\u{1F44F} Combinado cumprido este m\xEAs! A fam\xEDlia conta com voc\xEA.":`Falta <b class="money-num">${fmt.currency(t)}</b> para cumprir o combinado de <b class="money-num">${fmt.currency(e)}</b>.`:"Voc\xEAs ainda n\xE3o combinaram um valor por m\xEAs. Mesmo assim, voc\xEA pode marcar o que ajudou.";return d("Sua ajuda neste m\xEAs","",`
    <div class="nc-big"><b class="money-num">${fmt.currency(a)}</b>${e?`<span>de ${fmt.currency(e)}</span>`:"<span>j\xE1 conferidos</span>"}</div>
    ${e?b($(a,e),"Quanto do combinado j\xE1 foi cumprido"):""}
    <p class="nc-text ${r?"is-done":""}">${o}</p>
    ${n>0?`<p class="nc-text">\u23F3 <b class="money-num">${fmt.currency(n)}</b> esperando um respons\xE1vel conferir.</p>`:""}
    <div class="nc-actions">
      <button type="button" class="btn btn-primary" data-house="money">\u{1F4B5} J\xE1 dei o dinheiro</button>
      <button type="button" class="btn btn-secondary" data-house="bill">\u{1F9FE} Paguei uma conta</button>
    </div>`)}i(E,"_houseMyDeal");function y(e,a,n=""){const t=w[e.status];return`
    <li>
      <span class="nc-icon" aria-hidden="true">${e.goal_name?"\u{1F3AF}":e.kind==="money"?"\u{1F4B5}":"\u{1F9FE}"}</span>
      <span class="nc-item-text">
        <strong>${H(e.description)}</strong>
        <small>${[n,fmt.date(e.date)].filter(Boolean).map(H).join(" \xB7 ")}</small>
        ${t?`<small class="nc-chip ${t.cls}">${t.label}</small>`:""}
        ${e.note?`<small>\u{1F4AC} ${H(e.note)}</small>`:""}
      </span>
      <b class="money-num">${fmt.currency(e.amount)}</b>
      ${a}
    </li>`}i(y,"_houseItemHtml");function I({items:e}){return d("O que voc\xEA marcou","Um respons\xE1vel confere cada um.",e.length?`<ul class="nc-list">${e.map(a=>y(a,a.status==="approved"?"":`<button type="button" class="btn btn-ghost btn-sm" data-cancel="${a.id}">Tirar</button>`)).join("")}</ul>`:'<p class="nc-empty">Nada marcado neste m\xEAs ainda.</p>')}i(I,"_houseMyItems");function N({expenses:e}){return e.length?d("Algum destes foi para a casa?","S\xF3 voc\xEA v\xEA esta lista. O que voc\xEA marcar vai para um respons\xE1vel conferir.",`
    <ul class="nc-list">${e.slice(0,8).map(a=>y(a,`<button type="button" class="btn btn-secondary btn-sm" data-mark="${a.id}">Foi para a casa</button>`)).join("")}</ul>`):""}i(N,"_houseMyExpenses");function C(e,a){const{pending:n,members:t,others:r}=e;return`
    ${n.length?d(`Para conferir (${n.length})`,"Diga se cada um foi mesmo para a casa. S\xF3 depois disso conta na renda da fam\xEDlia.",`
      <ul class="nc-list">${n.map(o=>y(o,`
        <span class="nc-review">
          <button type="button" class="btn btn-primary btn-sm" data-approve="${o.id}">Foi para a casa</button>
          <button type="button" class="btn btn-secondary btn-sm" data-reject="${o.id}">Foi gasto pessoal</button>
        </span>`,`${c(o.user_name)} \xB7 ${o.goal_name?"quer ajudar a meta":o.kind==="money"?"entregou dinheiro":"pagou uma conta"}`)).join("")}</ul>`):""}
    ${t.length||r.length?d("A ajuda de cada filho","Quem tem espa\xE7o s\xF3 dele escolhe o que marcar. Voc\xEA combina o valor e confere.",`
      <div class="nc-people">${t.map(Q).join("")}${r.map(o=>`
        <article class="nc-person">
          <header><strong>${H(c(o.name))}</strong><button type="button" class="btn btn-secondary btn-sm" data-settings="${o.id}">Dar um espa\xE7o s\xF3 dele(a)</button></header>
          <p class="nc-text">Hoje voc\xEA v\xEA tudo o que ${H(c(o.name))} anota.</p>
        </article>`).join("")}</div>`):""}
    ${x(a,!1)}
    ${M(e.house,!0)}`}i(C,"_houseFamilyHtml");function Q(e){const a=e.target>0&&e.approved>=e.target;return`
    <article class="nc-person">
      <header><strong>${H(c(e.name))} \u{1F512}</strong><button type="button" class="btn btn-ghost btn-sm" data-settings="${e.id}">Combinar</button></header>
      <div class="nc-big"><b class="money-num">${fmt.currency(e.approved)}</b><span>${e.target?`de ${fmt.currency(e.target)}`:"sem valor combinado"}</span></div>
      ${e.target?b($(e.approved,e.target),`Quanto ${H(c(e.name))} j\xE1 cumpriu`):""}
      ${a?'<p class="nc-text is-done">\u{1F44F} Cumpriu o combinado. Que tal um elogio?</p>':""}
      ${e.items.length?`<details><summary>Ver o que j\xE1 foi conferido (${e.items.length})</summary><ul class="nc-list">${e.items.map(n=>y(n.status==="rejected"?{...n,status:null,note:`Gasto pessoal${n.note?`: ${n.note}`:""}`}:n,`<button type="button" class="btn btn-ghost btn-sm" data-undo="${n.id}">Desfazer</button>`)).join("")}</ul></details>`:""}
    </article>`}i(Q,"_houseMemberHtml");function x(e,a){return!e.length&&a?"":d("\u{1F3AF} Metas da fam\xEDlia","Um sonho de todos: cada um ajuda como pode.",e.length?`
    <div class="nc-people">${e.map(n=>`
      <article class="nc-person">
        <header><strong>${H(n.icon||"\u{1F3AF}")} ${H(n.name)}</strong><span>${Math.round(n.progressPct)}%</span></header>
        ${b(Math.round(n.progressPct),"Quanto j\xE1 foi guardado")}
        <p class="nc-text"><b class="money-num">${fmt.currency(n.current_amount)}</b> de ${fmt.currency(n.target_amount)}</p>
        ${n.helpers?.length?`<p class="nc-text">Quem ajudou: ${n.helpers.map(t=>`${H(c(t.name))} <b class="money-num">${fmt.currency(t.amount)}</b>`).join(" \xB7 ")}</p>`:""}
        ${n.is_completed?'<p class="nc-text is-done">\u{1F389} A fam\xEDlia conseguiu!</p>':a?`<button type="button" class="btn btn-primary btn-sm" data-goal="${n.id}">Quero ajudar</button>`:""}
      </article>`).join("")}</div>`:'<p class="nc-empty">Nenhuma ainda. Pode ser uma viagem, uma TV nova, uma reforma.</p>',a?"":'<button type="button" class="btn btn-secondary btn-sm" data-house="goals">Criar ou mudar</button>')}i(x,"_houseGoals");function M(e,a=!1){const n=e.categories[0]?.amount||0,t=e.full?e.helpers:[],r=Math.max(0,e.spent-e.contributed);return`
    ${d("Para onde foi o dinheiro da casa","",`
      <div class="nc-totals">
        <div><span>J\xE1 gastou</span><b class="money-num">${fmt.currency(e.spent)}</b></div>
        <div><span>Falta pagar</span><b class="money-num">${fmt.currency(e.owed)}</b></div>
        <div><span>Ajuda dos filhos</span><b class="money-num">${fmt.currency(e.contributed)}</b></div>
      </div>
      ${e.categories.length?`<ul class="nc-cats">${e.categories.slice(0,6).map(o=>`
        <li><span>${H(o.icon)} ${H(o.name)}</span><b class="money-num">${fmt.currency(o.amount)}</b>${b($(o.amount,n),H(o.name))}</li>`).join("")}</ul>`:'<p class="nc-empty">Nenhum gasto da casa neste m\xEAs.</p>'}
      ${e.full?"":'<p class="nc-text">Aqui aparece s\xF3 o resumo. Quer saber mais? Pergunte aos seus respons\xE1veis.</p>'}`)}
    ${t.length?d("Quem pagou o qu\xEA neste m\xEAs","Do total que a casa gastou.",`
      <ul class="nc-cats">${[...t.map(o=>({name:c(o.name),amount:o.amount})),{name:"Respons\xE1veis",amount:r}].map(o=>`
        <li><span>${H(o.name)}</span><b class="money-num">${o.amount>0?fmt.currency(o.amount):"Nada neste m\xEAs"}</b>${b($(o.amount,e.spent),H(o.name))}</li>`).join("")}</ul>`):""}
    ${e.full&&(a||e.outings.length)?d("\u{1F355} Passeios divididos","Quanto saiu para cada um.",e.outings.length?`
      <div class="nc-people">${e.outings.map(o=>`
        <article class="nc-person">
          <header><strong>${H(o.name)}</strong><span>${H(fmt.date(o.date))}</span></header>
          <div class="nc-big"><b class="money-num">${fmt.currency(o.perPerson)}</b><span>por pessoa</span></div>
          <p class="nc-text">${o.items.map(s=>`${H(s.label)}: <b class="money-num">${fmt.currency(s.total)}</b>${s.each?` (${fmt.currency(s.amount)} cada)`:""}`).join("<br>")}</p>
          <p class="nc-text">Total <b class="money-num">${fmt.currency(o.total)}</b> para ${o.count} ${o.count===1?"pessoa":"pessoas"}: ${o.people.map(s=>H(c(s))).join(", ")}${o.guests?`${o.people.length?" e ":""}${o.guests} ${o.guests===1?"convidado":"convidados"}`:""}.</p>
          ${a?`<button type="button" class="btn btn-ghost btn-sm" data-outing="${o.id}">Apagar</button>`:""}
        </article>`).join("")}</div>`:'<p class="nc-empty">Foi a um rod\xEDzio, cinema ou praia? Some tudo e veja quanto deu para cada um.</p>',a?'<button type="button" class="btn btn-primary btn-sm" data-house="outing">Dividir um passeio</button>':""):""}
    ${e.full&&!a&&e.expenses.length?d("Cada gasto da casa","Seus respons\xE1veis deixaram voc\xEA ver tudo.",`
      <details><summary>Ver os ${e.expenses.length} gastos</summary><ul class="nc-list">${e.expenses.map(o=>`
        <li><span class="nc-icon" aria-hidden="true">${H(o.icon)}</span><span class="nc-item-text"><strong>${H(o.description||"Gasto")}</strong><small>${H(fmt.date(o.date))} \xB7 ${H(c(o.user_name))}</small></span><b class="money-num">${fmt.currency(o.amount)}</b></li>`).join("")}</ul></details>`):""}`}i(M,"_houseSummaryHtml");async function m(e,a){const n=await e.catch(()=>null);return n?.success?(toast(a),Modal.close(),refreshActiveView(),!0):(toast(n?.error||"N\xE3o deu para salvar. Tente de novo.","error"),!1)}i(m,"_houseDo");function P(e,a,n){const t=i((s,u)=>e.querySelectorAll(`[data-${s}]`).forEach(p=>{p.onclick=()=>u(p.dataset[s])}),"on"),r=window.api.house,o={money:i(()=>f({kind:"money"}),"money"),bill:i(()=>f({kind:"bill"}),"bill"),goals:i(()=>navigate("goals"),"goals"),outing:i(()=>D(),"outing")};t("house",s=>o[s]()),t("goal",s=>f({goal:n.find(u=>u.id===Number(s)),noAccount:!a.enabled})),t("mark",s=>m(r.create({transactionId:Number(s)}),"Marcado! Um respons\xE1vel vai conferir.")),t("cancel",async s=>{await Modal.confirm("Tirar esta marca\xE7\xE3o? Se o app lan\xE7ou um gasto junto com ela, ele tamb\xE9m sai.",{confirmLabel:"Tirar"})&&m(r.cancel({contributionId:Number(s)}),"Tirado.")}),t("approve",s=>T(a.pending.find(u=>u.id===Number(s)))),t("reject",s=>F(a.pending.find(u=>u.id===Number(s)))),t("undo",s=>m(r.review({contributionId:Number(s),decision:"undo"}),"Voltou para conferir.")),t("settings",s=>k([...a.members,...a.others].find(u=>u.id===Number(s)))),t("outing",async s=>{await Modal.confirm("Apagar este passeio? O gasto que ele lan\xE7ou na conta tamb\xE9m sai.")&&m(r.deleteOuting({outingId:Number(s)}),"Passeio apagado.")})}i(P,"_bindHouse");const g=i(e=>`
  <div class="modal-footer" style="padding:0;border:none;margin-top:12px">
    <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
    <button type="button" class="btn btn-primary" id="house-save">${e}</button>
  </div>`,"_houseFooter");function v(e){const a=document.getElementById("house-save");a.onclick=async()=>{a.disabled=!0;try{await e()}finally{a.disabled=!1}}}i(v,"_houseOnSave");const l=i(e=>document.getElementById(e)?.value.trim()||"","_houseVal"),_=i(async()=>{const e=await window.api.accounts.getAll(State.user.id);return(Array.isArray(e)?e:[]).filter(a=>a.type!=="credit")},"_houseMoneyAccounts");async function f({kind:e="money",goal:a=null,noAccount:n=!1}){const t=n?[]:(await _()).filter(s=>s.user_id===State.user.id),r=e==="bill"&&!a,o=a?`Ajudar: ${a.name}`:r?"Paguei uma conta da casa":"J\xE1 dei o dinheiro";Modal.open(o,`
    <p class="more-options-hint">${r?"Conte qual conta voc\xEA pagou.":"Conte quanto voc\xEA entregou."} Um respons\xE1vel vai conferir.</p>
    <div class="form-group"><label for="house-amount">Quanto? (R$)</label><input type="number" id="house-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00"></div>
    ${r?'<div class="form-group"><label for="house-desc">Qual conta?</label><input type="text" id="house-desc" maxlength="100" placeholder="Ex: Luz, internet, mercado"></div>':""}
    <div class="form-group"><label for="house-date">Quando?</label><input type="date" id="house-date" value="${fmt.dateDb(new Date)}"></div>
    ${t.length?`
    <div class="form-group">
      <label for="house-account">De onde saiu o dinheiro?</label>
      <select id="house-account">${optionsHtml(t,t[0].id)}<option value="">N\xE3o quero descontar de nenhuma conta</option></select>
    </div>`:""}
    ${g("Marcar")}`),v(async()=>{const s=parseFloat(l("house-amount"));if(!(s>0)){toast("Digite o valor","error");return}if(r&&!l("house-desc")){toast("Diga qual conta foi","error");return}await m(window.api.house.create({kind:e,amount:s,date:l("house-date"),description:l("house-desc"),accountId:Number(l("house-account"))||null,familyGoalId:a?.id||null}),"Marcado! Um respons\xE1vel vai conferir.")})}i(f,"openHouseHelpModal");async function T(e){const a=e.kind==="money",n=a?await _():await window.api.house.getOpenBills({contributionId:e.id}),t=a?"S\xF3 anotar, sem mexer em nenhuma conta":"Nenhuma destas: s\xF3 anotar a ajuda",r=a?"Em qual conta o dinheiro entrou?":"Qual conta da casa foi paga?";Modal.open("Foi para a casa",`
    <p class="more-options-hint"><strong>${H(c(e.user_name))}</strong> \xB7 ${H(e.description)} \xB7 <b class="money-num">${fmt.currency(e.amount)}</b></p>
    <div class="form-group">
      <label for="house-target">${r}</label>
      <select id="house-target">
        ${optionsHtml(n,n[0]?.id,o=>a?H(o.name):`${H(o.description)} \xB7 ${fmt.currency(o.amount)} \xB7 vence ${fmt.date(o.date)}`)}
        <option value="">${t}</option>
      </select>
    </div>
    <p class="more-options-hint">${a?"O valor entra na conta escolhida e passa a contar na renda da fam\xEDlia.":"A conta escolhida fica como paga. O saldo da casa n\xE3o muda, porque quem pagou foi o filho."}</p>
    ${g("Confirmar")}`),v(()=>{const o=Number(l("house-target"))||null;return m(window.api.house.review({contributionId:e.id,decision:"approve",[a?"accountId":"billTransactionId"]:o}),`Conferido! ${c(e.user_name)} vai ver que deu certo.`)})}i(T,"openHouseReviewModal");function F(e){Modal.open("Foi gasto pessoal",`
    <p class="more-options-hint"><strong>${H(c(e.user_name))}</strong> \xB7 ${H(e.description)} \xB7 <b class="money-num">${fmt.currency(e.amount)}</b> n\xE3o vai contar como ajuda para a casa.</p>
    <div class="form-group"><label for="house-note">Explique com carinho <small>(se quiser)</small></label><input type="text" id="house-note" maxlength="200" placeholder="Ex: Esse lanche foi s\xF3 seu, tudo bem?"></div>
    ${g("Salvar")}`),v(()=>m(window.api.house.review({contributionId:e.id,decision:"reject",note:l("house-note")}),"Salvo. O filho v\xEA a sua explica\xE7\xE3o."))}i(F,"openHouseRejectModal");async function k(e){const a=await window.api.permissions.get(e.id);Modal.open(`Combinar com ${c(e.name)}`,`${housePermissionsHtml(a)}${g("Salvar")}`),v(()=>m(window.api.permissions.update({targetUserId:e.id,...readHousePermissions()}),"Combinado salvo!"))}i(k,"openHouseSettingsModal");async function D(){const[e,a]=await Promise.all([window.api.auth.getUsers(),window.api.accounts.getAll(State.user.id)]),n=(Array.isArray(e)?e:[]).filter(u=>u.family_id===State.user.family_id),t=i((u="",p=!0)=>`
    <div class="nc-outing-row">
      <input type="text" class="outing-label" aria-label="O que foi" maxlength="60" placeholder="Ex: Rod\xEDzio" value="${u}">
      <input type="number" class="outing-amount" aria-label="Valor" step="0.01" min="0" inputmode="decimal" placeholder="R$ 0,00">
      <select class="outing-each" aria-label="Esse valor \xE9"><option value="1" ${p?"selected":""}>por pessoa</option><option value="" ${p?"":"selected"}>no total</option></select>
    </div>`,"row");Modal.open("Dividir um passeio",`
    <div class="form-row">
      <div class="form-group"><label for="outing-name">Qual passeio?</label><input type="text" id="outing-name" maxlength="80" placeholder="Ex: Rod\xEDzio de pizza"></div>
      <div class="form-group"><label for="outing-date">Quando?</label><input type="date" id="outing-date" value="${fmt.dateDb(new Date)}"></div>
    </div>
    <div class="form-group"><label>Quem foi?</label>
      <div class="nc-checks">${n.map(u=>`<label><input type="checkbox" class="outing-person" value="${u.id}" checked> ${H(c(u.name))}</label>`).join("")}</div>
    </div>
    <div class="form-group"><label for="outing-guests">Convidados de fora da fam\xEDlia</label><input type="number" id="outing-guests" min="0" max="50" step="1" value="0" inputmode="numeric"></div>
    <div class="form-group"><label>Quanto custou?</label>
      <div id="outing-rows">${t()}${t("Gasolina",!1)}</div>
      <button type="button" class="btn btn-ghost btn-sm" id="outing-add">+ Outro gasto</button>
    </div>
    <p class="nc-outing-total" id="outing-total" aria-live="polite"></p>
    <div class="form-group"><label for="outing-account">Lan\xE7ar esse gasto em alguma conta?</label>
      <select id="outing-account"><option value="">N\xE3o, eu j\xE1 anotei (ou s\xF3 quero dividir)</option>${optionsHtml(Array.isArray(a)?a:[],null)}</select>
    </div>
    ${g("Salvar")}`);const r=document.getElementById("modal-body"),o=i(()=>({people:[...r.querySelectorAll(".outing-person:checked")].map(u=>Number(u.value)),guests:Math.max(0,parseInt(l("outing-guests"),10)||0),items:[...r.querySelectorAll(".nc-outing-row")].map(u=>({label:u.querySelector(".outing-label").value.trim(),amount:parseFloat(u.querySelector(".outing-amount").value)||0,each:u.querySelector(".outing-each").value?1:0})).filter(u=>u.amount>0)}),"read"),s=i(()=>{const{people:u,guests:p,items:O}=o(),h=u.length+p,q=O.reduce((B,S)=>B+(S.each?S.amount*h:S.amount),0);document.getElementById("outing-total").innerHTML=q>0&&h?`Total <b class="money-num">${fmt.currency(q)}</b> \xB7 <b class="money-num">${fmt.currency(q/h)}</b> para cada uma das ${h} pessoas`:"Marque quem foi e digite os valores: a conta aparece aqui."},"update");r.querySelectorAll("input, select").forEach(u=>{u.oninput=s}),document.getElementById("outing-add").onclick=()=>{document.getElementById("outing-rows").insertAdjacentHTML("beforeend",t("",!1)),document.querySelectorAll("#outing-rows input, #outing-rows select").forEach(u=>{u.oninput=s})},s(),v(()=>m(window.api.house.createOuting({...o(),name:l("outing-name"),date:l("outing-date"),accountId:Number(l("outing-account"))||null}),"Passeio dividido!"))}i(D,"openHouseOutingModal"),window.ChunkLoader.registerChunkExports("house",{renderHouse:typeof j<"u"?j:void 0,openHouseHelpModal:typeof f<"u"?f:void 0})})();})();
