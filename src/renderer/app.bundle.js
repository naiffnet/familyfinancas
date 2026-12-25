var F=Object.defineProperty;var i=(e,t)=>F(e,"name",{value:t,configurable:!0});(()=>{var e=Object.getOwnPropertyNames,t=i((o,s)=>i(function(){try{return s||(0,o[e(o)[0]])((s={exports:{}}).exports,s),s.exports}catch(l){throw s=0,l}},"__require"),"__commonJS"),a=t({"src/shared/rpc-manifest.js"(o,s){var r={server:{getInfo:{channel:"server:getInfo",argMode:"none"},getMetrics:{channel:"server:getMetrics",argMode:"none"},setLanEnabled:{channel:"server:setLanEnabled"}},auth:{login:{channel:"auth:login"},logout:{channel:"auth:logout",argMode:"none"},register:{channel:"auth:register"},getUsers:{channel:"auth:getUsers"},updateUser:{channel:"auth:updateUser"},deleteUser:{channel:"auth:deleteUser"},deleteSelf:{channel:"auth:deleteSelf"},updatePositions:{channel:"auth:updatePositions",argMode:"positionsObj"},getRecoveryQuestion:{channel:"auth:getRecoveryQuestion"},resetPasswordWithAnswer:{channel:"auth:resetPasswordWithAnswer"},exportMyData:{channel:"auth:exportMyData"}},settings:{get:{channel:"settings:get"},set:{channel:"settings:set",argMode:"settingsSet"}},accounts:{getAll:{channel:"accounts:getAll"},getAnalytics:{channel:"accounts:getAnalytics"},getTransactions:{channel:"accounts:getTransactions"},create:{channel:"accounts:create"},update:{channel:"accounts:update"},delete:{channel:"accounts:delete"},transfer:{channel:"accounts:transfer"},reconcileOfx:{channel:"accounts:reconcileOfx"},executeReconciliation:{channel:"accounts:executeReconciliation"}},categories:{getAll:{channel:"categories:getAll"},create:{channel:"categories:create"},update:{channel:"categories:update"},delete:{channel:"categories:delete"}},recurring:{getAll:{channel:"recurring:getAll",argMode:"recurringGetAll"},create:{channel:"recurring:create"},update:{channel:"recurring:update"},delete:{channel:"recurring:delete",argMode:"recurringDelete"},togglePriority:{channel:"recurring:togglePriority"},getMonthly:{channel:"recurring:getMonthly"},postponeInstallment:{channel:"recurring:postponeInstallment"},updatePositions:{channel:"recurring:updatePositions",argMode:"userPositions"},getSubscriptionRadar:{channel:"recurring:getSubscriptionRadar"}},transactions:{getAll:{channel:"transactions:getAll"},create:{channel:"transactions:create"},update:{channel:"transactions:update"},delete:{channel:"transactions:delete"},togglePaid:{channel:"transactions:togglePaid"},togglePaidWithDate:{channel:"transactions:togglePaidWithDate"},updatePositions:{channel:"transactions:updatePositions",argMode:"userPositions"},refund:{channel:"transactions:refund"}},invoices:{getMonthly:{channel:"invoices:getMonthly"},pay:{channel:"invoices:pay"},payPartial:{channel:"cards:payInvoicePartial"},anticipate:{channel:"cards:advanceInstallments"},getAdvanceable:{channel:"cards:getAdvanceableInstallments"},advance:{channel:"cards:advanceInstallments"},renegotiate:{channel:"invoices:renegotiate"},reopen:{channel:"invoices:reopen"},recalculate:{channel:"invoices:recalculate"}},budgets:{getAll:{channel:"budgets:getAll"},set:{channel:"budgets:set"}},goals:{getAll:{channel:"goals:getAll"},create:{channel:"goals:create"},update:{channel:"goals:update"},delete:{channel:"goals:delete"},addDeposit:{channel:"goals:addDeposit"},getSimulations:{channel:"goals:getSimulations"}},dashboard:{getSummary:{channel:"dashboard:getSummary"},getGeneralSummary:{channel:"dashboard:getGeneralSummary"},getMonthlyChart:{channel:"dashboard:getMonthlyChart"},getCategoryChart:{channel:"dashboard:getCategoryChart"}},reports:{getCashflow:{channel:"reports:getCashflow"},getPatrimony:{channel:"reports:getPatrimony"},getInterestAudit:{channel:"reports:getInterestAudit"},getPredictiveCashflow:{channel:"reports:getPredictiveCashflow"},getBudget503020:{channel:"reports:getBudget503020"},getPatrimonyAllocation:{channel:"reports:getPatrimonyAllocation"},getFamilyFairShare:{channel:"reports:getFamilyFairShare"},getPersonalDRE:{channel:"reports:getPersonalDRE"},simulateStressScenarios:{channel:"reports:simulateStressScenarios"}},backup:{export:{channel:"backup:export",argMode:"none"},restore:{channel:"backup:restore"},testIntegrity:{channel:"backup:testIntegrity"},exportExcel:{channel:"backup:exportExcel"},exportJson:{channel:"backup:exportJson"},exportCsv:{channel:"backup:exportCsv"}},permissions:{get:{channel:"permissions:get"},update:{channel:"permissions:update"}},families:{getAll:{channel:"families:getAll",argMode:"none"},create:{channel:"families:create"},update:{channel:"families:update"},delete:{channel:"families:delete"},checkName:{channel:"families:checkName"}},logs:{get:{channel:"server:getLogs",argMode:"none"},getByFamily:{channel:"logs:getByFamily"}},audit:{getLogs:{channel:"audit:getLogs"}},importer:{parseOfx:{channel:"importer:parseOfx",argMode:"ofxString"},parseCsv:{channel:"importer:parseCsv",argMode:"csvString"},importBatch:{channel:"importer:importBatch"}},sync:{getStatus:{channel:"sync:getStatus"},pushPull:{channel:"sync:pushPull"},findDuplicates:{channel:"sync:findDuplicates"},checkCandidate:{channel:"sync:checkCandidate"},mergeTransactions:{channel:"sync:mergeTransactions"},mergeBatch:{channel:"sync:mergeBatch"},dismissDuplicate:{channel:"sync:dismissDuplicate"},getHistory:{channel:"sync:getHistory"}}};function l(u,c){const{channel:m,argMode:h="passthrough"}=c;switch(h){case"none":return()=>u(m);case"positionsObj":return f=>u(m,{positions:f});case"userPositions":return(f,v)=>u(m,{userId:f,positions:v});case"settingsSet":return(f,v,k)=>u(m,{userId:f,key:v,value:k});case"recurringGetAll":return(f,v,k,g)=>typeof f=="object"&&f!==null?u(m,f):u(m,{userId:f,type:v,month:k,year:g});case"recurringDelete":return(f,v)=>u(m,{id:f,fromDate:v});case"ofxString":return f=>u(m,{ofxString:f});case"csvString":return f=>u(m,{csvString:f});default:return(...f)=>u(m,...f)}}i(l,"createMethodInvoker");function d(u){const c={};for(const[m,h]of Object.entries(r)){c[m]={};for(const[f,v]of Object.entries(h))c[m][f]=l(u,v)}return c}i(d,"buildClientApiFromManifest2");function p(){const u=new Set;for(const c of Object.values(r))for(const m of Object.values(c))u.add(m.channel);return[...u]}i(p,"listAllManifestChannels"),s.exports={CLIENT_RPC_MANIFEST:r,buildClientApiFromManifest:d,listAllManifestChannels:p}}}),{buildClientApiFromManifest:n}=a();if(!window.api){const o="ff_session_token";try{localStorage.removeItem(o)}catch{}let s=!1;const l=n(i(async(d,...p)=>{const u=await fetch(`${window.location.origin}/api/rpc`,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({channel:d,args:p})});if(u.status===401){s&&(s=!1,window.location.reload());return}const c=await u.json();if(c.error)throw new Error(c.error);if(d==="auth:login"&&c.result&&c.result.success?s=!0:d==="auth:logout"&&(s=!1),c.result&&c.result.isWebDownload&&c.result.content){const m=Uint8Array.from(atob(c.result.content),v=>v.charCodeAt(0)),h=new Blob([m],{type:"application/octet-stream"}),f=document.createElement("a");return f.href=URL.createObjectURL(h),f.download=c.result.filename||"download",document.body.appendChild(f),f.click(),document.body.removeChild(f),{success:!0}}return c.result},"makeRpcCall"));window.api={isElectron:!1,window:{minimize:i(()=>{},"minimize"),maximize:i(()=>{},"maximize"),close:i(()=>{},"close")},...l,updater:{getInfo:i(async()=>({success:!1,isWeb:!0,version:"1.0.0"}),"getInfo"),check:i(async()=>({success:!1,isWeb:!0}),"check"),download:i(async()=>({success:!1,isWeb:!0}),"download"),install:i(async()=>({success:!1,isWeb:!0}),"install"),rollback:i(async()=>({success:!1,isWeb:!0}),"rollback"),onStatus:i(()=>()=>{},"onStatus"),onProgress:i(()=>()=>{},"onProgress")}}}})(),i((function(){try{const t=localStorage.getItem("financas_theme")||"dark-emerald";document.documentElement.setAttribute("data-theme",t)}catch{}try{"serviceWorker"in navigator&&(navigator.serviceWorker.getRegistrations().then(t=>{for(const a of t)a.unregister()}).catch(()=>{}),window.caches&&caches.keys().then(t=>{for(const a of t)caches.delete(a)}).catch(()=>{}))}catch{}}),"initBootGuards")();const ChunkLoader=(()=>{const e=new Set,t=new Map,a="6.0",n={recurring:"planning",accounts:"accounts",budget:"budget-goals",goals:"budget-goals",reports:"reports",manual:"manual",settings:"settings",families:"admin-dedup"};function o(d){if(!d||e.has(d))return Promise.resolve(!0);if(t.has(d))return t.get(d);const p=new Promise((u,c)=>{const m=document.createElement("script");m.src=`chunks/${d}.chunk.js?v=${a}`,m.async=!0,m.onload=()=>{e.add(d),t.delete(d),u(!0)},m.onerror=()=>{t.delete(d),c(new Error(`Falha ao carregar o m\xF3dulo sob demanda: ${d}`))},document.head.appendChild(m)});return t.set(d,p),p}i(o,"load");function s(d){const p=n[d];return p?o(p):Promise.resolve(!0)}i(s,"ensurePageChunk");function r(d,p){e.add(d),Object.assign(window,p)}i(r,"registerChunkExports");function l(d){return e.has(d)}return i(l,"isLoaded"),{load:o,ensurePageChunk:s,registerChunkExports:r,isLoaded:l,PAGE_TO_CHUNK:n}})();window.ChunkLoader=ChunkLoader;const State={user:null,currentPage:"dashboard",currentMonth:new Date().getMonth()+1,currentYear:new Date().getFullYear(),settings:{alert_days_before:3},charts:{},activeDashTab:"mensal",budgetUserId:null,currentSort:"manual",highlightCardId:null,highlightCardColor:null,highlightCardName:null,highlightInvoiceId:null,highlightAccountId:null,highlightAccountColor:null,highlightAccountName:null,dashboardCardMemberFilter:"all"},fmt={currency:i(e=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(e??0),"currency"),date:i(e=>{if(!e)return"";const t=e.includes(" ")?e.split(" ")[0]:e.includes("T")?e.split("T")[0]:e,a=t.split("-");if(a.length===3)return`${a[2]}/${a[1]}/${a[0]}`;const n=new Date(t+"T12:00:00");return isNaN(n.getTime())?e:n.toLocaleDateString("pt-BR")},"date"),monthYear:i((e,t)=>new Date(t,e-1,1).toLocaleDateString("pt-BR",{month:"long",year:"numeric"}),"monthYear"),monthName:i(e=>MONTHS[(parseInt(e,10)||1)-1],"monthName"),dateDb:i(e=>{const t=e instanceof Date?e:new Date(e||Date.now());return`${fmt.monthDb(t.getFullYear(),t.getMonth()+1)}-${String(t.getDate()).padStart(2,"0")}`},"dateDb"),monthDb:i((e,t)=>`${e}-${String(t).padStart(2,"0")}`,"monthDb"),todayUtc:i(()=>new Date().toISOString().split("T")[0],"todayUtc"),time:i(e=>{if(!e)return"";const t=e.includes(" ")?e.replace(" ","T"):e,a=new Date(t);return isNaN(a.getTime())?e:a.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})},"time")};function escapeHtml(e){if(e==null)return"";const t=String(e),a={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return t.replace(/[&<>"']/g,n=>a[n])}i(escapeHtml,"escapeHtml");const H=escapeHtml;function getCardInvoiceRef(e,t,a){const[n,o,s]=String(e||"").split(/[ T]/)[0].split("-").map(Number);if(!n||!o||!s)return null;const r=parseInt(a,10)||10;let l=parseInt(t,10);(isNaN(l)||l<=0)&&(l=r-10,l<=0&&(l+=30));const d=i((m,h)=>new Date(m,h,0).getDate(),"lastDay");let p=o,u=n;s>Math.min(l,d(n,o))&&(p++,p>12&&(p=1,u++));const c=i(m=>String(m).padStart(2,"0"),"pad");return{month:p,year:u,dueDate:`${u}-${c(p)}-${c(Math.min(r,d(u,p)))}`}}i(getCardInvoiceRef,"getCardInvoiceRef");const BANKS={nubank:{name:"Nubank",color:"#820ad1",bg:"#f3e8ff",emoji:"\u{1F49C}",abbr:"Nu"},banrisul:{name:"Banrisul",color:"#005CA9",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"Banri"},carrefour:{name:"Carrefour",color:"#00569C",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"Carr"},itau:{name:"Ita\xFA",color:"#EC7000",bg:"#fff3e8",emoji:"\u{1F7E0}",abbr:"Ita\xFA"},bradesco:{name:"Bradesco",color:"#CC092F",bg:"#fee2e2",emoji:"\u{1F534}",abbr:"Brad"},santander:{name:"Santander",color:"#EC0000",bg:"#fee2e2",emoji:"\u{1F534}",abbr:"San"},bb:{name:"Banco do Brasil",color:"#FFD700",bg:"#fefce8",emoji:"\u{1F7E1}",abbr:"BB"},caixa:{name:"Caixa Econ\xF4mica Federal",color:"#005CA9",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"Caixa"},sicoob:{name:"Sicoob",color:"#003641",bg:"#e0f2fe",emoji:"\u{1F7E2}",abbr:"Sicoob"},safra:{name:"Banco Safra",color:"#001E62",bg:"#f1f5f9",emoji:"\u{1F535}",abbr:"Safra"},btgpactual:{name:"BTG Pactual",color:"#0A2540",bg:"#e2e8f0",emoji:"\u{1F535}",abbr:"BTG"},bmg:{name:"Banco BMG",color:"#FF5A00",bg:"#fff3e8",emoji:"\u{1F7E0}",abbr:"BMG"},pagbank:{name:"PagBank",color:"#00B159",bg:"#f0fdf4",emoji:"\u{1F7E2}",abbr:"Pag"},mercadopago:{name:"Mercado Pago",color:"#009EE3",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"MP"},inter:{name:"Inter",color:"#FF6900",bg:"#fff3e8",emoji:"\u{1F7E0}",abbr:"Int"},c6:{name:"C6 Bank",color:"#242424",bg:"#f1f5f9",emoji:"\u26AB",abbr:"C6"},sicredi:{name:"Sicredi",color:"#009A44",bg:"#f0fdf4",emoji:"\u{1F7E2}",abbr:"Sic"},xp:{name:"XP",color:"#000000",bg:"#f1f5f9",emoji:"\u26AB",abbr:"XP"},visa:{name:"Visa",color:"#1A1F71",bg:"#eff6ff",emoji:"\u{1F4B3}",abbr:"Visa"},mastercard:{name:"Mastercard",color:"#FF5F00",bg:"#fff3e8",emoji:"\u{1F4B3}",abbr:"Mast"},elo:{name:"Elo",color:"#231F20",bg:"#f1f5f9",emoji:"\u{1F4B3}",abbr:"Elo"},ticket:{name:"Ticket Benef\xEDcios",color:"#EC1C24",bg:"#fee2e2",emoji:"\u{1F39F}\uFE0F",abbr:"Tick"},vr:{name:"VR Benef\xEDcios",color:"#009A44",bg:"#f0fdf4",emoji:"\u{1F39F}\uFE0F",abbr:"VR"},sodexo:{name:"Sodexo / Pluxee",color:"#0F2C59",bg:"#eff6ff",emoji:"\u{1F39F}\uFE0F",abbr:"Pluxee"},alelo:{name:"Alelo Benef\xEDcios",color:"#007b5f",bg:"#ecfdf5",emoji:"\u{1F39F}\uFE0F",abbr:"Alelo"},flash:{name:"Flash Benef\xEDcios",color:"#ff2d55",bg:"#fff0f3",emoji:"\u26A1",abbr:"Flash"},caju:{name:"Caju Benef\xEDcios",color:"#e83d6a",bg:"#fdf2f4",emoji:"\u{1F95C}",abbr:"Caju"},banricard:{name:"Banricard",color:"#005CA9",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"BanriCard"},swile:{name:"Swile Benef\xEDcios",color:"#ff4c61",bg:"#fff0f2",emoji:"\u{1F39F}\uFE0F",abbr:"Swile"},ben:{name:"Ben Visa Vale",color:"#003399",bg:"#eff6ff",emoji:"\u{1F39F}\uFE0F",abbr:"Ben"},dinheiro:{name:"Dinheiro (Carteira)",color:"#10b981",bg:"#ecfdf5",emoji:"\u{1F4B5}",abbr:"Din"},outro:{name:"Outro",color:"#64748b",bg:"#f1f5f9",emoji:"\u{1F3E6}",abbr:"?"}},ACCOUNT_TYPES={checking:"Conta Corrente",savings:"Poupan\xE7a",wallet:"Carteira",credit:"Cart\xE3o de Cr\xE9dito",investment:"Investimento",voucher:"Cart\xE3o Benef\xEDcio / Voucher"},BENEFIT_TYPES={va:"\u{1F37D}\uFE0F Vale Alimenta\xE7\xE3o (VA)",vr:"\u{1F354} Vale Refei\xE7\xE3o (VR)",vt:"\u{1F68C} Vale Transporte (VT)",flex:"\u{1F31F} Flex\xEDvel / Multibenef\xEDcios",combustivel:"\u26FD Combust\xEDvel / Mobilidade",saude:"\u{1F48A} Farm\xE1cia / Sa\xFAde / Bem-Estar",educacao:"\u{1F4DA} Educa\xE7\xE3o / Cultura",outro:"\u{1F39F}\uFE0F Outro Benef\xEDcio"},COLORS=["#10b981","#3b82f6","#8b5cf6","#f59e0b","#ef4444","#06b6d4","#ec4899","#f97316","#a855f7","#14b8a6","#64748b","#84cc16"],ICONS_EXPENSE=["\u{1F3E0}","\u{1F37D}\uFE0F","\u{1F697}","\u2764\uFE0F","\u{1F4DA}","\u{1F3AE}","\u{1F454}","\u{1F4F1}","\u{1F4CB}","\u2708\uFE0F","\u{1F43E}","\u{1F484}","\u{1F527}","\u26A1","\u{1F4A7}","\u{1F3B5}","\u{1F381}","\u{1F6D2}","\u{1F3CB}\uFE0F","\u{1F415}"],ICONS_INCOME=["\u{1F4BC}","\u{1F4BB}","\u{1F4C8}","\u{1F4B0}","\u{1F3AF}","\u{1F3C6}","\u{1F4B5}","\u{1F91D}","\u{1F3D8}\uFE0F","\u{1F4CA}"],MONTHS=["Janeiro","Fevereiro","Mar\xE7o","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];function getNationalHolidays(e){const t=parseInt(e,10)||new Date().getFullYear(),a=new Set([`${t}-01-01`,`${t}-04-21`,`${t}-05-01`,`${t}-09-07`,`${t}-10-12`,`${t}-11-02`,`${t}-11-15`,`${t}-11-20`,`${t}-12-25`]),n=t%19,o=Math.floor(t/100),s=t%100,r=Math.floor(o/4),l=o%4,d=Math.floor((o+8)/25),p=Math.floor((o-d+1)/3),u=(19*n+o-r-p+15)%30,c=Math.floor(s/4),m=s%4,h=(32+2*l+2*c-u-m)%7,f=Math.floor((n+11*u+22*h)/451),v=Math.floor((u+h-7*f+114)/31),k=(u+h-7*f+114)%31+1,g=new Date(t,v-1,k);for(const E of[-47,-2,60])a.add(fmt.dateDb(new Date(g.getTime()+E*864e5)));return a}i(getNationalHolidays,"getNationalHolidays");function isBusinessDay(e){if(!e)return!0;const t=e.split(" ")[0],a=t.split("-");if(a.length!==3)return!0;const n=new Date(t+"T12:00:00").getDay();return n===0||n===6?!1:!getNationalHolidays(a[0]).has(t)}i(isBusinessDay,"isBusinessDay");function getNextBusinessDay(e){if(!e)return e;let t=e.split(" ")[0],a=new Date(t+"T12:00:00");for(;!isBusinessDay(t);)a=new Date(a.getTime()+864e5),t=fmt.dateDb(a);return t}i(getNextBusinessDay,"getNextBusinessDay");function isWeekendOrHoliday(e){return!isBusinessDay(e)}i(isWeekendOrHoliday,"isWeekendOrHoliday");function calculateProjectedInterest(e,t,a,n={}){const o=parseFloat(e)||0;if(!o||!t||!a)return{projectedAmount:o,penaltyAmount:0,daysLate:0,dailyRatePct:0,fixedPenalty:0,isLate:!1};const s=t.split(" ")[0],r=a.split(" ")[0],l=getNextBusinessDay(s),d=s!==l,p=new Date(l+"T00:00:00"),u=new Date(r+"T00:00:00"),c=Math.round((u-p)/864e5);if(!(c>0))return{projectedAmount:o,penaltyAmount:0,daysLate:0,dailyRatePct:0,fixedPenalty:0,isLate:!1,daysEarly:Math.abs(c),isProrogated:d,effectiveDueDate:l};const m=parseFloat(n.interest_rate)||0,h=n.interest_type||"daily",f=o*(parseFloat(n.penalty_fixed_rate)||0)/100;let v=0;h==="daily"?v=m:h==="monthly"?v=m/30:h==="yearly"&&(v=m/365);const k=o*(v/100)*c,g=Math.round((f+k)*100)/100;return{projectedAmount:Math.round((o+g)*100)/100,penaltyAmount:g,daysLate:c,dailyRatePct:parseFloat(v.toFixed(4)),fixedPenalty:f,isLate:!0,isProrogated:d,effectiveDueDate:l}}i(calculateProjectedInterest,"calculateProjectedInterest");function toast(e,t="success"){const a={success:"\u2705",error:"\u274C",warning:"\u26A0\uFE0F",info:"\u2139\uFE0F"},n=document.getElementById("toast-container");if(!n)return;const o=document.createElement("div");o.className=`toast toast-${t}`;const s=document.createElement("span");s.className="toast-icon",s.textContent=a[t]||"\u2139\uFE0F";const r=document.createElement("span");r.className="toast-message",r.textContent=e==null?"":String(e),o.append(s,r),n.appendChild(o),setTimeout(()=>{o.classList.add("removing"),setTimeout(()=>o.remove(),300)},3200)}i(toast,"toast");const Modal={open(e,t,a=!1,n=!1){document.getElementById("modal-title").textContent=e,document.getElementById("modal-body").innerHTML=t,document.getElementById("modal").className=`modal${a?" modal-lg":""}${n?" modal-no-scroll":""}`,document.getElementById("modal-overlay").classList.remove("hidden")},close(){document.getElementById("modal-overlay").classList.add("hidden"),document.getElementById("modal-body").innerHTML=""},confirm(e,{confirmLabel:t="Excluir",cancelLabel:a="Cancelar",danger:n=!0}={}){return new Promise(o=>{const s=document.createElement("div");s.className="modal-overlay",s.style.cssText="position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.55);";const r=document.createElement("div");r.className="modal",r.setAttribute("role","alertdialog"),r.setAttribute("aria-modal","true"),r.style.cssText="max-width:420px;width:calc(100% - 32px);padding:20px;";const l=document.createElement("p");l.style.cssText="margin:0 0 20px;font-size:14px;line-height:1.5;",l.textContent=e==null?"":String(e);const d=document.createElement("div");d.style.cssText="display:flex;justify-content:flex-end;gap:8px;";const p=document.createElement("button");p.type="button",p.className="btn btn-secondary",p.textContent=a;const u=document.createElement("button");u.type="button",u.className=n?"btn btn-danger":"btn btn-primary",u.textContent=t,d.append(p,u),r.append(l,d),s.appendChild(r);const c=i(h=>{document.removeEventListener("keydown",m,!0),s.remove(),o(h)},"finish"),m=i(h=>{h.key==="Escape"?(h.stopPropagation(),c(!1)):h.key==="Enter"&&(h.preventDefault(),c(!0))},"onKey");p.addEventListener("click",()=>c(!1)),u.addEventListener("click",()=>c(!0)),s.addEventListener("click",h=>{h.target===s&&c(!1)}),document.addEventListener("keydown",m,!0),document.body.appendChild(s),p.focus()})}};document.getElementById("modal-close").onclick=Modal.close,document.getElementById("modal-overlay").onclick=e=>{e.target.id==="modal-overlay"&&Modal.close()};async function navigate(e){if(e==="settings"){await window.openSettingsModal("profile");return}if(e==="families"&&(!State.user||State.user.profile_type!==1&&State.user.is_system_admin!==1))return toast("Acesso restrito ao Administrador Geral (ADM Dono do APP).","warning"),navigate("dashboard");State.permissions&&State.permissions["allow_"+e]===0&&(e=["dashboard","recurring","accounts","budget","goals","reports"].find(n=>State.permissions["allow_"+n]!==0)||"dashboard"),document.querySelectorAll(".nav-item").forEach(a=>a.classList.remove("active")),document.querySelectorAll(".mobile-nav-tab").forEach(a=>a.classList.remove("active")),document.querySelectorAll(".page").forEach(a=>a.classList.remove("active")),document.querySelector(`.sidebar-nav [data-page="${e}"]`)?.classList.add("active"),document.querySelector(`.mobile-bottom-nav [data-page="${e}"]`)?.classList.add("active");const t=document.getElementById(`page-${e}`);if(t){t.classList.add("active");const a=ChunkLoader.PAGE_TO_CHUNK[e];a&&!ChunkLoader.isLoaded(a)&&!t.innerHTML.trim()&&(t.innerHTML='<div style="padding:48px 20px;text-align:center;color:var(--text-muted);font-size:13px;">\u26A1 Carregando m\xF3dulo...</div>')}State.currentPage=e,await renderPage(e)}i(navigate,"navigate");async function renderPage(e){await ChunkLoader.ensurePageChunk(e);const t={dashboard:i(()=>window.renderDashboard?.(),"dashboard"),recurring:i(()=>window.renderRecurring?.(),"recurring"),accounts:i(()=>window.renderAccounts?.(),"accounts"),budget:i(()=>window.renderBudget?.(),"budget"),goals:i(()=>window.renderGoals?.(),"goals"),reports:i(()=>window.renderReports?.(),"reports"),manual:i(()=>window.renderManual?.(),"manual"),settings:i(()=>window.renderSettings?.(),"settings"),families:i(()=>window.renderFamilies?.(),"families")};t[e]&&await t[e]()}i(renderPage,"renderPage");async function refreshActiveView(){await renderPage(State.currentPage||"dashboard")}i(refreshActiveView,"refreshActiveView");async function goToTransaction({recurringId:e,txId:t,type:a="expense",month:n,year:o}){n&&o&&(State.currentMonth=parseInt(n),State.currentYear=parseInt(o)),State.currentRecurringTab=a||"expense",navigate("recurring");let s=0;const r=setInterval(()=>{const l=e&&document.querySelector(`.recurring-item[data-id="${e}"]`)||t&&document.querySelector(`.transaction-item[data-id="${t}"]`);l?(clearInterval(r),l.scrollIntoView({behavior:"smooth",block:"center"}),l.classList.remove("highlight-flash"),l.offsetWidth,l.classList.add("highlight-flash"),setTimeout(()=>l.classList.remove("highlight-flash"),3500)):++s>=15&&clearInterval(r)},100)}i(goToTransaction,"goToTransaction");function buildPeriodSelector(e){const t=document.createElement("div");t.className="period-selector";const a=document.createElement("button");a.textContent="\u2039";const n=document.createElement("span");n.className="period-label";const o=document.createElement("button");o.textContent="\u203A";const s=i(()=>{n.textContent=fmt.monthYear(State.currentMonth,State.currentYear),e()},"update");return n.textContent=fmt.monthYear(State.currentMonth,State.currentYear),a.onclick=()=>{State.currentMonth===1?(State.currentMonth=12,State.currentYear--):State.currentMonth--,s()},o.onclick=()=>{State.currentMonth===12?(State.currentMonth=1,State.currentYear++):State.currentMonth++,s()},t.append(a,n,o),t}i(buildPeriodSelector,"buildPeriodSelector");const CLICK_ACTIONS={navigate:i((e,t)=>{e.stopProp==="1"&&t.stopPropagation(),e.page&&navigate(e.page)},"navigate"),"quick-entry":i(e=>window.openSmartQuickEntry(e.type||"expense"),"quick-entry"),"open-scanner":i(()=>window.openNFCeScannerModal(),"open-scanner"),"reset-member-filter":i(()=>{State.dashboardCardMemberFilter="all",window.renderDashboard()},"reset-member-filter"),"copy-text":i(e=>{!e.copy||!navigator.clipboard||(navigator.clipboard.writeText(e.copy),toast(e.toast||"Endere\xE7o copiado!"))},"copy-text"),"modal-close":i(()=>Modal.close(),"modal-close"),"close-more-drawer":i(()=>window.MobileShell.toggleMoreDrawer(!1),"close-more-drawer"),"open-manual-topic":i((e,t)=>{t.preventDefault(),e.topic&&window.openManualTopic?.(e.topic)},"open-manual-topic"),"mobile-quick-entry":i(e=>window.openMobileQuickEntry(e.type||"expense",e.cardId?Number(e.cardId):void 0),"mobile-quick-entry"),"go-to-tx":i(e=>goToTransaction({recurringId:e.recurringId?Number(e.recurringId):"",txId:Number(e.txId)||0,type:e.type||"expense",month:Number(e.month)||0,year:Number(e.year)||0}),"go-to-tx"),"mobile-pay-tx":i((e,t)=>{t.stopPropagation(),window.openPaymentModal(Number(e.txId)||0,e.date||"",()=>window.renderMobileAppDashboard())},"mobile-pay-tx"),"toggle-mobile-accounts":i(()=>window.toggleMobileAccountsList(),"toggle-mobile-accounts"),"mqe-select-cat":i(e=>window.MobileQuickEntry._selectCat(Number(e.catId)||0),"mqe-select-cat"),"mqe-open-full":i(()=>window.MobileQuickEntry._openFullModal(),"mqe-open-full"),"mqe-close":i(()=>window.MobileQuickEntry.close(),"mqe-close"),"mqe-switch-type":i(e=>window.MobileQuickEntry._switchType(e.type||"expense"),"mqe-switch-type"),"mqe-open-scanner":i(()=>window.MobileQuickEntry._openScanner(),"mqe-open-scanner"),"mqe-submit":i(()=>window.MobileQuickEntry._submit(),"mqe-submit")};document.addEventListener("click",e=>{const t=e.target.closest("[data-action]");t&&CLICK_ACTIONS[t.dataset.action]?.(t.dataset,e)}),document.addEventListener("input",e=>{e.target.dataset?.inputAction==="mqe-amount"&&window.MobileQuickEntry._onAmountChange(e.target)}),document.addEventListener("submit",e=>{e.target.dataset?.preventSubmit==="1"&&e.preventDefault()}),i((function(){const t={planning:["renderRecurring","openRecurringModal","openPayInvoiceModal","openEditMonthTransactionModal","confirmReopenInvoice","openRenegotiateInvoiceModal","openTransactionDetailsModal","openAdvanceInstallmentsModal"],accounts:["renderAccounts","openAccountHubModal","openAccountModal","openTransferModal","openImportStatementModal"],"budget-goals":["renderBudget","openBudgetModal","renderGoals","openGoalModal","openGoalDepositModal"],reports:["renderReports"],manual:["renderManual"],settings:["renderSettings","openSettingsModal"],scanner:["openNFCeScannerModal"],"admin-dedup":["renderFamilies","openDeduplicationModal"]};for(const[a,n]of Object.entries(t))for(const o of n){const s=i(async(...r)=>{await ChunkLoader.load(a);const l=window[o];if(typeof l=="function"&&l!==s)return l(...r)},"proxyFn");window[o]=s}}),"initLazyFeatureProxies")();const AVATARS={avatar1:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-pai" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-pai)"/><path d="M28 45 C28 20, 72 20, 72 45 C65 35, 35 35, 28 45 Z" fill="#2d3748"/><rect x="44" y="60" width="12" height="15" fill="#fbd38d"/><circle cx="50" cy="48" r="18" fill="#fbd38d"/><path d="M32 48 C32 62, 68 62, 68 48 C68 68, 32 68, 32 48 Z" fill="#4a5568"/><path d="M44 55 Q50 59 56 55" stroke="#2d3748" stroke-width="2" fill="none"/><circle cx="43" cy="46" r="2.5" fill="#2d3748"/><circle cx="57" cy="46" r="2.5" fill="#2d3748"/><rect x="36" y="42" width="13" height="9" rx="2" fill="none" stroke="#2b6cb0" stroke-width="2.5"/><rect x="51" y="42" width="13" height="9" rx="2" fill="none" stroke="#2b6cb0" stroke-width="2.5"/><line x1="49" y1="46" x2="51" y2="46" stroke="#2b6cb0" stroke-width="2.5"/><path d="M30 75 Q50 82 70 75 L75 100 H25 Z" fill="#ebf8ff"/><path d="M42 75 L50 85 L58 75" fill="#3182ce"/></svg>',avatar2:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-mae" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ec4899"/><stop offset="100%" stop-color="#be185d"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-mae)"/><circle cx="50" cy="42" r="25" fill="#718096"/><rect x="45" y="60" width="10" height="15" fill="#fbd38d"/><circle cx="50" cy="46" r="16" fill="#fbd38d"/><path d="M34 40 C34 25, 66 25, 66 40 C66 45, 58 35, 50 38 C42 35, 34 45, 34 40 Z" fill="#4a5568"/><path d="M34 40 L30 55 C30 55, 33 55, 35 48 Z" fill="#4a5568"/><path d="M66 40 L70 55 C70 55, 67 55, 65 48 Z" fill="#4a5568"/><circle cx="33" cy="52" r="3" fill="#ecc94b"/><circle cx="67" cy="52" r="3" fill="#ecc94b"/><path d="M40 46 Q43 43 46 46" stroke="#2d3748" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M54 46 Q57 43 60 46" stroke="#2d3748" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M44 54 Q50 59 56 54" stroke="#e53e3e" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M32 75 Q50 85 68 75 L72 100 H28 Z" fill="#feebc8"/><path d="M40 75 Q50 88 60 75" fill="none" stroke="#ed64a6" stroke-width="3"/></svg>',avatar3:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-garoto" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-garoto)"/><rect x="45" y="60" width="10" height="15" fill="#fde047" opacity="0.9"/><circle cx="50" cy="48" r="16" fill="#fde047"/><path d="M30 46 C30 30, 70 30, 70 46 H30 Z" fill="#1e3a8a"/><path d="M26 44 Q50 38 74 44 L70 47 Q50 44 30 47 Z" fill="#2563eb"/><path d="M32 48 L35 52 L38 48 L41 52 L44 48" stroke="#1e293b" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M56 48 L59 52 L62 48 L65 52 L68 48" stroke="#1e293b" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="43" cy="49" r="2" fill="#1e293b"/><circle cx="57" cy="49" r="2" fill="#1e293b"/><path d="M43 55 Q50 61 57 55" stroke="#1e293b" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M32 75 L68 75 L72 100 H28 Z" fill="#f97316"/><rect x="48" y="75" width="4" height="25" fill="#ffffff" opacity="0.6"/></svg>',avatar4:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-garota" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-garota)"/><circle cx="32" cy="30" r="11" fill="#4b5563"/><circle cx="68" cy="30" r="11" fill="#4b5563"/><path d="M28 36 L36 36 L32 42 Z" fill="#ec4899"/><path d="M72 36 L64 36 L68 42 Z" fill="#ec4899"/><rect x="45" y="60" width="10" height="15" fill="#fde047"/><circle cx="50" cy="48" r="16" fill="#fde047"/><path d="M34 42 C34 32, 66 32, 66 42 Q50 36 34 42 Z" fill="#4b5563"/><circle cx="42" cy="48" r="2" fill="#1e293b"/><circle cx="58" cy="48" r="2" fill="#1e293b"/><path d="M43 55 Q50 61 57 55" stroke="#ef4444" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="38" cy="53" r="2" fill="#fca5a5" opacity="0.8"/><circle cx="62" cy="53" r="2" fill="#fca5a5" opacity="0.8"/><path d="M32 75 Q50 82 68 75 L72 100 H28 Z" fill="#a855f7"/><circle cx="50" cy="85" r="4" fill="#ffffff" opacity="0.8"/></svg>',avatar5:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-inv" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#5b21b6"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-inv)"/><path d="M28 42 C28 20, 72 20, 72 42 Z" fill="#1f2937"/><path d="M28 42 L32 46 C32 46, 36 34, 50 34 C64 34, 68 46, 68 46 L72 42 Z" fill="#1f2937"/><rect x="44" y="60" width="12" height="15" fill="#fed7aa"/><circle cx="50" cy="46" r="16" fill="#fed7aa"/><circle cx="43" cy="45" r="2" fill="#111827"/><circle cx="57" cy="45" r="2" fill="#111827"/><circle cx="42" cy="45" r="7" fill="none" stroke="#ecc94b" stroke-width="2"/><circle cx="58" cy="45" r="7" fill="none" stroke="#ecc94b" stroke-width="2"/><line x1="49" y1="45" x2="51" y2="45" stroke="#ecc94b" stroke-width="2"/><path d="M45 54 Q50 58 55 54" stroke="#1f2937" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M30 75 L70 75 L75 100 H25 Z" fill="#1e293b"/><path d="M44 75 L50 88 L56 75 Z" fill="#ffffff"/><path d="M48 80 L52 80 L50 98 Z" fill="#3b82f6"/></svg>',avatar6:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-inva" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#0891b2"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-inva)"/><circle cx="50" cy="24" r="11" fill="#111827"/><rect x="45" y="60" width="10" height="15" fill="#fed7aa"/><circle cx="50" cy="46" r="16" fill="#fed7aa"/><path d="M32 42 C32 26, 68 26, 68 42 C68 44, 58 34, 50 36 C42 34, 32 44, 32 42 Z" fill="#111827"/><path d="M41 45 Q44 42 45 45" stroke="#111827" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M55 45 Q56 42 59 45" stroke="#111827" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="36" y="42" width="12" height="7" rx="1.5" fill="none" stroke="#ef4444" stroke-width="1.8"/><rect x="52" y="42" width="12" height="7" rx="1.5" fill="none" stroke="#ef4444" stroke-width="1.8"/><line x1="48" y1="45" x2="52" y2="45" stroke="#ef4444" stroke-width="1.8"/><path d="M44 54 Q50 59 56 54" stroke="#e11d48" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M32 75 L68 75 L72 100 H28 Z" fill="#374151"/><path d="M42 75 L50 88 L58 75 Z" fill="#ffffff"/><path d="M42 75 L38 88 M58 75 L62 88" stroke="#1f2937" stroke-width="2"/></svg>',avatar7:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-porco" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a855f7"/><stop offset="100%" stop-color="#701a75"/></linearGradient><linearGradient id="g-pele" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#f472b6"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-porco)"/><path d="M32 38 L22 24 L34 28 Z" fill="#f472b6"/><path d="M68 38 L78 24 L66 28 Z" fill="#f472b6"/><circle cx="50" cy="54" r="24" fill="url(#g-pele)"/><ellipse cx="50" cy="58" rx="9" ry="6" fill="#f472b6" stroke="#db2777" stroke-width="1.5"/><circle cx="47" cy="58" r="1.5" fill="#9d174d"/><circle cx="53" cy="58" r="1.5" fill="#9d174d"/><circle cx="41" cy="46" r="2.5" fill="#1e293b"/><circle cx="59" cy="46" r="2.5" fill="#1e293b"/><circle cx="34" cy="52" r="2.5" fill="#f43f5e" opacity="0.4"/><circle cx="66" cy="52" r="2.5" fill="#f43f5e" opacity="0.4"/><path d="M45 14 H55 V24 H45 Z" fill="#f59e0b" rx="2" transform="rotate(15 50 19)"/><text x="50" y="22" font-family="Arial, sans-serif" font-weight="900" font-size="8px" fill="#fff" text-anchor="middle" transform="rotate(15 50 19)">$</text><ellipse cx="50" cy="34" rx="7" ry="1.8" fill="#4a044e"/></svg>',avatar8:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-space" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#312e81"/></linearGradient><linearGradient id="g-fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ef4444"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-space)"/><circle cx="20" cy="30" r="1.5" fill="#fff" opacity="0.8"/><circle cx="80" cy="40" r="1" fill="#fff" opacity="0.5"/><circle cx="75" cy="18" r="2" fill="#fff" opacity="0.9"/><circle cx="35" cy="75" r="1.2" fill="#fff" opacity="0.6"/><path d="M42 66 Q50 92 58 66 Q50 78 42 66 Z" fill="url(#g-fire)"/><path d="M32 58 L24 64 L34 46 Z" fill="#ef4444"/><path d="M68 58 L76 64 L66 46 Z" fill="#ef4444"/><path d="M50 14 C58 32, 58 54, 58 64 H42 C42 54, 42 32, 50 14 Z" fill="#f8fafc"/><path d="M50 14 C54 26, 54 44, 54 64 H46 C46 44, 46 26, 50 14 Z" fill="#e2e8f0"/><path d="M50 14 C54 24, 56 28, 58 32 H42 C44 28, 46 24, 50 14 Z" fill="#ef4444"/><circle cx="50" cy="42" r="6" fill="#38bdf8" stroke="#cbd5e1" stroke-width="2"/><circle cx="48" cy="40" r="2" fill="#fff" opacity="0.7"/></svg>',avatar9:`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-money" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#064e3b"/></linearGradient><linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-money)"/><circle cx="38" cy="38" r="8" fill="url(#g-gold)"/><circle cx="62" cy="38" r="8" fill="url(#g-gold)"/><circle cx="50" cy="34" r="9" fill="url(#g-gold)"/><path d="M30 68 C30 50, 36 44, 42 42 C36 40, 34 32, 50 32 C66 32, 64 40, 58 42 C64 44, 70 50, 70 68 C70 82, 30 82, 30 68 Z" fill="#d97706"/><path d="M32 68 C32 52, 38 46, 44 44 C40 43, 38 34, 50 34 C62 34, 60 43, 56 44 C62 46, 68 52, 68 68 C68 80, 32 80, 32 68 Z" fill="#f59e0b"/><ellipse cx="50" cy="44" rx="8" ry="2.5" fill="#b45309"/><text x="50" y="65" font-family="'Impact', Arial, sans-serif" font-weight="900" font-size="18px" fill="#78350f" text-anchor="middle" opacity="0.8">$</text><path d="M72 26 L74 30 L78 32 L74 34 L72 38 L70 34 L66 32 L70 30 Z" fill="#fff"/></svg>`,avatar10:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-shield-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient><linearGradient id="g-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-shield-bg)"/><path d="M28 24 L50 16 L72 24 C72 48, 62 68, 50 78 C38 68, 28 48, 28 24 Z" fill="url(#g-metal)"/><path d="M33 28 L50 21 L67 28 C67 48, 58 64, 50 73 C42 64, 33 48, 33 28 Z" fill="#1e293b"/><circle cx="50" cy="40" r="7" fill="none" stroke="#10b981" stroke-width="3.5"/><rect x="42" y="47" width="16" height="13" rx="2" fill="#10b981"/><circle cx="50" cy="53" r="2" fill="#064e3b"/></svg>',avatar11:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-chart" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0f172a"/></linearGradient><linearGradient id="g-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-chart)"/><line x1="20" y1="30" x2="80" y2="30" stroke="#334155" stroke-dasharray="3 3"/><line x1="20" y1="50" x2="80" y2="50" stroke="#334155" stroke-dasharray="3 3"/><line x1="20" y1="70" x2="80" y2="70" stroke="#334155" stroke-dasharray="3 3"/><rect x="25" y="55" width="10" height="20" rx="2" fill="url(#g-bar)"/><rect x="40" y="43" width="10" height="32" rx="2" fill="url(#g-bar)"/><rect x="55" y="32" width="10" height="43" rx="2" fill="url(#g-bar)"/><rect x="70" y="20" width="10" height="55" rx="2" fill="url(#g-bar)"/><path d="M22 64 L38 52 L52 40 L70 25" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/><path d="M66 22 L74 22 L74 30" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',avatar12:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-dia" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0891b2"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-dia)"/><polygon points="50 18, 68 34, 50 82" fill="#38bdf8"/><polygon points="50 18, 32 34, 50 82" fill="#0284c7"/><polygon points="32 34, 50 34, 50 82" fill="#0369a1"/><polygon points="68 34, 50 34, 50 82" fill="#0ea5e9"/><polygon points="50 18, 32 34, 20 34" fill="#0284c7" opacity="0.6"/><polygon points="50 18, 68 34, 80 34" fill="#7dd3fc" opacity="0.6"/><polygon points="20 34, 32 34, 50 82" fill="#005885"/><polygon points="80 34, 68 34, 50 82" fill="#bae6fd"/><path d="M22 18 L24 22 L28 24 L24 26 L22 30 L20 26 L16 24 L20 22 Z" fill="#fff"/><path d="M78 68 L80 72 L84 74 L80 76 L78 80 L76 76 L72 74 L76 72 Z" fill="#fff"/></svg>'};function renderAvatarHtml(e,t=36){if(e.avatar_image&&AVATARS[e.avatar_image])return`<div class="avatar-svg-container" style="width:${t}px;height:${t}px;border-radius:50%;overflow:hidden;flex-shrink:0">${AVATARS[e.avatar_image]}</div>`;const a=(e.name||"?").charAt(0).toUpperCase(),n=e.avatar_color||"#10b981";return`<div style="width:${t}px;height:${t}px;border-radius:50%;background:${H(n)};display:flex;align-items:center;justify-content:center;font-weight:700;color:white;font-size:${Math.round(t*.38)}px;flex-shrink:0">${H(a)}</div>`}i(renderAvatarHtml,"renderAvatarHtml");function optionsHtml(e,t,a=n=>H(n.name)){return e.map(n=>`<option value="${H(n.id)}" ${String(n.id)===String(t)?"selected":""}>${a(n)}</option>`).join("")}i(optionsHtml,"optionsHtml");function colorSwatchesHtml(e){return COLORS.map(t=>`<div class="color-swatch ${e===t?"selected":""}" style="background:${t}" data-color="${t}"></div>`).join("")}i(colorSwatchesHtml,"colorSwatchesHtml");function bindPicker(e,t){const a=document.querySelectorAll(`#${e} .icon-btn, #${e} .color-swatch`);a.forEach(n=>{n.onclick=()=>{a.forEach(o=>o.classList.remove("selected")),n.classList.add("selected"),t(n.dataset.icon||n.dataset.color)}})}i(bindPicker,"bindPicker");function canEditOwned(e){return State.permissions.can_edit_all===1||e.user_id===State.user.id}i(canEditOwned,"canEditOwned");function canEditEntry(e){return State.user?.profile_type===1||State.user?.profile_type===2||State.permissions?.can_edit_all===1||!e.user_id||e.user_id===State.user.id}i(canEditEntry,"canEditEntry");function hasPixCode(e){return!!e&&!!(e.pix_code||e.notes&&String(e.notes).includes("000201"))}i(hasPixCode,"hasPixCode");const BANK_LOGOS={nubank:["0 0 64 36",`
    <path d="M5 31V11.5C5 6.8 8.6 3.5 13.5 3.5C18.4 3.5 22 6.8 22 11.5V31H16.6V12.2C16.6 9.9 15.3 8.4 13.5 8.4C11.7 8.4 10.4 9.9 10.4 12.2V31H5Z" fill="white"/>
    <path d="M29 5V24.5C29 29.2 32.6 32.5 37.5 32.5C42.4 32.5 46 29.2 46 24.5V5H40.6V23.8C40.6 26.1 39.3 27.6 37.5 27.6C35.7 27.6 34.4 26.1 34.4 23.8V5H29Z" fill="white"/>`],banrisul:["0 0 100 100",`
    <rect x="20" y="20" width="60" height="60" rx="10" transform="rotate(45 50 50)" fill="#00A3E0"/>
    <rect x="29" y="29" width="42" height="42" rx="7" transform="rotate(45 50 50)" fill="white"/>
    <rect x="38" y="38" width="24" height="24" rx="4" transform="rotate(45 50 50)" fill="#004E98"/>`],carrefour:["0 0 120 80",`
    <path d="M52 10L16 40L52 70C46 61 43 51 43 40C43 29 46 19 52 10Z" fill="#E31B23"/>
    <path d="M68 10C74 19 77 29 77 40C77 51 74 61 68 70L104 40L68 10Z" fill="#1D63B8"/>
    <path d="M57 22C47 22 40 30 40 40C40 50 47 58 57 58C64 58 69 54 72 48H63C61 50 59 51 57 51C51 51 48 46 48 40C48 34 51 29 57 29C59 29 61 30 63 32H72C69 26 64 22 57 22Z" fill="white"/>`],itau:["0 0 40 40",`
    <rect x="2" y="2" width="36" height="36" rx="9" fill="#003399"/>
    <text x="20" y="25" fill="#FFDE00" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="14px" text-anchor="middle" letter-spacing="-0.5px">Ita\xFA</text>`],bradesco:["0 0 100 100",`
    <path d="M25 80H75V86H25V80Z" fill="white"/>
    <path d="M32 40C32 55 42 70 50 75C58 70 68 55 68 40V30H32V40Z" fill="white" opacity="0.9"/>
    <path d="M46 72V38H54V72H46Z" fill="#CC092F"/>`],santander:["0 0 100 100",`
    <path d="M50 15C50 15 58 28 58 40C58 48 52 54 45 56C58 55 68 48 68 35C68 25 50 15 50 15Z" fill="white"/>
    <path d="M38 45C38 35 48 25 48 25C48 25 44 38 44 48C44 54 48 58 54 58C44 58 38 52 38 45Z" fill="white" opacity="0.8"/>
    <path d="M25 72C35 68 65 68 75 72L50 82L25 72Z" fill="white"/>`],bb:["0 0 100 100",`
    <path d="M30 30C40 20 60 20 70 30L60 40C55 35 45 35 40 40L30 30Z" fill="#003399"/>
    <path d="M70 70C60 80 40 80 30 70L40 60C45 65 55 65 60 60L70 70Z" fill="#003399"/>
    <path d="M30 70C20 60 20 40 30 30L40 40C35 45 35 55 40 60L30 70Z" fill="#FFD700"/>
    <path d="M70 30C80 40 80 60 70 70L60 60C65 55 65 45 60 40L70 30Z" fill="#FFD700"/>`],caixa:["0 0 100 100",`
    <path d="M20 20L45 50L20 80H35L52 58L70 80H85L60 50L85 20H70L52 42L35 20H20Z" fill="white"/>
    <rect x="52" y="32" width="16" height="16" fill="#F47920"/>`],inter:["0 0 24 24",`
    <path d="M4 4H10V6H6V18H10V20H4V4Z" fill="white"/>
    <path d="M20 4H14V6H18V18H14V20H20V4Z" fill="white"/>
    <path d="M9 9H15V11H13V15H11V11H9V9Z" fill="white" opacity="0.9"/>`],c6:["0 0 24 24",`
    <text x="12" y="16" fill="white" font-family="'Courier New', monospace" font-weight="900" font-size="12px" text-anchor="middle">C6</text>`],sicredi:["0 0 100 100",`
    <circle cx="50" cy="30" r="16" fill="#A4C639"/>
    <circle cx="30" cy="50" r="16" fill="#3B823E"/>
    <circle cx="70" cy="50" r="16" fill="#A4C639"/>
    <circle cx="50" cy="70" r="16" fill="#3B823E"/>`],xp:["0 0 24 24",`
    <text x="12" y="17" fill="#FFD700" font-family="'Impact', sans-serif" font-weight="bold" font-size="15px" text-anchor="middle" letter-spacing="1px">XP</text>`],visa:["0 0 100 100",`
    <text x="50" y="58" fill="white" font-family="'Georgia', serif" font-weight="bold" font-style="italic" font-size="28px" text-anchor="middle">Visa</text>
    <path d="M15 28L25 28L32 68H22L15 28Z" fill="#F7B600" opacity="0.3"/>`],mastercard:["0 0 100 100",`
    <circle cx="40" cy="50" r="24" fill="#EB001B"/>
    <circle cx="60" cy="50" r="24" fill="#F79E1B" fill-opacity="0.85"/>`],elo:["0 0 100 100",`
    <circle cx="32" cy="50" r="14" fill="#00A4E4"/>
    <circle cx="50" cy="50" r="14" fill="#F58220"/>
    <circle cx="68" cy="50" r="14" fill="#EC1C24"/>
    <text x="50" y="86" fill="white" font-family="Arial, sans-serif" font-weight="bold" font-size="12px" text-anchor="middle">elo</text>`],ticket:["0 0 100 100",`
    <circle cx="50" cy="50" r="40" fill="#EC1C24"/>
    <circle cx="50" cy="50" r="24" fill="white"/>
    <path d="M50 35L54 44L64 45L56 51L59 61L50 55L41 61L44 51L36 45L46 44L50 35Z" fill="#EC1C24"/>`],vr:["0 0 100 100",`
    <circle cx="50" cy="50" r="40" fill="#009A44"/>
    <text x="50" y="60" fill="white" font-family="Arial, sans-serif" font-weight="900" font-size="32px" text-anchor="middle">VR</text>`],sodexo:["0 0 100 100",`
    <rect x="10" y="10" width="80" height="80" rx="10" fill="#0F2C59"/>
    <path d="M30 40L38 48L46 32" stroke="white" stroke-width="8" stroke-linecap="round"/>
    <path d="M48 60L58 70L78 45" stroke="#EC1C24" stroke-width="8" stroke-linecap="round"/>`],sicoob:["0 0 100 100",`
    <path d="M50 15 L78 63 L22 63 Z" fill="#9bc835" />
    <circle cx="38" cy="50" r="16" fill="#00ae9d" opacity="0.9"/>
    <circle cx="62" cy="50" r="16" fill="#003641" opacity="0.9"/>`],safra:["0 0 100 100",`
    <text x="50" y="58" fill="#D4AF37" font-family="'Times New Roman', serif" font-weight="bold" font-size="24px" text-anchor="middle" letter-spacing="1px">SAFRA</text>
    <rect x="15" y="66" width="70" height="4" fill="#D4AF37"/>`],btgpactual:["0 0 100 100",`
    <rect x="10" y="10" width="80" height="80" rx="12" fill="#0A2540"/>
    <text x="50" y="58" fill="white" font-family="Arial, sans-serif" font-weight="900" font-size="26px" text-anchor="middle" letter-spacing="1px">BTG</text>`],bmg:["0 0 100 100",`
    <circle cx="50" cy="50" r="40" fill="#FF5A00"/>
    <text x="50" y="60" fill="white" font-family="'Impact', sans-serif" font-weight="bold" font-size="28px" text-anchor="middle" letter-spacing="1px">bmg</text>`],pagbank:["0 0 100 100",`
    <rect x="10" y="10" width="80" height="80" rx="12" fill="#00B159"/>
    <circle cx="40" cy="50" r="18" fill="white"/>
    <circle cx="60" cy="50" r="18" fill="#FFD700" opacity="0.9"/>`],mercadopago:["0 0 100 100",`
    <path d="M20 70 L35 30 L50 60 L65 30 L80 70" stroke="white" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`],dinheiro:["0 0 24 24",`
    <rect x="2" y="5" width="20" height="14" rx="2" fill="white"/>
    <circle cx="12" cy="12" r="3.5" fill="#10b981"/>`]};function bankLogo(e,t=40){const a=BANKS[e]||BANKS.outro,n=Math.round(t*.65),[o,s]=BANK_LOGOS[e]||[];return`
    <div style="width:${t}px;height:${t}px;border-radius:${t/4}px;background:${a.color};display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 2px 8px ${a.color}55">
      ${s?`<svg width="${n}" height="${n}" viewBox="${o}" fill="none" xmlns="http://www.w3.org/2000/svg">${s}</svg>`:`<div style="color:white;font-size:${t*.32}px;font-weight:800">${a.abbr}</div>`}
    </div>
  `}i(bankLogo,"bankLogo");function renderEmvChipSvg(e="gold"){const t=e==="silver",a=t?"chipSilver":"chipGold",n=t?"#64748b":"#92610b";return`
    <svg class="phys-emv-chip" width="38" height="28" viewBox="0 0 44 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${a}" x1="0" y1="0" x2="44" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${t?"#f1f5f9":"#fef08a"}"/>
          <stop offset="50%" stop-color="${t?"#cbd5e1":"#eab308"}"/>
          <stop offset="100%" stop-color="${t?"#94a3b8":"#b45309"}"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="42" height="30" rx="5.5" fill="url(#${a})" stroke="${n}" stroke-width="1"/>
      <line x1="15" y1="1" x2="15" y2="31" stroke="${n}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="1" x2="29" y2="31" stroke="${n}" stroke-width="0.9" opacity="0.75"/>
      <line x1="1" y1="11" x2="15" y2="11" stroke="${n}" stroke-width="0.9" opacity="0.75"/>
      <line x1="1" y1="21" x2="15" y2="21" stroke="${n}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="11" x2="43" y2="11" stroke="${n}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="21" x2="43" y2="21" stroke="${n}" stroke-width="0.9" opacity="0.75"/>
      <rect x="15" y="10" width="14" height="12" rx="2" fill="none" stroke="${n}" stroke-width="0.9" opacity="0.75"/>
    </svg>
  `}i(renderEmvChipSvg,"renderEmvChipSvg");function renderNfcWaveSvg(){return`
    <svg class="phys-nfc-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M8.5 8.5a5 5 0 0 1 0 7" opacity="0.65"/>
      <path d="M12 6a8.5 8.5 0 0 1 0 12" opacity="0.82"/>
      <path d="M15.5 3.5a12 12 0 0 1 0 17"/>
    </svg>
  `}i(renderNfcWaveSvg,"renderNfcWaveSvg");function renderCardNetworkBrand(e="mastercard"){return e==="visa"?'<span class="phys-net-visa">VISA</span>':e==="elo"?`
      <span class="phys-net-elo">
        <i style="background:#00A4E4"></i><i style="background:#FFCB05"></i><i style="background:#EF4123"></i>
        <span>elo</span>
      </span>
    `:`
    <svg class="phys-net-mc" width="34" height="22" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Mastercard">
      <circle cx="14" cy="12" r="9.5" fill="#EB001B"/>
      <circle cx="24" cy="12" r="9.5" fill="#F79E1B" fill-opacity="0.88"/>
    </svg>
  `}i(renderCardNetworkBrand,"renderCardNetworkBrand");function renderOfficialInstitutionLogo(e,t=""){const a=(t||"").toLowerCase();if(e==="nubank"||a.includes("nu "))return`
      <div class="phys-brand-mark">
        <svg width="34" height="20" viewBox="0 0 64 36" fill="none">
          <path d="M4 31V11.5C4 6.5 7.8 3 13 3C18.2 3 22 6.5 22 11.5V31H16.4V12.2C16.4 9.7 15 8.2 13 8.2C11 8.2 9.6 9.7 9.6 12.2V31H4Z" fill="white"/>
          <path d="M28 5V24.5C28 29.5 31.8 33 37 33C42.2 33 46 29.5 46 24.5V5H40.4V23.8C40.4 26.3 39 27.8 37 27.8C35 27.8 33.6 26.3 33.6 23.8V5H28Z" fill="white"/>
        </svg>
        ${a.includes("pj")?'<span class="phys-tier-tag">PJ</span>':""}
      </div>
    `;if(e==="banrisul"||a.includes("banri"))return`
      <div class="phys-brand-mark">
        <svg width="24" height="24" viewBox="0 0 100 100" fill="none">
          <rect x="20" y="20" width="60" height="60" rx="10" transform="rotate(45 50 50)" fill="#00B5E2"/>
          <rect x="30" y="30" width="40" height="40" rx="6" transform="rotate(45 50 50)" fill="#ffffff"/>
          <rect x="40" y="40" width="20" height="20" rx="3" transform="rotate(45 50 50)" fill="#004E98"/>
        </svg>
        <span class="phys-wordmark" style="letter-spacing:-0.02em;">Banrisul</span>
        ${a.includes("platinum")?'<span class="phys-tier-tag">PLATINUM</span>':""}
      </div>
    `;if(e==="carrefour"||a.includes("carrefour"))return`
      <div class="phys-brand-mark">
        <svg width="30" height="22" viewBox="0 0 120 80" fill="none">
          <path d="M52 8L12 40L52 72C45 62 42 51 42 40C42 29 45 18 52 8Z" fill="#E31B23"/>
          <path d="M68 8C75 18 78 29 78 40C78 51 75 62 68 72L108 40L68 8Z" fill="#3B82F6"/>
          <path d="M58 21C47 21 39 29 39 40C39 51 47 59 58 59C65 59 71 55 74 49H64C62 51 60 52 58 52C52 52 48 47 48 40C48 33 52 28 58 28C60 28 62 29 64 31H74C71 25 65 21 58 21Z" fill="white"/>
        </svg>
        <span class="phys-wordmark">Carrefour</span>
      </div>
    `;if(e==="mercadopago"||a.includes("mercado")){const o=a.includes("livre");return`
      <div class="phys-brand-mark">
        <svg width="30" height="22" viewBox="0 0 60 40" fill="none">
          <ellipse cx="30" cy="20" rx="27" ry="17" fill="${o?"#FFE600":"#ffffff"}" stroke="${o?"#FFE600":"#009EE3"}" stroke-width="2"/>
          <path d="M16 20C20 15 26 15 30 19C34 15 40 15 44 20" stroke="#2D3277" stroke-width="3" stroke-linecap="round"/>
          <path d="M19 24C24 27 36 27 41 24" stroke="#2D3277" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
        <span class="phys-wordmark" style="color:${o?"#FFE600":"#ffffff"};font-size:13px;">${o?"mercado livre":"mercado pago"}</span>
      </div>
    `}if(e==="itau"||a.includes("ita\xFA")||a.includes("itau"))return`
      <div class="phys-brand-mark">
        <svg width="26" height="26" viewBox="0 0 40 40" fill="none">
          <rect x="2" y="2" width="36" height="36" rx="9" fill="#003399"/>
          <text x="20" y="25" fill="#FFDE00" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="14px" text-anchor="middle">Ita\xFA</text>
        </svg>
        <span class="phys-wordmark">Ita\xFA</span>
      </div>
    `;if(e==="bradesco"||a.includes("bradesco"))return`<div class="phys-brand-mark">${bankLogo("bradesco",24)}<span class="phys-wordmark">bradesco</span></div>`;if(e==="santander"||a.includes("santander"))return`<div class="phys-brand-mark">${bankLogo("santander",24)}<span class="phys-wordmark">Santander</span></div>`;if(e==="bb"||a.includes("banco do brasil"))return`<div class="phys-brand-mark">${bankLogo("bb",24)}<span class="phys-wordmark" style="color:#FEF08A;">Banco do Brasil</span></div>`;if(e==="caixa")return`<div class="phys-brand-mark">${bankLogo("caixa",24)}<span class="phys-wordmark">CAIXA</span></div>`;if(e==="inter")return'<div class="phys-brand-mark"><span class="phys-wordmark" style="font-size:18px;letter-spacing:-0.04em;">inter</span></div>';if(e==="c6")return'<div class="phys-brand-mark"><span class="phys-wordmark" style="letter-spacing:0.08em;">C6 BANK</span></div>';const n=BANKS[e]||BANKS.outro;return`<div class="phys-brand-mark">${bankLogo(e,24)}<span class="phys-wordmark">${escapeHtml(n.name)}</span></div>`}i(renderOfficialInstitutionLogo,"renderOfficialInstitutionLogo");function getPhysicalCardSkin(e){const t=(e.name||"").toLowerCase(),a=e.bank||"outro";return a==="nubank"||t.includes("nu ")?t.includes("pj")||t.includes("ultravioleta")?{bg:"linear-gradient(135deg, #321258 0%, #1d0936 52%, #110521 100%)",border:"rgba(192, 132, 252, 0.35)",chip:"silver",network:"mastercard"}:{bg:"linear-gradient(135deg, #9112E5 0%, #7308BC 52%, #4E0582 100%)",border:"rgba(216, 180, 254, 0.35)",chip:"silver",network:"mastercard"}:a==="banrisul"||t.includes("banri")?t.includes("platinum")?{bg:"linear-gradient(135deg, #334155 0%, #0F3D75 48%, #071E3D 100%)",border:"rgba(148, 197, 255, 0.35)",chip:"gold",network:"visa"}:{bg:"linear-gradient(135deg, #006BB6 0%, #004785 55%, #002B54 100%)",border:"rgba(56, 189, 248, 0.35)",chip:"silver",network:"visa"}:a==="carrefour"||t.includes("carrefour")?{bg:"linear-gradient(135deg, #004E9E 0%, #003470 55%, #1A1F3C 100%)",border:"rgba(239, 68, 68, 0.38)",chip:"gold",network:"mastercard"}:a==="mercadopago"||t.includes("mercado")?t.includes("livre")?{bg:"linear-gradient(135deg, #1E2538 0%, #101522 58%, #070A12 100%)",border:"rgba(255, 230, 0, 0.42)",chip:"gold",network:"visa"}:{bg:"linear-gradient(135deg, #00A8EC 0%, #0073C2 55%, #004680 100%)",border:"rgba(125, 211, 252, 0.4)",chip:"silver",network:"visa"}:a==="itau"||t.includes("ita\xFA")?{bg:"linear-gradient(135deg, #EC7000 0%, #C24E00 58%, #1E293B 100%)",border:"rgba(251, 146, 60, 0.4)",chip:"gold",network:"mastercard"}:a==="bradesco"?{bg:"linear-gradient(135deg, #CC092F 0%, #8A0620 60%, #450411 100%)",border:"rgba(248,113,113,0.4)",chip:"gold",network:"elo"}:a==="santander"?{bg:"linear-gradient(135deg, #EC0000 0%, #9E0000 62%, #470000 100%)",border:"rgba(248,113,113,0.4)",chip:"gold",network:"mastercard"}:a==="bb"?{bg:"linear-gradient(135deg, #003882 0%, #002357 65%, #001536 100%)",border:"rgba(250,204,21,0.45)",chip:"gold",network:"elo"}:a==="inter"?{bg:"linear-gradient(135deg, #FF7A00 0%, #D95B00 60%, #7A2E00 100%)",border:"rgba(251,146,60,0.45)",chip:"silver",network:"mastercard"}:a==="c6"||a==="xp"?{bg:"linear-gradient(135deg, #27272a 0%, #18181b 60%, #09090b 100%)",border:"rgba(255,255,255,0.2)",chip:"silver",network:"mastercard"}:a==="dinheiro"?{bg:"linear-gradient(135deg, #059669 0%, #047857 58%, #064E3B 100%)",border:"rgba(52,211,153,0.4)",chip:"silver",network:"visa"}:{bg:"linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",border:"rgba(148,163,184,0.28)",chip:"silver",network:"mastercard"}}i(getPhysicalCardSkin,"getPhysicalCardSkin");function chartOptions(e){const t=e==="bar"||e==="line",a={responsive:!0,maintainAspectRatio:!0,layout:{padding:{left:t?60:20,right:15,top:10,bottom:5}},plugins:{legend:{display:e==="doughnut"||e==="line",position:"bottom",labels:{color:"#94a3b8",font:{size:11},padding:10,boxWidth:12}},tooltip:{callbacks:{label:i(n=>" "+fmt.currency(n.raw),"label")},backgroundColor:"#1e2535",borderColor:"rgba(255,255,255,0.1)",borderWidth:1,titleColor:"#f1f5f9",bodyColor:"#94a3b8"}}};return t&&(a.scales={x:{grid:{color:"rgba(255,255,255,0.04)"},ticks:{color:"#64748b",font:{size:11}}},y:{grid:{color:"rgba(255,255,255,0.04)"},ticks:{color:"#64748b",font:{size:11},callback:i(n=>{const o=Math.abs(n),s=o>=1e3?(o/1e3).toFixed(0)+"k":o.toFixed(0);return n<0?`-R$ ${s}`:`R$ ${s}`},"callback")}}}),a}i(chartOptions,"chartOptions");function _chartFilterSelect(e,t,a){return`
    <div class="form-group" style="margin: 0; flex: 1; min-width: 110px;">
      <label style="font-size: 10px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; display: block; font-weight:600;">${t}</label>
      <select id="${e}" style="padding: 4px 8px; font-size: 11px; width: 100%; height: 28px;">
        ${a.map(([n,o],s)=>`<option value="${n}" ${s===0?"selected":""}>${o}</option>`).join("")}
      </select>
    </div>`}i(_chartFilterSelect,"_chartFilterSelect");function setupCategoryInteractiveChart(e,t,a){const n=document.getElementById(e);if(!n)return;n.innerHTML=`
    <div class="chart-filters-container" style="margin-bottom: 16px; padding: 12px; background: rgba(255,255,255,0.01); border: 1px solid var(--border); border-radius: var(--radius-sm);">
      <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        ${_chartFilterSelect(`${t}-metric-type`,"M\xE9trica",[["amount","\u{1F4B0} Valor (R$)"],["count","\u{1F504} Repeti\xE7\xF5es"]])}
        ${_chartFilterSelect(`${t}-payment-status`,"Pagamento",[["all","\u{1F441}\uFE0F Todas"],["paid","\u2705 Pagas"],["pending","\u23F3 Pendentes"]])}
        ${_chartFilterSelect(`${t}-tx-type`,"Fluxo",[["expense","Sa\xEDdas"],["income","Entradas"]])}
        ${_chartFilterSelect(`${t}-chart-type`,"Tipo de Gr\xE1fico",[["doughnut","\u{1F369} Rosca"],["horizontalBar","\u{1F4CA} Barras Lat."],["polarArea","\u2744\uFE0F \xC1rea Polar"]])}
      </div>
      <div style="border-top: 1px solid var(--border); padding-top: 8px;">
        <label style="font-size: 10px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px; display: block; font-weight:600;">Exibir Categorias</label>
        <div id="${t}-categories-checkboxes" style="display: flex; gap: 8px; flex-wrap: wrap; max-height: 55px; overflow-y: auto; padding-right: 4px;"></div>
      </div>
    </div>

    <div class="interactive-chart-layout">
      <div id="${t}-chart-container" style="position: relative; width: 100%; height: 220px; display: flex; align-items: center; justify-content: center; overflow: hidden;">
        <canvas id="${t}-canvas" style="max-height: 220px; max-width: 100%;"></canvas>
      </div>
      <div id="${t}-list" style="max-height: 220px; overflow-y: auto; padding-right: 4px;"></div>
    </div>
  `;const o=document.getElementById(`${t}-metric-type`),s=document.getElementById(`${t}-payment-status`),r=document.getElementById(`${t}-tx-type`),l=document.getElementById(`${t}-chart-type`),d=document.getElementById(`${t}-categories-checkboxes`),p=document.getElementById(`${t}-list`),u=document.getElementById(`${t}-canvas`),c=i(v=>({name:v.category_name||"Sem Categoria",icon:v.category_icon||"\u{1F4CB}",color:v.category_color||"#94a3b8"}),"categoryOf");function m(){const v=[];a.filter(g=>g.type===r.value).map(c).forEach(g=>{v.find(E=>E.name===g.name)||v.push(g)});const k=d.dataset.checkedCats?JSON.parse(d.dataset.checkedCats):null;d.innerHTML=v.map(g=>`
      <label style="display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--text-secondary); cursor: pointer; user-select: none; background: rgba(255,255,255,0.03); padding: 2px 6px; border: 1px solid var(--border); border-radius: 4px;">
        <input type="checkbox" class="${t}-cat-check" value="${H(g.name)}" ${!k||k.includes(g.name)?"checked":""} style="margin: 0; cursor: pointer;">
        <span>${H(g.icon)} ${H(g.name)}</span>
      </label>
    `).join(""),d.querySelectorAll("input").forEach(g=>{g.onchange=h}),h()}i(m,"renderCheckboxesAndDraw");function h(){const v=o.value,k=s.value,g=Array.from(d.querySelectorAll("input:checked")).map(C=>C.value);d.dataset.checkedCats=JSON.stringify(g);const E={};for(const C of a){if(C.type!==r.value||k==="paid"&&!C.is_paid||k==="pending"&&C.is_paid)continue;const A=c(C);g.includes(A.name)&&(E[A.name]||(E[A.name]={...A,amount:0,count:0}),E[A.name].amount+=(C.amount||0)+(C.is_paid?(C.penalty_amount||0)-(C.discount_amount||0):0),E[A.name].count+=1)}const y=Object.values(E).sort((C,A)=>A[v]-C[v]),x=y.reduce((C,A)=>C+A[v],0);p.innerHTML=y.length===0?'<div class="no-data" style="font-size: 12px;">Nenhum lan\xE7amento no filtro.</div>':y.map(C=>`
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 6px 8px; border-bottom: 1px solid var(--border); font-size: 12px;">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              <div style="width: 8px; height: 8px; border-radius: 50%; background: ${H(C.color)}; flex-shrink: 0;"></div>
              <span style="font-weight: 600; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${H(C.icon)} ${H(C.name)}</span>
            </div>
            <div style="text-align: right; flex-shrink: 0;">
              <span style="font-weight: 700; color: var(--text-primary);">${v==="amount"?fmt.currency(C.amount):C.count+" un."}</span>
              <span style="color: var(--text-muted); font-size: 10px; margin-left: 4px;">(${x>0?(C[v]/x*100).toFixed(1):"0"}%)</span>
            </div>
          </div>
        `).join(""),State.charts[t]&&(State.charts[t].destroy(),delete State.charts[t]);const w=l.value==="horizontalBar",b=w?"bar":l.value,M=chartOptions(b);w&&(M.indexAxis="y",M.plugins.legend={display:!1},v==="count"&&(M.scales.x.ticks.callback=M.scales.y.ticks.callback=C=>`${C} un`));const L=y.map(C=>C.color);State.charts[t]=new Chart(u,{type:b,data:{labels:y.map(C=>`${C.icon} ${C.name}`),datasets:[{data:y.map(C=>C[v]),backgroundColor:L,borderWidth:b==="doughnut"?2:1,borderColor:b==="doughnut"?"var(--bg-card)":L,borderRadius:w?4:0}]},options:M})}i(h,"updateChart");const f=i(()=>{d.children.length>0&&h()},"redraw");r.onchange=m,s.onchange=f,o.onchange=f,l.onchange=f,m()}i(setupCategoryInteractiveChart,"setupCategoryInteractiveChart");function playScanBeep(){try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;const t=new e,a=t.currentTime,n=t.createOscillator(),o=t.createGain();n.type="sine",n.frequency.setValueAtTime(880,a),n.frequency.exponentialRampToValueAtTime(1760,a+.12),o.gain.setValueAtTime(.15,a),o.gain.exponentialRampToValueAtTime(.001,a+.15),n.connect(o),o.connect(t.destination),n.start(a),n.stop(a+.16),setTimeout(()=>{t.state!=="closed"&&t.close().catch(()=>{})},300)}catch{}}i(playScanBeep,"playScanBeep");function vibrateDevice(e=70){try{typeof navigator<"u"&&navigator.vibrate&&navigator.vibrate(e)}catch{}}i(vibrateDevice,"vibrateDevice");function attachRealtimeDuplicateChecker({amountInput:e,dateInput:t,descInput:a,accountSelect:n,typeGetter:o,excludeId:s=null,containerEl:r}){if(!e||!t||!r)return()=>{};let l=null;const d=i(()=>{r.style.display="none",r.innerHTML=""},"clearWarning"),p=i(async()=>{const c=parseFloat(e.value)||0,m=t.value,h=(a?.value||"").trim(),f=parseInt(n?.value,10)||null,v=typeof o=="function"?o():o||"expense";if(c<=0||!m||h.length<2){d();return}try{const k=State.user?.family_id||State.user?.familyId||1,g=await window.api.sync.checkCandidate({familyId:k,amount:c,date:m,description:h,accountId:f,type:v,userId:State.user?.id||null,excludeId:s});if(g&&g.hasDuplicate&&g.candidate){const E=g.candidate,y=g.score>=90?"#ef4444":"#f59e0b",x=v==="income",w=g.score>=95?x?"\u{1F6A8} Duplicata de Receita Quase Certa":"\u{1F6A8} Duplicata Quase Certa":g.score>=80?x?"\u26A0\uFE0F Receita Similar Encontrada":"\u26A0\uFE0F Alta Similaridade":x?"\u{1F50D} Receita Parecida":"\u{1F50D} Lan\xE7amento Parecido";r.style.display="block",r.style.border=`1.5px solid ${y}`,r.style.background=`${y}18`,r.innerHTML=`
          <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px;">
            <div>
              <div style="font-weight:700; color:${y}; display:flex; align-items:center; gap:6px; margin-bottom:3px;">
                <span>${w} (${H(g.score)}%)</span>
              </div>
              <div style="line-height:1.5; color:var(--text-secondary); font-size:12px;">
                Aten\xE7\xE3o: J\xE1 existe ${x?"uma receita":"um lan\xE7amento"} similar de <strong>${H(E.user_name||"um familiar")}</strong> em <strong>${H(fmt.date(E.date))}</strong> na conta <strong>${H(E.account_name||"N\xE3o informada")}</strong> no valor de <strong style="color:var(--text-primary)">${fmt.currency(E.amount)}</strong> (<em>${H(E.description||"Sem descri\xE7\xE3o")}</em>).
              </div>
            </div>
            <button type="button" class="btn btn-sm" id="btn-dismiss-modal-dup" style="padding:2px 8px; font-size:11px; border-radius:6px; border:1px solid ${y}66; color:var(--text-muted); background:transparent; cursor:pointer;" title="Ignorar aviso">
              \u2715
            </button>
          </div>
        `,r.querySelector("#btn-dismiss-modal-dup").onclick=d}else d()}catch(k){console.warn("Erro ao verificar duplicata candidata:",k)}},"runCheck"),u=i(()=>{clearTimeout(l),l=setTimeout(p,300)},"scheduleCheck");return e.addEventListener("input",u),t.addEventListener("change",u),a&&a.addEventListener("input",u),n&&n.addEventListener("change",u),u}i(attachRealtimeDuplicateChecker,"attachRealtimeDuplicateChecker");const FinancialCoach=(()=>{function e(o){const s=Number(o);return Number.isFinite(s)?Math.round((s+Number.EPSILON)*100)/100:0}i(e,"round2");function t(o){return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(o??0)}i(t,"formatBRL");function a(o,s,r){const l=r.getMonth()+1,d=r.getFullYear(),p=new Date(s,o,0).getDate();return s===d&&o===l?{isCurrentMonth:!0,daysRemaining:Math.max(1,p-r.getDate()+1)}:{isCurrentMonth:!1,daysRemaining:s<d||s===d&&o<l?0:p}}i(a,"getDaysContext");function n({summary:o={},txs:s=null,month:r,year:l,now:d=new Date}){const p=r||d.getMonth()+1,u=l||d.getFullYear(),c=a(p,u,d),m=Array.isArray(o.accounts)?o.accounts:[],h=m.length>0;let f=0,v=0,k=0,g=0;if(Array.isArray(s)&&s.length>0)for(const S of s){const D=S.is_paid===1||S.is_paid===!0,T=(Number(S.amount)||0)+(D?(Number(S.penalty_amount)||0)-(Number(S.discount_amount)||0):0);S.type==="income"?D?f+=T:v+=Number(S.amount)||0:S.type==="expense"&&(D?k+=T:g+=Number(S.amount)||0)}else f=Number(o.income)||0,k=Number(o.expense)||0,g=Number(o.pending)||0;f=e(f),v=e(v),k=e(k),g=e(g);const E=e(f+v),y=e(k+g),x=e(f-k),w=e(E-y),b=w>0&&c.daysRemaining>0?e(w/c.daysRemaining):0,M=E>0?Math.min(999,Math.round(y/E*100)):y>0?100:0,L=m.filter(S=>S.type==="credit");let C=0;for(const S of L){const D=o.cardMonthlyInvoices?.[S.id]!==void 0?Number(o.cardMonthlyInvoices[S.id]):Number(o.cardSpending?.[S.id])||Number(S.current_invoice)||0;C+=Math.max(0,D)}C=e(C);const A=E>0?Math.min(999,Math.round(C/E*100)):0,B=(Array.isArray(o.overduePreviousItems)?o.overduePreviousItems:[]).filter(S=>S.type!=="income"),I=B.length,$=e(B.reduce((S,D)=>S+(Number(D.amount)||0),0)),P=h||E>0||y>0;let _;if(!P)_={level:"onboarding",badge:"\u{1F44B} Bem-vindo",icon:"\u{1F331}",color:"#3b82f6",headline:"Vamos organizar a vida financeira da fam\xEDlia sem complica\xE7\xE3o!",advice:"Comece cadastrando seu banco ou cart\xE3o principal e sua renda mensal. Em menos de 2 minutos voc\xEA saber\xE1 exatamente quanto pode gastar por dia."};else if(w<0){const S=Math.abs(w),D=x>0?`Hoje parece sobrar ${t(x)}, mas somando as contas que ainda faltam pagar (${t(g)}), `:"";_={level:"danger",badge:"\u{1F534} Aten\xE7\xE3o no M\xEAs",icon:"\u{1F6A8}",color:"#ef4444",headline:`Vai faltar ${t(S)} para fechar todas as contas deste m\xEAs.`,advice:`${D}os gastos superam as entradas previstas. Priorize moradia, luz, \xE1gua e alimenta\xE7\xE3o, e evite novas compras parceladas agora.`}}else if(I>0)_={level:"warning",badge:"\u{1F7E1} Conta em Atraso",icon:"\u26A0\uFE0F",color:"#f59e0b",headline:`Voc\xEA tem ${I} conta${I>1?"s":""} de meses anteriores em aberto (${t($)}).`,advice:`No m\xEAs atual a previs\xE3o \xE9 sobrar ${t(w)}, mas quitar os atrasados evita multas e juros altos.`};else if(M>85||A>40){const S=A>40?`Suas faturas de cart\xE3o j\xE1 consomem ${A}% da renda do m\xEAs (o ideal \xE9 at\xE9 30%).`:`${M}% do que entra no m\xEAs j\xE1 est\xE1 comprometido com contas e gastos.`;_={level:"warning",badge:"\u{1F7E1} Ritmo Apertado",icon:"\u26A1",color:"#f59e0b",headline:c.daysRemaining>0?`Sobra prevista curta: ${t(w)} (${t(b)}/dia livre).`:`M\xEAs fechando no limite com sobra de ${t(w)}.`,advice:`${S} Segure gastos por impulso nesta semana para fechar no azul com folga.`}}else E===0&&y===0?_={level:"onboarding",badge:"\u{1F4C5} M\xEAs sem Lan\xE7amentos",icon:"\u{1F4DD}",color:"#3b82f6",headline:"Ainda n\xE3o h\xE1 entradas ou gastos registrados neste m\xEAs.",advice:'Use os bot\xF5es "+ Registrar Gasto" ou "+ Registrar Entrada" para come\xE7ar a acompanhar seu m\xEAs.'}:_={level:"safe",badge:"\u{1F7E2} Sa\xFAde no Azul",icon:"\u2728",color:"#10b981",headline:c.daysRemaining>0?`\xD3timo ritmo! Pagando todas as contas, ainda sobram ${t(w)} (${t(b)}/dia livre).`:`Parab\xE9ns! M\xEAs fechado no azul com sobra de ${t(w)}.`,advice:M<=70?`Apenas ${M}% da renda est\xE1 comprometida. Que tal separar uma parte dessa sobra em um Cofrinho para realizar um sonho da fam\xEDlia?`:`Suas contas est\xE3o em dia (${M}% da renda comprometida). Mantenha esse ritmo tranquilo at\xE9 o fim do m\xEAs!`};let q;if(!P)q=50;else{if(q=100,w<0){const S=E>0?Math.abs(w)/E:1;q-=Math.min(55,Math.round(25+S*100))}else M>70&&(q-=Math.min(30,Math.round((M-70)*1)));A>30&&(q-=Math.min(20,Math.round((A-30)*.6))),I>0&&(q-=Math.min(20,I*7)),q=Math.max(12,Math.min(99,q))}return{score:q,paidIncome:f,pendingIncome:v,expectedIncome:E,paidExpense:k,pendingExpense:g,totalCommittedExpense:y,currentCashBalance:x,projectedEndBalance:w,safePerDay:b,commitmentPct:M,totalCardInvoices:C,cardIncomeSharePct:A,overdueCount:I,overdueTotal:$,daysRemaining:c.daysRemaining,isCurrentMonth:c.isCurrentMonth,hasAccounts:h,hasAnyActivity:P,health:_}}return i(n,"analyze"),{analyze:n}})();typeof module<"u"&&module.exports&&(module.exports=FinancialCoach);const SIMPLE_STATUS={safe:{label:"Tranquilo",icon:"\u{1F7E2}",cls:"ok"},warning:{label:"Aten\xE7\xE3o",icon:"\u{1F7E1}",cls:"warn"},danger:{label:"Apertado",icon:"\u{1F534}",cls:"bad"},onboarding:{label:"Come\xE7ando",icon:"\u{1F44B}",cls:"neutral"}};function renderSimpleHomeDashboard(e,t){const{members:a,activeMemberFilter:n,summary:o,monthly:s,txs:r,potentialDuplicates:l,unpaidBills:d,openInvoices:p,activeMemberName:u,coach:c}=t;e.innerHTML=`
    ${a.length>1?_simpleMemberChips(a,n):""}
    ${u?`
      <div class="sd-member-banner">
        <span>Mostrando s\xF3 os lan\xE7amentos de <strong>${escapeHtml(u)}</strong></span>
        <button type="button" class="sd-link" data-action="reset-member-filter">Ver a fam\xEDlia toda</button>
      </div>`:""}

    ${c.hasAnyActivity?"":_simpleOnboarding()}

    <div class="sd-grid-top">
      ${_simpleHero(c)}
      ${_simpleTodo({summary:o,unpaidBills:d,openInvoices:p,potentialDuplicates:l})}
    </div>

    ${_simpleAccountsStrip(o)}

    <div class="sd-grid-bottom">
      ${_simpleWhereMoneyWent(r)}
      ${_simpleMonthCompare(s)}
    </div>

    <div id="dash-alerts-expanded-container" style="display:none;margin-bottom:16px;"></div>
  `}i(renderSimpleHomeDashboard,"renderSimpleHomeDashboard");function _simpleMemberChips(e,t){return`
    <div class="sd-members" role="group" aria-label="Ver por pessoa">
      <button type="button" class="dash-filter-chip ${t==="all"?"active":""}" data-member-filter="all">\u{1F3E0} Fam\xEDlia toda</button>
      ${e.map(a=>`
        <button type="button" class="dash-filter-chip ${String(t)===String(a.id)?"active":""}" data-member-filter="${H(a.id)}">
          <span class="sd-dot" style="background:${H(a.color)}"></span>${escapeHtml(String(a.name).split(" ")[0])}
        </button>`).join("")}
    </div>`}i(_simpleMemberChips,"_simpleMemberChips");function _simpleOnboarding(){return`
    <div class="sd-card sd-onboarding">
      <div class="sd-card-title">Comece por aqui \u2014 leva 2 minutos</div>
      <p class="sd-muted">Conte ao app onde est\xE1 seu dinheiro e quanto voc\xEA recebe. Ele faz as contas sozinho.</p>
      <div class="sd-onb-steps">
        <button type="button" class="sd-onb-step" data-action="navigate" data-page="accounts"><b>1</b> Cadastrar banco ou cart\xE3o</button>
        <button type="button" class="sd-onb-step" data-action="quick-entry" data-type="income"><b>2</b> Informar o sal\xE1rio</button>
        <button type="button" class="sd-onb-step" data-action="quick-entry" data-type="expense"><b>3</b> Lan\xE7ar o primeiro gasto</button>
      </div>
    </div>`}i(_simpleOnboarding,"_simpleOnboarding");function _simpleHero({projectedEndBalance:e,expectedIncome:t,paidExpense:a,pendingExpense:n,isCurrentMonth:o,safePerDay:s,daysRemaining:r,health:l}){const d=SIMPLE_STATUS[l.level],p=fmt.monthYear(State.currentMonth,State.currentYear).split(/\s|\//)[0].toLowerCase(),u=e>=0,c=Math.max(1,t,a+n),m=Math.min(100,a/c*100),h=Math.min(100-m,n/c*100),f=Math.max(0,100-m-h),v=u?o&&s>0?`Isso d\xE1 cerca de <strong class="money-num">${fmt.currency(s)}</strong> por dia nos pr\xF3ximos ${H(r)} dias.`:"J\xE1 descontamos as contas que ainda faltam pagar.":"As contas do m\xEAs passam do que entrou. Evite gastos que n\xE3o s\xE3o essenciais at\xE9 equilibrar.";return`
    <section class="sd-card sd-hero sd-hero-${d.cls}" aria-label="Resumo do m\xEAs">
      <div class="sd-hero-top">
        <span class="sd-status sd-status-${d.cls}">${d.icon} ${d.label}</span>
        <span class="sd-hero-hint">${escapeHtml(l.headline)}</span>
      </div>

      <div class="sd-hero-question">${u?`Ainda d\xE1 para gastar em ${escapeHtml(p)}`:`Falta dinheiro para fechar ${escapeHtml(p)}`}</div>
      <div class="sd-hero-value money-num ${u?"":"neg"}">${fmt.currency(Math.abs(e))}</div>
      <div class="sd-hero-sub">${v}</div>

      <div class="sd-meter" role="img" aria-label="Divis\xE3o do dinheiro do m\xEAs">
        <span class="sd-meter-paid" style="width:${m.toFixed(1)}%"></span>
        <span class="sd-meter-pending" style="width:${h.toFixed(1)}%"></span>
        <span class="sd-meter-free" style="width:${f.toFixed(1)}%"></span>
      </div>
      <div class="sd-meter-legend">
        <span><i class="sd-dot sd-bg-in"></i>Entrou <b class="money-num">${fmt.currency(t)}</b></span>
        <span><i class="sd-dot sd-bg-paid"></i>J\xE1 paguei <b class="money-num">${fmt.currency(a)}</b></span>
        <span><i class="sd-dot sd-bg-pending"></i>Falta pagar <b class="money-num">${fmt.currency(n)}</b></span>
      </div>

      <div class="sd-actions">
        <button type="button" class="sd-btn sd-btn-out" data-action="quick-entry" data-type="expense"><span aria-hidden="true">\u2212</span> Gastei</button>
        <button type="button" class="sd-btn sd-btn-in" data-action="quick-entry" data-type="income"><span aria-hidden="true">+</span> Recebi</button>
        <button type="button" class="sd-btn sd-btn-ghost" data-action="open-scanner" title="Ler o QR Code do cupom fiscal">\u{1F4F7} Ler cupom</button>
      </div>
    </section>`}i(_simpleHero,"_simpleHero");function _simpleTodo({summary:e,unpaidBills:t,openInvoices:a,potentialDuplicates:n}){const o=fmt.dateDb(new Date),s=new Date;s.setDate(s.getDate()+7);const r=fmt.dateDb(s),l=a.map(g=>({_invoice:!0,description:`Fatura do ${g.card_name||"cart\xE3o"}`,amount:Number(g.amount)||0,date:g.due_date})),d=[...t,...l].map(g=>({...g,_d:String(g.date||"").split(" ")[0]})).sort((g,E)=>g._d.localeCompare(E._d)),p=d.filter(g=>g._d&&g._d<=r),u=(p.length?p:d).slice(0,5),c=d.length-u.length,m=e.overduePreviousItems,h=m.reduce((g,E)=>g+(E.type==="expense"&&Number(E.amount)||0),0),f=n.length,v=i(g=>{const E=g._d&&g._d<o,y=g._d===o,x=E?`Atrasada desde ${H(fmt.date(g._d))}`:y?"Vence hoje":`Vence ${H(fmt.date(g._d))}`;return g._invoice?`
      <li class="sd-todo-item ${E?"late":y?"today":""}">
        <span class="sd-todo-icon" aria-hidden="true">\u{1F4B3}</span>
        <span class="sd-todo-text">
          <span class="sd-todo-name">${escapeHtml(g.description)}</span>
          <span class="sd-todo-when">${x}</span>
        </span>
        <span class="sd-todo-amt money-num">${fmt.currency(g.amount)}</span>
        <button type="button" class="sd-pay" data-action="navigate" data-page="recurring" title="Abre Contas & Gastos, em Faturas dos cart\xF5es">Pagar</button>
      </li>`:`
      <li class="sd-todo-item priority-item-clickable ${E?"late":y?"today":""}" data-rec-id="${H(g.recurring_item_id||"")}" data-tx-id="${H(g.id||"")}" data-type="expense">
        <span class="sd-todo-icon" aria-hidden="true">${H(g.category_icon||"\u{1F4CB}")}</span>
        <span class="sd-todo-text">
          <span class="sd-todo-name">${escapeHtml(g.description||"Conta")}</span>
          <span class="sd-todo-when">${x}</span>
        </span>
        <span class="sd-todo-amt money-num">${fmt.currency(g.amount)}</span>
        ${hasPixCode(g)?`<button type="button" class="sd-pay sd-pay-pix btn-dash-pix" data-id="${H(g.id)}" title="Pagar com PIX">PIX</button>`:""}
        <button type="button" class="sd-pay btn-dash-pay-now" data-tx-id="${H(g.id)}" data-tx-date="${H(g._d)}">Paguei</button>
      </li>`},"row"),k=[];return m.length&&k.push(`<button type="button" class="sd-todo-extra warn" id="pill-overdue">\u26A0\uFE0F ${m.length} conta${m.length>1?"s":""} de meses anteriores em aberto \xB7 <b class="money-num">${fmt.currency(h)}</b></button>`),f&&k.push(`<button type="button" class="sd-todo-extra" id="pill-dedup">\u{1F6E1}\uFE0F ${f} lan\xE7amento${f>1?"s":""} parece${f>1?"m":""} repetido${f>1?"s":""} \xB7 revisar</button>`),`
    <section class="sd-card sd-todo" aria-label="Para fazer agora">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Para fazer agora</div>
          <div class="sd-muted">${p.length?"Contas atrasadas ou vencendo nos pr\xF3ximos 7 dias":d.length?"Pr\xF3ximas contas do m\xEAs":""}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="recurring">Ver todas</button>
      </div>
      ${u.length?`<ul class="sd-todo-list">${u.map(v).join("")}</ul>`:'<div class="sd-empty">\u2705 <strong>Tudo em dia!</strong><br>Nenhuma conta aberta neste m\xEAs.</div>'}
      ${c>0?`<button type="button" class="sd-link sd-more" data-action="navigate" data-page="recurring">+ ${c} outra${c>1?"s":""} conta${c>1?"s":""} no m\xEAs</button>`:""}
      ${k.length?`<div class="sd-todo-extras">${k.join("")}</div>`:""}
    </section>`}i(_simpleTodo,"_simpleTodo");function _simpleAccountsStrip(e){const t=e.accounts.filter(r=>r.type!=="investment");if(!t.length)return"";const a=t.filter(r=>r.type!=="credit"),n=t.filter(r=>r.type==="credit"),o=a.reduce((r,l)=>r+(Number(l.balance)||0),0),s=i(r=>{const l=BANKS[r.bank]||BANKS.outro,d=r.type==="credit",p=r.user_name?String(r.user_name).split(" ")[0]:"";let u,c,m=!1;if(d){const h=Number(e.cardSpending?.[r.id])||0;u=e.cardMonthlyInvoices?.[r.id]!==void 0?Number(e.cardMonthlyInvoices[r.id]):h,c=`Fatura${r.due_day?` \xB7 vence dia ${H(r.due_day)}`:""}`}else u=Number(r.balance)||0,c="Saldo hoje",m=u<0;return`
      <button type="button" class="sd-acc wallet-card-clickable" data-is-credit="${d?1:0}" data-acc-id="${H(r.id)}" data-bank-color="${H(l.color)}" data-acc-name="${escapeHtml(r.name)}">
        <span class="sd-acc-logo" style="background:${H(l.color)}">${H(l.abbr)}</span>
        <span class="sd-acc-text">
          <span class="sd-acc-name">${escapeHtml(r.name)}${p?` <small>\xB7 ${escapeHtml(p)}</small>`:""}</span>
          <span class="sd-acc-label">${c}</span>
        </span>
        <span class="sd-acc-val money-num ${d?"is-invoice":m?"neg":""}">${fmt.currency(u)}</span>
      </button>`},"item");return`
    <section class="sd-card sd-accounts" aria-label="Onde est\xE1 o dinheiro">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Onde est\xE1 o dinheiro</div>
          <div class="sd-muted">Somando as contas: <b class="money-num">${fmt.currency(o)}</b>${n.length?` \xB7 ${n.length} cart\xE3o${n.length>1?"\xF5es":""}`:""}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="accounts">Gerenciar</button>
      </div>
      <div class="sd-acc-row">${[...a,...n].map(s).join("")}</div>
    </section>`}i(_simpleAccountsStrip,"_simpleAccountsStrip");function _simpleWhereMoneyWent(e){const t={};let a=0;for(const s of e){if(s.type!=="expense")continue;const r=Number(s.amount)||0;if(r<=0)continue;a+=r;const l=s.category_name||"Outros";t[l]||(t[l]={name:l,icon:s.category_icon||"\u{1F4B8}",color:s.category_color||"#10b981",amount:0}),t[l].amount+=r}const n=Object.values(t).sort((s,r)=>r.amount-s.amount).slice(0,5),o=n[0];return`
    <section class="sd-card" aria-label="Para onde foi o dinheiro">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Para onde foi o dinheiro</div>
          <div class="sd-muted">${o?`O que mais pesou foi <b>${escapeHtml(o.name)}</b> (${a>0?Math.round(o.amount/a*100):0}% dos gastos)`:"Os maiores gastos do m\xEAs aparecem aqui"}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="budget">Limites</button>
      </div>
      ${n.length?`<ul class="sd-cats">${n.map(s=>{const r=a>0?Math.round(s.amount/a*100):0;return`
          <li class="sd-cat">
            <span class="sd-cat-icon" style="background:${H(s.color)}22">${H(s.icon)}</span>
            <span class="sd-cat-body">
              <span class="sd-cat-line"><span class="sd-cat-name">${escapeHtml(s.name)}</span><b class="money-num">${fmt.currency(s.amount)}</b></span>
              <span class="sd-bar"><span style="width:${r}%;background:${H(s.color)}"></span></span>
            </span>
          </li>`}).join("")}</ul>`:'<div class="sd-empty">Nenhum gasto lan\xE7ado neste m\xEAs ainda.</div>'}
    </section>`}i(_simpleWhereMoneyWent,"_simpleWhereMoneyWent");function _simpleMonthCompare(e){const t=Array.isArray(e)?e:[],a=new Date,n=a.getFullYear()*12+a.getMonth()-(State.currentYear*12+State.currentMonth-1),o=t.length-1-n,s=o>=0&&o<t.length?t[o]:null,r=o-1>=0&&o-1<t.length?t[o-1]:null,l=Math.max(1,...t.map(p=>Math.max(Number(p.expense)||0,Number(p.income)||0)));let d="Aqui voc\xEA v\xEA se est\xE1 gastando mais ou menos que nos meses anteriores.";if(s&&r&&(Number(r.expense)||0)>0){const p=(Number(s.expense)||0)-(Number(r.expense)||0),u=Math.round(Math.abs(p)/Number(r.expense)*100);d=p<=0?`At\xE9 agora voc\xEA gastou <b class="money-num">${fmt.currency(Math.abs(p))}</b> a menos que no m\xEAs passado (${u}% menos). \u{1F44F}`:`At\xE9 agora voc\xEA gastou <b class="money-num">${fmt.currency(p)}</b> a mais que no m\xEAs passado (${u}% mais).`}return`
    <section class="sd-card" aria-label="Compara\xE7\xE3o com meses anteriores">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Comparado aos \xFAltimos meses</div>
          <div class="sd-muted">${d}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="reports">An\xE1lises</button>
      </div>
      ${t.length?`
        <div class="sd-spark" role="img" aria-label="Entradas e gastos dos \xFAltimos ${t.length} meses">
          ${t.map((p,u)=>`
            <div class="sd-spark-col ${u===o?"current":""}" title="${H(p.month)}: entrou ${H(fmt.currency(p.income))}, saiu ${H(fmt.currency(p.expense))}">
              <div class="sd-spark-bars">
                <span class="in" style="height:${Math.round((Number(p.income)||0)/l*100)}%"></span>
                <span class="out" style="height:${Math.round((Number(p.expense)||0)/l*100)}%"></span>
              </div>
              <span class="sd-spark-lbl">${H(String(p.month).split(/[ .\/]/)[0])}</span>
            </div>`).join("")}
        </div>
        <div class="sd-meter-legend"><span><i class="sd-dot sd-bg-in"></i>Entrou</span><span><i class="sd-dot sd-bg-out"></i>Saiu</span></div>`:""}
    </section>`}i(_simpleMonthCompare,"_simpleMonthCompare");async function renderCaculaDashboard(e){document.body.classList.add("cacula-layout");const[t,a]=await Promise.all([window.api.dashboard.getSummary({userId:State.user.id,month:State.currentMonth,year:State.currentYear}),window.api.budgets.getAll({userId:State.user.id,month:State.currentMonth,year:State.currentYear})]),n=t.expense||0,o=a.reduce((u,c)=>u+c.amount,0)||100,s=o>0?Math.round(n/o*100):0;let r="\u{1F388}",l="Parab\xE9ns! Voc\xEA est\xE1 economizando super bem! Continue assim! \u{1F680}",d="feedback-good",p="#10b981";s>50&&s<=85?(r="\u26A0\uFE0F",l="Aten\xE7\xE3o! Voc\xEA j\xE1 usou mais da metade do seu dinheirinho. Planeje seus pr\xF3ximos gastos! \u{1F9D0}",d="feedback-warn",p="#f59e0b"):s>85&&s<=100?(r="\u{1F6A8}",l="Cuidado! Voc\xEA est\xE1 bem pertinho do seu limite. Pense bem antes de gastar! \u{1F6D2}",d="feedback-danger",p="#ef4444"):s>100&&(r="\u{1F631}",l="Ops! Voc\xEA passou do limite proposto! Vamos conversar com seus pais para planejar melhor? \u{1F91D}",d="feedback-over",p="#ec4899"),e.innerHTML=`
    <div class="cacula-dashboard-container">
      <div class="cacula-header">
        <div class="cacula-avatar-badge">${renderAvatarHtml(State.user,72)}</div>
        <h2 class="cacula-welcome">Ol\xE1, ${H(State.user.name.split(" ")[0])}! \u{1F44B}</h2>
        <p class="cacula-subtitle">Aprender a cuidar do seu dinheirinho \xE9 super divertido!</p>
      </div>
      
      <div class="cacula-hero-button-section">
        <button class="cacula-hero-btn" id="btn-cacula-quick-expense">
          <span class="cacula-btn-icon">\u26A1</span>
          <span class="cacula-btn-text">Registrar um Gasto</span>
        </button>
      </div>

      <div class="cacula-progress-section">
        <div class="cacula-radial-progress-wrapper">
          <svg class="cacula-radial-svg" viewBox="0 0 100 100">
            <circle class="cacula-radial-bg" cx="50" cy="50" r="40"></circle>
            <circle class="cacula-radial-fill" cx="50" cy="50" r="40" style="stroke-dasharray: 251.2; stroke-dashoffset: ${251.2-251.2*Math.min(s,100)/100}; stroke: ${p};"></circle>
          </svg>
          <div class="cacula-radial-text-wrap">
            <span class="cacula-radial-percentage">${s}%</span>
            <span class="cacula-radial-label">Utilizado</span>
          </div>
        </div>
        <div class="cacula-radial-description">
          Voc\xEA j\xE1 gastou <strong>${fmt.currency(n)}</strong> de <strong>${fmt.currency(o)}</strong> propostos.
        </div>
      </div>

      <div class="cacula-cards-grid">
        <div class="cacula-card card-expense">
          <span class="cacula-card-emoji">\u{1F4B8}</span>
          <div class="cacula-card-info">
            <span class="cacula-card-title">Total Gasto</span>
            <span class="cacula-card-val">${fmt.currency(n)}</span>
          </div>
        </div>
        
        <div class="cacula-card card-limit">
          <span class="cacula-card-emoji">\u{1F3AF}</span>
          <div class="cacula-card-info">
            <span class="cacula-card-title">Limite Proposto</span>
            <span class="cacula-card-val">${fmt.currency(o)}</span>
          </div>
        </div>
      </div>

      <div class="cacula-feedback-card ${d}">
        <span class="cacula-feedback-icon">${r}</span>
        <span class="cacula-feedback-message">${l}</span>
      </div>
      
      <div style="text-align: center; margin-top: 24px;">
        <button class="btn btn-secondary btn-sm" id="btn-cacula-logout" style="padding: 8px 16px;">\u23FB Sair do Aplicativo</button>
      </div>
    </div>
  `,document.getElementById("btn-cacula-logout").onclick=()=>{State.user=null,document.body.classList.remove("cacula-layout"),document.getElementById("app").classList.add("hidden"),document.getElementById("login-screen").classList.remove("hidden"),initLoginScreen()},document.getElementById("btn-cacula-quick-expense").onclick=()=>{openCaculaQuickExpenseModal(t.accounts)}}i(renderCaculaDashboard,"renderCaculaDashboard");function openCaculaQuickExpenseModal(e){const t=e.filter(s=>s.type!=="credit");if(t.length===0){toast("Nenhuma conta dispon\xEDvel para gastos. Fale com seus pais!","error");return}const a=t[0];Modal.open("\u26A1 Registrar Gasto",`
    <div style="text-align: center; margin-bottom: 16px;">
      <span style="font-size: 48px;">\u{1F366}</span>
      <p style="font-size: 13px; color: var(--text-muted); margin-top: 8px;">Qual foi a divers\xE3o ou lanche de hoje?</p>
    </div>
    
    <div class="form-group">
      <label>Com o que voc\xEA gastou?</label>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;" id="cacula-chips">
        <button class="cacula-chip selected" data-value="Lanche" data-icon="\u{1F354}">\u{1F354} Lanche</button>
        <button class="cacula-chip" data-value="Brinquedo" data-icon="\u{1F9F8}">\u{1F9F8} Brinquedo</button>
        <button class="cacula-chip" data-value="Material Escolar" data-icon="\u270F\uFE0F">\u270F\uFE0F Escola</button>
        <button class="cacula-chip" data-value="Lazer/Jogo" data-icon="\u{1F3AE}">\u{1F3AE} Jogo</button>
        <button class="cacula-chip" data-value="Doce" data-icon="\u{1F36C}">\u{1F36C} Doces</button>
        <button class="cacula-chip" data-value="Outro" data-icon="\u{1F6CD}\uFE0F">\u{1F6CD}\uFE0F Outro</button>
      </div>
      <input type="hidden" id="cacula-expense-description" value="Lanche \u{1F354}">
    </div>

    <div class="form-group">
      <label for="cacula-expense-amount">Quanto custou? (R$)</label>
      <input type="number" id="cacula-expense-amount" placeholder="0,00" step="0.01" min="0.01" style="font-size: 24px; text-align: center; font-weight: 700; padding: 12px; border-color: var(--accent);">
    </div>

    <div class="modal-footer" style="padding: 0; border: none; margin-top: 16px;">
      <button class="btn btn-secondary" id="cacula-expense-cancel">Cancelar</button>
      <button class="btn btn-primary" id="cacula-expense-save">Confirmar Gasto! \u{1F680}</button>
    </div>
  `);let n="Lanche \u{1F354}";const o=document.querySelectorAll("#cacula-chips .cacula-chip");o.forEach(s=>{s.onclick=()=>{o.forEach(r=>r.classList.remove("selected")),s.classList.add("selected"),n=`${s.dataset.value} ${s.dataset.icon}`,document.getElementById("cacula-expense-description").value=n}}),document.getElementById("cacula-expense-cancel").onclick=Modal.close,document.getElementById("cacula-expense-save").onclick=async()=>{const s=parseFloat(document.getElementById("cacula-expense-amount").value);if(isNaN(s)||s<=0){toast("Por favor, infoorme um valor correto!","error");return}const r=await window.api.categories.getAll(State.user.id),l=n.toLowerCase();let d=r.find(c=>c.name.toLowerCase().includes("lazer"))||r[0];l.includes("lanche")||l.includes("doce")?d=r.find(c=>c.name.toLowerCase().includes("aliment")||c.name.toLowerCase().includes("lanche"))||d:l.includes("escola")||l.includes("material")?d=r.find(c=>c.name.toLowerCase().includes("educa"))||d:l.includes("brinquedo")&&(d=r.find(c=>c.name.toLowerCase().includes("lazer")||c.name.toLowerCase().includes("outros"))||d);const p={user_id:State.user.id,account_id:a.id,category_id:d?d.id:null,type:"expense",amount:s,description:n,date:fmt.dateDb(new Date),is_paid:1,is_avulso:1},u=await window.api.transactions.create(p);u.success?(toast("Gasto registrado! Voc\xEA \xE9 demais! \u{1F31F}"),Modal.close(),renderDashboard()):toast("Erro ao registrar gasto: "+(u.error||"Erro desconhecido"),"error")}}i(openCaculaQuickExpenseModal,"openCaculaQuickExpenseModal");async function renderMobileAppDashboard(e){if(e||(e=document.getElementById("page-dashboard")),!e)return;const t=new Date,a=State.currentMonth||t.getMonth()+1,n=State.currentYear||t.getFullYear(),o=State.user?.id||1;e.innerHTML=`
    <div class="mobile-lean-container">
      <div class="skeleton-block" style="height:48px;margin-bottom:4px;"></div>
      <div class="skeleton-block" style="height:190px;"></div>
      <div class="skeleton-block" style="height:18px;width:140px;margin-top:8px;"></div>
      <div class="skeleton-block" style="height:150px;"></div>
      <div class="skeleton-block" style="height:60px;"></div>
      <div class="skeleton-block" style="height:60px;"></div>
    </div>
  `;const[s,r]=await Promise.all([window.api.dashboard.getSummary({userId:o,month:a,year:n}),window.api.reports.getCashflow({userId:o,month:a,year:n}).catch(()=>[])]),l=Array.isArray(r)?r:[],d=s.accounts||[],p=d.filter(y=>y.type==="credit"),u=d.filter(y=>y.type!=="credit"),c=FinancialCoach.analyze({summary:s,txs:l,month:a,year:n,now:t}),m=`${fmt.monthName(a).slice(0,3)} ${n}`,h=document.documentElement.getAttribute("data-theme")==="light",f=localStorage.getItem("mobile_accounts_expanded")==="true",v=c.projectedEndBalance>=0?"Vai Sobrar no Fim do M\xEAs":"Vai Faltar no Fim do M\xEAs",k=c.projectedEndBalance>=0?"#10b981":"#ef4444",g=Math.min(100,Math.max(0,c.commitmentPct)),E=g>90?"#ef4444":g>75?"#f59e0b":"#10b981";e.innerHTML=`
    <div class="mobile-lean-container">

      <!-- 1. Header Unificado: Sauda\xE7\xE3o + Seletor de M\xEAs + Tema -->
      <div class="mobile-lean-header">
        <div class="user-pill" data-action="navigate" data-page="settings">
          ${renderAvatarHtml(State.user,34)}
          <div class="user-pill-texts">
            <span class="user-greeting">Ol\xE1, ${escapeHtml((State.user?.name||"Usu\xE1rio").split(" ")[0])}</span>
            <span class="user-family-badge">\u{1F3E0} ${escapeHtml(State.familyName||"Minha Fam\xEDlia")}</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <div class="mobile-compact-month">
            <button class="btn-compact-month" id="m-prev-month" aria-label="M\xEAs anterior">\u2039</button>
            <span class="compact-month-text">${m}</span>
            <button class="btn-compact-month" id="m-next-month" aria-label="Pr\xF3ximo m\xEAs">\u203A</button>
          </div>
          <button class="mobile-header-theme-btn" id="m-header-privacy-btn" aria-label="Ocultar ou mostrar valores">
            ${document.body.classList.contains("privacy-blur")?"\u{1F648}":"\u{1F441}\uFE0F"}
          </button>
          <button class="mobile-header-theme-btn" id="m-header-theme-btn" aria-label="Alternar tema claro ou escuro">
            ${h?"\u{1F319}":"\u2600\uFE0F"}
          </button>
        </div>
      </div>

      <!-- 2. Hero Card com Nota de Sa\xFAde (0-100), Mentor & Livre por Dia -->
      <div class="mobile-hero-balance-card">
        <div class="hero-balance-header">
          <span class="hero-balance-label">${v}</span>
          <span class="coach-pill-badge coach-pill-${c.health.level}">Nota ${c.score}/100 \u2022 ${c.health.badge}</span>
        </div>

        <div class="hero-balance-value money-num" style="color:${k};">
          ${fmt.currency(c.projectedEndBalance)}
        </div>

        ${c.isCurrentMonth&&c.projectedEndBalance>0?`
          <div class="mobile-safe-day-strip">
            <span>\u2728 Livre para gastar hoje:</span>
            <strong class="money-num">${fmt.currency(c.safePerDay)}/dia</strong>
          </div>
        `:""}

        <!-- Dica humana do Mentor Financeiro -->
        <div class="mobile-coach-tip" style="border-left-color:${H(c.health.color)};">
          <strong>${escapeHtml(c.health.headline)}</strong>
          <span>${escapeHtml(c.health.advice)}</span>
        </div>

        <div class="hero-inout-row" style="margin-top:12px;">
          <div class="hero-inout-item">
            <span class="inout-label">\u{1F4B0} Entrou</span>
            <span class="inout-val inout-inc money-num">${fmt.currency(c.paidIncome)}</span>
          </div>
          <div class="hero-inout-sep"></div>
          <div class="hero-inout-item">
            <span class="inout-label">\u2705 J\xE1 Pago</span>
            <span class="inout-val money-num" style="color:var(--text-primary);">${fmt.currency(c.paidExpense)}</span>
          </div>
          <div class="hero-inout-sep"></div>
          <div class="hero-inout-item">
            <span class="inout-label">\u23F3 Falta Pagar</span>
            <span class="inout-val inout-exp money-num">${fmt.currency(c.pendingExpense)}</span>
          </div>
        </div>

        <div class="hero-budget-bar-wrap">
          <div class="hero-budget-labels">
            <span>Renda comprometida no m\xEAs</span>
            <span style="font-weight:800;color:${E};">${c.commitmentPct}%</span>
          </div>
          <div class="hero-budget-bar-bg">
            <div class="hero-budget-bar-fill" style="width:${g}%;background:${E};"></div>
          </div>
        </div>
      </div>

      <!-- 3. Atalhos R\xE1pidos Vis\xEDveis -->
      <div class="mobile-quick-strip">
        <button class="mq-chip mq-chip-expense" id="m-ab-expense">\u{1F4B8} + Gasto</button>
        <button class="mq-chip mq-chip-income" id="m-ab-income">\u{1F4B0} + Entrada</button>
        <button class="mq-chip mq-chip-scan" id="m-ab-scanner">\u{1F4F7} Cupom QR</button>
      </div>

      <!-- 4. Cart\xF5es de Cr\xE9dito -->
      <div class="mobile-block-header">
        <div class="block-title-wrap">
          <span class="block-title">\u{1F4B3} Cart\xF5es de Cr\xE9dito</span>
          <span class="block-badge">${p.length}</span>
        </div>
        <button class="block-link" data-action="navigate" data-page="accounts">Ver Todos \u2192</button>
      </div>
      <div class="mobile-cards-slider" id="m-cards-slider">
        ${_mobileCardSliderHtml(p,s,a)}
      </div>

      <!-- 5. Contas & Saldos (Colaps\xE1vel) -->
      <div class="mobile-block-header accounts-toggle-header" id="m-accounts-toggle-header" style="margin-top:10px; cursor:pointer;" data-action="toggle-mobile-accounts">
        <div class="block-title-wrap">
          <span class="block-title">\u{1F3E6} Saldo nos Bancos</span>
          <span class="accounts-chevron" id="m-accounts-chevron">${f?"\u25BE":"\u25B8"}</span>
          <span class="accounts-summary-badge money-num" id="m-accounts-summary-badge">${fmt.currency(u.reduce((y,x)=>y+(x.balance||0),0))}</span>
        </div>
        <button class="block-link" data-action="navigate" data-page="accounts" data-stop-prop="1">Abrir \u2192</button>
      </div>
      <div class="mobile-lean-accounts ${f?"":"collapsed"}" id="m-lean-accounts">
        ${_mobileBankAccountsHtml(u)}
      </div>

      <!-- 6. Pr\xF3ximas Contas e Gastos do M\xEAs (Fixas + Avulsos!) -->
      <div class="mobile-block-header" style="margin-top:10px;">
        <span class="block-title">\u{1F4CB} Contas & Gastos (${l.length})</span>
        <button class="block-link" data-action="navigate" data-page="recurring">Ver Tudo \u2192</button>
      </div>
      <div class="mobile-lean-tx-list" id="m-tx-list">
        ${_mobileTxListHtml(l,a,n,m)}
      </div>

    </div>
  `,_bindMobileHeaderAndChips(e),_bindMobileCardDots(),document.querySelectorAll('.lean-tx-item[data-is-paid="0"]').forEach(_bindMobileSwipeToPay)}i(renderMobileAppDashboard,"renderMobileAppDashboard");function _mobileCardSliderHtml(e,t,a){if(e.length===0)return`<div class="empty-slider-box">
      <p>Nenhum cart\xE3o cadastrado ainda.</p>
      <button class="btn btn-secondary btn-sm" data-action="navigate" data-page="accounts">+ Cadastrar Cart\xE3o</button>
    </div>`;const n=e.length>1?`<div class="slider-dots" id="m-slider-dots">
        ${e.map((o,s)=>`<div class="slider-dot ${s===0?"active":""}" data-idx="${s}"></div>`).join("")}
      </div>`:"";return e.map((o,s)=>{const r=o.credit_limit||0,l=t.cardMonthlyInvoices?.[o.id]!==void 0?t.cardMonthlyInvoices[o.id]:o.current_invoice||0,d=t.cardSpending?.[o.id]!==void 0?t.cardSpending[o.id]:o.credit_used||l,p=r-d,u=r>0&&d>r,c=r>0?Math.min(100,Math.max(0,Math.round(d/r*100))):0,m=u||c>85?"#ef4444":c>60?"#f59e0b":"#10b981",h=getPhysicalCardSkin(o),f=o.card_last_digits?String(o.card_last_digits).slice(-4):String(1e3+(o.id||1)*317%8999);return`
      <div class="slider-card-item phys-bank-card" data-card-idx="${s}" style="background:${H(h.bg)}; border-color:${H(h.border)}; color:#f8fafc;">
        <div class="phys-card-sheen"></div>
        <div class="phys-card-header">
          ${renderOfficialInstitutionLogo(o.bank,o.name)}
          <div class="phys-card-header-right">${renderCardNetworkBrand(h.network)}</div>
        </div>

        <div class="phys-card-chip-row" style="margin:6px 0 4px;">
          <div style="display:flex;align-items:center;gap:10px;">
            ${renderEmvChipSvg(h.chip)}
            <div class="phys-card-number">\u2022\u2022\u2022\u2022 ${H(f)}</div>
          </div>
          <span class="phys-holder-meta">${escapeHtml(o.user_name?o.user_name.split(" ")[0].toUpperCase():"TITULAR")}</span>
        </div>

        <div class="slider-card-name" style="margin-bottom:6px;font-size:13px;letter-spacing:0.04em;opacity:0.9;">${escapeHtml(o.name.toUpperCase())}</div>

        <div class="phys-card-footer-glass">
          <div class="phys-footer-nums">
            <div>
              <span class="phys-f-lbl">Fatura ${fmt.monthName(a).slice(0,3)}</span>
              <strong class="phys-f-val money-num" style="color:#fecaca;">${fmt.currency(l)}</strong>
            </div>
            <div style="text-align:right;">
              <span class="phys-f-lbl">${u?"\u26A0\uFE0F Excedido":"Limite Livre"}</span>
              <strong class="phys-f-val money-num" style="color:${p<0?"#fca5a5":"#6ee7b7"};">${fmt.currency(p)}</strong>
            </div>
          </div>
          <div class="phys-bar-bg">
            <div class="phys-bar-fill" style="width:${c}%;background:${m};"></div>
          </div>
        </div>

        <button class="slider-btn" style="margin-top:8px;" data-action="mobile-quick-entry" data-type="expense" data-card-id="${Number(o.id)||0}">
          + Registrar compra neste cart\xE3o
        </button>
      </div>
    `}).join("")+n}i(_mobileCardSliderHtml,"_mobileCardSliderHtml");function _mobileBankAccountsHtml(e){if(e.length===0)return'<p style="font-size:12px;color:var(--text-muted);text-align:center;padding:10px 0;">Nenhuma conta banc\xE1ria cadastrada.</p>';const t={wallet:"\u{1F4B5}",savings:"\u{1F416}"};return e.map(a=>{const n=a.balance||0;return`
      <div class="lean-acc-row">
        <div class="lean-acc-left">
          <div class="lean-acc-icon">${t[a.type]||"\u{1F3E6}"}</div>
          <div>
            <div class="lean-acc-name">${escapeHtml(a.name)}</div>
            <div class="lean-acc-owner">${escapeHtml(a.user_name?a.user_name.split(" ")[0]:"Fam\xEDlia")}</div>
          </div>
        </div>
        <div class="lean-acc-val money-num" style="color:${n<0?"#ef4444":"#10b981"};font-weight:800;">
          ${fmt.currency(n)}
        </div>
      </div>`}).join("")}i(_mobileBankAccountsHtml,"_mobileBankAccountsHtml");function _mobileTxDay(e){if(e.date){const t=String(e.date).split(" ")[0].split("-");if(t.length===3)return parseInt(t[2],10)||1}return e.due_day||1}i(_mobileTxDay,"_mobileTxDay");function _mobileTxGroup(e,t,a,n){return e.is_paid===1||e.is_paid===!0||e.type!=="expense"?{name:"J\xE1 Pagos & Entradas",icon:"\u2705",order:5}:n<0||n===0&&t<a?{name:"Atrasadas \u2014 Pagar Primeiro",icon:"\u{1F6A8}",order:1}:n===0&&t===a?{name:"Vencem Hoje",icon:"\u{1F4CC}",order:2}:n===0&&t<=a+6?{name:"Pr\xF3ximos 7 Dias",icon:"\u{1F4C5}",order:3}:{name:"Falta Pagar no M\xEAs",icon:"\u23F3",order:4}}i(_mobileTxGroup,"_mobileTxGroup");function _mobileTxListHtml(e,t,a,n){if(e.length===0)return`<div class="empty-tx-box">
      <span>\u{1F4DD}</span>
      <p>Nenhuma conta ou gasto registrado em ${n}.</p>
      <button class="btn btn-primary btn-sm" data-action="mobile-quick-entry" data-type="expense">+ Registrar Primeiro Gasto</button>
    </div>`;const o=new Date,s=o.getDate(),r=(a-o.getFullYear())*12+(t-(o.getMonth()+1)),l=i(c=>{const m=r===0?{0:"Hoje",1:"Amanh\xE3","-1":"Ontem"}[c-s]:null,h=["Dom","Seg","Ter","Qua","Qui","Sex","S\xE1b"][new Date(a,t-1,c).getDay()];return m||`${h}, dia ${c}`},"relativeDay"),d=e.map(c=>{const m=_mobileTxDay(c);return{item:c,day:m,group:_mobileTxGroup(c,m,s,r)}});d.sort((c,m)=>c.group.order!==m.group.order?c.group.order-m.group.order:c.group.order===5?m.day-c.day:c.day-m.day);let p=null,u="";for(const{item:c,day:m,group:h}of d.slice(0,25)){const f=c.is_paid===1||c.is_paid===!0,v=c.type==="expense",k=c.category_icon||(v?"\u{1F4B8}":"\u{1F4B0}");h.name!==p&&(u+=`<div class="tx-group-header"><span>${h.icon} ${h.name}</span></div>`,p=h.name);const g=c.account_name?`<span class="mobile-tx-acc-pill">${escapeHtml(c.account_name.split(" ")[0])}</span>`:"";u+=`
      <div class="lean-tx-item ${f?"paid":"pending"}"
           data-item-id="${H(c.id)}"
           data-item-date="${H(c.date||"")}"
           data-is-paid="${f?"1":"0"}"
           data-action="go-to-tx" data-recurring-id="${c.recurring_item_id?Number(c.recurring_item_id)||0:""}" data-tx-id="${Number(c.id)||0}" data-type="${H(c.type)}" data-month="${Number(t)||0}" data-year="${Number(a)||0}">

        <div class="lean-tx-swipe-reveal-pay">\u2713 Pagar</div>

        <div class="lean-tx-left">
          <div class="lean-tx-icon">${H(k)}</div>
          <div style="min-width:0;">
            <div class="lean-tx-title">${escapeHtml(c.description||c.name||"Lan\xE7amento")}${g}</div>
            <div class="lean-tx-sub">
              <span>${l(m)}</span>
              <span>\u2022</span>
              <span class="status-tag ${f?"tag-paid":"tag-pending"}">${f?v?"\u2713 Pago":"\u2713 Recebido":v?"\u23F3 Falta pagar":"\u23F3 A receber"}</span>
            </div>
          </div>
        </div>
        <div class="lean-tx-right">
          <div class="lean-tx-amount money-num" style="color:${v?"#ef4444":"#10b981"};font-weight:800;">
            ${v?"-":"+"}${fmt.currency(c.amount||0)}
          </div>
          ${!f&&v?`
            <button class="lean-pay-btn" data-action="mobile-pay-tx" data-tx-id="${Number(c.id)||0}" data-date="${H(c.date||"")}">
              \u2713 Pagar
            </button>`:""}
        </div>
      </div>
    `}return e.length>25&&(u+=`
      <button class="block-link" style="width:100%;padding:10px;text-align:center;font-size:12px;"
        data-action="navigate" data-page="recurring">
        Ver todos os ${e.length} lan\xE7amentos do m\xEAs \u2192
      </button>
    `),u}i(_mobileTxListHtml,"_mobileTxListHtml");function _bindMobileHeaderAndChips(e){const t=i((n,o)=>document.getElementById(n)?.addEventListener("click",o),"onClick");t("m-header-privacy-btn",()=>{togglePrivacyMode(),renderMobileAppDashboard(e)}),t("m-header-theme-btn",()=>{document.getElementById("app-theme-toggle")?.click(),setTimeout(()=>renderMobileAppDashboard(e),50)}),t("m-ab-expense",()=>{vibrateDevice(20),openMobileQuickEntry("expense")}),t("m-ab-income",()=>{vibrateDevice(20),openMobileQuickEntry("income")}),t("m-ab-scanner",()=>{vibrateDevice(20),openNFCeScannerModal()});const a=i(n=>{let o=State.currentMonth+n,s=State.currentYear;o<1&&(o=12,s--),o>12&&(o=1,s++),State.currentMonth=o,State.currentYear=s,renderMobileAppDashboard(e)},"changeMonth");t("m-prev-month",()=>a(-1)),t("m-next-month",()=>a(1))}i(_bindMobileHeaderAndChips,"_bindMobileHeaderAndChips");function _bindMobileCardDots(){const e=document.getElementById("m-cards-slider"),t=document.querySelectorAll("#m-slider-dots .slider-dot");if(!e||t.length===0)return;const a=i(n=>e.querySelector(".slider-card-item")?.offsetWidth||n,"cardWidth");e.addEventListener("scroll",()=>{const n=Math.round(e.scrollLeft/(a(1)+10));t.forEach((o,s)=>o.classList.toggle("active",s===n))},{passive:!0}),t.forEach(n=>{n.addEventListener("click",()=>{e.scrollTo({left:parseInt(n.dataset.idx)*(a(260)+10),behavior:"smooth"})})})}i(_bindMobileCardDots,"_bindMobileCardDots");function _bindMobileSwipeToPay(e){let t=0,a=0,n=!1;const o=70;e.addEventListener("touchstart",s=>{t=s.touches[0].clientX,n=!1},{passive:!0}),e.addEventListener("touchmove",s=>{a=s.touches[0].clientX;const r=a-t;Math.abs(r)>8&&(n=!0,e.style.transform=`translateX(${Math.max(-120,Math.min(120,r))}px)`,e.style.transition="none")},{passive:!0}),e.addEventListener("touchend",()=>{if(e.style.transition="transform 0.25s ease",e.style.transform="translateX(0)",n&&a-t>o){vibrateDevice([30,20,30]);const s=parseInt(e.dataset.itemId),r=e.dataset.itemDate||null;e.style.opacity="0.5",setTimeout(()=>openPaymentModal(s,r,()=>renderMobileAppDashboard()),180)}n=!1},{passive:!0})}i(_bindMobileSwipeToPay,"_bindMobileSwipeToPay");function openMobileQuickEntry(e="expense",t=null){MobileShell.isMobile?MobileQuickEntry.open(e,t):openAvulsoModal(e,null,null,e,t?{accountId:t}:null)}i(openMobileQuickEntry,"openMobileQuickEntry");function toggleMobileAccountsList(){const e=document.getElementById("m-lean-accounts"),t=document.getElementById("m-accounts-chevron");if(!e)return;const a=!e.classList.toggle("collapsed");t&&(t.textContent=a?"\u25BE":"\u25B8"),localStorage.setItem("mobile_accounts_expanded",String(a)),vibrateDevice(a?15:10)}i(toggleMobileAccountsList,"toggleMobileAccountsList");function openSmartQuickEntry(e="expense",t=null){MobileQuickEntry.open(e,t)}i(openSmartQuickEntry,"openSmartQuickEntry");function togglePrivacyMode(){const e=document.body.classList.toggle("privacy-blur");localStorage.setItem("ff_privacy_blur",e?"1":"0"),document.querySelectorAll(".privacy-eye-btn").forEach(t=>{t.innerHTML=e?"\u{1F648} Mostrar valores":"\u{1F441}\uFE0F Ocultar valores"})}i(togglePrivacyMode,"togglePrivacyMode"),localStorage.getItem("ff_privacy_blur")==="1"&&document.body?.classList.add("privacy-blur");async function renderDashboard(){const e=document.getElementById("page-dashboard");if(!e)return;if(localStorage.getItem("ff_privacy_blur")==="1"&&document.body.classList.add("privacy-blur"),State.user.profile_type===5){await renderCaculaDashboard(e);return}if(document.body.classList.contains("is-mobile-env")||window.innerWidth<=768){await renderMobileAppDashboard(e);return}const t=(State.user?.name||"Usu\xE1rio").split(" ")[0],a=document.body.classList.contains("privacy-blur"),n=document.documentElement.getAttribute("data-theme")==="light";e.innerHTML=`
    <div class="fintech-topbar">
      <div class="fintech-topbar-left">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h2 class="fintech-greeting">Ol\xE1, ${escapeHtml(t)}</h2>
            ${State.familyName?`<span class="dash-family-pill">\u{1F3E0} ${escapeHtml(State.familyName)}</span>`:""}
          </div>
          <p class="fintech-sub" id="dash-subtitle">Carregando resumo do m\xEAs...</p>
        </div>
      </div>

      <div class="fintech-topbar-right">
        <div class="fintech-segmented-tabs" id="dashboard-tabs">
          <button class="fintech-seg-btn ${State.activeDashTab==="mensal"?"active":""}" data-tab="mensal">Meu M\xEAs</button>
          <button class="fintech-seg-btn ${State.activeDashTab==="geral"?"active":""}" data-tab="geral">Patrim\xF4nio & Cofrinhos</button>
        </div>
        <div id="dash-period-wrapper"></div>
        <button type="button" class="fintech-util-pill privacy-eye-btn" id="dash-privacy-btn" title="Ocultar ou mostrar valores em R$">
          ${a?"\u{1F648} Mostrar":"\u{1F441}\uFE0F Valores"}
        </button>
        <button type="button" class="fintech-util-pill" id="dash-theme-pill" title="Alternar entre Modo Claro e Escuro">
          ${n?"\u{1F319} Escuro":"\u2600\uFE0F Claro"}
        </button>
      </div>
    </div>

    <div id="dashboard-tab-content" class="dashboard-view-fade"></div>
  `,document.getElementById("dash-privacy-btn").addEventListener("click",togglePrivacyMode),document.getElementById("dash-theme-pill").addEventListener("click",()=>{document.getElementById("app-theme-toggle")?.click(),setTimeout(()=>renderDashboard(),40)}),document.querySelectorAll("#dashboard-tabs .fintech-seg-btn").forEach(o=>{o.onclick=()=>{const s=o.getAttribute("data-tab");State.activeDashTab!==s&&(State.activeDashTab=s,State.charts.patrimony&&(State.charts.patrimony.destroy(),delete State.charts.patrimony),renderDashboard())}}),State.activeDashTab==="mensal"?await renderMonthlyDashboardTab():await renderGeneralDashboardTab()}i(renderDashboard,"renderDashboard");async function renderMonthlyDashboardTab(){const e=State.user.id,t=State.currentMonth,a=State.currentYear;document.getElementById("dash-subtitle").innerText=`Resumo simples e guiado de ${fmt.monthYear(t,a)}`,document.getElementById("dash-period-wrapper").replaceChildren(buildPeriodSelector(renderDashboard));const[n,o,s,r,l]=await Promise.all([window.api.dashboard.getSummary({userId:e,month:t,year:a}),window.api.dashboard.getMonthlyChart({userId:e,months:6}),window.api.reports.getCashflow({userId:e,month:t,year:a}),window.api.sync.findDuplicates({familyId:State.user.family_id||State.user.familyId||1,userId:e,daysWindow:45,minScore:75}).catch(()=>[]),window.api.invoices.getMonthly({userId:e,month:t,year:a}).catch(()=>[])]),d=n.accounts||[],p=s||[];d.length>0&&(State.accounts=d);const u=new Map;for(const b of[...d,...p])b.user_name&&b.user_id&&!u.has(b.user_id)&&u.set(b.user_id,{id:b.user_id,name:b.user_name,color:b.user_avatar_color||"#10b981"});const c=[...u.values()],m=State.dashboardCardMemberFilter||"all",h=m==="all",f=i(b=>String(b)===String(m),"isMember"),v=i(b=>h?b:b.filter(M=>f(M.user_id)),"ofMember"),k=v(d),g=v(p),E={...n,income:0,expense:0,pending:0,accounts:k,overduePreviousItems:v(n.overduePreviousItems||[])},y=new Set(d.filter(b=>b.type==="credit").map(b=>b.id)),x=new Set(k.filter(b=>b.type==="credit").map(b=>b.id)),w=document.getElementById("dashboard-tab-content");renderSimpleHomeDashboard(w,{members:c,activeMemberFilter:m,activeMemberName:!h&&c.find(b=>f(b.id))?.name||null,summary:E,monthly:o,txs:g,potentialDuplicates:(r||[]).filter(b=>h||f(b.user_id_1)||f(b.user_id_2)),unpaidBills:g.filter(b=>b.type==="expense"&&(b.is_paid===0||b.is_paid===!1)&&!y.has(b.account_id)),openInvoices:(Array.isArray(l)?l:[]).filter(b=>!b.is_paid&&Number(b.amount)>0&&(h||x.has(b.card_account_id))),coach:FinancialCoach.analyze({summary:E,txs:g,month:t,year:a})}),bindDashboardEvents(w,E.overduePreviousItems)}i(renderMonthlyDashboardTab,"renderMonthlyDashboardTab");async function renderGeneralDashboardTab(){document.getElementById("dash-subtitle").innerText="Patrim\xF4nio consolidado da fam\xEDlia e evolu\xE7\xE3o dos seus sonhos";const[e,t]=await Promise.all([window.api.dashboard.getGeneralSummary({userId:State.user.id}),window.api.reports.getPatrimony({userId:State.user.id})]),a=e.accounts.filter(l=>l.type==="credit").length,n=e.accounts.length-a,o=e.goals.reduce((l,d)=>l+(d.current_amount||0),0);document.getElementById("dashboard-tab-content").innerHTML=`
    <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); margin-bottom: 20px">
      <div class="kpi-card kpi-protagonist-ok">
        <div class="kpi-label">Patrim\xF4nio Livre da Fam\xEDlia</div>
        <div class="kpi-value money-num" style="color:var(--accent-light)">${fmt.currency(e.totalNet)}</div>
        <div class="kpi-sub">dinheiro nas contas \u2212 faturas abertas</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Saldo nas Contas</div>
        <div class="kpi-value money-num">${fmt.currency(e.totalAssets)}</div>
        <div class="kpi-sub">${n} conta(s) ativas</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Preso nos Cart\xF5es</div>
        <div class="kpi-value money-num" style="color:#ef4444">${fmt.currency(e.totalCardSpent)}</div>
        <div class="kpi-sub">${a} cart\xE3o(\xF5es) ativos</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Guardado em Cofrinhos</div>
        <div class="kpi-value money-num" style="color:#a855f7">${fmt.currency(o)}</div>
        <div class="kpi-sub">${e.goals.length} sonho(s) em andamento</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(340px, 1fr));gap:16px;margin-bottom:16px">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div style="font-size:15px;font-weight:800;color:var(--text-primary);">\u{1F3AF} Cofrinhos & Sonhos</div>
          <button type="button" class="btn btn-secondary btn-sm" data-action="navigate" data-page="goals">Gerenciar \u2192</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;padding-right:4px">
          ${e.goals.length===0?'<div class="no-data">Nenhum cofrinho criado ainda.<br><small>Crie um cofrinho para reserva de emerg\xEAncia ou viagem.</small></div>':e.goals.map(renderDashboardGoalItem).join("")}
        </div>
      </div>

      <div class="chart-card">
        <div style="font-size:15px;font-weight:800;color:var(--text-primary);margin-bottom:12px;">Evolu\xE7\xE3o do Patrim\xF4nio (12 meses)</div>
        <canvas id="chart-patrimony" style="max-height:240px"></canvas>
      </div>
    </div>
  `;const s=document.getElementById("chart-patrimony").getContext("2d"),r=s.createLinearGradient(0,0,0,200);r.addColorStop(0,"rgba(16, 185, 129, 0.35)"),r.addColorStop(1,"rgba(16, 185, 129, 0.0)"),State.charts.patrimony=new Chart(s,{type:"line",data:{labels:t.map(l=>l.month),datasets:[{label:"Patrim\xF4nio Livre",data:t.map(l=>l.net),borderColor:"#10b981",backgroundColor:r,fill:!0,tension:.35,borderWidth:3,pointBackgroundColor:"#10b981",pointRadius:4,pointHoverRadius:6}]},options:chartOptions("line")})}i(renderGeneralDashboardTab,"renderGeneralDashboardTab");function renderDashboardGoalItem(e){const t=e.target_amount>0?Math.min(100,Math.round(e.current_amount/e.target_amount*100)):0,a=Math.max(0,e.target_amount-e.current_amount),n={general:"\u{1F3AF}",emergency_fund:"\u{1F6E1}\uFE0F",dream:"\u2728",investment:"\u{1F4C8}",purchase:"\u{1F697}",debt_payoff:"\u{1F4B3}"},o=e.icon||n[e.goal_type]||"\u{1F3AF}";return`
    <div class="dashboard-goal-item">
      <div style="font-size:22px;width:38px;height:38px;border-radius:10px;background:${H(e.color)}22;color:${H(e.color)};display:flex;align-items:center;justify-content:center;flex-shrink:0">
        ${H(o)}
      </div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="font-size:13px;font-weight:700;color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${H(e.name)}</span>
          <span style="font-size:12px;font-weight:700;color:${H(e.color)}">${t}%</span>
        </div>
        <div class="progress-bar" style="height:6px;background:rgba(255,255,255,0.05);margin-bottom:6px">
          <div class="progress-fill" style="width:${t}%;background:${H(e.color)}"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text-muted)">
          <span>Salvo: <b>${fmt.currency(e.current_amount)}</b> de ${fmt.currency(e.target_amount)}</span>
          <span>Falta: <b>${fmt.currency(a)}</b></span>
        </div>
      </div>
    </div>`}i(renderDashboardGoalItem,"renderDashboardGoalItem");function bindDashboardEvents(e,t){e.querySelectorAll(".dash-filter-chip").forEach(o=>{o.onclick=()=>{State.dashboardCardMemberFilter=o.dataset.memberFilter,renderDashboard()}}),e.querySelectorAll(".btn-dash-pay-now").forEach(o=>{o.onclick=s=>{s.preventDefault(),s.stopPropagation();const r=parseInt(o.dataset.txId,10);r&&openPaymentModal(r,o.dataset.txDate||null,()=>renderDashboard())}}),e.querySelectorAll(".btn-dash-pix").forEach(o=>{o.onclick=s=>{s.preventDefault(),s.stopPropagation();const r=parseInt(o.dataset.id,10);r&&openPixPaymentModal(r,()=>renderDashboard())}});const a=e.querySelector("#pill-dedup");a&&(a.onclick=()=>openDeduplicationModal());const n=e.querySelector("#pill-overdue");n&&(n.onclick=()=>toggleOverdueList(e.querySelector("#dash-alerts-expanded-container"),t)),bindGoToTransaction(e,".priority-item-clickable"),e.querySelectorAll(".wallet-card-clickable").forEach(o=>{o.onclick=()=>{const{isCredit:s,accId:r,bankColor:l,accName:d}=o.dataset;s==="1"?(State.highlightCardId=parseInt(r,10),State.highlightCardColor=l,State.highlightCardName=d,State.highlightAccountId=null,State.currentRecurringTab="expense"):(State.highlightAccountId=parseInt(r,10),State.highlightAccountColor=l,State.highlightAccountName=d,State.highlightCardId=null,State.currentRecurringTab="income"),navigate("recurring")}})}i(bindDashboardEvents,"bindDashboardEvents");function bindGoToTransaction(e,t){e.querySelectorAll(t).forEach(a=>{a.onclick=n=>{n.preventDefault();const{recId:o,txId:s,type:r,month:l,year:d}=a.dataset;goToTransaction({recurringId:o,txId:s,type:r||"expense",month:l===void 0?State.currentMonth:parseInt(l,10),year:d===void 0?State.currentYear:parseInt(d,10)})}})}i(bindGoToTransaction,"bindGoToTransaction");function toggleOverdueList(e,t){const a=i(()=>{e.style.display="none",e.innerHTML=""},"close");if(e.style.display==="block"){a();return}e.style.display="block",e.innerHTML=`
    <div class="card overdue-container" style="border: 1px solid rgba(245, 158, 11, 0.4); background: var(--warning-dim); padding: 16px; border-radius: var(--radius);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <div style="font-size: 13px; font-weight: 800; color: var(--warning);">\u26A0\uFE0F Contas em Aberto de Meses Anteriores (${t.length})</div>
        <button class="btn btn-secondary btn-sm" id="btn-close-expanded-alerts" style="padding: 2px 8px; font-size: 11px;">\u2715 Fechar</button>
      </div>
      <div class="overdue-items-list" style="max-height: 240px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px;">
        ${t.map(n=>{const[o,s]=(n.date||"").split("-"),r=parseInt(s,10),l=n.type==="expense";return`
            <div class="overdue-item-row" data-tx-id="${H(n.id)}" data-rec-id="${H(n.recurring_item_id||"")}" data-type="${H(n.type)}" data-month="${H(r)}" data-year="${H(o)}" style="background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <span class="badge" style="font-size: 9px; padding: 2px 6px;">\u{1F4C5} ${H(fmt.monthYear(r,o))}</span>
                <span style="font-size: 12px; font-weight: 700; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(n.description||n.rec_name||"")}</span>
              </div>
              <div class="money-num" style="font-size: 12.5px; font-weight: 800; color: ${l?"#ef4444":"var(--accent-light)"};">
                ${l?"\u2212 ":"+ "}${fmt.currency(n.amount)} \u2794
              </div>
            </div>
          `}).join("")}
      </div>
    </div>
  `,e.querySelector("#btn-close-expanded-alerts").onclick=a,bindGoToTransaction(e,".overdue-item-row")}i(toggleOverdueList,"toggleOverdueList");const MobileShell={isMobile:!1,init(){this.detectDevice(),this.initBottomNav(),this.initMoreDrawer(),window.addEventListener("resize",()=>this.detectDevice()),window.addEventListener("orientationchange",()=>this.detectDevice())},detectDevice(){const e=!!(window.api&&window.api.isElectron);document.body.classList.toggle("is-electron-env",e),document.body.classList.toggle("is-web-env",!e);const t=/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),a=window.matchMedia("(max-width: 768px)").matches,n=window.matchMedia("(pointer: coarse)").matches;this.isMobile=t||a||n&&window.innerWidth<=900,document.body.classList.toggle("is-mobile-env",this.isMobile),document.documentElement.classList.toggle("is-mobile-env",this.isMobile)},initBottomNav(){document.querySelectorAll(".mobile-nav-tab").forEach(e=>{e.addEventListener("click",()=>{const{page:t,action:a}=e.dataset;this.toggleMoreDrawer(a==="more"),a==="quick-add"?(vibrateDevice(15),MobileQuickEntry.open("expense")):t&&navigate(t)})})},initMoreDrawer(){document.getElementById("mobile-more-backdrop")?.addEventListener("click",()=>this.toggleMoreDrawer(!1));const e={theme:"app-theme-toggle",sync:"sidebar-sync-btn",logout:"sidebar-logout"};document.querySelectorAll(".mobile-more-item").forEach(t=>{t.addEventListener("click",()=>{const{page:a,action:n}=t.dataset;this.toggleMoreDrawer(!1),a?navigate(a):n==="scanner"?openNFCeScannerModal():document.getElementById(e[n])?.click()})})},toggleMoreDrawer(e){document.getElementById("mobile-more-drawer")?.classList.toggle("open",e),document.getElementById("mobile-more-backdrop")?.classList.toggle("open",e)}};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>MobileShell.init()):MobileShell.init();const MobileQuickEntry=(()=>{let e=null,t="expense",a=null,n=null;function o(){return e||(e=document.getElementById("mobile-quick-entry-overlay")),e}i(o,"_getOverlay");function s(y="expense",x=null){t=y,n=x,a=null,d();const w=o();w&&(requestAnimationFrame(()=>{w.classList.add("open")}),w.addEventListener("click",l),setTimeout(()=>{const b=document.getElementById("qe-amount-input");b&&b.focus({preventScroll:!0})},380))}i(s,"open");function r(){const y=o();y&&(y.classList.remove("open"),y.removeEventListener("click",l))}i(r,"close");function l(y){y.target===o()&&r()}i(l,"_onBackdropClick");function d(){let y=o();y||(y=document.createElement("div"),y.id="mobile-quick-entry-overlay",y.className="mobile-quick-entry-overlay",document.body.appendChild(y),e=y),(!Array.isArray(State.accounts)||State.accounts.length===0||!Array.isArray(State.categories)||State.categories.length===0)&&Promise.all([window.api.accounts.getAll(State.user?.id||1).catch(()=>[]),window.api.categories.getAll(State.user?.id||1).catch(()=>[])]).then(([$,P])=>{State.accounts=Array.isArray($)?$:[],State.categories=Array.isArray(P)?P:[],d(),requestAnimationFrame(()=>o()?.classList.add("open"))});const x=(State.accounts||[]).filter($=>$.type!=="credit"&&$.is_active!==0),w=(State.accounts||[]).filter($=>$.type==="credit"&&$.is_active!==0),b=[...x,...w];let M=n;if(!M){const $=localStorage.getItem("qe_last_account_id");M=$?parseInt($):b[0]?.id||""}const L=(State.categories||[]).filter($=>{const P=$.type||"expense";return P===t||P==="both"}),C=L.slice(0,8),A=L.slice(8),B=C.map($=>`
      <div class="qe-cat-chip ${a===$.id?"selected":""}"
           data-action="mqe-select-cat" data-cat-id="${H($.id)}">
        <span class="qe-cat-emoji">${H($.icon||"\u{1F4CC}")}</span>
        <span class="qe-cat-name">${H(($.name||"").split(" ")[0])}</span>
      </div>
    `).join(""),I=A.length>0?`<div class="qe-cat-chip" data-action="mqe-open-full">
           <span class="qe-cat-emoji">\u22EF</span>
           <span class="qe-cat-name">Mais</span>
         </div>`:"";y.innerHTML=`
      <div class="mobile-quick-entry-sheet" id="qe-sheet">
        <div class="quick-entry-handle"></div>

        <div class="quick-entry-header">
          <span class="quick-entry-title">
            ${t==="expense"?"\u{1F4B8} Nova Despesa":"\u{1F4B0} Nova Receita"}
          </span>
          <button class="quick-entry-close" data-action="mqe-close" aria-label="Fechar">\u2715</button>
        </div>

        <!-- Toggle Tipo + Scanner QR -->
        <div class="quick-entry-type-toggle">
          <button class="type-toggle-btn ${t==="expense"?"active-expense":""}"
                  data-action="mqe-switch-type" data-type="expense">
            \u{1F4B8} Gasto
          </button>
          <button class="type-toggle-btn ${t==="income"?"active-income":""}"
                  data-action="mqe-switch-type" data-type="income">
            \u{1F4B0} Entrada
          </button>
          <button class="type-toggle-btn"
                  data-action="mqe-open-scanner"
                  title="Ler QR Code de Nota Fiscal">
            \u{1F4F7} Cupom
          </button>
        </div>

        <!-- Display do Valor -->
        <div class="quick-entry-amount-display">
          <div class="qe-amount-label">Valor</div>
          <input
            type="number"
            id="qe-amount-input"
            class="qe-amount-value ${H(t)}"
            inputmode="decimal"
            placeholder="0,00"
            min="0"
            step="0.01"
            style="
              background:transparent;border:none;outline:none;
              width:100%;text-align:center;font-size:36px;
              font-weight:900;letter-spacing:-0.03em;
              color:${t==="expense"?"#ef4444":"#10b981"};
              font-family:inherit;
            "
            data-input-action="mqe-amount"
          />
        </div>

        <!-- Grid de Categorias -->
        <div class="quick-entry-cats">
          <div class="qe-cats-label">Categoria</div>
          <div class="qe-cats-grid" id="qe-cats-grid">
            ${B}${I}
          </div>
        </div>

        <!-- Detalhes -->
        <div class="quick-entry-details">
          <div class="qe-field-row">
            <div class="qe-field">
              <label for="qe-account">Conta / Cart\xE3o</label>
              <select id="qe-account">${optionsHtml(b,M)}</select>
            </div>
            <div class="qe-field" style="max-width:120px;">
              <label for="qe-date">Data</label>
              <input type="date" id="qe-date" value="${fmt.dateDb(new Date)}" />
            </div>
          </div>
          ${t==="expense"?`
          <div class="qe-field-row qe-installments-row">
            <div class="qe-field" style="max-width:130px;">
              <label for="qe-installments">Parcelas</label>
              <select id="qe-installments">
                <option value="1">\xC0 vista</option>
                ${Array.from({length:23},($,P)=>P+2).map($=>`<option value="${$}">${$}x</option>`).join("")}
              </select>
            </div>
            <div class="qe-installments-hint" id="qe-installments-hint" aria-live="polite"></div>
          </div>`:""}
          <div class="qe-field">
            <label for="qe-desc">Descri\xE7\xE3o (opcional)</label>
            <input type="text" id="qe-desc" placeholder="Ex: Supermercado, Aluguel..." autocomplete="off" />
          </div>
        </div>

        <!-- Bot\xE3o Salvar + Link para Modo Completo -->
        <button
          class="quick-entry-submit ${t==="expense"?"submit-expense":"submit-income"}"
          id="qe-submit-btn"
          data-action="mqe-submit"></button>
        <button type="button" class="qe-advanced-link" data-action="mqe-open-full">
          Precisa agendar ou colar PIX? Abrir formul\xE1rio completo \u2192
        </button>
      </div>
    `,["qe-installments","qe-amount-input","qe-date","qe-account"].forEach($=>{const P=document.getElementById($);P&&P.addEventListener(P.tagName==="SELECT"?"change":"input",m)}),m()}i(d,"_render");const p=i((y,x)=>`${fmt.monthName(y).slice(0,3).toLowerCase()}/${String(x).slice(2)}`,"_shortMonthYear"),u=i(y=>(State.accounts||[]).some(x=>x.id===y&&x.type==="credit"),"_isCreditCard");function c(y,x){const w=Math.round(y/x*100)/100,b=Math.round(w*x*100)/100;return{per:w,sum:b}}i(c,"_installmentPlan");function m(){const y=document.getElementById("qe-installments-hint"),x=document.getElementById("qe-submit-btn"),w=parseInt(document.getElementById("qe-installments")?.value||"1",10),b=parseFloat(document.getElementById("qe-amount-input")?.value||"0")||0,M=document.getElementById("qe-date")?.value||"",L=u(parseInt(document.getElementById("qe-account")?.value||"0",10));if(x&&!x.disabled&&(x.textContent=t!=="expense"?"\u2713 Salvar Entrada Agora":w>1?`\u2713 Salvar Compra em ${w}x`:"\u2713 Salvar Gasto Agora"),!y)return;if(w<=1){y.textContent=L?"Vai para a fatura do cart\xE3o.":"";return}if(!b){y.textContent=`Digite o valor total da compra; o app divide em ${w}x.`;return}const{per:C,sum:A}=c(b,w),[B,I]=M.split("-").map(Number);let $="";if(B&&I){const _=I-1+(w-1);$=` \xB7 de ${p(I,B)} a ${p(_%12+1,B+Math.floor(_/12))}`}const P=Math.abs(A-b)>=.005?` (total ${fmt.currency(A)})`:"";y.textContent=`${w}x de ${fmt.currency(C)}${P}${$}`}i(m,"_updateInstallmentsHint");function h(y){t=y,a=null,d(),requestAnimationFrame(()=>{o()?.classList.add("open"),setTimeout(()=>{document.getElementById("qe-amount-input")?.focus({preventScroll:!0})},100)})}i(h,"_switchType");function f(y){a=a===y?null:y,document.querySelectorAll(".qe-cat-chip").forEach(x=>{x.classList.toggle("selected",parseInt(x.dataset.catId)===a)}),vibrateDevice(10)}i(f,"_selectCat");function v(y){const x=parseFloat(y.value)||0;y.style.color=x===0?"var(--text-muted)":t==="expense"?"#ef4444":"#10b981"}i(v,"_onAmountChange");function k(){r(),setTimeout(()=>openAvulsoModal(t),350)}i(k,"_openFullModal");function g(){r(),setTimeout(()=>openNFCeScannerModal(),250)}i(g,"_openScanner");async function E(){const y=parseFloat(document.getElementById("qe-amount-input")?.value||"0"),x=parseInt(document.getElementById("qe-account")?.value||"0"),w=document.getElementById("qe-date")?.value,b=document.getElementById("qe-desc")?.value?.trim()||"";if(!y||y<=0){const A=document.getElementById("qe-amount-input");A&&(A.style.border="2px solid #ef4444",A.focus());return}const M=document.getElementById("qe-submit-btn");M&&(M.disabled=!0,M.textContent="\u23F3 Salvando...");const L=t==="expense"?Math.max(1,parseInt(document.getElementById("qe-installments")?.value||"1",10)||1):1,C=w||fmt.dateDb(new Date);try{x&&localStorage.setItem("qe_last_account_id",x);let A;if(L>1){const[B,I,$]=C.split("-").map(Number),{per:P}=c(y,L),_=(State.categories||[]).find(q=>q.id===a);A=await window.api.recurring.create({user_id:State.user?.id,name:b||_?.name||"Compra parcelada",type:"expense",amount:P,category_id:a||null,account_id:x,due_day:$,is_priority:0,notes:`Compra de ${fmt.currency(y)} em ${L}x (lan\xE7amento r\xE1pido)`,repeat_months:L,start_installment:1,competence_offset:0,created_at:`${fmt.monthDb(B,I)}-01 00:00:00`,is_paid:0})}else A=await window.api.transactions.create({account_id:x,category_id:a||null,type:t,amount:y,date:C,description:b||(t==="expense"?"Despesa":"Receita"),is_paid:t==="expense"&&u(x)?0:1,is_avulso:1,user_id:State.user?.id||1,family_id:State.family?.id||1});if(A&&A.error)throw new Error(A.error);vibrateDevice([30,20,60]),r(),toast(L>1?`Compra em ${L}x registrada! As parcelas aparecem em Contas & Gastos.`:t==="expense"?"Gasto registrado!":"Entrada registrada!","success"),setTimeout(()=>{State.currentPage==="recurring"?renderRecurring():State.currentPage==="accounts"?renderAccounts():renderDashboard()},220)}catch(A){console.error("[MobileQuickEntry] Erro ao salvar:",A),M&&(M.disabled=!1,M.textContent="\u274C Erro \u2014 Tentar Novamente"),toast("N\xE3o deu para salvar: "+(A.message||A),"error")}}return i(E,"_submit"),{open:s,close:r,_selectCat:f,_switchType:h,_openFullModal:k,_openScanner:g,_submit:E,_onAmountChange:v}})();async function showDidacticFeedback(e){if(State.permissions.can_edit_all===1){toast(e.id?"Lan\xE7amento atualizado":"Lan\xE7amento adicionado","success");return}if(e.type==="income"){toast("\u2B50 Excelente! Voc\xEA adicionou um receb\xEDvel e est\xE1 colaborando com o or\xE7amento!","success");return}if(e.type==="expense")try{const t=e.date.split("-"),a=parseInt(t[0],10),n=parseInt(t[1],10),s=(await window.api.budgets.getAll({userId:State.user.id,month:n,year:a})).find(r=>r.category_id===e.category_id);if(s){const r=s.amount>0?s.spent/s.amount*100:0;if(s.spent>s.amount){const l=s.spent-s.amount;toast(`\u26A0\uFE0F Limite Excedido por R$ ${l.toFixed(2)}! Mas registramos. Coopere e planeje com seus pais!`,"warning")}else if(r>=80)toast(`\u26A1 Quase no teto! Voc\xEA consumiu ${r.toFixed(0)}% do limite proposto para ${s.category_name}.`,"warning");else{const l=s.amount-s.spent;toast(`\u2705 Lan\xE7amento registrado! Voc\xEA ainda tem R$ ${l.toFixed(2)} propostos para ${s.category_name}.`,"success")}}else toast("Lan\xE7amento adicionado! Bom trabalho gerenciando seu dinheiro.","success")}catch(t){console.error("Error showing didactic feedback:",t),toast("Lan\xE7amento adicionado","success")}else toast("Lan\xE7amento adicionado","success")}i(showDidacticFeedback,"showDidacticFeedback");async function openAvulsoModal(e,t,a=null,n="expense",o=null){if(typeof e=="string"?(n=e,e=null):e&&typeof e=="object"&&!Array.isArray(e)&&(e.accountId&&(o=o||{},o.accountId=e.accountId),e=null),!Array.isArray(e)||e.length===0)try{const I=await window.api.accounts.getAll(State.user?.id||1);e=Array.isArray(I)?I:[]}catch{e=[]}if(!Array.isArray(t)||t.length===0)if(Array.isArray(State.categories)&&State.categories.length>0)t=State.categories;else try{const I=await window.api.categories.getAll(State.user?.id||1);t=Array.isArray(I)?I:[]}catch{t=[]}const s=!!a;if(s&&!canEditEntry(a)){toast("Voc\xEA n\xE3o tem permiss\xE3o para editar este lan\xE7amento","error");return}const r=o||{},l=s&&a.date?a.date.split(" ")[0]:r.date||fmt.todayUtc(),d=s?a.amount:r.amount||"",p=s?a.description:r.description||"",u=s?a.account_id:r.accountId||e[0]?.id||"";let c=s&&a.category_id||"";if(!c&&r.suggestedCategory){const I=r.suggestedCategory.toLowerCase(),$=t.find(P=>P.name.toLowerCase().includes(I)||I.includes(P.name.toLowerCase()));$&&(c=$.id)}const m=s?a.type:r.type||n,h=!s||a.is_paid?"checked":"",f=s&&a.competence_date?a.competence_date.slice(0,7):r.competence||l.slice(0,7),v=a?.interest_type||"daily";Modal.open(s?"Editar Lan\xE7amento Avulso":"Novo Lan\xE7amento Avulso",`
    <div id="avl-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    
    <div style="margin-bottom: 12px; display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap;">
      ${s?hasPixCode(a)?`
        <button type="button" class="btn btn-secondary btn-sm" id="avl-btn-open-pix" style="font-size: 11.5px; display: inline-flex; align-items: center; gap: 6px; border-color: rgba(6,182,212,0.4); color: #38bdf8; background: rgba(6,182,212,0.12); padding: 5px 12px; border-radius: 20px; cursor: pointer; font-weight: 700;">
          <span>\u26A1</span> Pagar com PIX (Ver QR Code)
        </button>
      `:"":`
        <button type="button" class="btn btn-secondary btn-sm" id="avl-btn-scan-qr" style="font-size: 11.5px; display: inline-flex; align-items: center; gap: 6px; border-color: var(--accent); color: var(--accent-light); background: rgba(16,185,129,0.08); padding: 5px 12px; border-radius: 20px; cursor: pointer;">
          <span>\u{1F4F7}</span> Escanear Nota Fiscal / PDF
        </button>
      `}
    </div>

    <div class="type-toggle" id="avl-type-toggle">
      <button data-type="expense" class="${m==="expense"?"active-expense":""}">\u{1F4B8} Despesa</button>
      <button data-type="income" class="${m==="income"?"active-income":""}">\u{1F4B0} Receita</button>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor (R$)</label>
        <input type="number" id="avl-amount" step="0.01" min="0" placeholder="0,00" value="${H(d)}">
      </div>
      <div class="form-group">
        <label title="Data de vencimento ou pagamento deste lan\xE7amento">\u{1F4C5} M\xEAs de Vencimento <span style="font-size:11px;opacity:0.65;font-weight:400">(data)</span></label>
        <input type="date" id="avl-date" value="${H(l)}">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label title="M\xEAs ao qual este gasto se refere \u2014 ex: conta de luz consumida em mar\xE7o, paga em abril">\u{1F4CB} M\xEAs de Refer\xEAncia <span style="font-size:11px;opacity:0.65;font-weight:400">(compet\xEAncia)</span></label>
        <input type="month" id="avl-competence" value="${H(f)}" title="M\xEAs de consumo/compet\xEAncia. Pode ser anterior ao m\xEAs de vencimento.">
      </div>
      <div class="form-group">
        <label>Descri\xE7\xE3o</label>
        <input type="text" id="avl-desc" placeholder="Ex: Compra no mercado, Presente..." value="${H(p)}">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Conta</label>
        <select id="avl-account">
          <option value="">Selecione...</option>
          ${optionsHtml(e,u)}
        </select>
      </div>
      <div class="form-group">
        <label>Categoria</label>
        <select id="avl-category">
          <!-- Preenchido dinamicamente -->
        </select>
      </div>
    </div>
    
    <div class="form-row" id="group-credit-product-row">
      <div class="form-group">
        <label style="font-size:12px; font-weight:600;">Recurso / Produto da Conta</label>
        <select id="avl-credit-product">
          <option value="normal" ${!a||a.credit_product==="normal"||!a.credit_product?"selected":""}>\u{1F4B5} Saldo Normal (\xC0 Vista)</option>
          <option value="banricompras" ${a&&a.credit_product==="banricompras"?"selected":""}>\u{1F6CD}\uFE0F Banricompras (D\xE9bito Agendado / Pr\xE9-datado)</option>
          <option value="credito_minuto" ${a&&a.credit_product==="credito_minuto"?"selected":""}>\u26A1 Cr\xE9dito Minuto (Empr\xE9stimo)</option>
        </select>
      </div>
      <div class="form-group" id="group-due-date" style="${a&&a.credit_product==="banricompras"?"":"display:none"}">
        <label style="font-size:12px; font-weight:600; color:#fbbf24;">Data do D\xE9bito (Banricompras)</label>
        <input type="date" id="avl-due-date" value="${H(a&&a.due_date?a.due_date:"")}">
      </div>
    </div>

    <!-- SE\xC7\xC3O DE JUROS E PREVISIBILIDADE CONTRATUAL -->
    <div style="background: rgba(255,255,255,0.02); border: 1px dashed var(--border); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 14px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <span style="font-size: 12px; font-weight: 700; color: var(--text-primary);">\u{1F4C8} Regra de Juros / Encargos (Opcional)</span>
        <span style="font-size: 11px; color: var(--text-muted);">Para proje\xE7\xE3o de valor atualizado</span>
      </div>
      <div class="form-row" style="margin-bottom: 8px;">
        <div class="form-group" style="flex: 1.2;">
          <label style="font-size: 11px; color: var(--text-muted);">Taxa de Juros</label>
          <input type="number" step="0.001" min="0" id="avl-interest-rate" placeholder="Ex: 0.033 ou 2.0" value="${H(a?.interest_rate||"")}">
        </div>
        <div class="form-group" style="flex: 1.5;">
          <label style="font-size: 11px; color: var(--text-muted);">Periodicidade dos Juros</label>
          <select id="avl-interest-type" style="width: 100%; padding: 8px; font-size: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary);">
            <option value="daily" ${v==="daily"?"selected":""}>% ao Dia (ex: 0,033% a.d. mora)</option>
            <option value="monthly" ${v==="monthly"?"selected":""}>% ao M\xEAs (ex: 2,0% a.m.)</option>
            <option value="yearly" ${v==="yearly"?"selected":""}>% ao Ano (ex: 15% a.a.)</option>
            <option value="installment" ${v==="installment"?"selected":""}>Fixo por Parcela</option>
            <option value="contract" ${v==="contract"?"selected":""}>Fixo por Contrato</option>
          </select>
        </div>
      </div>
      <div class="form-row" style="margin-bottom: 0;">
        <div class="form-group" style="flex: 1;">
          <label style="font-size: 11px; color: var(--text-muted);">Multa Fixa por Atraso (%)</label>
          <input type="number" step="0.01" min="0" id="avl-penalty-fixed-rate" placeholder="Ex: 2.0" value="${H(a?.penalty_fixed_rate||"")}">
        </div>
      </div>
    </div>

    <div class="form-group">
      <label><input type="checkbox" id="avl-paid" ${h}> J\xE1 foi pago/recebido</label>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="avl-cancel">Cancelar</button>
      <button class="btn btn-primary" id="avl-save">${s?"Salvar":"Adicionar"}</button>
    </div>
  `);let k=m;const g=i(I=>{const $=document.getElementById("avl-category"),P=t.filter(_=>_.type===I||_.type==="both");$.innerHTML='<option value="">Sem categoria</option>'+optionsHtml(P,$.value||c,_=>`${H(_.icon)} ${H(_.name)}`)},"updateAvulsoCategories");g(m);const E=document.getElementById("avl-credit-product"),y=document.getElementById("group-due-date"),x=document.getElementById("avl-date"),w=document.getElementById("avl-due-date"),b=document.getElementById("avl-paid"),M=document.getElementById("avl-competence"),L=attachRealtimeDuplicateChecker({amountInput:document.getElementById("avl-amount"),dateInput:x,descInput:document.getElementById("avl-desc"),accountSelect:document.getElementById("avl-account"),typeGetter:i(()=>k,"typeGetter"),excludeId:a?.id,containerEl:document.getElementById("avl-dup-warning")});let C=s&&!!a.competence_date;M.onchange=()=>{C=!0},x.onchange=()=>{!C&&x.value&&(M.value=x.value.slice(0,7))},E.onchange=()=>{const I=E.value==="banricompras";if(y.style.display=I?"":"none",I&&(b.checked=!1,!w.value&&x.value)){const $=new Date(x.value);$.setDate($.getDate()+30),w.value=$.toISOString().split("T")[0]}},document.querySelectorAll("#avl-type-toggle button").forEach(I=>{I.onclick=()=>{k=I.dataset.type,document.querySelectorAll("#avl-type-toggle button").forEach($=>$.className=""),I.className=k==="income"?"active-income":"active-expense",g(k),L()}});const A=document.getElementById("avl-btn-scan-qr");A&&(A.onclick=()=>{Modal.close(),openNFCeScannerModal()});const B=document.getElementById("avl-btn-open-pix");B&&(B.onclick=()=>{Modal.close(),openPixPaymentModal(a)}),document.getElementById("avl-cancel").onclick=Modal.close,document.getElementById("avl-save").onclick=async()=>{try{const I=parseFloat(document.getElementById("avl-amount").value),$=x.value,P=parseInt(document.getElementById("avl-account").value),_=E.value||"normal",q=_==="banricompras"?w.value:null;if(!I||I<=0){toast("Informe o valor","error");return}if(!$){toast("Informe a data","error");return}if(!P){toast("Selecione uma conta","error");return}const S=M.value?`${M.value}-01`:null,D={user_id:State.user.id,account_id:P,category_id:parseInt(document.getElementById("avl-category").value)||null,recurring_item_id:s?a.recurring_item_id:null,type:k,amount:I,description:document.getElementById("avl-desc").value,date:$,is_paid:b.checked?1:0,is_avulso:s?a.is_avulso:1,notes:s?a.notes:null,credit_product:_,due_date:q,competence_date:S,interest_rate:parseFloat(document.getElementById("avl-interest-rate").value)||0,interest_type:document.getElementById("avl-interest-type").value||"daily",penalty_fixed_rate:parseFloat(document.getElementById("avl-penalty-fixed-rate").value)||0};s&&(D.id=a.id);const T=s?await window.api.transactions.update(D):await window.api.transactions.create(D);if(T&&T.error){toast(T.error,"error");return}await showDidacticFeedback(D),Modal.close(),await refreshActiveView()}catch(I){console.error(I),toast("Erro ao salvar lan\xE7amento: "+I.message,"error")}}}i(openAvulsoModal,"openAvulsoModal");async function ensureQRCodeLoaded(){if(!(typeof window.QRCode<"u"))return new Promise(e=>{const t=document.createElement("script");t.src="js/vendor/qrcode.min.js",t.onload=()=>e(),t.onerror=()=>e(),document.head.appendChild(t)})}i(ensureQRCodeLoaded,"ensureQRCodeLoaded");const PIX_QR_STYLE={margin:1,color:{dark:"#000000",light:"#ffffff"}};function _showPixQr(e,t,a){const n=document.getElementById(e);!n||typeof QRCode>"u"||!QRCode.toDataURL||QRCode.toDataURL(t,{width:a,...PIX_QR_STYLE}).then(o=>{n.src=o}).catch(o=>console.error("[Pix QR] Erro ao renderizar QR code:",o))}i(_showPixQr,"_showPixQr");function _pixCodeFromNotes(e){const t=e&&(e.match(/(00020126[0-9A-Za-z.=-]+)/i)||e.match(/(000201[0-9A-Za-z.=-]{30,})/i));return t?t[1].trim():null}i(_pixCodeFromNotes,"_pixCodeFromNotes");const BOLETO_LABELED=/(?:Linha Digit[aá]vel|C[oó]digo de Barras|Boleto)\s*[:\s]*([0-9\s.-]{47,58})/i,BOLETO_CONCESSIONARIA=/\b(8\d{47})\b/,BOLETO_BANCARIO=/\b(\d{47})\b/,BOLETO_PATTERNS_TX=[BOLETO_LABELED,/\b(8\d{11}\s*\d{12}\s*\d{12}\s*\d{12})\b/,BOLETO_CONCESSIONARIA,/\b(\d{5}\.?\d{5}\s+\d{5}\.?\d{6}\s+\d{5}\.?\d{6}\s+\d\s+\d{14})\b/,BOLETO_BANCARIO],BOLETO_PATTERNS_RECURRING=[BOLETO_LABELED,BOLETO_CONCESSIONARIA,BOLETO_BANCARIO];function _boletoFromNotes(e,t){for(const a of e?t:[]){const n=e.match(a);if(n)return n[1].replace(/[^0-9]/g,"")}return null}i(_boletoFromNotes,"_boletoFromNotes");function openPaymentModal(e,t=null,a=null){return openPaymentDateModal(e,t,a)}i(openPaymentModal,"openPaymentModal");async function openPaymentDateModal(e,t,a){await ensureQRCodeLoaded();const n=t?t.split(" ")[0]:fmt.todayUtc();let o=null,s=null;try{const x=await window.api.transactions.getAll({userId:State.user.id});o=x.find(w=>w.id==e),o&&o.recurring_item_id?s=(await window.api.recurring.getAll(State.user.id)).find(b=>b.id==o.recurring_item_id):o||(s=(await window.api.recurring.getAll(State.user.id)).find(b=>b.id==e),s&&(o=x.find(b=>b.recurring_item_id==s.id)))}catch(x){console.error(x)}const r=o?o.date.split(" ")[0]:n,l=o?o.amount:0,d=o?o.description||"Despesa / Fatura":s?s.name:"Despesa / Fatura",p=o?.pix_code||_pixCodeFromNotes(o?.notes)||_pixCodeFromNotes(s?.notes),u=o?.boleto_code||_boletoFromNotes(o?.notes,BOLETO_PATTERNS_TX)||_boletoFromNotes(s?.notes,BOLETO_PATTERNS_RECURRING),c={interest_rate:o?.interest_rate??(s?s.interest_rate:0),interest_type:o?.interest_type||(s?s.interest_type:"daily"),penalty_fixed_rate:o?.penalty_fixed_rate??(s?s.penalty_fixed_rate:0)},m=calculateProjectedInterest(l,r,n,c),h=o&&o.is_paid&&o.penalty_amount?l+(o.penalty_amount||0)-(o.discount_amount||0):m.projectedAmount;Modal.open("Confirmar Pagamento / Liquida\xE7\xE3o",`
    <div style="padding: 14px 16px;">
      <div style="text-align: center; margin-bottom: 14px;">
        <div style="font-size: 15px; font-weight: 800; color: var(--text-primary); margin-bottom: 2px;">${H(d)}</div>
        <div style="font-size: 26px; font-weight: 900; color: var(--accent-light); letter-spacing: -0.02em;">${fmt.currency(l)}</div>
        <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">Vencimento Original: <strong>${H(fmt.date(r))}</strong></div>
      </div>

      <!-- PAINEL PIX E BOLETO -->
      <div id="payment-pix-boleto-wrapper" style="margin-bottom: 14px;">
        ${p?`
          <div style="background: linear-gradient(135deg, rgba(6,182,212,0.12), rgba(16,185,129,0.08)); border: 1px solid rgba(6,182,212,0.35); border-radius: var(--radius-sm); padding: 12px; text-align: center; margin-bottom: 10px;">
            <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="btn-toggle-pix-qr" style="font-size: 12px; font-weight: 700; background: linear-gradient(135deg, #0284c7, #0369a1); border: none; padding: 6px 12px; display: inline-flex; align-items: center; gap: 6px;">
                <span>\u{1F4F1}</span> Exibir QR CODE do PIX
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-pix-code" style="font-size: 12px; font-weight: 600; padding: 6px 12px; display: inline-flex; align-items: center; gap: 6px;">
                <span>\u{1F4CB}</span> Copiar C\xF3digo PIX
              </button>
            </div>
            <div id="payment-pix-qr-container" style="margin-top: 8px; display: flex; flex-direction: column; align-items: center;">
              <p style="font-size: 11.5px; color: var(--text-muted); margin-bottom: 8px;">Aponte a c\xE2mera do aplicativo do seu banco para o QR Code:</p>
              <img id="payment-pix-qrcode-img" alt="QR Code PIX" style="width: 170px; height: 170px; border-radius: 8px; background: white; padding: 6px; box-shadow: 0 4px 14px rgba(0,0,0,0.25);">
            </div>
          </div>
        `:`
          <div style="background: rgba(255,255,255,0.03); border: 1px dashed var(--border); border-radius: var(--radius-sm); padding: 10px 12px; margin-bottom: 10px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
              <div style="font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 6px;">
                <span>\u26A1</span> <span>Deseja pagar via PIX?</span>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-show-pix-input" style="font-size: 11px; padding: 4px 10px;">
                <span>\u26A1</span> Gerar QR Code PIX
              </button>
            </div>
            <div id="payment-pix-custom-box" style="display: none; margin-top: 10px;">
              <div style="display: flex; gap: 6px;">
                <input type="text" id="input-custom-pix-code" placeholder="Cole o c\xF3digo PIX Copia e Cola (00020126...)..." style="flex: 1; padding: 6px 10px; font-size: 12px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary);">
                <button type="button" class="btn btn-primary btn-sm" id="btn-generate-custom-pix" style="font-size: 11.5px; padding: 6px 12px; background: #0284c7; border: none; font-weight: 700;">Gerar QR</button>
              </div>
              <div id="payment-pix-custom-qr-wrap" style="display: none; text-align: center; margin-top: 10px;">
                <img id="payment-pix-custom-qrcode-img" style="width: 160px; height: 160px; border-radius: 8px; background: white; padding: 6px; margin: 0 auto; display: block; box-shadow: 0 4px 12px rgba(0,0,0,0.2);">
                <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-custom-pix" style="margin-top: 8px; font-size: 11px;">\u{1F4CB} Copiar C\xF3digo PIX</button>
              </div>
            </div>
          </div>
        `}

        ${u?`
          <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;">
            <div style="font-size: 11.5px; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; overflow: hidden;">
              <span>\u{1F4C4}</span> <code style="font-size: 10.5px; color: var(--text-muted); word-break: break-all;">${H(u)}</code>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-pay-barcode" style="font-size: 11px; padding: 4px 10px;">\u{1F4CB} Copiar C\xF3digo</button>
          </div>
        `:""}
      </div>

      <p style="margin-bottom: 12px; font-size: 12.5px; color: var(--text-secondary); text-align: center;">
        Informe a <strong>Data</strong> e o <strong>Valor Pago</strong> para c\xE1lculo autom\xE1tico de encargos:
      </p>
      
      <!-- VALORES E DATAS DE PAGAMENTO -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
        <div class="form-group" style="margin-bottom: 0;">
          <label style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.03em;color:var(--text-muted)">Data do Pagamento</label>
          <input type="date" id="payment-date-input" value="${H(n)}" style="width: 100%; padding: 8px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-raised); color: var(--text-primary); text-align: center; font-weight: 700; font-size: 13px;">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
          <label style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.03em;color:var(--text-muted)">Valor Pago (R$)</label>
          <input type="number" step="0.01" min="0" id="payment-amount-input" value="${h.toFixed(2)}" style="width: 100%; padding: 8px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-raised); color: var(--text-primary); text-align: center; font-weight: 800; font-size: 14px;">
        </div>
      </div>

      <!-- CARD DIN\xC2MICO DE JUROS / DIAS / TAXA DI\xC1RIA -->
      <div id="payment-interest-calc-card" style="margin-bottom: 14px;"></div>

      <div id="payment-summary-box" style="padding: 10px; background: rgba(16, 185, 129, 0.1); border-radius: var(--radius-sm); font-size: 13px; margin-bottom: 14px; text-align: center; border: 1px solid rgba(16, 185, 129, 0.3);">
        <strong>Total a Debitar da Conta:</strong> <span id="payment-total-preview" style="font-weight:700; font-size:15px; color:var(--accent-light);">${fmt.currency(h)}</span>
      </div>

      <div style="display: flex; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="btn-pay-cancel" style="padding: 8px 18px;">Cancelar</button>
        <button class="btn btn-primary" id="btn-pay-confirm" style="background: linear-gradient(135deg, #10b981, #059669); border: none; font-weight: 700; padding: 8px 22px; box-shadow: 0 4px 14px rgba(16,185,129,0.3);">
          Confirmar Pagamento
        </button>
      </div>
    </div>
  `);const f=document.getElementById("payment-date-input"),v=document.getElementById("payment-amount-input"),k=document.getElementById("payment-interest-calc-card"),g=document.getElementById("payment-total-preview");let E=!1;v.oninput=()=>{E=!0,y()},f.onchange=()=>{if(!E){const x=calculateProjectedInterest(l,r,f.value,c);v.value=x.projectedAmount.toFixed(2)}y()};function y(){const x=f.value,w=parseFloat(v.value)||0,b=Math.round((w-l)*100)/100;let M=0;if(x&&r){const B=new Date(x+"T00:00:00"),I=new Date(r+"T00:00:00");M=Math.round((B-I)/864e5)}const L=Math.max(0,M),C=Math.max(0,-M);let A="";if(b>.005){const B=l>0?(b/l*100).toFixed(2):"0.00",I=L>0?(B/L).toFixed(3):B,$=L>0?b/L:b;A=`
        <div style="background: linear-gradient(135deg, rgba(245,158,11,0.12), rgba(239,68,68,0.08)); border: 1px solid rgba(245,158,11,0.35); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 800; font-size: 13.5px; color: #f59e0b; margin-bottom: 6px;">
            <span>\u26A0\uFE0F</span> Juros / Encargos: +${fmt.currency(b)} (+${B}%)
          </div>
          <div style="font-size: 12px; color: var(--text-secondary); display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;">
            ${L>0?`<span>\u{1F4C5} <strong>${L} ${L===1?"dia":"dias"} de atraso</strong></span>`:"<span>\u26A1 Pago na data c/ encargos</span>"}
            ${L>0?`<span>\u{1F4C8} Taxa di\xE1ria: <strong style="color:#fbbf24">${I}% ao dia</strong> (${fmt.currency($)}/dia)</span>`:""}
          </div>
        </div>
      `}else if(b<-.005){const B=Math.abs(b),I=l>0?(B/l*100).toFixed(2):"0.00";A=`
        <div style="background: linear-gradient(135deg, rgba(16,185,129,0.12), rgba(6,182,212,0.08)); border: 1px solid rgba(16,185,129,0.35); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 800; font-size: 13.5px; color: var(--accent-light); margin-bottom: 6px;">
            <span>\u{1F3F7}\uFE0F</span> Desconto Obtido: -${fmt.currency(B)} (-${I}%)
          </div>
          <div style="font-size: 12px; color: var(--text-secondary);">
            ${C>0?`\u{1F4C5} Pago com <strong>${C} ${C===1?"dia":"dias"} de anteced\xEAncia</strong>`:"\u{1F3F7}\uFE0F Desconto concedido no vencimento"}
          </div>
        </div>
      `}else A=`
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px; text-align: center; font-size: 12px; color: var(--text-muted);">
          \u2705 Pagamento no valor original exato (sem juros nem descontos)
        </div>
      `;k.innerHTML=A,g.innerText=fmt.currency(w)}i(y,"recalcPaymentUI"),y(),p?_bindPaymentPix(p):_bindPaymentCustomPix(o),u&&(document.getElementById("btn-copy-pay-barcode").onclick=()=>{navigator.clipboard?.writeText(u),toast("\u{1F4CB} C\xF3digo de barras copiado!","success")}),document.getElementById("btn-pay-cancel").onclick=Modal.close,document.getElementById("btn-pay-confirm").onclick=async()=>{const x=f.value,w=parseFloat(v.value);if(!x){toast("Selecione uma data v\xE1lida","error");return}if(isNaN(w)||w<0){toast("Informe um valor de pagamento v\xE1lido","error");return}const b=Math.round((w-l)*100)/100,M=b>0?b:0,L=b<0?Math.abs(b):0;try{await window.api.transactions.togglePaidWithDate(e,x,{penalty_amount:M,discount_amount:L}),toast("Pagamento confirmado com sucesso!","success"),Modal.close(),a&&a()}catch(C){console.error(C),toast("Erro ao atualizar status: "+C.message,"error")}}}i(openPaymentDateModal,"openPaymentDateModal");function _bindPaymentPix(e){_showPixQr("payment-pix-qrcode-img",e,340),document.getElementById("btn-copy-pix-code").onclick=()=>{navigator.clipboard?.writeText(e),toast("\u{1F4CB} C\xF3digo PIX copiado! Cole no app do seu banco.","success")};const t=document.getElementById("btn-toggle-pix-qr"),a=document.getElementById("payment-pix-qr-container");t.onclick=()=>{const n=a.style.display==="none";a.style.display=n?"flex":"none",t.innerHTML=n?"<span>\u{1F4F1}</span> Ocultar QR CODE":"<span>\u{1F4F1}</span> Exibir QR CODE do PIX"}}i(_bindPaymentPix,"_bindPaymentPix");function _bindPaymentCustomPix(e){const t=document.getElementById("payment-pix-custom-box"),a=document.getElementById("input-custom-pix-code");document.getElementById("btn-show-pix-input").onclick=()=>{t.style.display=t.style.display==="none"?"block":"none",t.style.display==="block"&&a.focus()};const n=i(async()=>{const o=a.value.trim();if(!o){toast("Cole o c\xF3digo PIX para gerar o QR Code.","warning");return}if(!(typeof QRCode>"u"||!QRCode.toDataURL))try{if(document.getElementById("payment-pix-custom-qrcode-img").src=await QRCode.toDataURL(o,{width:320,...PIX_QR_STYLE}),document.getElementById("payment-pix-custom-qr-wrap").style.display="block",toast("\u2705 QR Code PIX gerado com sucesso!","success"),e&&e.id)try{await window.api.transactions.update({id:e.id,notes:(e.notes?e.notes+`
`:"")+`PIX Copia e Cola: ${o}`})}catch{}}catch(s){toast("Erro ao gerar QR Code: "+s.message,"error")}},"generate");document.getElementById("btn-generate-custom-pix").onclick=n,a.onkeydown=o=>{o.key==="Enter"&&n()},document.getElementById("btn-copy-custom-pix").onclick=()=>{a.value&&navigator.clipboard&&(navigator.clipboard.writeText(a.value.trim()),toast("\u{1F4CB} C\xF3digo PIX copiado!","success"))}}i(_bindPaymentCustomPix,"_bindPaymentCustomPix");async function openPixPaymentModal(e,t){let a=typeof e=="object"&&e!==null?e:null;if(!a&&e)try{a=(await window.api.transactions.getAll({userId:State.user.id})).find(d=>d.id==e)}catch(l){console.error(l)}if(!a){toast("Lan\xE7amento n\xE3o encontrado.","error");return}const n=a.pix_code||(a.notes?(a.notes.match(/000201[0-9A-Za-z.=-]+/)||[])[0]:null);if(!n){toast("Este lan\xE7amento n\xE3o possui c\xF3digo PIX associado.","warning");return}const o=a.description||"Pagamento PIX",s=a.amount||0,r=fmt.todayUtc();Modal.open("\u26A1 Pagar com PIX",`
    <div style="padding: 14px 16px; text-align: center;">
      <div style="background: linear-gradient(135deg, rgba(6,182,212,0.14), rgba(16,185,129,0.08)); border: 1px solid rgba(6,182,212,0.35); border-radius: var(--radius); padding: 16px; margin-bottom: 16px; box-shadow: 0 4px 16px rgba(0,0,0,0.15);">
        <div style="font-size: 15px; font-weight: 700; color: var(--text-primary); margin-bottom: 2px;">${H(o)}</div>
        <div style="font-size: 32px; font-weight: 900; color: var(--accent-light); letter-spacing: -0.02em; margin: 4px 0;">${fmt.currency(s)}</div>
        <div style="font-size: 11.5px; color: var(--text-muted);">Aponte o aplicativo do seu banco para o QR Code abaixo:</div>

        <div style="display: flex; justify-content: center; margin: 12px 0;">
          <img id="pix-direct-qrcode-img" alt="QR Code PIX" style="width: 190px; height: 190px; border-radius: 12px; background: white; padding: 8px; box-shadow: 0 6px 20px rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.2);">
        </div>

        <button type="button" class="btn btn-secondary btn-sm" id="btn-pix-direct-copy" style="font-size: 12px; font-weight: 600; padding: 6px 14px; border-radius: 8px; display: inline-flex; align-items: center; gap: 6px; margin: 0 auto;">
          <span>\u{1F4CB}</span> Copiar C\xF3digo PIX (Copia e Cola)
        </button>
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px;">
        <button type="button" class="btn btn-primary" id="btn-pix-direct-confirm-paid" style="font-weight: 700; font-size: 14px; padding: 11px 20px; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; background: linear-gradient(135deg, #10b981, #059669); border: none; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3);">
          <span>\u2705</span> Confirmar Pagamento Realizado (OK J\xE1 Pago)
        </button>
        <button type="button" class="btn btn-secondary" id="btn-pix-direct-close" style="padding: 8px; font-size: 12.5px;">
          Fechar (Pagar Mais Tarde)
        </button>
      </div>
    </div>
  `),_showPixQr("pix-direct-qrcode-img",n,400),document.getElementById("btn-pix-direct-copy").onclick=()=>{navigator.clipboard?.writeText(n),toast("\u{1F4CB} C\xF3digo PIX copiado com sucesso! Cole no app do seu banco.","success")},document.getElementById("btn-pix-direct-close").onclick=Modal.close,document.getElementById("btn-pix-direct-confirm-paid").onclick=async()=>{try{await window.api.transactions.togglePaidWithDate(a.id,r,{}),playScanBeep(),toast(`\u2705 Pagamento de ${fmt.currency(s)} confirmado com sucesso!`,"success"),Modal.close(),t?t():State.currentPage==="recurring"?renderRecurring():(State.currentPage==="dashboard"||!State.currentPage)&&renderDashboard()}catch(l){console.error(l),toast("Erro ao confirmar pagamento: "+l.message,"error")}}}i(openPixPaymentModal,"openPixPaymentModal");function bindPasswordToggle(e,t){document.getElementById(e).onclick=()=>{const a=document.getElementById(t);a.type=a.type==="password"?"text":"password"}}i(bindPasswordToggle,"bindPasswordToggle");function toggleRecoveryForm(e){document.getElementById("recovery-form-wrap").classList.toggle("hidden",!e),document.getElementById("login-form-wrap").classList.toggle("hidden",e)}i(toggleRecoveryForm,"toggleRecoveryForm");async function initLoginScreen(){const e=document.getElementById("user-list");if(document.querySelector(".login-divider").style.display="none",localStorage.getItem("financeiro_family_id")){const t=localStorage.getItem("financeiro_family_name");e.innerHTML=`
      <div style="text-align: center; font-size: 11px; color: var(--text-muted); margin-top: 8px; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%;">
        <span>\u{1F512} Dispositivo vinculado \xE0 <strong>${H(t||"Fam\xEDlia")}</strong></span>
        <button id="btn-change-family" style="background:none; border:none; color: var(--accent-light); cursor: pointer; text-decoration: underline; font-weight: 600; font-family: inherit; font-size: 11px; padding:0;">Alterar</button>
      </div>
    `,document.getElementById("btn-change-family").onclick=()=>{localStorage.removeItem("financeiro_family_id"),localStorage.removeItem("financeiro_family_name"),initLoginScreen()}}else e.innerHTML=`
      <div style="text-align: center; padding: 16px; font-size: 12px; color: var(--text-muted); background: rgba(255,255,255,0.01); border: 1px dashed var(--border); border-radius: var(--radius-sm); margin-bottom: 12px; line-height: 1.5;">
        \u{1F512} <strong>Conex\xE3o Segura e Isolada</strong><br>
        Fa\xE7a login manualmente uma vez para vincular este dispositivo \xE0 sua fam\xEDlia.
      </div>
    `}i(initLoginScreen,"initLoginScreen"),bindPasswordToggle("toggle-login-pass","login-password"),document.getElementById("go-register").onclick=e=>{e.preventDefault(),openSignUpWizard()},document.getElementById("go-recover").onclick=e=>{e.preventDefault(),toggleRecoveryForm(!0),document.getElementById("recovery-step-1").classList.remove("hidden"),document.getElementById("recovery-step-2").classList.add("hidden"),document.getElementById("recovery-error").textContent="",document.getElementById("rec-username").value="",document.getElementById("rec-answer").value="",document.getElementById("rec-new-password").value=""},document.getElementById("recovery-go-back").onclick=e=>{e.preventDefault(),toggleRecoveryForm(!1)},document.getElementById("rec-verify-user-btn").onclick=async()=>{const e=document.getElementById("rec-username").value.trim(),t=document.getElementById("recovery-error");if(t.textContent="",!e){t.textContent="Digite seu usu\xE1rio";return}try{const a=document.getElementById("rec-verify-user-btn");a.disabled=!0,a.textContent="Verificando...";const n=await window.api.auth.getRecoveryQuestion(e);if(a.disabled=!1,a.textContent="Verificar Usu\xE1rio",!n.success){t.textContent=n.error;return}document.getElementById("rec-question-text").textContent=n.question,document.getElementById("recovery-step-1").classList.add("hidden"),document.getElementById("recovery-step-2").classList.remove("hidden")}catch(a){console.error(a),t.textContent="Erro de rede ou servidor"}},document.getElementById("recovery-form").onsubmit=async e=>{e.preventDefault();const t=document.getElementById("rec-username").value.trim(),a=document.getElementById("rec-answer").value.trim(),n=document.getElementById("rec-new-password").value,o=document.getElementById("recovery-error");if(o.textContent="",!a||!n){o.textContent="Preencha a resposta e a nova senha";return}if(n.length<8){o.textContent="A nova senha deve ter no m\xEDnimo 8 caracteres";return}try{const s=document.getElementById("rec-reset-btn");s.disabled=!0,s.textContent="Processando...";const r=await window.api.auth.resetPasswordWithAnswer({username:t,answer:a,newPassword:n});if(s.disabled=!1,s.textContent="Redefinir Senha",!r.success){o.textContent=r.error;return}toast("Senha redefinida com sucesso! Fa\xE7a login."),toggleRecoveryForm(!1),document.getElementById("login-username").value=t,document.getElementById("login-password").value="",document.getElementById("login-password").focus()}catch(s){console.error(s),o.textContent="Erro de conex\xE3o"}};const SIGNUP_STEPS={1:{fill:"0%",subtitle:"Passo 1: Seus dados pessoais de cadastro",back:"\u2190 Cancelar",next:"Avan\xE7ar \u2192"},2:{fill:"50%",subtitle:"Passo 2: Contatos e grupo familiar",back:"\u2190 Voltar",next:"Avan\xE7ar \u2192"},3:{fill:"100%",subtitle:"Passo 3: Credenciais de acesso seguro",back:"\u2190 Voltar",next:"Criar Conta \u{1F389}"}},PASSWORD_LEVELS=[{width:"0%",color:"#ef4444",label:"Muito fraca"},{width:"20%",color:"#ef4444",label:"Muito fraca \u{1F534}"},{width:"40%",color:"#f59e0b",label:"Fraca \u{1F7E1}"},{width:"60%",color:"#fbbf24",label:"M\xE9dia \u{1F7E1}"},{width:"80%",color:"#34d399",label:"Forte \u{1F7E2}"},{width:"100%",color:"#10b981",label:"Excelente \u26A1\u{1F7E2}"}];let currentSignUpStep=1;function openSignUpWizard(){const e=document.getElementById("signup-wizard-overlay");e.style.display="flex",e.classList.add("active"),showSignUpStep(1),["first-name","last-name","cpf","birth-date","email","phone","family-name","username","password"].forEach(t=>{document.getElementById(`wiz-${t}`).value=""})}i(openSignUpWizard,"openSignUpWizard");function showSignUpStep(e){currentSignUpStep=e,document.getElementById("wiz-error-text").textContent="";for(let r=1;r<=3;r++){document.getElementById(`wizard-pane-${r}`).classList.toggle("hidden",r!==e);const l=document.getElementById(`step-node-${r}`);l.classList.toggle("completed",r<e),l.classList.toggle("active",r===e)}const{fill:t,subtitle:a,back:n,next:o}=SIGNUP_STEPS[e];document.getElementById("wizard-line-fill").style.width=t,document.getElementById("wizard-sub-text").textContent=a,document.getElementById("wiz-btn-next").textContent=o;const s=document.getElementById("wiz-btn-back");s.classList.remove("hidden"),s.textContent=n}i(showSignUpStep,"showSignUpStep");function readSignUpForm(){const e=i(t=>document.getElementById(`wiz-${t}`).value.trim(),"val");return{firstName:e("first-name"),lastName:e("last-name"),cpf:e("cpf"),birthDate:e("birth-date"),email:e("email"),phone:e("phone"),familyName:e("family-name"),username:e("username"),password:document.getElementById("wiz-password").value,recoveryQuestion:document.getElementById("wiz-recovery-question").value,recoveryAnswer:e("recovery-answer"),acceptedTerms:document.getElementById("wiz-accepted-terms").checked}}i(readSignUpForm,"readSignUpForm");function submitPersonalStep(e,t){if(!e.firstName||!e.lastName||!e.cpf||!e.birthDate){t.textContent="Por favor, preencha todos os campos pessoais";return}if(e.cpf.length<14){t.textContent="Por favor, digite um CPF v\xE1lido";return}showSignUpStep(2)}i(submitPersonalStep,"submitPersonalStep");async function submitContactStep(e,t,a){if(!e.email||!e.phone){t.textContent="Por favor, preencha o E-mail e o Celular";return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email)){t.textContent="Por favor, digite um e-mail v\xE1lido";return}if(e.phone.length<14){t.textContent="Por favor, digite um celular v\xE1lido";return}if(e.familyName)try{a.disabled=!0,a.textContent="Verificando...";const n=await window.api.families.checkName(e.familyName);n&&n.exists&&(t.textContent="J\xE1 existe uma fam\xEDlia com este nome. Se deseja entrar nela, pe\xE7a ao respons\xE1vel para adicionar voc\xEA em Configura\xE7\xF5es \u2192 Meu perfil \u2192 Adicionar pessoa da fam\xEDlia. Para criar uma nova fam\xEDlia, escolha outro nome ou avance novamente.")}catch(n){console.error("Error verifying family name:",n)}finally{a.disabled=!1}showSignUpStep(3)}i(submitContactStep,"submitContactStep");async function submitCredentialsStep(e,t,a){if(!e.username||!e.password||!e.recoveryQuestion||!e.recoveryAnswer){t.textContent="Por favor, preencha todos os campos do Passo 3";return}if(!e.acceptedTerms){t.textContent="Voc\xEA deve aceitar os Termos de Uso e Pol\xEDtica de Privacidade para cadastrar-se";return}if(e.password.length<8){t.textContent="A senha deve possuir no m\xEDnimo 8 caracteres";return}a.disabled=!0,a.textContent="Processando...";const n=await window.api.auth.register({name:`${e.firstName} ${e.lastName}`,first_name:e.firstName,last_name:e.lastName,cpf:e.cpf,birth_date:e.birthDate,email:e.email,phone:e.phone,familyName:e.familyName,familyId:null,username:e.username,password:e.password,recovery_question:e.recoveryQuestion,recovery_answer:e.recoveryAnswer,accepted_terms_timestamp:new Date().toISOString(),accepted_terms_version:1});if(a.disabled=!1,a.textContent=SIGNUP_STEPS[3].next,!n.success){t.textContent=n.error;return}toast("Fam\xEDlia e conta criadas com sucesso!");const o=document.getElementById("signup-wizard-overlay");o.classList.remove("active"),setTimeout(()=>{o.classList.contains("active")||(o.style.display="none")},300),document.getElementById("login-username").value=e.username,document.getElementById("login-password").focus(),await initLoginScreen()}i(submitCredentialsStep,"submitCredentialsStep"),document.getElementById("wiz-btn-back").onclick=()=>{currentSignUpStep===1?document.getElementById("signup-wizard-overlay").classList.remove("active"):showSignUpStep(currentSignUpStep-1)},document.getElementById("wiz-btn-next").onclick=async e=>{const t={1:submitPersonalStep,2:submitContactStep,3:submitCredentialsStep}[currentSignUpStep],a=document.getElementById("wiz-error-text");a.textContent="",await t(readSignUpForm(),a,e.currentTarget)},document.getElementById("wiz-cpf").oninput=e=>{const t=e.target.value.replace(/\D/g,"").slice(0,11);t.length>9?e.target.value=`${t.slice(0,3)}.${t.slice(3,6)}.${t.slice(6,9)}-${t.slice(9)}`:t.length>6?e.target.value=`${t.slice(0,3)}.${t.slice(3,6)}.${t.slice(6)}`:t.length>3?e.target.value=`${t.slice(0,3)}.${t.slice(3)}`:e.target.value=t},document.getElementById("wiz-phone").oninput=e=>{const t=e.target.value.replace(/\D/g,"").slice(0,11);t.length>7?e.target.value=`(${t.slice(0,2)}) ${t.slice(2,7)}-${t.slice(7)}`:t.length>2?e.target.value=`(${t.slice(0,2)}) ${t.slice(2)}`:e.target.value=t?`(${t}`:""},document.getElementById("wiz-username").oninput=e=>{e.target.value=e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g,"")},document.getElementById("wiz-password").oninput=e=>{const t=e.target.value,a=[t.length>=6,t.length>=10,/\d/.test(t),/[a-zA-Z]/.test(t),/[^a-zA-Z0-9]/.test(t)].filter(Boolean).length,{width:n,color:o,label:s}=PASSWORD_LEVELS[a],r=document.getElementById("wiz-pass-strength-bar"),l=document.getElementById("wiz-pass-strength-text");r.style.width=n,r.style.backgroundColor=o,l.textContent=`For\xE7a: ${s}`,l.style.color=o},bindPasswordToggle("toggle-wiz-pass","wiz-password");const MENU_PERMISSIONS={dashboard:"\u{1F4CA} Dashboard",recurring:"\u{1F504} Planejamento",accounts:"\u{1F3E6} Contas",budget:"\u{1F4CB} Or\xE7amento",goals:"\u{1F3AF} Metas",reports:"\u{1F4C8} Relat\xF3rios"},FAMILY_ROLES={2:{option:"Respons\xE1vel pela fam\xEDlia (v\xEA e mexe em tudo)",fullAccess:!0,menus:Object.keys(MENU_PERMISSIONS),title:"\u{1F513} Adm da Fam\xEDlia",color:"var(--accent-light)",about:`
      <strong>Acesso Livre:</strong> Todos os menus do aplicativo.<br>
      <strong>A\xE7\xF5es:</strong> Gerencia membros da fam\xEDlia, define or\xE7amentos e v\xEA lan\xE7amentos de todos.`},3:{option:"Filho(a) mais velho(a) (v\xEA os pr\xF3prios gastos e cofrinhos)",fullAccess:!1,menus:["dashboard","recurring","goals"],title:"\u{1F6E1}\uFE0F Filho Primog\xEAnito",color:"#3b82f6",about:`
      <strong>Menus Dispon\xEDveis:</strong> Dashboard, Planejamento (Apenas Leitura), Metas e Configura\xE7\xF5es B\xE1sicas.<br>
      <strong>Menus Bloqueados:</strong> Contas, Or\xE7amento e Relat\xF3rios.<br>
      <strong>A\xE7\xF5es:</strong> Insere lan\xE7amentos, coopera com metas e recebe avisos discretos de limites.`},4:{option:"Filho(a) do meio (tela inicial e cofrinhos)",fullAccess:!1,menus:["dashboard","goals"],title:"\u26A1 Filho do Meio",color:"#8b5cf6",about:`
      <strong>Menus Dispon\xEDveis:</strong> Dashboard, Metas e Configura\xE7\xF5es B\xE1sicas.<br>
      <strong>Menus Bloqueados:</strong> Planejamento, Contas, Or\xE7amento e Relat\xF3rios.<br>
      <strong>A\xE7\xF5es:</strong> Insere despesas e receitas avulsas, gerencia suas pr\xF3prias Metas e recebe avisos de limites.`},5:{option:"Filho(a) mais novo(a) (tela bem simples)",fullAccess:!1,menus:["dashboard"],title:"\u{1F476} Filho Ca\xE7ula",color:"#f59e0b",about:`
      <strong>Interface Especial:</strong> Sem barra lateral. Tela \xFAnica focada para crian\xE7as.<br>
      <strong>Recursos Did\xE1ticos:</strong> Bot\xE3o r\xE1pido <code>\u26A1 Registrar Gasto</code>, card com total gasto, card com limite e c\xEDrculo de progresso radial de gastos.`}};function openRegisterModal(){Modal.open("Adicionar Usu\xE1rio",`
    <div class="form-group"><label>Nome completo</label><input type="text" id="mod-name" placeholder="Nome"></div>
    <div class="form-group"><label>Usu\xE1rio</label><input type="text" id="mod-username" placeholder="Login"></div>
    <div class="form-group"><label>Senha</label><input type="password" id="mod-password" placeholder="Senha"></div>
    <p class="auth-error" id="mod-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="mod-cancel">Cancelar</button>
      <button class="btn btn-primary" id="mod-save">Criar</button>
    </div>`),document.getElementById("mod-cancel").onclick=Modal.close,document.getElementById("mod-save").onclick=async()=>{const e=document.getElementById("mod-name").value.trim(),t=document.getElementById("mod-username").value.trim(),a=document.getElementById("mod-password").value,n=document.getElementById("mod-error");if(!e||!t||!a){n.textContent="Preencha todos os campos";return}const o=await window.api.auth.register({name:e,username:t,password:a,familyId:State.user.family_id});if(!o.success){n.textContent=o.error;return}toast("Usu\xE1rio criado!"),Modal.close(),renderSettings()}}i(openRegisterModal,"openRegisterModal");function permissionSwitchHtml(e,t,a,n){return`
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: rgba(255,255,255,0.02); border-radius: var(--radius-sm); border: 1px solid var(--border);">
      <div style="display: flex; flex-direction: column;">
        <span style="font-size: 13px; font-weight: 600;">${t}</span>
        <span style="font-size: 11px; color: var(--text-muted);">${a}</span>
      </div>
      <label class="switch-toggle">
        <input type="checkbox" id="${e}" ${n?"checked":""}>
        <span class="switch-slider"></span>
      </label>
    </div>`}i(permissionSwitchHtml,"permissionSwitchHtml");function userPermissionsHtml(e,t){return`
    <div class="settings-section" style="border-top: 1px solid var(--border); padding-top: 16px; margin-top: 16px;">
      <div style="font-size: 13px; font-weight: 700; color: var(--accent-light); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
        <span>\u{1F512}</span> Controle de Acessos & Restri\xE7\xF5es de Perfil
      </div>

      <div class="form-group" style="margin-bottom: 12px;">
        <label>Papel na fam\xEDlia</label>
        <select id="edit-user-profile-type" style="width: 100%; padding: 10px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text-primary); font-size: 14px;">
          ${Object.entries(FAMILY_ROLES).map(([a,n])=>`<option value="${a}" ${e.profile_type===Number(a)?"selected":""}>${n.option}</option>`).join("")}
        </select>
      </div>

      <div id="profile-explanation" class="card" style="padding: 12px; margin-bottom: 16px; border: 1px dashed var(--border); background: rgba(255,255,255,0.01);"></div>

      <div style="margin-bottom: 12px;">
        <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); cursor: pointer;">
          <input type="checkbox" id="toggle-custom-perms" style="cursor: pointer;">
          <span>\u{1F527} Customizar permiss\xF5es manualmente (Avan\xE7ado)</span>
        </label>
      </div>

      <div id="custom-perms-section" style="display: none;">
        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px;">
          ${permissionSwitchHtml("edit-user-view-all","Ver tudo","Visualizar lan\xE7amentos de toda a fam\xEDlia",t.can_view_all===1)}
          ${permissionSwitchHtml("edit-user-edit-all","Editar tudo / Administrador","Acesso administrativo completo de gest\xE3o",t.can_edit_all===1)}
        </div>

        <div style="font-size: 11px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px;">Menus Permitidos</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          ${Object.entries(MENU_PERMISSIONS).map(([a,n])=>`
            <label style="display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; padding: 6px 10px; background: rgba(255,255,255,0.01); border-radius: var(--radius-sm); border: 1px solid var(--border);">
              <input type="checkbox" id="edit-user-menu-${a}" ${t["allow_"+a]!==0?"checked":""}>
              <span>${n}</span>
            </label>`).join("")}
        </div>
      </div>
    </div>`}i(userPermissionsHtml,"userPermissionsHtml");function bindUserPermissions(){const e=document.getElementById("edit-user-profile-type"),t=document.getElementById("toggle-custom-perms"),a=i(()=>{const n=FAMILY_ROLES[e.value];if(document.getElementById("profile-explanation").innerHTML=`
      <div style="font-weight:600; color:${n.color}; margin-bottom: 4px;">${n.title}</div>
      <p style="font-size:12px; color:var(--text-muted); line-height:1.4; margin:0;">${n.about}</p>`,!t.checked){document.getElementById("edit-user-edit-all").checked=n.fullAccess,document.getElementById("edit-user-view-all").checked=n.fullAccess;for(const o of Object.keys(MENU_PERMISSIONS))document.getElementById(`edit-user-menu-${o}`).checked=n.menus.includes(o)}},"applyRole");e.onchange=a,t.onchange=()=>{document.getElementById("custom-perms-section").style.display=t.checked?"block":"none",t.checked||a()},a()}i(bindUserPermissions,"bindUserPermissions");async function openEditUserModal(e){let t=e.avatar_image||null;const a=await window.api.permissions.get(e.id),n=State.permissions.can_edit_all===1&&e.username!=="adm";Modal.open("Editar Perfil",`
    <div class="form-group">
      <label>Nome completo</label>
      <input type="text" id="edit-user-name" value="${H(e.name)}">
    </div>
    <div class="form-group">
      <label>Usu\xE1rio</label>
      <input type="text" id="edit-user-username" value="${H(e.username)}">
    </div>
    <div class="form-group">
      <label>Nova Senha</label>
      <input type="password" id="edit-user-password" placeholder="Deixe em branco para n\xE3o alterar">
    </div>

    <div class="form-group">
      <label class="avatar-selector-label">Escolher Avatar</label>
      <div class="avatar-grid" id="edit-user-avatar-grid">
        ${Object.entries(AVATARS).map(([r,l])=>`<div class="avatar-grid-item ${t===r?"selected":""}" data-avatar-id="${r}">${l}</div>`).join("")}
      </div>
      <button class="btn btn-secondary btn-sm" id="btn-remove-avatar" style="width: 100%;">Sem Avatar / Iniciais do Nome</button>
    </div>

    ${n?userPermissionsHtml(e,a):""}

    <p class="auth-error" id="edit-user-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:12px">
      <button class="btn btn-secondary" id="edit-user-cancel">Cancelar</button>
      <button class="btn btn-primary" id="edit-user-save">Salvar Altera\xE7\xF5es</button>
    </div>
  `);const o=document.querySelectorAll("#edit-user-avatar-grid .avatar-grid-item"),s=i(r=>{o.forEach(l=>l.classList.toggle("selected",l===r)),t=r?r.dataset.avatarId:null},"selectAvatar");o.forEach(r=>{r.onclick=()=>s(r)}),document.getElementById("btn-remove-avatar").onclick=()=>s(null),n&&bindUserPermissions(),document.getElementById("edit-user-cancel").onclick=Modal.close,document.getElementById("edit-user-save").onclick=async()=>{const r=document.getElementById("edit-user-name").value.trim(),l=document.getElementById("edit-user-username").value.trim(),d=document.getElementById("edit-user-password").value,p=document.getElementById("edit-user-error");if(!r||!l){p.textContent="Nome e Usu\xE1rio s\xE3o obrigat\xF3rios";return}const u=n?parseInt(document.getElementById("edit-user-profile-type").value):e.profile_type,c=await window.api.auth.updateUser({id:e.id,name:r,username:l,password:d||null,avatar_image:t,profile_type:u});if(!c.success){p.textContent=c.error||"Erro ao atualizar perfil";return}if(n){const m=i(f=>document.getElementById(f).checked?1:0,"flag"),h={targetUserId:e.id,can_view_all:m("edit-user-view-all"),can_edit_all:m("edit-user-edit-all")};for(const f of Object.keys(MENU_PERMISSIONS))h[`allow_${f}`]=m(`edit-user-menu-${f}`);await window.api.permissions.update(h)}toast("Perfil atualizado com sucesso!"),e.id===State.user.id&&(Object.assign(State.user,{name:r,username:l,avatar_image:t,profile_type:u}),State.permissions=await window.api.permissions.get(e.id),applyNavigationPermissions(),renderSidebarUser()),Modal.close(),renderSettings()}}i(openEditUserModal,"openEditUserModal");function applyNavigationPermissions(){for(const e of Object.keys(MENU_PERMISSIONS)){const t=document.querySelector(`.nav-item[data-page="${e}"]`);t&&(t.style.display=State.permissions?.["allow_"+e]===0?"none":"flex")}}i(applyNavigationPermissions,"applyNavigationPermissions");async function startApp(e){if(State.user=e,State.budgetUserId=e.id,State.settings=await window.api.settings.get(e.id),State.permissions=await window.api.permissions.get(e.id),e.family_id){let o=null;try{const s=await window.api.families.getAll();Array.isArray(s)&&(o=s.find(r=>r.id===e.family_id))}catch(s){console.error("Error fetching family name at startup:",s)}o?(State.familyName=o.name,localStorage.setItem("financeiro_family_id",e.family_id),localStorage.setItem("financeiro_family_name",o.name)):State.familyName||(State.familyName=localStorage.getItem("financeiro_family_name")||null)}document.body.classList.toggle("cacula-layout",e.profile_type===5);let t=document.getElementById("nav-families");e.profile_type===1&&!t&&(t=document.createElement("button"),t.className="nav-item",t.id="nav-families",t.dataset.page="families",t.innerHTML=`
      <span class="nav-icon">\u{1F451}</span>
      <span class="nav-label">Fam\xEDlias</span>
    `,document.querySelector(".sidebar-nav").prepend(t)),t&&(t.style.display=e.profile_type===1?"flex":"none"),applyNavigationPermissions(),document.getElementById("login-screen").classList.add("hidden"),document.getElementById("app").classList.remove("hidden"),renderSidebarUser();const a=document.getElementById("sidebar-connect");a.style.display=window.api.isElectron?"flex":"none",a.onclick=openLanConnectModal;const n=document.getElementById("sidebar-sync-btn");n.style.display="flex",n.onclick=()=>openDeduplicationModal(),document.getElementById("sidebar-logout").onclick=()=>{endImpersonation(),State.user=null,document.body.classList.remove("cacula-layout"),document.getElementById("app").classList.add("hidden"),document.getElementById("login-screen").classList.remove("hidden"),initLoginScreen()},document.getElementById("btn-minimize").onclick=()=>window.api.window.minimize(),document.getElementById("btn-maximize").onclick=()=>window.api.window.maximize(),document.getElementById("btn-close").onclick=()=>window.api.window.close(),document.querySelectorAll(".nav-item[data-page]").forEach(o=>{o.onclick=()=>navigate(o.dataset.page)}),checkImpersonation(),navigate("dashboard")}i(startApp,"startApp");function renderSidebarUser(){const e=document.getElementById("sidebar-avatar");e.innerHTML=renderAvatarHtml(State.user,36),e.style.background="transparent",e.style.boxShadow="none",document.getElementById("sidebar-user-name").textContent=State.user.name}i(renderSidebarUser,"renderSidebarUser");function endImpersonation(){sessionStorage.removeItem("impersonator_adm"),document.body.classList.remove("impersonation-active"),document.getElementById("impersonation-banner")?.remove()}i(endImpersonation,"endImpersonation");function checkImpersonation(){if(!sessionStorage.getItem("impersonator_adm")){endImpersonation();return}document.body.classList.add("impersonation-active");let e=document.getElementById("impersonation-banner");e||(e=document.createElement("div"),e.id="impersonation-banner",document.getElementById("app").appendChild(e)),e.innerHTML=`
    <span>\u{1F6E0}\uFE0F <strong>Modo Manuten\xE7\xE3o Geral:</strong> Administrando o ambiente da <strong>${H(State.familyName||"Fam\xEDlia")}</strong> como <strong>${H(State.user?.name||"")}</strong>.</span>
    <button class="btn btn-secondary btn-sm" id="btn-stop-impersonate" style="background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.5); color: white; padding: 4px 14px; font-size: 11px; border-radius: 4px; cursor: pointer; transition: all 0.2s; font-weight: 700; white-space: nowrap;">Voltar ao ADM Dono do APP</button>
  `,document.getElementById("btn-stop-impersonate").onclick=async()=>{const t=JSON.parse(sessionStorage.getItem("impersonator_adm"));endImpersonation(),document.body.classList.remove("cacula-layout"),await startApp(t),navigate("families")}}i(checkImpersonation,"checkImpersonation"),document.getElementById("login-form").onsubmit=async e=>{e.preventDefault();const t=document.getElementById("login-username").value.trim(),a=document.getElementById("login-password").value,n=document.getElementById("login-error"),o=document.getElementById("login-btn");if(n.textContent="",!t||!a){n.textContent="Preencha todos os campos";return}o.disabled=!0,o.textContent="Entrando...";const s=await window.api.auth.login({username:t,password:a});if(o.disabled=!1,o.textContent="Entrar",!s.success){n.textContent=s.error;return}startApp(s.user)};async function openLanConnectModal(){try{const e=await window.api.server.getInfo();if(!e){toast("Erro ao carregar informa\xE7\xF5es do servidor","error");return}const t=e.ips.map(a=>`
      <div class="lan-url-item">
        <span class="lan-url-text">http://${a}:${e.port}</span>
        <button class="lan-copy-btn" data-action="copy-text" data-copy="http://${H(a)}:${H(e.port)}">Copiar \u{1F4CB}</button>
      </div>
    `).join("");Modal.open("\u{1F4F1} Conectar Outro Aparelho",`
      <div class="lan-modal-container">
        <div class="lan-status-badge">
          <span style="font-size: 8px;">\u{1F7E2}</span> Servidor LAN Ativo
        </div>
        <p class="lan-instructions">
          Conecte outros aparelhos (celulares, tablets ou computadores) na sua rede Wi-Fi e acesse o endere\xE7o abaixo ou escaneie o QR Code:
        </p>
        ${e.qrCode?`
        <div class="lan-qr-wrapper">
          <img src="${e.qrCode}" class="lan-qr-image" alt="QR Code de Conex\xE3o">
        </div>
        `:""}
        <div class="lan-urls-list">
          ${t||'<div style="color:var(--text-muted)">Nenhuma placa de rede local encontrada.</div>'}
        </div>
      </div>
    `)}catch(e){console.error("Error opening LAN modal:",e),toast("Erro de rede local: "+e.message,"error")}}i(openLanConnectModal,"openLanConnectModal"),initLoginScreen(),"serviceWorker"in navigator&&!window.api.isElectron&&(window.location.protocol==="https:"&&!window.location.hostname.includes("192.168.")&&!window.location.hostname.includes("127.0.0.1")&&window.location.hostname!=="localhost"?window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").then(e=>console.log("Service Worker registrado:",e.scope)).catch(e=>console.error("Falha ao registrar Service Worker:",e))}):navigator.serviceWorker.getRegistrations().then(e=>{for(const t of e)t.unregister()}).catch(()=>{}));const CloudSyncService=(()=>{const e="ff_last_cloud_sync_timestamp";let t=!1;function a(r){localStorage.setItem(e,r||new Date().toISOString())}i(a,"setLastSyncTimestamp");function n(){if(window.addEventListener("online",s),window.addEventListener("offline",s),window.api.isElectron){s();return}setTimeout(()=>{navigator.onLine&&o({silent:!0})},2e3)}i(n,"init");async function o({force:r=!1,silent:l=!1}={}){const d=i((u,c)=>{l||toast(u,c)},"notify");if(window.api.isElectron)return s(),d("Modo Desktop ativo: seus dados j\xE1 est\xE3o salvos diretamente no banco SQLite local.","info"),{success:!0,noop:!0,reason:"local-desktop"};if(!navigator.onLine)return d("Dispositivo offline. As altera\xE7\xF5es ser\xE3o salvas localmente.","info"),s(),{success:!1,reason:"offline"};if(!State.user)return{success:!1,reason:"not-authenticated"};if(t)return{success:!1,reason:"busy"};t=!0,s();const p={familyId:State.user.family_id||void 0,userId:State.user.id,clientSyncTimestamp:localStorage.getItem(e)||"1970-01-01T00:00:00.000Z"};try{if(!r)try{const m=await window.api.sync.getStatus(p);if(m&&!m.hasChanges)return a(m.serverTime),d("Tudo atualizado com a nuvem (sem novas altera\xE7\xF5es).","info"),{success:!0,changesApplied:0,noop:!0}}catch{}const u=await window.api.sync.pushPull({...p,changes:{transactions:[],recurring:[],accounts:[],categories:[]}});if(!u||!u.success)throw new Error(u?.error||"Falha na resposta do sync");a(u.serverSyncTimestamp);const c=(u.serverChanges?.transactions?.length||0)+(u.serverChanges?.recurring?.length||0)+(u.serverChanges?.accounts?.length||0);return d(c>0?`Sincronizado com a nuvem com sucesso! (${c} registros)`:"Sincroniza\xE7\xE3o com a nuvem conclu\xEDda!","success"),c>0&&MobileShell.isMobile&&renderMobileAppDashboard(document.getElementById("page-dashboard")),{success:!0,result:u}}catch(u){return console.warn("[CloudSync] Erro na sincroniza\xE7\xE3o:",u),d("N\xE3o foi poss\xEDvel sincronizar no momento. Dados mantidos localmente.","warning"),{success:!1,error:u.message}}finally{t=!1,s()}}i(o,"sync");function s(){const r=document.getElementById("cloud-sync-status-badge"),l=document.getElementById("cloud-sync-last-time"),d=document.getElementById("btn-cloud-sync-now");if(l){const p=localStorage.getItem(e),u=new Date(p),c=i(m=>String(m).padStart(2,"0"),"pad");l.textContent=p?`${c(u.getHours())}:${c(u.getMinutes())} (${c(u.getDate())}/${c(u.getMonth()+1)})`:"Nunca"}if(r){const[p,u,c]=window.api.isElectron?["\u{1F4BB} Guardado neste computador","16, 185, 129","#34d399"]:t?["\u{1F504} Salvando na nuvem...","59, 130, 246","#60a5fa"]:navigator.onLine?["\u{1F7E2} Tudo salvo na nuvem","16, 185, 129","#34d399"]:["\u{1F7E1} Sem internet agora","245, 158, 11","#fbbf24"];r.textContent=p,r.style.background=`rgba(${u}, 0.15)`,r.style.color=c,r.style.borderColor=`rgba(${u}, 0.3)`}d&&(d.disabled=t||!navigator.onLine,d.textContent=t?"\u23F3 Salvando...":"\u{1F504} Salvar na nuvem agora")}return i(s,"updateSyncUIStatus"),{init:n,sync:o}})(),TERMS_OF_USE_TEXT=`
TERMOS DE USO

Finan\xE7asFam\xEDlia \u2014 Plataforma de Gest\xE3o Financeira Familiar

Vers\xE3o 1.0 \u2014 Vigente a partir de 15 de julho de 2026

Estes Termos de Uso ("Termos") regulam a rela\xE7\xE3o entre 59.229.350 WILLIAM ROBERTSON BICA NAIFF, inscrito(a) no CNPJ/CPF sob o n\xBA CNPJ sob o n\xBA 59.229.350/0001-77, com sede/domic\xEDlio em Rua Antenor Pereira, n\xBA 13/100, Bairro Itai, Eldorado do Sul/RS, CEP 92990-000 ("Finan\xE7asFam\xEDlia", "n\xF3s" ou "Prestador"), e a pessoa f\xEDsica ou o grupo familiar que utiliza o aplicativo e/ou o servi\xE7o web Finan\xE7asFam\xEDlia ("Usu\xE1rio" ou "voc\xEA"). Ao criar uma conta ou utilizar o servi\xE7o de qualquer forma, voc\xEA declara que leu, compreendeu e aceitou integralmente estes Termos e a Pol\xEDtica de Privacidade, que o integra por refer\xEAncia.

CL\xC1USULA 1\xAA \u2014 DEFINI\xC7\xD5ES

Servi\xE7o/Plataforma: o aplicativo Finan\xE7asFam\xEDlia, disponibilizado nas vers\xF5es web e/ou desktop, incluindo todas as suas funcionalidades de controle financeiro pessoal e familiar.

Usu\xE1rio: pessoa f\xEDsica, maior de 18 (dezoito) anos ou emancipada, que cria e mant\xE9m uma conta na Plataforma.

Grupo Familiar/Fam\xEDlia: conjunto de contas de Usu\xE1rios vinculadas entre si dentro da Plataforma para compartilhamento de dados financeiros, conforme a Cl\xE1usula 6\xAA.

Administrador da Fam\xEDlia/Respons\xE1vel: Usu\xE1rio com perfil de maior n\xEDvel hier\xE1rquico dentro do Grupo Familiar, respons\xE1vel por convidar, gerenciar permiss\xF5es e remover outros membros.

Dados Pessoais: qualquer informa\xE7\xE3o relacionada a pessoa natural identificada ou identific\xE1vel, nos termos do art. 5\xBA, I, da LGPD.

Conte\xFAdo do Usu\xE1rio: transa\xE7\xF5es, categorias, metas, or\xE7amentos e quaisquer outras informa\xE7\xF5es financeiras inseridas voluntariamente pelo Usu\xE1rio na Plataforma.

CL\xC1USULA 2\xAA \u2014 DO OBJETO

O Finan\xE7asFam\xEDlia \xE9 uma ferramenta de organiza\xE7\xE3o financeira pessoal e familiar, que permite ao Usu\xE1rio registrar receitas, despesas, contas, metas, or\xE7amentos e relat\xF3rios, de forma individual ou compartilhada entre membros de um mesmo Grupo Familiar.

O Servi\xE7o n\xE3o constitui, e n\xE3o deve ser interpretado como, institui\xE7\xE3o financeira, institui\xE7\xE3o de pagamento, corretora de valores, consultoria de investimentos ou qualquer atividade regulada pelo Banco Central do Brasil (BACEN) ou pela Comiss\xE3o de Valores Mobili\xE1rios (CVM). O Finan\xE7asFam\xEDlia n\xE3o realiza transa\xE7\xF5es financeiras reais, n\xE3o movimenta dinheiro, n\xE3o emite boletos, n\xE3o processa pagamentos e n\xE3o tem acesso a contas banc\xE1rias do Usu\xE1rio, salvo se e quando integra\xE7\xF5es espec\xEDficas para esse fim forem expressamente oferecidas e aceitas em termos aditivos.

CL\xC1USULA 3\xAA \u2014 DA ACEITA\xC7\xC3O DOS TERMOS

O aceite destes Termos \xE9 condi\xE7\xE3o obrigat\xF3ria e pr\xE9via para a cria\xE7\xE3o de conta e uso da Plataforma, manifestado por meio de mecanismo de confirma\xE7\xE3o ativa (ex.: caixa de sele\xE7\xE3o) no momento do cadastro, ficando registrados, para fins de prova, a data, o hor\xE1rio e a vers\xE3o dos Termos aceitos, dado esse acess\xEDvel ao Usu\xE1rio em sua \xE1rea de configura\xE7\xF5es.

Caso voc\xEA n\xE3o concorde com qualquer disposi\xE7\xE3o destes Termos, n\xE3o dever\xE1 criar conta nem utilizar o Servi\xE7o.

CL\xC1USULA 4\xAA \u2014 DO CADASTRO E DA CONTA DE USU\xC1RIO

Para utilizar o Servi\xE7o, o Usu\xE1rio dever\xE1 fornecer informa\xE7\xF5es verdadeiras, completas e atualizadas, incluindo, conforme o fluxo de cadastro vigente: nome completo, CPF, e-mail, telefone e data de nascimento. O fornecimento de dados falsos, incompletos ou de terceiros sem autoriza\xE7\xE3o constitui viola\xE7\xE3o destes Termos e pode acarretar a suspens\xE3o ou o encerramento da conta, sem preju\xEDzo de outras medidas cab\xEDveis.

O Usu\xE1rio \xE9 o \xFAnico respons\xE1vel pela guarda de sua senha e de qualquer credencial de acesso, comprometendo-se a n\xE3o compartilh\xE1-las com terceiros e a comunicar imediatamente ao Prestador, pelos canais indicados na Cl\xE1usula 17\xAA, qualquer uso n\xE3o autorizado de sua conta de que tenha conhecimento.

O Prestador poder\xE1 adotar mecanismos de verifica\xE7\xE3o e seguran\xE7a adicionais (ex.: pergunta de recupera\xE7\xE3o, limita\xE7\xE3o de tentativas de acesso) para prote\xE7\xE3o da conta, sem que isso configure garantia absoluta contra acessos n\xE3o autorizados por terceiros que obtenham as credenciais do Usu\xE1rio por meios alheios ao controle razo\xE1vel do Prestador.

CL\xC1USULA 5\xAA \u2014 DA IDADE M\xCDNIMA E DE MENORES DE IDADE

O cadastro como titular de conta (Administrador ou membro com acesso pr\xF3prio de login) \xE9 restrito a maiores de 18 (dezoito) anos ou emancipados nos termos da lei civil brasileira. Perfis eventualmente destinados \xE0 visualiza\xE7\xE3o por menores de idade dentro do Grupo Familiar, quando essa funcionalidade existir, somente poder\xE3o ser criados e geridos por um Administrador da Fam\xEDlia maior de idade, respons\xE1vel legal pelo uso feito por esse perfil, na forma do art. 14 da LGPD.

Caso o Prestador identifique cadastro de titular de conta com idade inferior \xE0 m\xEDnima permitida, poder\xE1 suspender ou encerrar a conta e excluir os dados coletados, sem preju\xEDzo de comunica\xE7\xE3o aos respons\xE1veis legais quando identific\xE1veis.

CL\xC1USULA 6\xAA \u2014 DA ESTRUTURA FAMILIAR E DOS PERFIS DE ACESSO

O Servi\xE7o permite a cria\xE7\xE3o de Grupos Familiares, nos quais m\xFAltiplos Usu\xE1rios podem compartilhar visibilidade sobre contas, transa\xE7\xF5es, metas e or\xE7amentos, de acordo com o n\xEDvel de permiss\xE3o atribu\xEDdo a cada perfil (ex.: Respons\xE1vel, Primog\xEAnito, Dependente, ou outra nomenclatura vigente na Plataforma).

Ao ingressar em um Grupo Familiar, o Usu\xE1rio reconhece e consente que determinados Dados Pessoais e financeiros poder\xE3o ser visualizados por outros membros do mesmo grupo, na medida das permiss\xF5es configuradas pelo Administrador da Fam\xEDlia. \xC9 de responsabilidade do Administrador da Fam\xEDlia configurar adequadamente essas permiss\xF5es e do pr\xF3prio Usu\xE1rio avaliar se deseja compartilhar suas informa\xE7\xF5es naquele grupo.

O Prestador n\xE3o \xE9 respons\xE1vel por conflitos entre membros de um mesmo Grupo Familiar quanto ao uso, \xE0 interpreta\xE7\xE3o ou \xE0s consequ\xEAncias do compartilhamento de dados financeiros entre si, cabendo aos pr\xF3prios integrantes do grupo definir essas regras internamente.

CL\xC1USULA 7\xAA \u2014 DO TRATAMENTO DE DADOS PESSOAIS

O tratamento de Dados Pessoais realizado por meio do Servi\xE7o \xE9 regido pela Pol\xEDtica de Privacidade, parte integrante e insepar\xE1vel destes Termos, elaborada em conformidade com a Lei Geral de Prote\xE7\xE3o de Dados Pessoais (LGPD, Lei n\xBA 13.709/2018) e com o Marco Civil da Internet (Lei n\xBA 12.965/2014).

Ao aceitar estes Termos, o Usu\xE1rio declara ter tamb\xE9m lido e aceitado a Pol\xEDtica de Privacidade vigente, dispon\xEDvel na pr\xF3pria Plataforma, na qual constam, entre outras informa\xE7\xF5es: as finalidades e bases legais do tratamento, o per\xEDodo de reten\xE7\xE3o dos dados, as medidas de seguran\xE7a adotadas, os terceiros eventualmente envolvidos no tratamento (ex.: provedores de hospedagem) e os canais para exerc\xEDcio dos direitos previstos no art. 18 da LGPD (acesso, corre\xE7\xE3o, exclus\xE3o, portabilidade, entre outros).

CL\xC1USULA 8\xAA \u2014 DAS REGRAS DE USO E CONDUTAS VEDADAS

Ao utilizar o Servi\xE7o, o Usu\xE1rio compromete-se a n\xE3o:

utilizar a Plataforma para qualquer finalidade il\xEDcita, fraudulenta ou que viole direitos de terceiros;

tentar acessar, sem autoriza\xE7\xE3o, dados, contas ou sistemas de outros Usu\xE1rios ou do Prestador, inclusive por meio de explora\xE7\xE3o de vulnerabilidades, engenharia reversa, ataques de for\xE7a bruta ou automatizados;

interferir na seguran\xE7a, na integridade ou no funcionamento normal dos servidores, redes ou sistemas que suportam o Servi\xE7o;

reproduzir, distribuir, sublicenciar ou comercializar o Servi\xE7o, ou qualquer parte de seu c\xF3digo-fonte, layout ou base de dados, sem autoriza\xE7\xE3o expressa e por escrito do Prestador;

utilizar rob\xF4s, scrapers ou outras ferramentas automatizadas para extrair dados da Plataforma fora das interfaces oficialmente disponibilizadas para esse fim.

A viola\xE7\xE3o de qualquer das condutas acima poder\xE1 acarretar a suspens\xE3o ou o encerramento imediato da conta do Usu\xE1rio, sem preju\xEDzo das medidas c\xEDveis e criminais cab\xEDveis.

CL\xC1USULA 9\xAA \u2014 DA PROPRIEDADE INTELECTUAL

O nome "Finan\xE7asFam\xEDlia", sua identidade visual, c\xF3digo-fonte, layout, banco de dados e demais elementos que comp\xF5em a Plataforma s\xE3o de titularidade do Prestador ou de seus licenciantes, protegidos pela legisla\xE7\xE3o de direitos autorais e propriedade industrial aplic\xE1vel (Lei n\xBA 9.610/1998 e Lei n\xBA 9.279/1996), sendo vedada sua reprodu\xE7\xE3o, c\xF3pia ou uso n\xE3o autorizado.

O Conte\xFAdo do Usu\xE1rio (transa\xE7\xF5es, categorias e demais dados inseridos) permanece de titularidade do pr\xF3prio Usu\xE1rio, sendo licenciado ao Prestador apenas na medida necess\xE1ria para a presta\xE7\xE3o do Servi\xE7o (armazenamento, processamento e exibi\xE7\xE3o das informa\xE7\xF5es ao pr\xF3prio Usu\xE1rio e aos membros autorizados de seu Grupo Familiar).

CL\xC1USULA 10\xAA \u2014 DA FASE DE TESTES / VERS\xC3O BETA

O Usu\xE1rio est\xE1 ciente de que a Plataforma pode ser disponibilizada, total ou parcialmente, em fase de testes, homologa\xE7\xE3o ou vers\xE3o beta, podendo apresentar instabilidades, indisponibilidades tempor\xE1rias, altera\xE7\xF5es frequentes de funcionalidades ou, em casos excepcionais, perda de dados decorrente de ajustes t\xE9cnicos. Recomenda-se ao Usu\xE1rio n\xE3o utilizar a Plataforma, durante essa fase, como \xFAnico meio de registro de informa\xE7\xF5es financeiras cr\xEDticas, mantendo controles alternativos pr\xF3prios enquanto o Servi\xE7o n\xE3o atingir est\xE1gio de disponibiliza\xE7\xE3o est\xE1vel.

O Prestador envidar\xE1 esfor\xE7os razo\xE1veis para comunicar ao Usu\xE1rio, por aviso na pr\xF3pria Plataforma, quando o Servi\xE7o estiver em fase de testes.

CL\xC1USULA 11\xAA \u2014 DA NATUREZA DO SERVI\xC7O E ISEN\xC7\xC3O DE RESPONSABILIDADE

O Finan\xE7asFam\xEDlia \xE9 uma ferramenta de organiza\xE7\xE3o e visualiza\xE7\xE3o de informa\xE7\xF5es financeiras inseridas pelo pr\xF3prio Usu\xE1rio. O Prestador n\xE3o presta consultoria financeira, cont\xE1bil, tribut\xE1ria ou de investimentos personalizada, e os relat\xF3rios, gr\xE1ficos e proje\xE7\xF5es gerados pela Plataforma t\xEAm car\xE1ter meramente informativo, com base exclusivamente nos dados fornecidos pelo Usu\xE1rio.

O Usu\xE1rio \xE9 o \xFAnico respons\xE1vel pela exatid\xE3o dos dados que insere na Plataforma e por qualquer decis\xE3o financeira, pessoal ou familiar, tomada com base nas informa\xE7\xF5es e relat\xF3rios do Servi\xE7o. O Prestador n\xE3o se responsabiliza por erros, preju\xEDzos ou perdas decorrentes de dados inseridos incorretamente pelo Usu\xE1rio, nem por decis\xF5es financeiras tomadas a partir das informa\xE7\xF5es do Servi\xE7o.

CL\xC1USULA 12\xAA \u2014 DA DISPONIBILIDADE DO SERVI\xC7O

O Prestador envidar\xE1 esfor\xE7os razo\xE1veis para manter o Servi\xE7o dispon\xEDvel de forma cont\xEDnua, por\xE9m n\xE3o garante disponibilidade ininterrupta, podendo ocorrer interrup\xE7\xF5es programadas para manuten\xE7\xE3o, atualiza\xE7\xF5es, ou decorrentes de motivos de for\xE7a maior, caso fortuito, falhas de terceiros (provedores de hospedagem, conectividade, energia el\xE9trica) ou fatores alheios \xE0 sua vontade.

O Prestador recomenda que o Usu\xE1rio realize, quando disponibilizada essa funcionalidade, exporta\xE7\xF5es peri\xF3dicas de seus pr\xF3prios dados como medida adicional de precau\xE7\xE3o.

CL\xC1USULA 13\xAA \u2014 DA LIMITA\xC7\xC3O DE RESPONSABILIDADE

Na m\xE1xima extens\xE3o permitida pela legisla\xE7\xE3o aplic\xE1vel, o Prestador n\xE3o ser\xE1 respons\xE1vel por danos indiretos, lucros cessantes, perda de dados ou de oportunidade de neg\xF3cio decorrentes do uso ou da impossibilidade de uso do Servi\xE7o, ressalvados os casos de dolo ou culpa grave comprovados, bem como as hip\xF3teses de responsabilidade que n\xE3o possam ser limitadas ou exclu\xEDdas por for\xE7a de lei, notadamente as decorrentes do C\xF3digo de Defesa do Consumidor (Lei n\xBA 8.078/1990), quando aplic\xE1vel \xE0 rela\xE7\xE3o entre as partes.

Nada nesta cl\xE1usula exclui a responsabilidade do Prestador por viola\xE7\xE3o de dados pessoais decorrente de falha em cumprir as obriga\xE7\xF5es de seguran\xE7a previstas na LGPD e detalhadas na Pol\xEDtica de Privacidade.

CL\xC1USULA 14\xAA \u2014 DE EVENTUAL COBRAN\xC7A E DIREITO DE ARREPENDIMENTO

Na data de vig\xEAncia destes Termos, o Servi\xE7o \xE9 disponibilizado gratuitamente. Caso o Prestador venha a instituir planos pagos, os valores, formas de pagamento e condi\xE7\xF5es espec\xEDficas ser\xE3o informados previamente ao Usu\xE1rio, em termos aditivos ou tela pr\xF3pria de contrata\xE7\xE3o, sujeitos a aceite espec\xEDfico antes de qualquer cobran\xE7a.

Caso o Servi\xE7o seja contratado de forma remota (fora de estabelecimento f\xEDsico), aplica-se o direito de arrependimento previsto no art. 49 do C\xF3digo de Defesa do Consumidor, podendo o Usu\xE1rio desistir da contrata\xE7\xE3o no prazo de 7 (sete) dias corridos a contar da assinatura ou do recebimento do servi\xE7o, com devolu\xE7\xE3o integral dos valores eventualmente pagos, devidamente atualizados.

CL\xC1USULA 15\xAA \u2014 DA SUSPENS\xC3O E DO ENCERRAMENTO DA CONTA

O Usu\xE1rio pode encerrar sua conta a qualquer momento, por meio da funcionalidade dispon\xEDvel em suas configura\xE7\xF5es de perfil, observado o disposto na Pol\xEDtica de Privacidade quanto ao tratamento dos dados ap\xF3s o encerramento.

O Prestador poder\xE1 suspender ou encerrar, unilateralmente e a qualquer tempo, a conta de Usu\xE1rio que viole estes Termos, mediante comunica\xE7\xE3o pr\xE9via ao Usu\xE1rio sempre que poss\xEDvel, ressalvadas as hip\xF3teses em que a comunica\xE7\xE3o pr\xE9via comprometa a seguran\xE7a da Plataforma ou de terceiros.

CL\xC1USULA 16\xAA \u2014 DAS ALTERA\xC7\xD5ES DESTES TERMOS

O Prestador poder\xE1 alterar estes Termos a qualquer tempo, para refletir mudan\xE7as no Servi\xE7o, na legisla\xE7\xE3o aplic\xE1vel ou em suas pr\xE1ticas de neg\xF3cio. Altera\xE7\xF5es substanciais ser\xE3o comunicadas ao Usu\xE1rio com anteced\xEAncia razo\xE1vel, por aviso na Plataforma e/ou por e-mail cadastrado, sendo o novo aceite exigido para uso continuado do Servi\xE7o sempre que a altera\xE7\xE3o impactar direitos essenciais do Usu\xE1rio. A vers\xE3o vigente estar\xE1 sempre dispon\xEDvel na Plataforma, com indica\xE7\xE3o de n\xFAmero de vers\xE3o e data.

CL\xC1USULA 17\xAA \u2014 DO CANAL DE ATENDIMENTO E DO ENCARREGADO (DPO)

D\xFAvidas, solicita\xE7\xF5es ou reclama\xE7\xF5es relacionadas a estes Termos, ao Servi\xE7o ou ao tratamento de Dados Pessoais podem ser dirigidas ao seguinte canal de atendimento: contato@financasfamilia.com.br.

Em conformidade com o art. 41 da LGPD, o Prestador indica como Encarregado pelo Tratamento de Dados Pessoais (DPO): William Robertson Bica Naiff, contato: dpo@financasfamilia.com.br.

CL\xC1USULA 18\xAA \u2014 DA LEGISLA\xC7\xC3O APLIC\xC1VEL E DO FORO

Estes Termos s\xE3o regidos pelas leis da Rep\xFAblica Federativa do Brasil. Fica eleito o foro da Comarca de Eldorado do Sul/RS para dirimir quaisquer controv\xE9rsias oriundas destes Termos, com ren\xFAncia a qualquer outro, por mais privilegiado que seja, ressalvada a compet\xEAncia do foro do domic\xEDlio do consumidor quando a rela\xE7\xE3o for de consumo, nos termos da legisla\xE7\xE3o aplic\xE1vel.

CL\xC1USULA 19\xAA \u2014 DISPOSI\xC7\xD5ES GERAIS

Caso qualquer disposi\xE7\xE3o destes Termos seja considerada nula ou ineficaz por autoridade competente, as demais disposi\xE7\xF5es permanecer\xE3o em pleno vigor e efeito.

A toler\xE2ncia de qualquer das partes quanto ao descumprimento de qualquer obriga\xE7\xE3o prevista nestes Termos n\xE3o implicar\xE1 nova\xE7\xE3o ou ren\xFAncia de direito, podendo a parte tolerante exigir o cumprimento da obriga\xE7\xE3o a qualquer tempo.

Estes Termos, juntamente com a Pol\xEDtica de Privacidade, constituem o acordo integral entre as partes quanto ao objeto aqui tratado, substituindo quaisquer entendimentos anteriores, escritos ou verbais.
`,PRIVACY_POLICY_TEXT=`POL\xCDTICA DE PRIVACIDADE \u2014 LGPD

1. Tratamento de Dados Pessoais
Coletamos os seus dados cadastrais (Nome, CPF, Data de Nascimento, E-mail, Telefone) com a finalidade exclusiva de realizar a sua identifica\xE7\xE3o, garantir a seguran\xE7a do acesso e viabilizar a recupera\xE7\xE3o de senha. Coletamos tamb\xE9m os lan\xE7amentos financeiros inseridos voluntariamente por voc\xEA para compor os relat\xF3rios de gastos da sua fam\xEDlia.

2. Base Legal para o Tratamento
Em conformidade com a Lei Geral de Prote\xE7\xE3o de Dados (LGPD - Lei n\xBA 13.709/2018), tratamos seus dados pessoais com base em duas hip\xF3teses:
- Consentimento (Art. 7\xBA, I): manifestado ao aceitar a caixinha de sele\xE7\xE3o no momento do cadastro.
- Execu\xE7\xE3o de Contrato (Art. 7\xBA, V): necess\xE1rio para a presta\xE7\xE3o das funcionalidades de controle financeiro contratadas por voc\xEA.

3. Seguran\xE7a e Armazenamento
Os dados s\xE3o armazenados de forma estruturada e segura em nossa base de dados, com aplica\xE7\xE3o de t\xE9cnicas modernas de prote\xE7\xE3o e criptografia de senhas (bcrypt).

4. N\xE3o Compartilhamento
Seus dados financeiros e cadastrais pertencem exclusivamente a voc\xEA e ao seu grupo familiar. O Finan\xE7asFam\xEDlia n\xE3o vende, aluga nem compartilha qualquer dado pessoal ou financeiro com terceiros para fins comerciais.

5. Direitos dos Titulares de Dados (Art. 18)
Voc\xEA possui pleno controle sobre seus dados e pode exercer os seguintes direitos diretamente no painel do app:
- Direito de Acesso e Retifica\xE7\xE3o: visualizar e atualizar seus dados no menu de configura\xE7\xF5es do perfil.
- Direito de Exclus\xE3o ("Direito ao Esquecimento"): apagar definitivamente todos os seus dados cadastrais e registros de transa\xE7\xF5es por meio do bot\xE3o "Excluir Minha Conta" em Configura\xE7\xF5es.`;function initLgpdModals(){const e=document.getElementById("lgpd-modal-overlay"),t=i(()=>{e.style.display="none"},"hideModal");document.getElementById("lgpd-modal-close").onclick=t,document.getElementById("lgpd-modal-btn-ok").onclick=t;const a=i((n,o,s)=>{document.getElementById(n).onclick=r=>{r.preventDefault(),document.getElementById("lgpd-modal-title").textContent=o,document.getElementById("lgpd-modal-content").textContent=s,e.style.display="flex"}},"bindLink");a("link-login-terms","Termos de Uso",TERMS_OF_USE_TEXT),a("link-login-privacy","Pol\xEDtica de Privacidade (LGPD)",PRIVACY_POLICY_TEXT),a("link-terms-use","Termos de Uso",TERMS_OF_USE_TEXT),a("link-privacy-policy","Pol\xEDtica de Privacidade (LGPD)",PRIVACY_POLICY_TEXT)}i(initLgpdModals,"initLgpdModals"),initLgpdModals(),document.addEventListener("keydown",e=>{if(!State.user)return;const t=e.target&&e.target.tagName?e.target.tagName.toLowerCase():"";t==="input"||t==="textarea"||t==="select"||(e.altKey&&(e.key==="d"||e.key==="D")?(e.preventDefault(),openAvulsoModal("expense")):e.altKey&&(e.key==="r"||e.key==="R")&&(e.preventDefault(),openAvulsoModal("income")))});function setAppTheme(e){["dark-emerald","light","high-contrast-dark","high-contrast-light"].includes(e)||(e="dark-emerald"),document.documentElement.setAttribute("data-theme",e),localStorage.setItem("financas_theme",e);const a=document.getElementById("app-theme-toggle");a.innerHTML=e==="light"?"\u{1F319}":"\u2600\uFE0F",a.title=e==="light"?"Mudar para Modo Escuro":"Mudar para Modo Claro"}i(setAppTheme,"setAppTheme");function initThemeSwitcher(){setAppTheme(localStorage.getItem("financas_theme")),document.getElementById("app-theme-toggle").addEventListener("click",e=>{e.stopPropagation(),setAppTheme(document.documentElement.getAttribute("data-theme")==="light"?"dark-emerald":"light")})}i(initThemeSwitcher,"initThemeSwitcher");function initSettingsTriggers(){document.querySelectorAll('[data-page="settings"], #nav-settings').forEach(e=>{e.addEventListener("click",t=>{t.preventDefault(),openSettingsModal("profile")})})}i(initSettingsTriggers,"initSettingsTriggers"),document.addEventListener("DOMContentLoaded",()=>{initThemeSwitcher(),initSettingsTriggers(),CloudSyncService.init()}),Object.assign(window,{State,fmt,escapeHtml,H,getNationalHolidays,isBusinessDay,getNextBusinessDay,isWeekendOrHoliday,calculateProjectedInterest,getCardInvoiceRef,BANKS,ACCOUNT_TYPES,BENEFIT_TYPES,COLORS,ICONS_EXPENSE,ICONS_INCOME,AVATARS,MONTHS,renderAvatarHtml,toast,Modal,navigate,renderPage,refreshActiveView,goToTransaction,buildPeriodSelector,optionsHtml,colorSwatchesHtml,bindPicker,canEditOwned,canEditEntry,hasPixCode,bankLogo,renderEmvChipSvg,renderNfcWaveSvg,renderCardNetworkBrand,renderOfficialInstitutionLogo,getPhysicalCardSkin,chartOptions,setupCategoryInteractiveChart,playScanBeep,vibrateDevice,attachRealtimeDuplicateChecker,FinancialCoach,openSmartQuickEntry,togglePrivacyMode,renderDashboard,renderCaculaDashboard,renderMobileAppDashboard,MobileShell,MobileQuickEntry,openAvulsoModal,openPaymentModal,openPaymentDateModal,openPixPaymentModal,initLoginScreen,openRegisterModal,openEditUserModal,applyNavigationPermissions,startApp,openLanConnectModal,CloudSyncService,setAppTheme,TERMS_OF_USE_TEXT,PRIVACY_POLICY_TEXT});
