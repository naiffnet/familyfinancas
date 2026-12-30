var V=Object.defineProperty;var r=(e,t)=>V(e,"name",{value:t,configurable:!0});(()=>{var e=Object.getOwnPropertyNames,t=r((o,n)=>r(function(){try{return n||(0,o[e(o)[0]])((n={exports:{}}).exports,n),n.exports}catch(d){throw n=0,d}},"__require"),"__commonJS"),a=t({"src/shared/rpc-manifest.js"(o,n){var i={server:{getInfo:{channel:"server:getInfo",argMode:"none"},getMetrics:{channel:"server:getMetrics",argMode:"none"},setLanEnabled:{channel:"server:setLanEnabled"}},auth:{login:{channel:"auth:login"},logout:{channel:"auth:logout",argMode:"none"},revokeOtherSessions:{channel:"auth:revokeOtherSessions",argMode:"none"},register:{channel:"auth:register"},acceptTerms:{channel:"auth:acceptTerms",argMode:"none"},getUsers:{channel:"auth:getUsers"},updateUser:{channel:"auth:updateUser"},deleteUser:{channel:"auth:deleteUser"},deleteSelf:{channel:"auth:deleteSelf"},updatePositions:{channel:"auth:updatePositions",argMode:"positionsObj"},getRecoveryQuestion:{channel:"auth:getRecoveryQuestion"},resetPasswordWithAnswer:{channel:"auth:resetPasswordWithAnswer"},exportMyData:{channel:"auth:exportMyData"}},settings:{get:{channel:"settings:get"},set:{channel:"settings:set",argMode:"settingsSet"}},accounts:{getAll:{channel:"accounts:getAll"},getAnalytics:{channel:"accounts:getAnalytics"},getTransactions:{channel:"accounts:getTransactions"},create:{channel:"accounts:create"},update:{channel:"accounts:update"},delete:{channel:"accounts:delete"},transfer:{channel:"accounts:transfer"},reconcileOfx:{channel:"accounts:reconcileOfx"},executeReconciliation:{channel:"accounts:executeReconciliation"}},categories:{getAll:{channel:"categories:getAll"},create:{channel:"categories:create"},update:{channel:"categories:update"},delete:{channel:"categories:delete"}},recurring:{getAll:{channel:"recurring:getAll",argMode:"recurringGetAll"},create:{channel:"recurring:create"},update:{channel:"recurring:update"},delete:{channel:"recurring:delete",argMode:"recurringDelete"},togglePriority:{channel:"recurring:togglePriority"},getMonthly:{channel:"recurring:getMonthly"},postponeInstallment:{channel:"recurring:postponeInstallment"},updatePositions:{channel:"recurring:updatePositions",argMode:"userPositions"},getSubscriptionRadar:{channel:"recurring:getSubscriptionRadar"}},transactions:{getAll:{channel:"transactions:getAll"},create:{channel:"transactions:create"},update:{channel:"transactions:update"},delete:{channel:"transactions:delete"},togglePaid:{channel:"transactions:togglePaid"},togglePaidWithDate:{channel:"transactions:togglePaidWithDate"},updatePositions:{channel:"transactions:updatePositions",argMode:"userPositions"},refund:{channel:"transactions:refund"}},invoices:{getMonthly:{channel:"invoices:getMonthly"},pay:{channel:"invoices:pay"},payPartial:{channel:"cards:payInvoicePartial"},anticipate:{channel:"cards:advanceInstallments"},getAdvanceable:{channel:"cards:getAdvanceableInstallments"},advance:{channel:"cards:advanceInstallments"},renegotiate:{channel:"invoices:renegotiate"},reopen:{channel:"invoices:reopen"},recalculate:{channel:"invoices:recalculate"}},budgets:{getAll:{channel:"budgets:getAll"},set:{channel:"budgets:set"}},goals:{getAll:{channel:"goals:getAll"},create:{channel:"goals:create"},update:{channel:"goals:update"},delete:{channel:"goals:delete"},addDeposit:{channel:"goals:addDeposit"},getSimulations:{channel:"goals:getSimulations"}},loans:{getAll:{channel:"loans:getAll"},create:{channel:"loans:create"},settle:{channel:"loans:settle"},delete:{channel:"loans:delete"}},eventBudgets:{getAll:{channel:"eventBudgets:getAll"},create:{channel:"eventBudgets:create"},addEntry:{channel:"eventBudgets:addEntry"},delete:{channel:"eventBudgets:delete"}},house:{getMine:{channel:"house:getMine"},getFamily:{channel:"house:getFamily"},getOpenBills:{channel:"house:getOpenBills"},create:{channel:"house:create"},cancel:{channel:"house:cancel"},review:{channel:"house:review"},createOuting:{channel:"house:createOuting"},deleteOuting:{channel:"house:deleteOuting"}},dashboard:{getSummary:{channel:"dashboard:getSummary"},getGeneralSummary:{channel:"dashboard:getGeneralSummary"},getMonthlyChart:{channel:"dashboard:getMonthlyChart"},getCategoryChart:{channel:"dashboard:getCategoryChart"}},reports:{getCashflow:{channel:"reports:getCashflow"},getPatrimony:{channel:"reports:getPatrimony"},getInterestAudit:{channel:"reports:getInterestAudit"},getPredictiveCashflow:{channel:"reports:getPredictiveCashflow"},getBudget503020:{channel:"reports:getBudget503020"},getPatrimonyAllocation:{channel:"reports:getPatrimonyAllocation"},getFamilyFairShare:{channel:"reports:getFamilyFairShare"},getPersonalDRE:{channel:"reports:getPersonalDRE"},simulateStressScenarios:{channel:"reports:simulateStressScenarios"}},backup:{export:{channel:"backup:export",argMode:"none"},restore:{channel:"backup:restore"},testIntegrity:{channel:"backup:testIntegrity"},exportExcel:{channel:"backup:exportExcel"},exportJson:{channel:"backup:exportJson"},exportCsv:{channel:"backup:exportCsv"}},permissions:{get:{channel:"permissions:get"},update:{channel:"permissions:update"}},families:{getAll:{channel:"families:getAll",argMode:"none"},create:{channel:"families:create"},update:{channel:"families:update"},delete:{channel:"families:delete"},checkName:{channel:"families:checkName"}},logs:{get:{channel:"server:getLogs",argMode:"none"},getByFamily:{channel:"logs:getByFamily"}},audit:{getLogs:{channel:"audit:getLogs"}},importer:{parseOfx:{channel:"importer:parseOfx",argMode:"ofxString"},parseCsv:{channel:"importer:parseCsv",argMode:"csvString"},importBatch:{channel:"importer:importBatch"}},sync:{getStatus:{channel:"sync:getStatus"},pushPull:{channel:"sync:pushPull"},findDuplicates:{channel:"sync:findDuplicates"},checkCandidate:{channel:"sync:checkCandidate"},mergeTransactions:{channel:"sync:mergeTransactions"},mergeBatch:{channel:"sync:mergeBatch"},dismissDuplicate:{channel:"sync:dismissDuplicate"},getHistory:{channel:"sync:getHistory"}}};function d(u,p){const{channel:f,argMode:v="passthrough"}=p;switch(v){case"none":return()=>u(f);case"positionsObj":return y=>u(f,{positions:y});case"userPositions":return(y,g)=>u(f,{userId:y,positions:g});case"settingsSet":return(y,g,h)=>u(f,{userId:y,key:g,value:h});case"recurringGetAll":return(y,g,h,m)=>typeof y=="object"&&y!==null?u(f,y):u(f,{userId:y,type:g,month:h,year:m});case"recurringDelete":return(y,g)=>u(f,{id:y,fromDate:g});case"ofxString":return y=>u(f,{ofxString:y});case"csvString":return y=>u(f,{csvString:y});default:return(...y)=>u(f,...y)}}r(d,"createMethodInvoker");function c(u){const p={};for(const[f,v]of Object.entries(i)){p[f]={};for(const[y,g]of Object.entries(v))p[f][y]=d(u,g)}return p}r(c,"buildClientApiFromManifest2");function l(){const u=new Set;for(const p of Object.values(i))for(const f of Object.values(p))u.add(f.channel);return[...u]}r(l,"listAllManifestChannels"),n.exports={CLIENT_RPC_MANIFEST:i,buildClientApiFromManifest:c,listAllManifestChannels:l}}}),{buildClientApiFromManifest:s}=a();if(!window.api){const o="ff_session_token";try{localStorage.removeItem(o)}catch{}let n=!1;const i=new Set(["auth:login","auth:register","auth:getRecoveryQuestion","auth:resetPasswordWithAnswer","auth:updateUser","auth:acceptTerms"]),d=r(async(u,...p)=>{try{return await c(u,...p)}catch(f){if(!i.has(u))throw f;return{success:!1,error:f instanceof TypeError?"Sem conex\xE3o com o servidor. Tente de novo.":f.message}}},"makeRpcCall"),c=r(async(u,...p)=>{const f=await fetch(`${window.location.origin}/api/rpc`,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({channel:u,args:p})});if(f.status===401){n&&(n=!1,window.location.reload());return}const v=await f.json();if(v.error)throw new Error(v.error);if(u==="auth:login"&&v.result&&v.result.success?n=!0:u==="auth:logout"&&(n=!1),v.result&&v.result.isWebDownload&&v.result.content){const y=Uint8Array.from(atob(v.result.content),m=>m.charCodeAt(0)),g=new Blob([y],{type:"application/octet-stream"}),h=document.createElement("a");return h.href=URL.createObjectURL(g),h.download=v.result.filename||"download",document.body.appendChild(h),h.click(),document.body.removeChild(h),{success:!0}}return v.result},"callServer"),l=s(d);window.api={isElectron:!1,window:{minimize:r(()=>{},"minimize"),maximize:r(()=>{},"maximize"),close:r(()=>{},"close")},...l,updater:{getInfo:r(async()=>({success:!1,isWeb:!0,version:"1.0.0"}),"getInfo"),check:r(async()=>({success:!1,isWeb:!0}),"check"),download:r(async()=>({success:!1,isWeb:!0}),"download"),install:r(async()=>({success:!1,isWeb:!0}),"install"),rollback:r(async()=>({success:!1,isWeb:!0}),"rollback"),onStatus:r(()=>()=>{},"onStatus"),onProgress:r(()=>()=>{},"onProgress")}}}})(),r((function(){try{const t=localStorage.getItem("financas_theme")||"dark-emerald";document.documentElement.setAttribute("data-theme",t)}catch{}try{"serviceWorker"in navigator&&(navigator.serviceWorker.getRegistrations().then(t=>{for(const a of t)a.unregister()}).catch(()=>{}),window.caches&&caches.keys().then(t=>{for(const a of t)caches.delete(a)}).catch(()=>{}))}catch{}}),"initBootGuards")();const ChunkLoader=(()=>{const e=new Set,t=new Map,a="6.0",s={recurring:"planning",accounts:"accounts",budget:"budget-goals",goals:"budget-goals",house:"house",reports:"reports",manual:"manual",settings:"settings",families:"admin-dedup"};function o(c){if(!c||e.has(c))return Promise.resolve(!0);if(t.has(c))return t.get(c);const l=new Promise((u,p)=>{const f=document.createElement("script");f.src=`chunks/${c}.chunk.js?v=${a}`,f.async=!0,f.onload=()=>{e.add(c),t.delete(c),u(!0)},f.onerror=()=>{t.delete(c),p(new Error(`Falha ao carregar o m\xF3dulo sob demanda: ${c}`))},document.head.appendChild(f)});return t.set(c,l),l}r(o,"load");function n(c){const l=s[c];return l?o(l):Promise.resolve(!0)}r(n,"ensurePageChunk");function i(c,l){e.add(c),Object.assign(window,l)}r(i,"registerChunkExports");function d(c){return e.has(c)}return r(d,"isLoaded"),{load:o,ensurePageChunk:n,registerChunkExports:i,isLoaded:d,PAGE_TO_CHUNK:s}})();window.ChunkLoader=ChunkLoader;const State={user:null,currentPage:"dashboard",currentMonth:new Date().getMonth()+1,currentYear:new Date().getFullYear(),settings:{alert_days_before:3},charts:{},activeDashTab:"mensal",budgetUserId:null,currentSort:"manual",highlightCardId:null,highlightCardColor:null,highlightCardName:null,highlightInvoiceId:null,dashboardCardMemberFilter:"all"},fmt={currency:r(e=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(e??0),"currency"),date:r(e=>{if(!e)return"";const t=e.includes(" ")?e.split(" ")[0]:e.includes("T")?e.split("T")[0]:e,a=t.split("-");if(a.length===3)return`${a[2]}/${a[1]}/${a[0]}`;const s=new Date(t+"T12:00:00");return isNaN(s.getTime())?e:s.toLocaleDateString("pt-BR")},"date"),monthYear:r((e,t)=>new Date(t,e-1,1).toLocaleDateString("pt-BR",{month:"long",year:"numeric"}),"monthYear"),monthName:r(e=>MONTHS[(parseInt(e,10)||1)-1],"monthName"),dateDb:r(e=>{const t=e instanceof Date?e:new Date(e||Date.now());return`${fmt.monthDb(t.getFullYear(),t.getMonth()+1)}-${String(t.getDate()).padStart(2,"0")}`},"dateDb"),monthDb:r((e,t)=>`${e}-${String(t).padStart(2,"0")}`,"monthDb"),todayUtc:r(()=>fmt.dateDb(new Date),"todayUtc"),time:r(e=>{if(!e)return"";const t=e.includes(" ")?e.replace(" ","T"):e,a=new Date(t);return isNaN(a.getTime())?e:a.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})},"time")};function escapeHtml(e){if(e==null)return"";const t=String(e),a={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return t.replace(/[&<>"']/g,s=>a[s])}r(escapeHtml,"escapeHtml");const H=escapeHtml;function getCardInvoiceRef(e,t,a){const[s,o,n]=String(e||"").split(/[ T]/)[0].split("-").map(Number);if(!s||!o||!n)return null;const i=parseInt(a,10)||10;let d=parseInt(t,10);(isNaN(d)||d<=0)&&(d=i-10,d<=0&&(d+=30));const c=r((g,h)=>new Date(g,h,0).getDate(),"lastDay");let l=o,u=s;n>Math.min(d,c(s,o))&&(l++,l>12&&(l=1,u++));const p=i<=d,f=p?l%12+1:l,v=p&&l===12?u+1:u,y=r(g=>String(g).padStart(2,"0"),"pad");return{month:l,year:u,dueDate:`${v}-${y(f)}-${y(Math.min(i,c(v,f)))}`}}r(getCardInvoiceRef,"getCardInvoiceRef");const BANKS={nubank:{name:"Nubank",color:"#820ad1",bg:"#f3e8ff",emoji:"\u{1F49C}",abbr:"Nu"},banrisul:{name:"Banrisul",color:"#005CA9",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"Banri"},carrefour:{name:"Carrefour",color:"#00569C",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"Carr"},itau:{name:"Ita\xFA",color:"#EC7000",bg:"#fff3e8",emoji:"\u{1F7E0}",abbr:"Ita\xFA"},bradesco:{name:"Bradesco",color:"#CC092F",bg:"#fee2e2",emoji:"\u{1F534}",abbr:"Brad"},santander:{name:"Santander",color:"#EC0000",bg:"#fee2e2",emoji:"\u{1F534}",abbr:"San"},bb:{name:"Banco do Brasil",color:"#FFD700",bg:"#fefce8",emoji:"\u{1F7E1}",abbr:"BB"},caixa:{name:"Caixa Econ\xF4mica Federal",color:"#005CA9",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"Caixa"},sicoob:{name:"Sicoob",color:"#003641",bg:"#e0f2fe",emoji:"\u{1F7E2}",abbr:"Sicoob"},safra:{name:"Banco Safra",color:"#001E62",bg:"#f1f5f9",emoji:"\u{1F535}",abbr:"Safra"},btgpactual:{name:"BTG Pactual",color:"#0A2540",bg:"#e2e8f0",emoji:"\u{1F535}",abbr:"BTG"},bmg:{name:"Banco BMG",color:"#FF5A00",bg:"#fff3e8",emoji:"\u{1F7E0}",abbr:"BMG"},pagbank:{name:"PagBank",color:"#00B159",bg:"#f0fdf4",emoji:"\u{1F7E2}",abbr:"Pag"},mercadopago:{name:"Mercado Pago",color:"#009EE3",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"MP"},inter:{name:"Inter",color:"#FF6900",bg:"#fff3e8",emoji:"\u{1F7E0}",abbr:"Int"},c6:{name:"C6 Bank",color:"#242424",bg:"#f1f5f9",emoji:"\u26AB",abbr:"C6"},sicredi:{name:"Sicredi",color:"#009A44",bg:"#f0fdf4",emoji:"\u{1F7E2}",abbr:"Sic"},xp:{name:"XP",color:"#000000",bg:"#f1f5f9",emoji:"\u26AB",abbr:"XP"},visa:{name:"Visa",color:"#1A1F71",bg:"#eff6ff",emoji:"\u{1F4B3}",abbr:"Visa"},mastercard:{name:"Mastercard",color:"#FF5F00",bg:"#fff3e8",emoji:"\u{1F4B3}",abbr:"Mast"},elo:{name:"Elo",color:"#231F20",bg:"#f1f5f9",emoji:"\u{1F4B3}",abbr:"Elo"},ticket:{name:"Ticket Benef\xEDcios",color:"#EC1C24",bg:"#fee2e2",emoji:"\u{1F39F}\uFE0F",abbr:"Tick"},vr:{name:"VR Benef\xEDcios",color:"#009A44",bg:"#f0fdf4",emoji:"\u{1F39F}\uFE0F",abbr:"VR"},sodexo:{name:"Sodexo / Pluxee",color:"#0F2C59",bg:"#eff6ff",emoji:"\u{1F39F}\uFE0F",abbr:"Pluxee"},alelo:{name:"Alelo Benef\xEDcios",color:"#007b5f",bg:"#ecfdf5",emoji:"\u{1F39F}\uFE0F",abbr:"Alelo"},flash:{name:"Flash Benef\xEDcios",color:"#ff2d55",bg:"#fff0f3",emoji:"\u26A1",abbr:"Flash"},caju:{name:"Caju Benef\xEDcios",color:"#e83d6a",bg:"#fdf2f4",emoji:"\u{1F95C}",abbr:"Caju"},banricard:{name:"Banricard",color:"#005CA9",bg:"#eff6ff",emoji:"\u{1F535}",abbr:"BanriCard"},swile:{name:"Swile Benef\xEDcios",color:"#ff4c61",bg:"#fff0f2",emoji:"\u{1F39F}\uFE0F",abbr:"Swile"},ben:{name:"Ben Visa Vale",color:"#003399",bg:"#eff6ff",emoji:"\u{1F39F}\uFE0F",abbr:"Ben"},dinheiro:{name:"Dinheiro (Carteira)",color:"#10b981",bg:"#ecfdf5",emoji:"\u{1F4B5}",abbr:"Din"},outro:{name:"Outro",color:"#64748b",bg:"#f1f5f9",emoji:"\u{1F3E6}",abbr:"?"}},ACCOUNT_TYPES={checking:"Conta de banco",savings:"Poupan\xE7a",wallet:"Carteira",credit:"Cart\xE3o de Cr\xE9dito",investment:"Investimento",voucher:"Vale (alimenta\xE7\xE3o, refei\xE7\xE3o\u2026)"},BENEFIT_TYPES={va:"\u{1F37D}\uFE0F Vale Alimenta\xE7\xE3o (VA)",vr:"\u{1F354} Vale Refei\xE7\xE3o (VR)",vt:"\u{1F68C} Vale Transporte (VT)",flex:"\u{1F31F} V\xE1rios usos",combustivel:"\u26FD Combust\xEDvel",saude:"\u{1F48A} Farm\xE1cia e sa\xFAde",educacao:"\u{1F4DA} Estudo e cultura",outro:"\u{1F39F}\uFE0F Outro vale"},COLORS=["#10b981","#3b82f6","#8b5cf6","#f59e0b","#ef4444","#06b6d4","#ec4899","#f97316","#a855f7","#14b8a6","#64748b","#84cc16"],ICONS_EXPENSE=["\u{1F3E0}","\u{1F37D}\uFE0F","\u{1F697}","\u2764\uFE0F","\u{1F4DA}","\u{1F3AE}","\u{1F454}","\u{1F4F1}","\u{1F4CB}","\u2708\uFE0F","\u{1F43E}","\u{1F484}","\u{1F527}","\u26A1","\u{1F4A7}","\u{1F3B5}","\u{1F381}","\u{1F6D2}","\u{1F3CB}\uFE0F","\u{1F415}"],ICONS_INCOME=["\u{1F4BC}","\u{1F4BB}","\u{1F4C8}","\u{1F4B0}","\u{1F3AF}","\u{1F3C6}","\u{1F4B5}","\u{1F91D}","\u{1F3D8}\uFE0F","\u{1F4CA}"],MONTHS=["Janeiro","Fevereiro","Mar\xE7o","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];function getNationalHolidays(e){const t=parseInt(e,10)||new Date().getFullYear(),a=new Set([`${t}-01-01`,`${t}-04-21`,`${t}-05-01`,`${t}-09-07`,`${t}-10-12`,`${t}-11-02`,`${t}-11-15`,`${t}-11-20`,`${t}-12-25`]),s=t%19,o=Math.floor(t/100),n=t%100,i=Math.floor(o/4),d=o%4,c=Math.floor((o+8)/25),l=Math.floor((o-c+1)/3),u=(19*s+o-i-l+15)%30,p=Math.floor(n/4),f=n%4,v=(32+2*d+2*p-u-f)%7,y=Math.floor((s+11*u+22*v)/451),g=Math.floor((u+v-7*y+114)/31),h=(u+v-7*y+114)%31+1,m=new Date(t,g-1,h);for(const $ of[-47,-2,60])a.add(fmt.dateDb(new Date(m.getTime()+$*864e5)));return a}r(getNationalHolidays,"getNationalHolidays");function isBusinessDay(e){if(!e)return!0;const t=e.split(" ")[0],a=t.split("-");if(a.length!==3)return!0;const s=new Date(t+"T12:00:00").getDay();return s===0||s===6?!1:!getNationalHolidays(a[0]).has(t)}r(isBusinessDay,"isBusinessDay");function getNextBusinessDay(e){if(!e)return e;let t=e.split(" ")[0],a=new Date(t+"T12:00:00");for(;!isBusinessDay(t);)a=new Date(a.getTime()+864e5),t=fmt.dateDb(a);return t}r(getNextBusinessDay,"getNextBusinessDay");function isWeekendOrHoliday(e){return!isBusinessDay(e)}r(isWeekendOrHoliday,"isWeekendOrHoliday");function calculateProjectedInterest(e,t,a,s={}){const o=parseFloat(e)||0;if(!o||!t||!a)return{projectedAmount:o,penaltyAmount:0,daysLate:0,dailyRatePct:0,fixedPenalty:0,isLate:!1};const n=t.split(" ")[0],i=a.split(" ")[0],d=getNextBusinessDay(n),c=n!==d,l=new Date(d+"T00:00:00"),u=new Date(i+"T00:00:00"),p=Math.round((u-l)/864e5);if(!(p>0))return{projectedAmount:o,penaltyAmount:0,daysLate:0,dailyRatePct:0,fixedPenalty:0,isLate:!1,daysEarly:Math.abs(p),isProrogated:c,effectiveDueDate:d};const f=parseFloat(s.interest_rate)||0,v=s.interest_type||"daily",y=o*(parseFloat(s.penalty_fixed_rate)||0)/100;let g=0;v==="daily"?g=f:v==="monthly"?g=f/30:v==="yearly"&&(g=f/365);const h=o*(g/100)*p,m=Math.round((y+h)*100)/100;return{projectedAmount:Math.round((o+m)*100)/100,penaltyAmount:m,daysLate:p,dailyRatePct:parseFloat(g.toFixed(4)),fixedPenalty:y,isLate:!0,isProrogated:c,effectiveDueDate:d}}r(calculateProjectedInterest,"calculateProjectedInterest");const TitleSuggester=(()=>{const e="ff_title_category_map_v1",t=[{re:/mercado|supermercado|zaffari|carrefour|assai|atacad|padaria|acougue|hortifruti|ifood|restaurante|lanchonete|pizza|burger|cafe/i,cat:"alimenta"},{re:/uber|99app|posto|gasolina|combust|estaciona|pedagio|sem parar|onibus|metro/i,cat:"transporte"},{re:/farmacia|panvel|drogasil|raia|pague menos|sao joao|medico|consulta|dentista|hospital|exame|clinica/i,cat:"saud"},{re:/energia|luz|agua|internet|vivo|claro|tim|aluguel|condominio|gas|enel|ceee|rge|copel|sabesp|corsan/i,cat:"moradia"},{re:/netflix|spotify|disney|prime|cinema|steam|playstation|xbox|ingresso|bar|show/i,cat:"lazer"},{re:/escola|faculdade|curso|livro|livraria|udemy|mensalidade escolar/i,cat:"educa"},{re:/salario|freela|pro-labore|dividend|rendimento|reembolso/i,cat:"sal"}];function a(d){return String(d||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim()}r(a,"normalize");function s(){try{const d=localStorage.getItem(e),c=d?JSON.parse(d):{};return c&&typeof c=="object"?c:{}}catch{return{}}}r(s,"loadMap");function o(d){try{const c=Object.keys(d);if(c.length>200){const l={};for(const u of c.slice(-200))l[u]=d[u];localStorage.setItem(e,JSON.stringify(l))}else localStorage.setItem(e,JSON.stringify(d))}catch{}}r(o,"saveMap");function n(d,c,l="expense"){const u=a(d),p=Number(c);if(!u||u.length<3||!(p>0))return;const f=s();f[`${l}:${u}`]=p,o(f)}r(n,"learn");function i(d,c=[],l="expense"){const u=a(d);if(!u||u.length<3||!Array.isArray(c)||c.length===0)return null;const p=c.filter(g=>g.type===l||g.type==="both"),f=new Set(p.map(g=>Number(g.id))),v=s(),y=v[`${l}:${u}`];if(y&&f.has(Number(y)))return Number(y);for(const[g,h]of Object.entries(v)){if(!g.startsWith(`${l}:`)||!f.has(Number(h)))continue;const m=g.slice(l.length+1);if(m.length>=4&&(u.includes(m)||m.includes(u)))return Number(h)}for(const g of t)if(g.re.test(u)){const h=p.find(m=>a(m.name).includes(g.cat));if(h)return Number(h.id)}return null}return r(i,"suggest"),{learn:n,suggest:i,normalize:a}})();function toast(e,t="success"){const a={success:"\u2705",error:"\u274C",warning:"\u26A0\uFE0F",info:"\u2139\uFE0F"},s=document.getElementById("toast-container");if(!s)return;const o=document.createElement("div");o.className=`toast toast-${t}`;const n=document.createElement("span");n.className="toast-icon",n.textContent=a[t]||"\u2139\uFE0F";const i=document.createElement("span");i.className="toast-message",i.textContent=e==null?"":String(e),o.append(n,i),s.appendChild(o),setTimeout(()=>{o.classList.add("removing"),setTimeout(()=>o.remove(),300)},3200)}r(toast,"toast");const Modal={open(e,t,a=!1,s=!1){document.getElementById("modal-title").textContent=e,document.getElementById("modal-body").innerHTML=t,document.getElementById("modal").className=`modal${a?" modal-lg":""}${s?" modal-no-scroll":""}`,document.getElementById("modal-overlay").classList.remove("hidden")},close(){document.getElementById("modal-overlay").classList.add("hidden"),document.getElementById("modal-body").innerHTML=""},confirm(e,{confirmLabel:t="Excluir",cancelLabel:a="Cancelar",danger:s=!0}={}){return new Promise(o=>{const n=document.createElement("div");n.className="modal-overlay",n.style.cssText="position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.55);";const i=document.createElement("div");i.className="modal",i.setAttribute("role","alertdialog"),i.setAttribute("aria-modal","true"),i.style.cssText="max-width:420px;width:calc(100% - 32px);padding:20px;";const d=document.createElement("p");d.style.cssText="margin:0 0 20px;font-size:14px;line-height:1.5;",d.textContent=e==null?"":String(e);const c=document.createElement("div");c.style.cssText="display:flex;justify-content:flex-end;gap:8px;";const l=document.createElement("button");l.type="button",l.className="btn btn-secondary",l.textContent=a;const u=document.createElement("button");u.type="button",u.className=s?"btn btn-danger":"btn btn-primary",u.textContent=t,c.append(l,u),i.append(d,c),n.appendChild(i);const p=r(v=>{document.removeEventListener("keydown",f,!0),n.remove(),o(v)},"finish"),f=r(v=>{v.key==="Escape"?(v.stopPropagation(),p(!1)):v.key==="Enter"&&(v.preventDefault(),p(!0))},"onKey");l.addEventListener("click",()=>p(!1)),u.addEventListener("click",()=>p(!0)),n.addEventListener("click",v=>{v.target===n&&p(!1)}),document.addEventListener("keydown",f,!0),document.body.appendChild(n),l.focus()})}};document.getElementById("modal-close").onclick=Modal.close,document.getElementById("modal-overlay").onclick=e=>{e.target.id==="modal-overlay"&&Modal.close()};async function navigate(e){if(e==="settings"){await window.openSettingsModal(MobileShell.isMobile?null:"profile");return}if(e==="families"&&(!State.user||State.user.profile_type!==1&&State.user.is_system_admin!==1))return toast("Esta tela \xE9 s\xF3 para o administrador do app.","warning"),navigate("dashboard");State.permissions&&State.permissions["allow_"+e]===0&&(e=["dashboard","recurring","accounts","budget","goals","reports"].find(s=>State.permissions["allow_"+s]!==0)||"dashboard"),document.querySelectorAll(".nav-item").forEach(a=>a.classList.remove("active")),document.querySelectorAll(".mobile-nav-tab").forEach(a=>a.classList.remove("active")),document.querySelectorAll(".page").forEach(a=>a.classList.remove("active")),document.querySelector(`.sidebar-nav [data-page="${e}"]`)?.classList.add("active"),document.querySelector(`.mobile-bottom-nav [data-page="${e}"]`)?.classList.add("active");const t=document.getElementById(`page-${e}`);if(t){t.classList.add("active");const a=ChunkLoader.PAGE_TO_CHUNK[e];a&&!ChunkLoader.isLoaded(a)&&!t.innerHTML.trim()&&(t.innerHTML='<div style="padding:48px 20px;text-align:center;color:var(--text-muted);font-size:13px;">Carregando\u2026</div>')}State.currentPage=e,await renderPage(e)}r(navigate,"navigate");async function renderPage(e){await ChunkLoader.ensurePageChunk(e);const t={dashboard:r(()=>window.renderDashboard?.(),"dashboard"),recurring:r(()=>window.renderRecurring?.(),"recurring"),accounts:r(()=>window.renderAccounts?.(),"accounts"),budget:r(()=>window.renderBudget?.(),"budget"),goals:r(()=>window.renderGoals?.(),"goals"),house:r(()=>window.renderHouse?.(),"house"),reports:r(()=>window.renderReports?.(),"reports"),manual:r(()=>window.renderManual?.(),"manual"),settings:r(()=>window.renderSettings?.(),"settings"),families:r(()=>window.renderFamilies?.(),"families")};t[e]&&await t[e]()}r(renderPage,"renderPage");async function refreshActiveView(){await renderPage(State.currentPage||"dashboard")}r(refreshActiveView,"refreshActiveView");async function goToTransaction({recurringId:e,txId:t,type:a="expense",month:s,year:o}){s&&o&&(State.currentMonth=parseInt(s),State.currentYear=parseInt(o)),State.currentRecurringTab=a||"expense",navigate("recurring");let n=0;const i=setInterval(()=>{const d=e&&document.querySelector(`.recurring-item[data-id="${e}"]`)||t&&document.querySelector(`.transaction-item[data-id="${t}"]`);d?(clearInterval(i),d.scrollIntoView({behavior:"smooth",block:"center"}),d.classList.remove("highlight-flash"),d.offsetWidth,d.classList.add("highlight-flash"),setTimeout(()=>d.classList.remove("highlight-flash"),3500)):++n>=15&&clearInterval(i)},100)}r(goToTransaction,"goToTransaction");function buildPeriodSelector(e){const t=document.createElement("div");t.className="period-selector";const a=document.createElement("button");a.textContent="\u2039",a.setAttribute("aria-label","M\xEAs anterior");const s=document.createElement("span");s.className="period-label";const o=document.createElement("button");o.textContent="\u203A",o.setAttribute("aria-label","Pr\xF3ximo m\xEAs");const n=r(()=>{s.textContent=fmt.monthYear(State.currentMonth,State.currentYear),e()},"update");return s.textContent=fmt.monthYear(State.currentMonth,State.currentYear),a.onclick=()=>{State.currentMonth===1?(State.currentMonth=12,State.currentYear--):State.currentMonth--,n()},o.onclick=()=>{State.currentMonth===12?(State.currentMonth=1,State.currentYear++):State.currentMonth++,n()},t.append(a,s,o),t}r(buildPeriodSelector,"buildPeriodSelector");const CLICK_ACTIONS={navigate:r((e,t)=>{e.stopProp==="1"&&t.stopPropagation(),e.page&&navigate(e.page)},"navigate"),"quick-entry":r(e=>window.openSmartQuickEntry(e.type||"expense"),"quick-entry"),"open-scanner":r(()=>window.openNFCeScannerModal(),"open-scanner"),"reset-member-filter":r(()=>{State.dashboardCardMemberFilter="all",window.renderDashboard()},"reset-member-filter"),"copy-text":r(e=>{!e.copy||!navigator.clipboard||(navigator.clipboard.writeText(e.copy),toast(e.toast||"Endere\xE7o copiado!"))},"copy-text"),"modal-close":r(()=>Modal.close(),"modal-close"),"close-more-drawer":r(()=>window.MobileShell.toggleMoreDrawer(!1),"close-more-drawer"),"mqe-select-cat":r(e=>window.MobileQuickEntry._selectCat(Number(e.catId)||0),"mqe-select-cat"),"mqe-open-full":r(()=>window.MobileQuickEntry._openFullModal(),"mqe-open-full"),"mqe-close":r(()=>window.MobileQuickEntry.close(),"mqe-close"),"mqe-switch-type":r(e=>window.MobileQuickEntry._switchType(e.type||"expense"),"mqe-switch-type"),"mqe-open-scanner":r(()=>window.MobileQuickEntry._openScanner(),"mqe-open-scanner"),"mqe-submit":r(()=>window.MobileQuickEntry._submit(),"mqe-submit")};document.addEventListener("click",e=>{const t=e.target.closest("[data-action]");t&&CLICK_ACTIONS[t.dataset.action]?.(t.dataset,e)}),document.addEventListener("input",e=>{e.target.dataset?.inputAction==="mqe-amount"&&window.MobileQuickEntry._onAmountChange(e.target)}),document.addEventListener("submit",e=>{e.target.dataset?.preventSubmit==="1"&&e.preventDefault()}),r((function(){const t={planning:["renderRecurring","openRecurringModal","openPayInvoiceModal","openEditMonthTransactionModal","confirmReopenInvoice","openRenegotiateInvoiceModal","openTransactionDetailsModal","openAdvanceInstallmentsModal"],accounts:["renderAccounts","openAccountHubModal","openAccountModal","openTransferModal","openImportStatementModal"],"budget-goals":["renderBudget","openBudgetModal","renderGoals","openGoalModal","openGoalDepositModal"],house:["renderHouse","openHouseHelpModal"],reports:["renderReports"],manual:["renderManual"],settings:["renderSettings","openSettingsModal"],scanner:["openNFCeScannerModal"],"admin-dedup":["renderFamilies","openDeduplicationModal"]};for(const[a,s]of Object.entries(t))for(const o of s){const n=r(async(...i)=>{await ChunkLoader.load(a);const d=window[o];if(typeof d=="function"&&d!==n)return d(...i)},"proxyFn");window[o]=n}}),"initLazyFeatureProxies")();const AVATARS={avatar1:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-pai" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-pai)"/><path d="M28 45 C28 20, 72 20, 72 45 C65 35, 35 35, 28 45 Z" fill="#2d3748"/><rect x="44" y="60" width="12" height="15" fill="#fbd38d"/><circle cx="50" cy="48" r="18" fill="#fbd38d"/><path d="M32 48 C32 62, 68 62, 68 48 C68 68, 32 68, 32 48 Z" fill="#4a5568"/><path d="M44 55 Q50 59 56 55" stroke="#2d3748" stroke-width="2" fill="none"/><circle cx="43" cy="46" r="2.5" fill="#2d3748"/><circle cx="57" cy="46" r="2.5" fill="#2d3748"/><rect x="36" y="42" width="13" height="9" rx="2" fill="none" stroke="#2b6cb0" stroke-width="2.5"/><rect x="51" y="42" width="13" height="9" rx="2" fill="none" stroke="#2b6cb0" stroke-width="2.5"/><line x1="49" y1="46" x2="51" y2="46" stroke="#2b6cb0" stroke-width="2.5"/><path d="M30 75 Q50 82 70 75 L75 100 H25 Z" fill="#ebf8ff"/><path d="M42 75 L50 85 L58 75" fill="#3182ce"/></svg>',avatar2:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-mae" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ec4899"/><stop offset="100%" stop-color="#be185d"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-mae)"/><circle cx="50" cy="42" r="25" fill="#718096"/><rect x="45" y="60" width="10" height="15" fill="#fbd38d"/><circle cx="50" cy="46" r="16" fill="#fbd38d"/><path d="M34 40 C34 25, 66 25, 66 40 C66 45, 58 35, 50 38 C42 35, 34 45, 34 40 Z" fill="#4a5568"/><path d="M34 40 L30 55 C30 55, 33 55, 35 48 Z" fill="#4a5568"/><path d="M66 40 L70 55 C70 55, 67 55, 65 48 Z" fill="#4a5568"/><circle cx="33" cy="52" r="3" fill="#ecc94b"/><circle cx="67" cy="52" r="3" fill="#ecc94b"/><path d="M40 46 Q43 43 46 46" stroke="#2d3748" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M54 46 Q57 43 60 46" stroke="#2d3748" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M44 54 Q50 59 56 54" stroke="#e53e3e" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M32 75 Q50 85 68 75 L72 100 H28 Z" fill="#feebc8"/><path d="M40 75 Q50 88 60 75" fill="none" stroke="#ed64a6" stroke-width="3"/></svg>',avatar3:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-garoto" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-garoto)"/><rect x="45" y="60" width="10" height="15" fill="#fde047" opacity="0.9"/><circle cx="50" cy="48" r="16" fill="#fde047"/><path d="M30 46 C30 30, 70 30, 70 46 H30 Z" fill="#1e3a8a"/><path d="M26 44 Q50 38 74 44 L70 47 Q50 44 30 47 Z" fill="#2563eb"/><path d="M32 48 L35 52 L38 48 L41 52 L44 48" stroke="#1e293b" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M56 48 L59 52 L62 48 L65 52 L68 48" stroke="#1e293b" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="43" cy="49" r="2" fill="#1e293b"/><circle cx="57" cy="49" r="2" fill="#1e293b"/><path d="M43 55 Q50 61 57 55" stroke="#1e293b" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M32 75 L68 75 L72 100 H28 Z" fill="#f97316"/><rect x="48" y="75" width="4" height="25" fill="#ffffff" opacity="0.6"/></svg>',avatar4:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-garota" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-garota)"/><circle cx="32" cy="30" r="11" fill="#4b5563"/><circle cx="68" cy="30" r="11" fill="#4b5563"/><path d="M28 36 L36 36 L32 42 Z" fill="#ec4899"/><path d="M72 36 L64 36 L68 42 Z" fill="#ec4899"/><rect x="45" y="60" width="10" height="15" fill="#fde047"/><circle cx="50" cy="48" r="16" fill="#fde047"/><path d="M34 42 C34 32, 66 32, 66 42 Q50 36 34 42 Z" fill="#4b5563"/><circle cx="42" cy="48" r="2" fill="#1e293b"/><circle cx="58" cy="48" r="2" fill="#1e293b"/><path d="M43 55 Q50 61 57 55" stroke="#ef4444" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="38" cy="53" r="2" fill="#fca5a5" opacity="0.8"/><circle cx="62" cy="53" r="2" fill="#fca5a5" opacity="0.8"/><path d="M32 75 Q50 82 68 75 L72 100 H28 Z" fill="#a855f7"/><circle cx="50" cy="85" r="4" fill="#ffffff" opacity="0.8"/></svg>',avatar5:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-inv" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#5b21b6"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-inv)"/><path d="M28 42 C28 20, 72 20, 72 42 Z" fill="#1f2937"/><path d="M28 42 L32 46 C32 46, 36 34, 50 34 C64 34, 68 46, 68 46 L72 42 Z" fill="#1f2937"/><rect x="44" y="60" width="12" height="15" fill="#fed7aa"/><circle cx="50" cy="46" r="16" fill="#fed7aa"/><circle cx="43" cy="45" r="2" fill="#111827"/><circle cx="57" cy="45" r="2" fill="#111827"/><circle cx="42" cy="45" r="7" fill="none" stroke="#ecc94b" stroke-width="2"/><circle cx="58" cy="45" r="7" fill="none" stroke="#ecc94b" stroke-width="2"/><line x1="49" y1="45" x2="51" y2="45" stroke="#ecc94b" stroke-width="2"/><path d="M45 54 Q50 58 55 54" stroke="#1f2937" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M30 75 L70 75 L75 100 H25 Z" fill="#1e293b"/><path d="M44 75 L50 88 L56 75 Z" fill="#ffffff"/><path d="M48 80 L52 80 L50 98 Z" fill="#3b82f6"/></svg>',avatar6:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-inva" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="100%" stop-color="#0891b2"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-inva)"/><circle cx="50" cy="24" r="11" fill="#111827"/><rect x="45" y="60" width="10" height="15" fill="#fed7aa"/><circle cx="50" cy="46" r="16" fill="#fed7aa"/><path d="M32 42 C32 26, 68 26, 68 42 C68 44, 58 34, 50 36 C42 34, 32 44, 32 42 Z" fill="#111827"/><path d="M41 45 Q44 42 45 45" stroke="#111827" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M55 45 Q56 42 59 45" stroke="#111827" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="36" y="42" width="12" height="7" rx="1.5" fill="none" stroke="#ef4444" stroke-width="1.8"/><rect x="52" y="42" width="12" height="7" rx="1.5" fill="none" stroke="#ef4444" stroke-width="1.8"/><line x1="48" y1="45" x2="52" y2="45" stroke="#ef4444" stroke-width="1.8"/><path d="M44 54 Q50 59 56 54" stroke="#e11d48" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M32 75 L68 75 L72 100 H28 Z" fill="#374151"/><path d="M42 75 L50 88 L58 75 Z" fill="#ffffff"/><path d="M42 75 L38 88 M58 75 L62 88" stroke="#1f2937" stroke-width="2"/></svg>',avatar7:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-porco" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a855f7"/><stop offset="100%" stop-color="#701a75"/></linearGradient><linearGradient id="g-pele" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#f472b6"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-porco)"/><path d="M32 38 L22 24 L34 28 Z" fill="#f472b6"/><path d="M68 38 L78 24 L66 28 Z" fill="#f472b6"/><circle cx="50" cy="54" r="24" fill="url(#g-pele)"/><ellipse cx="50" cy="58" rx="9" ry="6" fill="#f472b6" stroke="#db2777" stroke-width="1.5"/><circle cx="47" cy="58" r="1.5" fill="#9d174d"/><circle cx="53" cy="58" r="1.5" fill="#9d174d"/><circle cx="41" cy="46" r="2.5" fill="#1e293b"/><circle cx="59" cy="46" r="2.5" fill="#1e293b"/><circle cx="34" cy="52" r="2.5" fill="#f43f5e" opacity="0.4"/><circle cx="66" cy="52" r="2.5" fill="#f43f5e" opacity="0.4"/><path d="M45 14 H55 V24 H45 Z" fill="#f59e0b" rx="2" transform="rotate(15 50 19)"/><text x="50" y="22" font-family="Arial, sans-serif" font-weight="900" font-size="8px" fill="#fff" text-anchor="middle" transform="rotate(15 50 19)">$</text><ellipse cx="50" cy="34" rx="7" ry="1.8" fill="#4a044e"/></svg>',avatar8:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-space" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#312e81"/></linearGradient><linearGradient id="g-fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#ef4444"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-space)"/><circle cx="20" cy="30" r="1.5" fill="#fff" opacity="0.8"/><circle cx="80" cy="40" r="1" fill="#fff" opacity="0.5"/><circle cx="75" cy="18" r="2" fill="#fff" opacity="0.9"/><circle cx="35" cy="75" r="1.2" fill="#fff" opacity="0.6"/><path d="M42 66 Q50 92 58 66 Q50 78 42 66 Z" fill="url(#g-fire)"/><path d="M32 58 L24 64 L34 46 Z" fill="#ef4444"/><path d="M68 58 L76 64 L66 46 Z" fill="#ef4444"/><path d="M50 14 C58 32, 58 54, 58 64 H42 C42 54, 42 32, 50 14 Z" fill="#f8fafc"/><path d="M50 14 C54 26, 54 44, 54 64 H46 C46 44, 46 26, 50 14 Z" fill="#e2e8f0"/><path d="M50 14 C54 24, 56 28, 58 32 H42 C44 28, 46 24, 50 14 Z" fill="#ef4444"/><circle cx="50" cy="42" r="6" fill="#38bdf8" stroke="#cbd5e1" stroke-width="2"/><circle cx="48" cy="40" r="2" fill="#fff" opacity="0.7"/></svg>',avatar9:`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-money" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#064e3b"/></linearGradient><linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-money)"/><circle cx="38" cy="38" r="8" fill="url(#g-gold)"/><circle cx="62" cy="38" r="8" fill="url(#g-gold)"/><circle cx="50" cy="34" r="9" fill="url(#g-gold)"/><path d="M30 68 C30 50, 36 44, 42 42 C36 40, 34 32, 50 32 C66 32, 64 40, 58 42 C64 44, 70 50, 70 68 C70 82, 30 82, 30 68 Z" fill="#d97706"/><path d="M32 68 C32 52, 38 46, 44 44 C40 43, 38 34, 50 34 C62 34, 60 43, 56 44 C62 46, 68 52, 68 68 C68 80, 32 80, 32 68 Z" fill="#f59e0b"/><ellipse cx="50" cy="44" rx="8" ry="2.5" fill="#b45309"/><text x="50" y="65" font-family="'Impact', Arial, sans-serif" font-weight="900" font-size="18px" fill="#78350f" text-anchor="middle" opacity="0.8">$</text><path d="M72 26 L74 30 L78 32 L74 34 L72 38 L70 34 L66 32 L70 30 Z" fill="#fff"/></svg>`,avatar10:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-shield-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient><linearGradient id="g-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-shield-bg)"/><path d="M28 24 L50 16 L72 24 C72 48, 62 68, 50 78 C38 68, 28 48, 28 24 Z" fill="url(#g-metal)"/><path d="M33 28 L50 21 L67 28 C67 48, 58 64, 50 73 C42 64, 33 48, 33 28 Z" fill="#1e293b"/><circle cx="50" cy="40" r="7" fill="none" stroke="#10b981" stroke-width="3.5"/><rect x="42" y="47" width="16" height="13" rx="2" fill="#10b981"/><circle cx="50" cy="53" r="2" fill="#064e3b"/></svg>',avatar11:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-chart" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0f172a"/></linearGradient><linearGradient id="g-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-chart)"/><line x1="20" y1="30" x2="80" y2="30" stroke="#334155" stroke-dasharray="3 3"/><line x1="20" y1="50" x2="80" y2="50" stroke="#334155" stroke-dasharray="3 3"/><line x1="20" y1="70" x2="80" y2="70" stroke="#334155" stroke-dasharray="3 3"/><rect x="25" y="55" width="10" height="20" rx="2" fill="url(#g-bar)"/><rect x="40" y="43" width="10" height="32" rx="2" fill="url(#g-bar)"/><rect x="55" y="32" width="10" height="43" rx="2" fill="url(#g-bar)"/><rect x="70" y="20" width="10" height="55" rx="2" fill="url(#g-bar)"/><path d="M22 64 L38 52 L52 40 L70 25" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/><path d="M66 22 L74 22 L74 30" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',avatar12:'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g-dia" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0891b2"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g-dia)"/><polygon points="50 18, 68 34, 50 82" fill="#38bdf8"/><polygon points="50 18, 32 34, 50 82" fill="#0284c7"/><polygon points="32 34, 50 34, 50 82" fill="#0369a1"/><polygon points="68 34, 50 34, 50 82" fill="#0ea5e9"/><polygon points="50 18, 32 34, 20 34" fill="#0284c7" opacity="0.6"/><polygon points="50 18, 68 34, 80 34" fill="#7dd3fc" opacity="0.6"/><polygon points="20 34, 32 34, 50 82" fill="#005885"/><polygon points="80 34, 68 34, 50 82" fill="#bae6fd"/><path d="M22 18 L24 22 L28 24 L24 26 L22 30 L20 26 L16 24 L20 22 Z" fill="#fff"/><path d="M78 68 L80 72 L84 74 L80 76 L78 80 L76 76 L72 74 L76 72 Z" fill="#fff"/></svg>'};function renderAvatarHtml(e,t=36){if(e.avatar_image&&AVATARS[e.avatar_image])return`<div class="avatar-svg-container" style="width:${t}px;height:${t}px;border-radius:50%;overflow:hidden;flex-shrink:0">${AVATARS[e.avatar_image]}</div>`;const a=(e.name||"?").charAt(0).toUpperCase(),s=e.avatar_color||"#10b981";return`<div style="width:${t}px;height:${t}px;border-radius:50%;background:${H(s)};display:flex;align-items:center;justify-content:center;font-weight:700;color:white;font-size:${Math.round(t*.38)}px;flex-shrink:0">${H(a)}</div>`}r(renderAvatarHtml,"renderAvatarHtml");function optionsHtml(e,t,a=s=>H(s.name)){return e.map(s=>`<option value="${H(s.id)}" ${String(s.id)===String(t)?"selected":""}>${a(s)}</option>`).join("")}r(optionsHtml,"optionsHtml");function colorSwatchesHtml(e){return COLORS.map(t=>`<div class="color-swatch ${e===t?"selected":""}" style="background:${t}" data-color="${t}"></div>`).join("")}r(colorSwatchesHtml,"colorSwatchesHtml");function bindPicker(e,t){const a=document.querySelectorAll(`#${e} .icon-btn, #${e} .color-swatch`);a.forEach(s=>{s.onclick=()=>{a.forEach(o=>o.classList.remove("selected")),s.classList.add("selected"),t(s.dataset.icon||s.dataset.color)}})}r(bindPicker,"bindPicker");function moreOptionsHtml(e,t=!1){return`<details class="more-options" ${t?"open":""}><summary>Mais op\xE7\xF5es</summary>${e}</details>`}r(moreOptionsHtml,"moreOptionsHtml");function lateFeesFieldsHtml(e,t){const a=t?.interest_type||"daily",s=[["daily","% por dia"],["monthly","% por m\xEAs"],["yearly","% por ano"],["installment","Fixo por parcela"],["contract","Fixo no contrato"]];return`
    <div class="more-options-title">Juros e multa por atraso</div>
    <p class="more-options-hint">Est\xE1 escrito no boleto ou no contrato. Serve para o app mostrar quanto a conta custa se atrasar.</p>
    <div class="form-row">
      <div class="form-group">
        <label for="${e}-interest-rate">Juros (%)</label>
        <input type="number" step="0.001" min="0" id="${e}-interest-rate" placeholder="Ex: 1" value="${H(t?.interest_rate||"")}">
      </div>
      <div class="form-group">
        <label for="${e}-interest-type">Esse juro \xE9</label>
        <select id="${e}-interest-type">
          ${s.map(([o,n])=>`<option value="${o}" ${a===o?"selected":""}>${n}</option>`).join("")}
        </select>
      </div>
      <div class="form-group">
        <label for="${e}-penalty-fixed-rate">Multa (%)</label>
        <input type="number" step="0.01" min="0" id="${e}-penalty-fixed-rate" placeholder="Ex: 2" value="${H(t?.penalty_fixed_rate||"")}">
      </div>
    </div>`}r(lateFeesFieldsHtml,"lateFeesFieldsHtml");function canEditOwned(e){return State.permissions.can_edit_all===1||e.user_id===State.user.id}r(canEditOwned,"canEditOwned");function canEditEntry(e){return State.user?.profile_type===1||State.user?.profile_type===2||State.permissions?.can_edit_all===1||!e.user_id||e.user_id===State.user.id}r(canEditEntry,"canEditEntry");function hasPixCode(e){return!!e&&!!(e.pix_code||e.notes&&String(e.notes).includes("000201"))}r(hasPixCode,"hasPixCode");const BANK_LOGOS={nubank:["0 0 64 36",`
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
    <circle cx="12" cy="12" r="3.5" fill="#10b981"/>`]};function bankLogo(e,t=40){const a=BANKS[e]||BANKS.outro,s=Math.round(t*.65),[o,n]=BANK_LOGOS[e]||[];return`
    <div style="width:${t}px;height:${t}px;border-radius:${t/4}px;background:${a.color};display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 2px 8px ${a.color}55">
      ${n?`<svg width="${s}" height="${s}" viewBox="${o}" fill="none" xmlns="http://www.w3.org/2000/svg">${n}</svg>`:`<div style="color:white;font-size:${t*.32}px;font-weight:800">${a.abbr}</div>`}
    </div>
  `}r(bankLogo,"bankLogo");function renderEmvChipSvg(e="gold"){const t=e==="silver",a=t?"chipSilver":"chipGold",s=t?"#64748b":"#92610b";return`
    <svg class="phys-emv-chip" width="38" height="28" viewBox="0 0 44 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${a}" x1="0" y1="0" x2="44" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${t?"#f1f5f9":"#fef08a"}"/>
          <stop offset="50%" stop-color="${t?"#cbd5e1":"#eab308"}"/>
          <stop offset="100%" stop-color="${t?"#94a3b8":"#b45309"}"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="42" height="30" rx="5.5" fill="url(#${a})" stroke="${s}" stroke-width="1"/>
      <line x1="15" y1="1" x2="15" y2="31" stroke="${s}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="1" x2="29" y2="31" stroke="${s}" stroke-width="0.9" opacity="0.75"/>
      <line x1="1" y1="11" x2="15" y2="11" stroke="${s}" stroke-width="0.9" opacity="0.75"/>
      <line x1="1" y1="21" x2="15" y2="21" stroke="${s}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="11" x2="43" y2="11" stroke="${s}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="21" x2="43" y2="21" stroke="${s}" stroke-width="0.9" opacity="0.75"/>
      <rect x="15" y="10" width="14" height="12" rx="2" fill="none" stroke="${s}" stroke-width="0.9" opacity="0.75"/>
    </svg>
  `}r(renderEmvChipSvg,"renderEmvChipSvg");function renderNfcWaveSvg(){return`
    <svg class="phys-nfc-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M8.5 8.5a5 5 0 0 1 0 7" opacity="0.65"/>
      <path d="M12 6a8.5 8.5 0 0 1 0 12" opacity="0.82"/>
      <path d="M15.5 3.5a12 12 0 0 1 0 17"/>
    </svg>
  `}r(renderNfcWaveSvg,"renderNfcWaveSvg");function renderCardNetworkBrand(e="mastercard"){return e==="visa"?'<span class="phys-net-visa">VISA</span>':e==="elo"?`
      <span class="phys-net-elo">
        <i style="background:#00A4E4"></i><i style="background:#FFCB05"></i><i style="background:#EF4123"></i>
        <span>elo</span>
      </span>
    `:`
    <svg class="phys-net-mc" width="34" height="22" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Mastercard">
      <circle cx="14" cy="12" r="9.5" fill="#EB001B"/>
      <circle cx="24" cy="12" r="9.5" fill="#F79E1B" fill-opacity="0.88"/>
    </svg>
  `}r(renderCardNetworkBrand,"renderCardNetworkBrand");function renderOfficialInstitutionLogo(e,t=""){const a=(t||"").toLowerCase();if(e==="nubank"||a.includes("nu "))return`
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
    `;if(e==="bradesco"||a.includes("bradesco"))return`<div class="phys-brand-mark">${bankLogo("bradesco",24)}<span class="phys-wordmark">bradesco</span></div>`;if(e==="santander"||a.includes("santander"))return`<div class="phys-brand-mark">${bankLogo("santander",24)}<span class="phys-wordmark">Santander</span></div>`;if(e==="bb"||a.includes("banco do brasil"))return`<div class="phys-brand-mark">${bankLogo("bb",24)}<span class="phys-wordmark" style="color:#FEF08A;">Banco do Brasil</span></div>`;if(e==="caixa")return`<div class="phys-brand-mark">${bankLogo("caixa",24)}<span class="phys-wordmark">CAIXA</span></div>`;if(e==="inter")return'<div class="phys-brand-mark"><span class="phys-wordmark" style="font-size:18px;letter-spacing:-0.04em;">inter</span></div>';if(e==="c6")return'<div class="phys-brand-mark"><span class="phys-wordmark" style="letter-spacing:0.08em;">C6 BANK</span></div>';const s=BANKS[e]||BANKS.outro;return`<div class="phys-brand-mark">${bankLogo(e,24)}<span class="phys-wordmark">${escapeHtml(s.name)}</span></div>`}r(renderOfficialInstitutionLogo,"renderOfficialInstitutionLogo");function getPhysicalCardSkin(e){const t=(e.name||"").toLowerCase(),a=e.bank||"outro";return a==="nubank"||t.includes("nu ")?t.includes("pj")||t.includes("ultravioleta")?{bg:"linear-gradient(135deg, #321258 0%, #1d0936 52%, #110521 100%)",border:"rgba(192, 132, 252, 0.35)",chip:"silver",network:"mastercard"}:{bg:"linear-gradient(135deg, #9112E5 0%, #7308BC 52%, #4E0582 100%)",border:"rgba(216, 180, 254, 0.35)",chip:"silver",network:"mastercard"}:a==="banrisul"||t.includes("banri")?t.includes("platinum")?{bg:"linear-gradient(135deg, #334155 0%, #0F3D75 48%, #071E3D 100%)",border:"rgba(148, 197, 255, 0.35)",chip:"gold",network:"visa"}:{bg:"linear-gradient(135deg, #006BB6 0%, #004785 55%, #002B54 100%)",border:"rgba(56, 189, 248, 0.35)",chip:"silver",network:"visa"}:a==="carrefour"||t.includes("carrefour")?{bg:"linear-gradient(135deg, #004E9E 0%, #003470 55%, #1A1F3C 100%)",border:"rgba(239, 68, 68, 0.38)",chip:"gold",network:"mastercard"}:a==="mercadopago"||t.includes("mercado")?t.includes("livre")?{bg:"linear-gradient(135deg, #1E2538 0%, #101522 58%, #070A12 100%)",border:"rgba(255, 230, 0, 0.42)",chip:"gold",network:"visa"}:{bg:"linear-gradient(135deg, #00A8EC 0%, #0073C2 55%, #004680 100%)",border:"rgba(125, 211, 252, 0.4)",chip:"silver",network:"visa"}:a==="itau"||t.includes("ita\xFA")?{bg:"linear-gradient(135deg, #EC7000 0%, #C24E00 58%, #1E293B 100%)",border:"rgba(251, 146, 60, 0.4)",chip:"gold",network:"mastercard"}:a==="bradesco"?{bg:"linear-gradient(135deg, #CC092F 0%, #8A0620 60%, #450411 100%)",border:"rgba(248,113,113,0.4)",chip:"gold",network:"elo"}:a==="santander"?{bg:"linear-gradient(135deg, #EC0000 0%, #9E0000 62%, #470000 100%)",border:"rgba(248,113,113,0.4)",chip:"gold",network:"mastercard"}:a==="bb"?{bg:"linear-gradient(135deg, #003882 0%, #002357 65%, #001536 100%)",border:"rgba(250,204,21,0.45)",chip:"gold",network:"elo"}:a==="inter"?{bg:"linear-gradient(135deg, #FF7A00 0%, #D95B00 60%, #7A2E00 100%)",border:"rgba(251,146,60,0.45)",chip:"silver",network:"mastercard"}:a==="c6"||a==="xp"?{bg:"linear-gradient(135deg, #27272a 0%, #18181b 60%, #09090b 100%)",border:"rgba(255,255,255,0.2)",chip:"silver",network:"mastercard"}:a==="dinheiro"?{bg:"linear-gradient(135deg, #059669 0%, #047857 58%, #064E3B 100%)",border:"rgba(52,211,153,0.4)",chip:"silver",network:"visa"}:{bg:"linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",border:"rgba(148,163,184,0.28)",chip:"silver",network:"mastercard"}}r(getPhysicalCardSkin,"getPhysicalCardSkin");function chartOptions(e){const t=e==="bar"||e==="line",a={responsive:!0,maintainAspectRatio:!0,layout:{padding:{left:t?4:20,right:15,top:10,bottom:5}},plugins:{legend:{display:e==="doughnut"||e==="line",position:"bottom",labels:{color:"#94a3b8",font:{size:11},padding:10,boxWidth:12}},tooltip:{callbacks:{label:r(s=>" "+fmt.currency(s.raw),"label")},backgroundColor:"#1e2535",borderColor:"rgba(255,255,255,0.1)",borderWidth:1,titleColor:"#f1f5f9",bodyColor:"#94a3b8"}}};return t&&(a.scales={x:{grid:{color:"rgba(255,255,255,0.04)"},ticks:{color:"#64748b",font:{size:11}}},y:{grid:{color:"rgba(255,255,255,0.04)"},ticks:{color:"#64748b",font:{size:11},maxTicksLimit:6,callback:r(s=>{const o=Math.round(Math.abs(s)).toLocaleString("pt-BR");return s<0?`-R$ ${o}`:`R$ ${o}`},"callback")}}}),a}r(chartOptions,"chartOptions");function _chartFilterSelect(e,t,a){return`
    <div class="form-group" style="margin: 0; flex: 1; min-width: 110px;">
      <label style="font-size: 12px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; display: block; font-weight:600;">${t}</label>
      <select id="${e}" style="padding: 4px 8px; font-size: 12px; width: 100%; height: 28px;">
        ${a.map(([s,o],n)=>`<option value="${s}" ${n===0?"selected":""}>${o}</option>`).join("")}
      </select>
    </div>`}r(_chartFilterSelect,"_chartFilterSelect");function setupCategoryInteractiveChart(e,t,a){const s=document.getElementById(e);if(!s)return;s.innerHTML=`
    <div class="chart-filters-container" style="margin-bottom: 16px; padding: 12px; background: rgba(255,255,255,0.01); border: 1px solid var(--border); border-radius: var(--radius-sm);">
      <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        ${_chartFilterSelect(`${t}-metric-type`,"Mostrar",[["amount","\u{1F4B0} Valor"],["count","\u{1F504} Quantas vezes"]])}
        ${_chartFilterSelect(`${t}-payment-status`,"Pagamento",[["all","\u{1F441}\uFE0F Todas"],["paid","\u2705 Pagas"],["pending","\u23F3 Falta pagar"]])}
        ${_chartFilterSelect(`${t}-tx-type`,"O qu\xEA",[["expense","Gastos"],["income","Entradas"]])}
        ${_chartFilterSelect(`${t}-chart-type`,"Desenho",[["doughnut","\u{1F369} Rosca"],["horizontalBar","\u{1F4CA} Barras"],["polarArea","\u2744\uFE0F Leque"]])}
      </div>
      <div style="border-top: 1px solid var(--border); padding-top: 8px;">
        <label style="font-size: 12px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px; display: block; font-weight:600;">Tipos de gasto</label>
        <div id="${t}-categories-checkboxes" style="display: flex; gap: 8px; flex-wrap: wrap; max-height: 55px; overflow-y: auto; padding-right: 4px;"></div>
      </div>
    </div>

    <div class="interactive-chart-layout">
      <div id="${t}-chart-container" style="position: relative; width: 100%; height: 220px; display: flex; align-items: center; justify-content: center; overflow: hidden;">
        <canvas id="${t}-canvas" style="max-height: 220px; max-width: 100%;"></canvas>
      </div>
      <div id="${t}-list" style="max-height: 220px; overflow-y: auto; padding-right: 4px;"></div>
    </div>
  `;const o=document.getElementById(`${t}-metric-type`),n=document.getElementById(`${t}-payment-status`),i=document.getElementById(`${t}-tx-type`),d=document.getElementById(`${t}-chart-type`),c=document.getElementById(`${t}-categories-checkboxes`),l=document.getElementById(`${t}-list`),u=document.getElementById(`${t}-canvas`),p=r(g=>({name:g.category_name||"Outros",icon:g.category_icon||"\u{1F4CB}",color:g.category_color||"#94a3b8"}),"categoryOf");function f(){const g=[];a.filter(m=>m.type===i.value).map(p).forEach(m=>{g.find($=>$.name===m.name)||g.push(m)});const h=c.dataset.checkedCats?JSON.parse(c.dataset.checkedCats):null;c.innerHTML=g.map(m=>`
      <label style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--text-secondary); cursor: pointer; user-select: none; background: rgba(255,255,255,0.03); padding: 2px 6px; border: 1px solid var(--border); border-radius: 4px;">
        <input type="checkbox" class="${t}-cat-check" value="${H(m.name)}" ${!h||h.includes(m.name)?"checked":""} style="margin: 0; cursor: pointer;">
        <span>${H(m.icon)} ${H(m.name)}</span>
      </label>
    `).join(""),c.querySelectorAll("input").forEach(m=>{m.onchange=v}),v()}r(f,"renderCheckboxesAndDraw");function v(){const g=o.value,h=n.value,m=Array.from(c.querySelectorAll("input:checked")).map(E=>E.value);c.dataset.checkedCats=JSON.stringify(m);const $={};for(const E of a){if(E.type!==i.value||h==="paid"&&!E.is_paid||h==="pending"&&E.is_paid)continue;const b=p(E);m.includes(b.name)&&($[b.name]||($[b.name]={...b,amount:0,count:0}),$[b.name].amount+=(E.amount||0)+(E.is_paid?(E.penalty_amount||0)-(E.discount_amount||0):0),$[b.name].count+=1)}const k=Object.values($).sort((E,b)=>b[g]-E[g]),P=k.reduce((E,b)=>E+b[g],0);l.innerHTML=k.length===0?'<div class="no-data" style="font-size: 12px;">Nada para mostrar com essas escolhas.</div>':k.map(E=>`
          <button type="button" class="chart-cat-row" data-category="${H(E.name)}" title="Ver os lan\xE7amentos">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              <div style="width: 8px; height: 8px; border-radius: 50%; background: ${H(E.color)}; flex-shrink: 0;"></div>
              <span style="font-weight: 600; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${H(E.icon)} ${H(E.name)}</span>
            </div>
            <div style="text-align: right; flex-shrink: 0;">
              <span style="font-weight: 700; color: var(--text-primary);">${g==="amount"?fmt.currency(E.amount):E.count+(E.count===1?" vez":" vezes")}</span>
              <span style="color: var(--text-muted); font-size: 12px; margin-left: 4px;">(${P>0?Math.round(E[g]/P*100):"0"}%)</span>
            </div>
          </button>
        `).join(""),l.querySelectorAll(".chart-cat-row").forEach(E=>{E.onclick=()=>openCategorySpendingModal(E.dataset.category,a,[],i.value)}),State.charts[t]&&(State.charts[t].destroy(),delete State.charts[t]);const M=d.value==="horizontalBar",_=M?"bar":d.value,A=chartOptions(_);M&&(A.indexAxis="y",A.plugins.legend={display:!1},g==="count"&&(A.scales.x.ticks.callback=A.scales.y.ticks.callback=E=>`${E}`));const D=k.map(E=>E.color);State.charts[t]=new Chart(u,{type:_,data:{labels:k.map(E=>`${E.icon} ${E.name}`),datasets:[{data:k.map(E=>E[g]),backgroundColor:D,borderWidth:_==="doughnut"?2:1,borderColor:_==="doughnut"?"var(--bg-card)":D,borderRadius:M?4:0}]},options:A})}r(v,"updateChart");const y=r(()=>{c.children.length>0&&v()},"redraw");i.onchange=f,n.onchange=y,o.onchange=y,d.onchange=y,f()}r(setupCategoryInteractiveChart,"setupCategoryInteractiveChart");function playScanBeep(){try{const e=window.AudioContext||window.webkitAudioContext;if(!e)return;const t=new e,a=t.currentTime,s=t.createOscillator(),o=t.createGain();s.type="sine",s.frequency.setValueAtTime(880,a),s.frequency.exponentialRampToValueAtTime(1760,a+.12),o.gain.setValueAtTime(.15,a),o.gain.exponentialRampToValueAtTime(.001,a+.15),s.connect(o),o.connect(t.destination),s.start(a),s.stop(a+.16),setTimeout(()=>{t.state!=="closed"&&t.close().catch(()=>{})},300)}catch{}}r(playScanBeep,"playScanBeep");function vibrateDevice(e=70){try{typeof navigator<"u"&&navigator.vibrate&&navigator.vibrate(e)}catch{}}r(vibrateDevice,"vibrateDevice");function attachRealtimeDuplicateChecker({amountInput:e,dateInput:t,descInput:a,accountSelect:s,typeGetter:o,excludeId:n=null,containerEl:i}){if(!e||!t||!i)return()=>{};let d=null;const c=r(()=>{i.style.display="none",i.innerHTML=""},"clearWarning"),l=r(async()=>{const p=parseFloat(e.value)||0,f=t.value,v=(a?.value||"").trim(),y=parseInt(s?.value,10)||null,g=typeof o=="function"?o():o||"expense";if(p<=0||!f||v.length<2){c();return}try{const h=State.user?.family_id||State.user?.familyId||1,m=await window.api.sync.checkCandidate({familyId:h,amount:p,date:f,description:v,accountId:y,type:g,userId:State.user?.id||null,excludeId:n});if(m&&m.hasDuplicate&&m.candidate){const $=m.candidate,k=m.score>=90?"#ef4444":"#f59e0b",P=g==="income",M=m.score>=95?"\u{1F6A8} Parece que voc\xEA j\xE1 lan\xE7ou isto":m.score>=80?"\u26A0\uFE0F Talvez voc\xEA j\xE1 tenha lan\xE7ado isto":"\u{1F50D} Existe um lan\xE7amento parecido";i.style.display="block",i.style.border=`1.5px solid ${k}`,i.style.background=`${k}18`,i.innerHTML=`
          <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px;">
            <div>
              <div style="font-weight:700; color:${k}; display:flex; align-items:center; gap:6px; margin-bottom:3px;">
                <span>${M}</span>
              </div>
              <div style="line-height:1.5; color:var(--text-secondary); font-size:12px;">
                <strong>${H($.description||(P?"Entrada":"Gasto"))}</strong>, ${fmt.currency($.amount)}, em ${H(fmt.date($.date))}, por ${H($.user_name||"algu\xE9m da fam\xEDlia")}. Se for outro, pode salvar.
              </div>
            </div>
            <button type="button" class="btn btn-sm" id="btn-dismiss-modal-dup" style="padding:2px 8px; font-size:12px; border-radius:6px; border:1px solid ${k}66; color:var(--text-muted); background:transparent; cursor:pointer;" title="Fechar aviso" aria-label="Fechar aviso">
              \u2715
            </button>
          </div>
        `,i.querySelector("#btn-dismiss-modal-dup").onclick=c}else c()}catch(h){console.warn("Erro ao verificar duplicata candidata:",h)}},"runCheck"),u=r(()=>{clearTimeout(d),d=setTimeout(l,300)},"scheduleCheck");return e.addEventListener("input",u),t.addEventListener("change",u),a&&a.addEventListener("input",u),s&&s.addEventListener("change",u),u}r(attachRealtimeDuplicateChecker,"attachRealtimeDuplicateChecker");const FinancialCoach=(()=>{function e(n){const i=Number(n);return Number.isFinite(i)?Math.round((i+Number.EPSILON)*100)/100:0}r(e,"round2");function t(n){return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n??0)}r(t,"formatBRL");function a(n,i,d){const c=d.getMonth()+1,l=d.getFullYear(),u=new Date(i,n,0).getDate();return i===l&&n===c?{isCurrentMonth:!0,daysRemaining:Math.max(1,u-d.getDate()+1)}:{isCurrentMonth:!1,daysRemaining:i<l||i===l&&n<c?0:u}}r(a,"getDaysContext");function s({summary:n={},txs:i=null,month:d,year:c,now:l=new Date}){const u=d||l.getMonth()+1,p=c||l.getFullYear(),f=a(u,p,l),v=Array.isArray(n.accounts)?n.accounts:[],y=v.length>0;let g=0,h=0,m=0,$=0;if(Array.isArray(i)&&i.length>0)for(const I of i){const N=I.is_paid===1||I.is_paid===!0,F=(Number(I.amount)||0)+(N?(Number(I.penalty_amount)||0)-(Number(I.discount_amount)||0):0);I.type==="income"?N?g+=F:h+=Number(I.amount)||0:I.type==="expense"&&(N?m+=F:$+=Number(I.amount)||0)}else g=Number(n.income)||0,m=Number(n.expense)||0,$=Number(n.pending)||0;g=e(g),h=e(h),m=e(m),$=e($);const k=e(g+h),P=e(m+$),M=e(g-m),_=e(k-P),A=_>0&&f.daysRemaining>0?e(_/f.daysRemaining):0,D=k>0?Math.min(999,Math.round(P/k*100)):P>0?100:0,E=v.filter(I=>I.type==="credit");let b=0;for(const I of E){const N=n.cardMonthlyInvoices?.[I.id]!==void 0?Number(n.cardMonthlyInvoices[I.id]):Number(n.cardSpending?.[I.id])||Number(I.current_invoice)||0;b+=Math.max(0,N)}b=e(b);const x=k>0?Math.min(999,Math.round(b/k*100)):0,S=(Array.isArray(n.overduePreviousItems)?n.overduePreviousItems:[]).filter(I=>I.type!=="income"),B=S.length,w=e(S.reduce((I,N)=>I+(Number(N.amount)||0),0)),C=y||k>0||P>0;let q;if(!C)q={level:"onboarding",badge:"\u{1F44B} Bem-vindo",icon:"\u{1F331}",color:"#3b82f6",headline:"Vamos organizar o dinheiro da fam\xEDlia sem complica\xE7\xE3o!",advice:"Cadastre seu banco ou cart\xE3o e quanto voc\xEA recebe. O app mostra quanto d\xE1 para gastar por dia."};else if(_<0){const I=Math.abs(_),N=M>0?`Hoje parece sobrar ${t(M)}, mas somando as contas que ainda faltam pagar (${t($)}), `:"";q={level:"danger",badge:"\u{1F534} Aten\xE7\xE3o no M\xEAs",icon:"\u{1F6A8}",color:"#ef4444",headline:`Vai faltar ${t(I)} para fechar todas as contas deste m\xEAs.`,advice:`${N||"Neste m\xEAs "}vai sair mais dinheiro do que entrar. Pague primeiro casa, luz, \xE1gua e comida, e evite novas compras parceladas agora.`}}else if(B>0)q={level:"warning",badge:"\u{1F7E1} Conta em Atraso",icon:"\u26A0\uFE0F",color:"#f59e0b",headline:`Voc\xEA tem ${B} conta${B>1?"s":""} de meses anteriores para pagar (${t(w)}).`,advice:`Neste m\xEAs devem sobrar ${t(_)}. Pagar primeiro o que est\xE1 atrasado evita mais juros.`};else if(D>85||x>40){const I=x>40?`De cada R$ 100 que entram, R$ ${x} v\xE3o para as faturas do cart\xE3o.`:`De cada R$ 100 que entram, R$ ${D} j\xE1 t\xEAm destino.`;q={level:"warning",badge:"\u{1F7E1} Ritmo Apertado",icon:"\u26A1",color:"#f59e0b",headline:f.daysRemaining>0?`Deve sobrar pouco: ${t(_)}, ou ${t(A)} por dia.`:`O m\xEAs fechou com pouca sobra: ${t(_)}.`,advice:`${I} Espere um pouco antes de fazer compras que podem ficar para depois.`}}else k===0&&P===0?q={level:"onboarding",badge:"\u{1F4C5} Nada lan\xE7ado no m\xEAs",icon:"\u{1F4DD}",color:"#3b82f6",headline:"Ainda n\xE3o h\xE1 entradas ou gastos registrados neste m\xEAs.",advice:'Use os bot\xF5es "Gastei" e "Recebi" para come\xE7ar.'}:q={level:"safe",badge:"\u{1F7E2} Tranquilo",icon:"\u2728",color:"#10b981",headline:f.daysRemaining>0?`Pagando todas as contas, ainda sobram ${t(_)}, ou ${t(A)} por dia.`:`Parab\xE9ns! O m\xEAs fechou com sobra de ${t(_)}.`,advice:D<=70?`De cada R$ 100 que entram, s\xF3 R$ ${D} j\xE1 t\xEAm destino. Que tal guardar uma parte em um cofrinho?`:`Suas contas cabem no que entra: de cada R$ 100, R$ ${D} j\xE1 t\xEAm destino.`};let L;if(!C)L=50;else{if(L=100,_<0){const I=k>0?Math.abs(_)/k:1;L-=Math.min(55,Math.round(25+I*100))}else D>70&&(L-=Math.min(30,Math.round((D-70)*1)));x>30&&(L-=Math.min(20,Math.round((x-30)*.6))),B>0&&(L-=Math.min(20,B*7)),L=Math.max(12,Math.min(99,L))}return{score:L,paidIncome:g,pendingIncome:h,expectedIncome:k,paidExpense:m,pendingExpense:$,totalCommittedExpense:P,currentCashBalance:M,projectedEndBalance:_,safePerDay:A,commitmentPct:D,totalCardInvoices:b,cardIncomeSharePct:x,overdueCount:B,overdueTotal:w,daysRemaining:f.daysRemaining,isCurrentMonth:f.isCurrentMonth,hasAccounts:y,hasAnyActivity:C,health:q}}r(s,"analyze");function o({coach:n,budgets:i=[],topCategory:d=null,late:c={count:0,total:0},isChild:l=!1,canOpen:u=r(()=>!0,"canOpen")}){if(!n.isCurrentMonth||!n.hasAnyActivity)return null;const p=r((g,h)=>u(g)?{...h,page:g}:{...h,button:null},"go");if(c.count>0)return p("recurring",{icon:"\u23F0",button:"Ver contas",text:`${c.count===1?"H\xE1 1 conta deste m\xEAs atrasada":`H\xE1 ${c.count} contas deste m\xEAs atrasadas`}, somando ${t(c.total)}. `+(l?"Avise quem cuida das contas da casa.":"Pagar primeiro o que est\xE1 atrasado evita mais juros.")});const f=i.filter(g=>Number(g.amount)>0).map(g=>({name:g.category_name,left:e(Number(g.amount)-(Number(g.spent)||0)),used:(Number(g.spent)||0)/Number(g.amount)})),v=f.filter(g=>g.left<0).sort((g,h)=>g.left-h.left)[0];if(v)return{icon:"\u{1F6A9}",category:v.name,button:"Ver esses gastos",text:`Voc\xEA passou ${t(-v.left)} do limite de ${v.name}. `+(l?"Veja o que pesou e converse em casa sobre o que mudar.":"Veja o que pesou e o que pode esperar at\xE9 o m\xEAs que vem.")};if(n.projectedEndBalance<0&&!l){const g=`Faltam ${t(-n.projectedEndBalance)} para fechar o m\xEAs.`;return d?{icon:"\u2702\uFE0F",category:d.name,button:"Ver esses gastos",text:`${g} O maior gasto \xE9 ${d.name}, com ${t(d.amount)}. Comece vendo o que d\xE1 para diminuir ou adiar.`}:p("recurring",{icon:"\u2702\uFE0F",button:"Ver contas",text:`${g} Veja o que d\xE1 para diminuir ou adiar.`})}const y=f.filter(g=>g.used>=.8).sort((g,h)=>h.used-g.used)[0];if(y){const g=n.daysRemaining===1?"Hoje \xE9 o \xFAltimo dia do m\xEAs.":`O m\xEAs ainda tem ${n.daysRemaining} dias.`;return{icon:"\u26A0\uFE0F",category:y.name,button:"Ver esses gastos",text:`Restam s\xF3 ${t(y.left)} do limite de ${y.name}. ${g}`}}return l?n.projectedEndBalance>0?p("goals",{icon:"\u{1F437}",button:"Ver cofrinhos",text:"Quer comprar algo? Guarde um pouco por m\xEAs em um cofrinho."}):null:n.overdueCount>0?null:n.expectedIncome>0&&n.commitmentPct>85?p("recurring",{icon:"\u{1F422}",button:"Ver contas",text:`De cada R$ 100 que entram, R$ ${n.commitmentPct} j\xE1 t\xEAm destino. Se puder, espere para fazer compras grandes.`}):!f.length&&d&&u("budget")?{icon:"\u{1F3AF}",page:"budget",button:"Combinar um limite",text:`${d.name} \xE9 o maior gasto do m\xEAs: ${t(d.amount)}. Com um limite combinado, o app avisa antes de passar.`}:n.projectedEndBalance>0?p("goals",{icon:"\u{1F437}",button:"Ver cofrinhos",text:`Pelas contas de hoje, devem sobrar ${t(n.projectedEndBalance)}. Se quiser, guarde uma parte em um cofrinho.`}):null}return r(o,"suggest"),{analyze:s,suggest:o}})();typeof module<"u"&&module.exports&&(module.exports=FinancialCoach);const SIMPLE_STATUS={safe:{label:"Tranquilo",icon:"\u{1F7E2}",cls:"ok"},warning:{label:"Aten\xE7\xE3o",icon:"\u{1F7E1}",cls:"warn"},danger:{label:"Apertado",icon:"\u{1F534}",cls:"bad"},onboarding:{label:"Come\xE7ando",icon:"\u{1F44B}",cls:"neutral"}};function renderSimpleHomeDashboard(e,t){const{members:a,activeMemberFilter:s,summary:o,monthly:n,txs:i,potentialDuplicates:d,unpaidBills:c,openInvoices:l,activeMemberName:u,coach:p,budgets:f,house:v}=t,y=_spendingByCategory(i);e.innerHTML=`
    ${a.length>1?_simpleMemberChips(a,s):""}
    ${u?`
      <div class="sd-member-banner">
        <span>Mostrando s\xF3 os lan\xE7amentos de <strong>${escapeHtml(u)}</strong></span>
        <button type="button" class="sd-link" data-action="reset-member-filter">Ver a fam\xEDlia toda</button>
      </div>`:""}

    ${p.hasAnyActivity?"":_simpleOnboarding()}

    <div class="sd-grid-top">
      ${State.user.profile_type>2?_simpleChildHero(p,o.accounts):_simpleHero(p,y[0])}
      ${_simpleTodo({summary:o,unpaidBills:c,openInvoices:l,potentialDuplicates:d})}
    </div>

    <div id="dash-alerts-expanded-container" style="display:none;margin-bottom:16px;"></div>

    ${_simpleHouse(v)}

    ${_simpleNextStep({coach:p,budgets:f,topCategory:y[0],bills:[...c,...l]})}

    <div class="sd-grid-bottom">
      ${_simpleWhereMoneyWent(y)}
      ${_simpleMonthCompare(n)}
    </div>

    ${_simpleAccountsStrip(o)}
  `}r(renderSimpleHomeDashboard,"renderSimpleHomeDashboard");function _simpleHouse(e){const t=e?.pending?.length;if(!e||e.error||!e.enabled&&!t)return"";const a=Math.max(0,e.target-e.approved),[s,o,n]=t?[`${t===1?"1 ajuda dos filhos":`${t} ajudas dos filhos`} para conferir`,"Veja se foi mesmo para a casa. \xC9 r\xE1pido e mostra que voc\xEA confia.","Conferir"]:["Sua ajuda para a casa",e.target?a?`Voc\xEA j\xE1 ajudou com ${fmt.currency(e.approved)} de ${fmt.currency(e.target)} este m\xEAs.`:"\u{1F44F} Combinado cumprido este m\xEAs!":"Marque aqui o que voc\xEA deu ou pagou para a casa.","Abrir Nossa Casa"];return`
    <section class="sd-card sd-next" aria-label="Nossa Casa">
      <span class="sd-next-icon" aria-hidden="true">\u{1F3E1}</span>
      <div class="sd-next-text"><div class="sd-card-title">${s}</div><p>${o}</p></div>
      <button type="button" class="sd-btn sd-btn-ghost" data-action="navigate" data-page="house">${n}</button>
    </section>`}r(_simpleHouse,"_simpleHouse");function _simpleMemberChips(e,t){return`
    <div class="sd-members" role="group" aria-label="Ver por pessoa">
      <button type="button" class="dash-filter-chip ${t==="all"?"active":""}" data-member-filter="all">\u{1F3E0} Fam\xEDlia toda</button>
      ${e.map(a=>`
        <button type="button" class="dash-filter-chip ${String(t)===String(a.id)?"active":""}" data-member-filter="${H(a.id)}">
          <span class="sd-dot" style="background:${H(a.color)}"></span>${escapeHtml(String(a.name).split(" ")[0])}
        </button>`).join("")}
    </div>`}r(_simpleMemberChips,"_simpleMemberChips");function _simpleOnboarding(){return`
    <div class="sd-card sd-onboarding">
      <div class="sd-card-title">Comece por aqui \u2014 leva 2 minutos</div>
      <p class="sd-muted">Conte ao app onde est\xE1 seu dinheiro e quanto voc\xEA recebe. Ele faz as contas para voc\xEA.</p>
      <div class="sd-onb-steps">
        <button type="button" class="sd-onb-step" data-action="navigate" data-page="accounts"><b>1</b> Cadastrar banco ou cart\xE3o</button>
        <button type="button" class="sd-onb-step" data-action="quick-entry" data-type="income"><b>2</b> Informar o sal\xE1rio</button>
        <button type="button" class="sd-onb-step" data-action="quick-entry" data-type="expense"><b>3</b> Anotar o primeiro gasto</button>
      </div>
    </div>`}r(_simpleOnboarding,"_simpleOnboarding");function _simpleHero({projectedEndBalance:e,expectedIncome:t,paidExpense:a,pendingExpense:s,isCurrentMonth:o,safePerDay:n,daysRemaining:i,overdueTotal:d,health:c},l){const u=SIMPLE_STATUS[c.level],p=fmt.monthYear(State.currentMonth,State.currentYear).split(/\s|\//)[0].toLowerCase(),f=e>=0,v=i===0,y=v?`${f?"Sobrou":"Faltou"} em ${p}`:f?`Ainda d\xE1 para gastar em ${p}`:`Falta dinheiro para fechar ${p}`,g=Math.max(1,t,a+s),h=Math.min(100,a/g*100),m=Math.min(100-h,s/g*100),$=Math.max(0,100-h-m),k=f?o&&n>0?`Cerca de <strong class="money-num">${fmt.currency(n)}</strong> por dia at\xE9 o fim do m\xEAs.`:"J\xE1 descontamos as contas que ainda faltam pagar.":"As contas do m\xEAs somam mais do que o dinheiro que entra.",P=l?` O maior gasto ${v?"foi":"at\xE9 agora \xE9"} <strong>${escapeHtml(l.name)}</strong>: <strong class="money-num">${fmt.currency(l.amount)}</strong>.`:"";return`
    <section class="sd-card sd-hero sd-hero-${u.cls}" aria-label="Resumo do m\xEAs">
      <div class="sd-hero-top">
        <span class="sd-status sd-status-${u.cls}">${u.icon} ${u.label}</span>
      </div>

      <div class="sd-hero-question">${escapeHtml(y)}</div>
      <div class="sd-hero-value money-num ${f?"":"neg"}">${fmt.currency(Math.abs(e))}</div>
      <div class="sd-hero-sub">${k}${P}</div>
      ${d>0&&!v?`
        <div class="sd-hero-note">
          <span>${f?"Este valor ainda n\xE3o desconta":"Al\xE9m disso, h\xE1"} <strong class="money-num">${fmt.currency(d)}</strong> de contas atrasadas de outros meses. Pague essas primeiro.</span>
          <button type="button" class="sd-link" data-open-overdue>Ver contas atrasadas</button>
        </div>`:""}

      <div class="sd-meter" role="img" aria-label="Divis\xE3o do dinheiro do m\xEAs">
        <span class="sd-meter-paid" style="width:${h.toFixed(1)}%"></span>
        <span class="sd-meter-pending" style="width:${m.toFixed(1)}%"></span>
        <span class="sd-meter-free" style="width:${$.toFixed(1)}%"></span>
      </div>
      <div class="sd-meter-legend">
        <span>Entra no m\xEAs <b class="money-num">${fmt.currency(t)}</b></span>
        <span><i class="sd-dot sd-bg-paid"></i>J\xE1 paguei <b class="money-num">${fmt.currency(a)}</b></span>
        <span><i class="sd-dot sd-bg-pending"></i>Falta pagar <b class="money-num">${fmt.currency(s)}</b></span>
        ${f?`<span><i class="sd-dot sd-bg-in"></i>Sobra <b class="money-num">${fmt.currency(e)}</b></span>`:""}
      </div>

      ${_simpleActions()}
    </section>`}r(_simpleHero,"_simpleHero");function _simpleActions(){return`
      <div class="sd-actions">
        <button type="button" class="sd-btn sd-btn-out" data-action="quick-entry" data-type="expense"><span aria-hidden="true">\u2212</span> Gastei</button>
        <button type="button" class="sd-btn sd-btn-in" data-action="quick-entry" data-type="income"><span aria-hidden="true">+</span> Recebi</button>
        <button type="button" class="sd-btn sd-btn-ghost" data-action="open-scanner" title="Ler o QR Code do cupom fiscal">\u{1F4F7} Ler cupom</button>
      </div>`}r(_simpleActions,"_simpleActions");function _simpleChildHero({paidIncome:e,paidExpense:t,pendingExpense:a},s){const o=s.filter(c=>c.type!=="credit"),n=o.reduce((c,l)=>c+(Number(l.balance)||0),0),i=a>n||t>e,d=o.length&&!i?SIMPLE_STATUS.safe:SIMPLE_STATUS.warning;return`
    <section class="sd-card sd-hero sd-hero-${d.cls}" aria-label="Seu dinheiro">
      <div class="sd-hero-top"><span class="sd-status sd-status-${d.cls}">${d.icon} ${d.label}</span></div>
      <div class="sd-hero-question">${o.length?"Voc\xEA tem":"Voc\xEA j\xE1 gastou este m\xEAs"}</div>
      <div class="sd-hero-value money-num">${fmt.currency(o.length?n:t)}</div>
      <div class="sd-hero-sub">
        ${o.length?`J\xE1 gastou <strong class="money-num">${fmt.currency(t)}</strong> este m\xEAs.`:"Pe\xE7a a um respons\xE1vel para cadastrar sua carteira e ver quanto voc\xEA tem."}
        ${a>0?` Ainda falta pagar <strong class="money-num">${fmt.currency(a)}</strong>.`:""}
        ${t>e?"<br>Voc\xEA gastou mais do que recebeu este m\xEAs. Que tal esperar um pouco antes da pr\xF3xima compra?":""}
      </div>
      ${_simpleActions()}
    </section>`}r(_simpleChildHero,"_simpleChildHero");function _simpleTodo({summary:e,unpaidBills:t,openInvoices:a,potentialDuplicates:s}){const o=fmt.dateDb(new Date),n=new Date;n.setDate(n.getDate()+7);const i=fmt.dateDb(n),d=a.map(m=>({_invoice:m.id,description:`Fatura do ${m.card_name||"cart\xE3o"}`,amount:Number(m.amount)||0,date:m.due_date})),c=[...t,...d].map(m=>({...m,_d:String(m.date||"").split(" ")[0]})).sort((m,$)=>m._d.localeCompare($._d)),l=c.filter(m=>m._d&&m._d<=i),u=(l.length?l:c).slice(0,5),p=c.length-u.length,f=e.overduePreviousItems,v=f.reduce((m,$)=>m+($.type==="expense"&&Number($.amount)||0),0),y=s.length,g=r(m=>{const $=m._d&&m._d<o,k=m._d===o,P=$?`Atrasada desde ${H(fmt.date(m._d))}`:k?"Vence hoje":`Vence ${H(fmt.date(m._d))}`;return m._invoice?`
      <li class="sd-todo-item ${$?"late":k?"today":""}">
        <span class="sd-todo-icon" aria-hidden="true">\u{1F4B3}</span>
        <span class="sd-todo-text">
          <span class="sd-todo-name">${escapeHtml(m.description)}</span>
          <span class="sd-todo-when">${P}</span>
        </span>
        <span class="sd-todo-amt money-num">${fmt.currency(m.amount)}</span>
        <button type="button" class="sd-pay btn-dash-pay-invoice" data-invoice-id="${H(m._invoice)}">Pagar fatura</button>
      </li>`:`
      <li class="sd-todo-item priority-item-clickable ${$?"late":k?"today":""}" data-rec-id="${H(m.recurring_item_id||"")}" data-tx-id="${H(m.id||"")}" data-type="expense">
        <span class="sd-todo-icon" aria-hidden="true">${H(m.category_icon||"\u{1F4CB}")}</span>
        <span class="sd-todo-text">
          <span class="sd-todo-name">${escapeHtml(m.description||"Conta")}</span>
          <span class="sd-todo-when">${P}</span>
        </span>
        <span class="sd-todo-amt money-num">${fmt.currency(m.amount)}</span>
        ${hasPixCode(m)?`<button type="button" class="sd-pay sd-pay-pix btn-dash-pix" data-id="${H(m.id)}" title="Pagar com PIX">PIX</button>`:""}
        <button type="button" class="sd-pay btn-dash-pay-now" data-tx-id="${H(m.id)}" data-tx-date="${H(m._d)}">Paguei</button>
      </li>`},"row"),h=f.length?`
      <div class="sd-overdue">
        <span>\u26A0\uFE0F Voc\xEA tem ${f.length} conta${f.length>1?"s":""} de outros meses sem pagar: <b class="money-num">${fmt.currency(v)}</b>. Pague primeiro, para n\xE3o crescer com juros.</span>
        <button type="button" class="sd-pay" data-open-overdue>Ver e pagar</button>
      </div>`:"";return`
    <section class="sd-card sd-todo" aria-label="Para fazer agora">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Para fazer agora</div>
          <div class="sd-muted">${l.length?"Contas atrasadas ou vencendo nos pr\xF3ximos 7 dias":c.length?"Pr\xF3ximas contas do m\xEAs":""}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="recurring">Ver todas</button>
      </div>
      ${h}
      ${u.length?`<ul class="sd-todo-list">${u.map(g).join("")}</ul>`:'<div class="sd-empty">\u2705 <strong>Tudo em dia!</strong><br>Nenhuma conta para pagar neste m\xEAs.</div>'}
      ${p>0?`<button type="button" class="sd-link sd-more" data-action="navigate" data-page="recurring">+ ${p} outra${p>1?"s":""} conta${p>1?"s":""} no m\xEAs</button>`:""}
      ${y?`<div class="sd-todo-extras"><button type="button" class="sd-todo-extra" id="pill-dedup">\u{1F50D} ${y===1?"1 lan\xE7amento parece repetido":`${y} lan\xE7amentos parecem repetidos`} \xB7 conferir</button></div>`:""}
    </section>`}r(_simpleTodo,"_simpleTodo");function _simpleAccountsStrip(e){const t=e.accounts.filter(i=>i.type!=="investment");if(!t.length)return"";const a=t.filter(i=>i.type!=="credit"),s=t.filter(i=>i.type==="credit"),o=a.reduce((i,d)=>i+(Number(d.balance)||0),0),n=r(i=>{const d=BANKS[i.bank]||BANKS.outro,c=i.type==="credit",l=i.user_name?String(i.user_name).split(" ")[0]:"";let u,p,f=!1;if(c){const v=Number(e.cardSpending?.[i.id])||0;u=e.cardMonthlyInvoices?.[i.id]!==void 0?Number(e.cardMonthlyInvoices[i.id]):v,p=`Fatura${i.due_day?` \xB7 vence dia ${H(i.due_day)}`:""}`}else u=Number(i.balance)||0,p="Saldo hoje",f=u<0;return`
      <button type="button" class="sd-acc" data-acc-id="${H(i.id)}" title="${c?"Ver as compras deste cart\xE3o":"Ver o extrato desta conta"}" ${State.permissions?.allow_accounts===0?"disabled":""}>
        <span class="sd-acc-logo" style="background:${H(d.color)}">${H(d.abbr)}</span>
        <span class="sd-acc-text">
          <span class="sd-acc-name">${escapeHtml(i.name)}${l?` <small>\xB7 ${escapeHtml(l)}</small>`:""}</span>
          <span class="sd-acc-label">${p}</span>
        </span>
        <span class="sd-acc-val money-num ${c?"is-invoice":f?"neg":""}">${fmt.currency(u)}</span>
      </button>`},"item");return`
    <section class="sd-card sd-accounts" aria-label="Onde est\xE1 o dinheiro">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Onde est\xE1 o dinheiro</div>
          <div class="sd-muted">Somando as contas: <b class="money-num">${fmt.currency(o)}</b>${s.length?` \xB7 ${s.length} ${s.length>1?"cart\xF5es":"cart\xE3o"}`:""}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="accounts">Ver bancos</button>
      </div>
      <div class="sd-acc-row">${[...a,...s].map(n).join("")}</div>
    </section>`}r(_simpleAccountsStrip,"_simpleAccountsStrip");function _spendingByCategory(e,t="expense"){const a={};for(const s of e){const o=Number(s.amount)||0;if(s.type!==t||o<=0)continue;const n=s.category_name||"Outros";a[n]=a[n]||{name:n,icon:s.category_icon||"\u{1F4B8}",color:s.category_color||"#10b981",amount:0,items:[]},a[n].amount+=o,a[n].items.push(s)}return Object.values(a).sort((s,o)=>o.amount-s.amount)}r(_spendingByCategory,"_spendingByCategory");function _simpleNextStep({coach:e,budgets:t,topCategory:a,bills:s}){const o=fmt.dateDb(new Date),n=s.filter(c=>{const l=String(c.due_date||c.date||"").split(" ")[0];return l&&l<o}),i=FinancialCoach.suggest({coach:e,budgets:t,topCategory:a,late:{count:n.length,total:n.reduce((c,l)=>c+(Number(l.amount)||0),0)},isChild:State.user.profile_type>2,canOpen:r(c=>State.permissions?.["allow_"+c]!==0,"canOpen")});if(!i)return"";const d=i.category?`data-spending-category="${H(i.category)}"`:`data-action="navigate" data-page="${i.page}"`;return`
    <section class="sd-card sd-next" aria-label="Pr\xF3ximo passo">
      <span class="sd-next-icon" aria-hidden="true">${i.icon}</span>
      <div class="sd-next-text">
        <div class="sd-card-title">Pr\xF3ximo passo</div>
        <p>${escapeHtml(i.text)}</p>
      </div>
      ${i.button?`<button type="button" class="sd-btn sd-btn-ghost" ${d}>${i.button}</button>`:""}
    </section>`}r(_simpleNextStep,"_simpleNextStep");function _simpleWhereMoneyWent(e){const a=e.reduce((o,n)=>o+n.amount,0),s=r(o=>Math.round(o.amount/a*100),"share");return`
    <section class="sd-card" aria-label="Para onde foi o dinheiro">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Para onde foi o dinheiro</div>
          <div class="sd-muted">${e.length?`De cada R$ 100 gastos, R$ ${s(e[0])} s\xE3o de <b>${escapeHtml(e[0].name)}</b>. Toque em um tipo para ver os gastos.`:"Os maiores gastos do m\xEAs aparecem aqui"}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="budget">Limites</button>
      </div>
      ${e.length?`<ul class="sd-cats">${e.map((o,n)=>`
          <li ${n>=5?"hidden":""}>
            <button type="button" class="sd-cat" data-spending-category="${H(o.name)}">
              <span class="sd-cat-icon" style="background:${H(o.color)}22">${H(o.icon)}</span>
              <span class="sd-cat-body">
                <span class="sd-cat-line"><span class="sd-cat-name">${escapeHtml(o.name)}</span><b class="money-num">${fmt.currency(o.amount)}</b></span>
                <span class="sd-bar"><span style="width:${s(o)}%;background:${H(o.color)}"></span></span>
              </span>
              <span class="sd-cat-go" aria-hidden="true">\u203A</span>
            </button>
          </li>`).join("")}</ul>
        ${e.length>5?`<button type="button" class="sd-link sd-more" id="sd-more-cats">Ver mais ${e.length-5}</button>`:""}`:'<div class="sd-empty">Nenhum gasto lan\xE7ado neste m\xEAs ainda.</div>'}
    </section>`}r(_simpleWhereMoneyWent,"_simpleWhereMoneyWent");function openCategorySpendingModal(e,t,a,s="expense"){const o=_spendingByCategory(t,s).find(l=>l.name===e),n=a.find(l=>l.category_name===e&&Number(l.amount)>0),i=(o?.items||[]).sort((l,u)=>(Number(u.amount)||0)-(Number(l.amount)||0)),d=State.permissions?.allow_recurring!==0;let c="";if(n){const l=Number(n.amount)-(Number(n.spent)||0);c=`Limite combinado: <b class="money-num">${fmt.currency(n.amount)}</b>. Contando o que j\xE1 foi pago, ${l>=0?"ainda restam":"passou"} <b class="money-num">${fmt.currency(Math.abs(l))}</b>.`}Modal.open(`${e} em ${fmt.monthYear(State.currentMonth,State.currentYear)}`,`
    <div class="cat-spend">
      <div class="cat-spend-total">${i.length} ${s==="income"?i.length===1?"entrada":"entradas":i.length===1?"gasto":"gastos"}, somando <b class="money-num">${fmt.currency(o?.amount||0)}</b></div>
      ${c?`<p class="cat-spend-limit">${c}</p>`:""}
      ${i.length?`<ul>${i.map(l=>`
        <li><button type="button" class="cat-spend-item" data-tx-id="${H(l.id)}" data-rec-id="${H(l.recurring_item_id||"")}" ${d?"":"disabled"}>
          <span class="cat-spend-text">
            <strong>${escapeHtml(l.description||e)}</strong>
            <small>${[fmt.date(l.date),l.account_name,l.user_name&&String(l.user_name).split(" ")[0]].filter(Boolean).map(H).join(" \xB7 ")}</small>
          </span>
          <span class="cat-spend-side"><b class="money-num">${fmt.currency(l.amount)}</b><small>${s==="income"?l.is_paid?"Recebido":"A receber":l.is_paid?"Pago":"Falta pagar"}</small></span>
        </button></li>`).join("")}</ul>`:"<p>Nada deste tipo no m\xEAs.</p>"}
    </div>`),document.querySelectorAll(".cat-spend-item").forEach(l=>{l.onclick=()=>{Modal.close(),goToTransaction({recurringId:l.dataset.recId,txId:l.dataset.txId,type:s})}})}r(openCategorySpendingModal,"openCategorySpendingModal");function _simpleMonthCompare(e){const t=Array.isArray(e)?e:[],a=new Date,s=a.getFullYear()*12+a.getMonth()-(State.currentYear*12+State.currentMonth-1),o=t.length-1-s,n=o>=0&&o<t.length?t[o]:null,i=o-1>=0&&o-1<t.length?t[o-1]:null,d=Math.max(1,...t.map(l=>Math.max(Number(l.expense)||0,Number(l.income)||0)));let c="Aqui voc\xEA v\xEA se est\xE1 gastando mais ou menos que nos meses anteriores.";if(n&&i&&(Number(i.expense)||0)>0){const l=(Number(n.expense)||0)-(Number(i.expense)||0),u=Math.round(Math.abs(l)/Number(i.expense)*100);c=l<=0?`At\xE9 agora voc\xEA gastou <b class="money-num">${fmt.currency(Math.abs(l))}</b> a menos que no m\xEAs passado (${u}% menos). \u{1F44F}`:`At\xE9 agora voc\xEA gastou <b class="money-num">${fmt.currency(l)}</b> a mais que no m\xEAs passado (${u}% mais).`}return`
    <section class="sd-card" aria-label="Compara\xE7\xE3o com meses anteriores">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Comparado aos \xFAltimos meses</div>
          <div class="sd-muted">${c}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="reports">An\xE1lises</button>
      </div>
      ${t.length?`
        <div class="sd-spark" role="img" aria-label="Entradas e gastos dos \xFAltimos ${t.length} meses">
          ${t.map((l,u)=>`
            <div class="sd-spark-col ${u===o?"current":""}" title="${H(l.month)}: entrou ${H(fmt.currency(l.income))}, saiu ${H(fmt.currency(l.expense))}">
              <div class="sd-spark-bars">
                <span class="in" style="height:${Math.round((Number(l.income)||0)/d*100)}%"></span>
                <span class="out" style="height:${Math.round((Number(l.expense)||0)/d*100)}%"></span>
              </div>
              <span class="sd-spark-lbl">${H(String(l.month).split(/[ .\/]/)[0])}</span>
            </div>`).join("")}
        </div>
        <div class="sd-meter-legend"><span><i class="sd-dot sd-bg-in"></i>Entrou</span><span><i class="sd-dot sd-bg-out"></i>Saiu</span></div>`:""}
    </section>`}r(_simpleMonthCompare,"_simpleMonthCompare");async function renderCaculaDashboard(e){document.body.classList.add("cacula-layout");const t={userId:State.user.id,month:State.currentMonth,year:State.currentYear},[a,s,o,n]=await Promise.all([window.api.dashboard.getSummary(t),window.api.budgets.getAll(t),window.api.reports.getCashflow(t).catch(()=>[]),window.api.goals.getSimulations(State.user.id).catch(()=>[])]),i=(Array.isArray(n)?n:[]).filter(m=>m.is_family&&!m.is_completed).slice(0,2),d=a.expense||0,c=s.reduce((m,$)=>m+$.amount,0),l=c>0?Math.round(d/c*100):0,u=a.accounts.filter(m=>m.type!=="credit"),p=u.reduce((m,$)=>m+(Number($.balance)||0),0),f=(Array.isArray(o)?o:[]).filter(m=>m.type==="expense").slice(0,5),[v,y,g,h]=c<=0?["\u{1F91D}","Pe\xE7a aos seus pais para combinar um limite com voc\xEA.","feedback-good","#10b981"]:l>100?["\u{1F62E}","Passou do combinado. Converse com seus pais.","feedback-over","#ec4899"]:l>85?["\u{1F6A8}","Est\xE1 quase no fim do combinado. Pense bem antes de gastar!","feedback-danger","#ef4444"]:l>50?["\u{1F9D0}","Voc\xEA j\xE1 usou mais da metade do combinado.","feedback-warn","#f59e0b"]:l>25?["\u{1F642}","Voc\xEA est\xE1 indo bem!","feedback-good","#10b981"]:["\u{1F680}","Muito bem! Voc\xEA gastou pouco este m\xEAs.","feedback-good","#10b981"];e.innerHTML=`
    <div class="cacula-dashboard-container">
      <div class="cacula-header">
        <div class="cacula-avatar-badge">${renderAvatarHtml(State.user,72)}</div>
        <h2 class="cacula-welcome">Ol\xE1, ${H(State.user.name.split(" ")[0])}! \u{1F44B}</h2>
        ${u.length?`<p class="cacula-balance">Voc\xEA tem <strong>${fmt.currency(p)}</strong></p>`:""}
      </div>

      <div class="cacula-hero-button-section">
        <button class="cacula-hero-btn" id="btn-cacula-quick-expense">
          <span class="cacula-btn-icon">\u270F\uFE0F</span>
          <span class="cacula-btn-text">Anotar um gasto</span>
        </button>
      </div>

      ${c>0?`
      <div class="cacula-progress-section">
        <div class="cacula-radial-progress-wrapper">
          <svg class="cacula-radial-svg" viewBox="0 0 100 100">
            <circle class="cacula-radial-bg" cx="50" cy="50" r="40"></circle>
            <circle class="cacula-radial-fill" cx="50" cy="50" r="40" style="stroke-dasharray: 251.2; stroke-dashoffset: ${251.2-251.2*Math.min(l,100)/100}; stroke: ${h};"></circle>
          </svg>
          <div class="cacula-radial-text-wrap">
            <span class="cacula-radial-percentage">${l}%</span>
            <span class="cacula-radial-label">j\xE1 gasto</span>
          </div>
        </div>
      </div>`:""}

      <div class="cacula-cards-grid">
        <div class="cacula-card card-expense">
          <span class="cacula-card-emoji">\u{1F4B8}</span>
          <div class="cacula-card-info">
            <span class="cacula-card-title">J\xE1 gastou</span>
            <span class="cacula-card-val">${fmt.currency(d)}</span>
          </div>
        </div>
        ${c>0?`
        <div class="cacula-card card-limit">
          <span class="cacula-card-emoji">\u{1F3AF}</span>
          <div class="cacula-card-info">
            <span class="cacula-card-title">Combinado com seus pais</span>
            <span class="cacula-card-val">${fmt.currency(c)}</span>
          </div>
        </div>`:""}
      </div>

      <div class="cacula-feedback-card ${g}">
        <span class="cacula-feedback-icon">${v}</span>
        <span class="cacula-feedback-message">${y}</span>
      </div>

      ${i.length?`
      <div class="cacula-last">
        <h3>A fam\xEDlia est\xE1 juntando para</h3>
        ${i.map(m=>`<div><span>${H(m.icon||"\u{1F3AF}")} ${H(m.name)}</span><strong>${Math.round(m.progressPct)}%</strong></div>`).join("")}
      </div>`:""}

      ${f.length?`
      <div class="cacula-last">
        <h3>Com o que voc\xEA gastou</h3>
        ${f.map(m=>`<div><span>${H(m.description||"Gasto")}</span><strong>${fmt.currency(m.amount)}</strong></div>`).join("")}
      </div>`:""}

      <div style="text-align: center; margin-top: 24px;">
        <button class="btn btn-secondary" id="btn-cacula-logout">Sair</button>
      </div>
    </div>
  `,document.getElementById("btn-cacula-logout").onclick=logout,document.getElementById("btn-cacula-quick-expense").onclick=()=>{openCaculaQuickExpenseModal(a.accounts)}}r(renderCaculaDashboard,"renderCaculaDashboard");function openCaculaQuickExpenseModal(e){const t=e.filter(n=>n.type!=="credit");if(t.length===0){toast("Pe\xE7a aos seus pais para criar sua carteira no app.","error");return}const a=t[0];Modal.open("Anotar um gasto",`
    <div style="text-align: center; margin-bottom: 16px;">
      <span style="font-size: 48px;">\u{1F366}</span>
      <p style="font-size: 13px; color: var(--text-muted); margin-top: 8px;">O que voc\xEA comprou?</p>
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
      <button class="btn btn-primary" id="cacula-expense-save">Salvar</button>
    </div>
  `);let s="Lanche \u{1F354}";const o=document.querySelectorAll("#cacula-chips .cacula-chip");o.forEach(n=>{n.onclick=()=>{o.forEach(i=>i.classList.remove("selected")),n.classList.add("selected"),s=`${n.dataset.value} ${n.dataset.icon}`,document.getElementById("cacula-expense-description").value=s}}),document.getElementById("cacula-expense-cancel").onclick=Modal.close,document.getElementById("cacula-expense-save").onclick=async()=>{const n=parseFloat(document.getElementById("cacula-expense-amount").value);if(isNaN(n)||n<=0){toast("Digite quanto custou.","error");return}const i=await window.api.categories.getAll(State.user.id),d=s.toLowerCase();let c=i.find(p=>p.name.toLowerCase().includes("lazer"))||i[0];d.includes("lanche")||d.includes("doce")?c=i.find(p=>p.name.toLowerCase().includes("aliment")||p.name.toLowerCase().includes("lanche"))||c:d.includes("escola")||d.includes("material")?c=i.find(p=>p.name.toLowerCase().includes("educa"))||c:d.includes("brinquedo")&&(c=i.find(p=>p.name.toLowerCase().includes("lazer")||p.name.toLowerCase().includes("outros"))||c);const l={user_id:State.user.id,account_id:a.id,category_id:c?c.id:null,type:"expense",amount:n,description:s,date:fmt.dateDb(new Date),is_paid:1,is_avulso:1},u=await window.api.transactions.create(l);u.success?(toast("Anotado! \u{1F31F}"),Modal.close(),renderDashboard()):toast("N\xE3o deu para salvar: "+(u.error||"tente de novo"),"error")}}r(openCaculaQuickExpenseModal,"openCaculaQuickExpenseModal");function openSmartQuickEntry(e="expense",t=null){MobileQuickEntry.open(e,t)}r(openSmartQuickEntry,"openSmartQuickEntry");const privacyButtonLabel=r(()=>document.body.classList.contains("privacy-blur")?"\u{1F648} Mostrar valores":"\u{1F441}\uFE0F Ocultar valores","privacyButtonLabel");function togglePrivacyMode(){const e=document.body.classList.toggle("privacy-blur");localStorage.setItem("ff_privacy_blur",e?"1":"0"),document.querySelectorAll(".privacy-eye-btn").forEach(t=>{t.textContent=privacyButtonLabel()})}r(togglePrivacyMode,"togglePrivacyMode"),localStorage.getItem("ff_privacy_blur")==="1"&&document.body?.classList.add("privacy-blur");async function renderDashboard(){const e=document.getElementById("page-dashboard");if(!e)return;if(localStorage.getItem("ff_privacy_blur")==="1"&&document.body.classList.add("privacy-blur"),State.user.profile_type===5){await renderCaculaDashboard(e);return}const t=(State.user?.name||"Usu\xE1rio").split(" ")[0],a=document.documentElement.getAttribute("data-theme")==="light";e.innerHTML=`
    <div class="fintech-topbar">
      <div class="fintech-topbar-left">
        <div>
          <div class="fintech-greeting-row">
            <h2 class="fintech-greeting">Ol\xE1, ${escapeHtml(t)}</h2>
            ${State.familyName?`<span class="dash-family-pill">\u{1F3E0} ${escapeHtml(State.familyName)}</span>`:""}
          </div>
          <p class="fintech-sub" id="dash-subtitle">Carregando resumo do m\xEAs...</p>
        </div>
      </div>

      <div class="fintech-topbar-right">
        <div class="fintech-segmented-tabs" id="dashboard-tabs" ${State.user.profile_type>2?"hidden":""}>
          <button class="fintech-seg-btn ${State.activeDashTab==="mensal"?"active":""}" data-tab="mensal">Meu M\xEAs</button>
          <button class="fintech-seg-btn ${State.activeDashTab==="geral"?"active":""}" data-tab="geral">Tudo o que temos</button>
        </div>
        <div id="dash-period-wrapper"></div>
        <button type="button" class="fintech-util-pill privacy-eye-btn" id="dash-privacy-btn" title="Ocultar ou mostrar valores em R$">
          ${privacyButtonLabel()}
        </button>
        <button type="button" class="fintech-util-pill" id="dash-theme-pill" title="Trocar entre tela clara e escura">
          ${a?"\u{1F319} Escuro":"\u2600\uFE0F Claro"}
        </button>
      </div>
    </div>

    <div id="dashboard-tab-content" class="dashboard-view-fade"></div>
  `,document.getElementById("dash-privacy-btn").addEventListener("click",togglePrivacyMode),document.getElementById("dash-theme-pill").addEventListener("click",()=>{document.getElementById("app-theme-toggle")?.click(),setTimeout(()=>renderDashboard(),40)}),document.querySelectorAll("#dashboard-tabs .fintech-seg-btn").forEach(s=>{s.onclick=()=>{const o=s.getAttribute("data-tab");State.activeDashTab!==o&&(State.activeDashTab=o,State.charts.patrimony&&(State.charts.patrimony.destroy(),delete State.charts.patrimony),renderDashboard())}}),State.activeDashTab==="mensal"?await renderMonthlyDashboardTab():await renderGeneralDashboardTab()}r(renderDashboard,"renderDashboard");async function renderMonthlyDashboardTab(){const e=State.user.id,t=State.currentMonth,a=State.currentYear;document.getElementById("dash-subtitle").innerText=`Como est\xE1 o dinheiro em ${fmt.monthYear(t,a)}`,document.getElementById("dash-period-wrapper").replaceChildren(buildPeriodSelector(renderDashboard));const s=State.dashboardCardMemberFilter||"all",o=s==="all",n=r((w,C)=>window.api.invoices.getMonthly({userId:e,month:w,year:C}).catch(()=>[]),"invoicesOf"),[i,d]=t===1?[12,a-1]:[t-1,a],[c,l,u,p,f,v,y,g]=await Promise.all([window.api.dashboard.getSummary({userId:e,month:t,year:a}),window.api.dashboard.getMonthlyChart({userId:e,months:6}),window.api.reports.getCashflow({userId:e,month:t,year:a}),window.api.sync.findDuplicates({familyId:State.user.family_id||State.user.familyId||1,userId:e,daysWindow:45,minScore:75}).catch(()=>[]),n(t,a),n(i,d),window.api.budgets.getAll({userId:o?e:Number(s),month:t,year:a}).catch(()=>[]),(State.user.profile_type>2?window.api.house.getMine({month:t,year:a}):window.api.house.getFamily({month:t,year:a})).catch(()=>null)]),h=c.accounts||[],m=u||[],$=[...(v||[]).filter(w=>w.due_date>=fmt.todayUtc()),...f||[]];h.length>0&&(State.accounts=h);const k=new Map;for(const w of[...h,...m])w.user_name&&w.user_id&&!k.has(w.user_id)&&k.set(w.user_id,{id:w.user_id,name:w.user_name,color:w.user_avatar_color||"#10b981"});const P=[...k.values()],M=r(w=>String(w)===String(s),"isMember"),_=r(w=>o?w:w.filter(C=>M(C.user_id)),"ofMember"),A=_(h),D=_(m),E={...c,income:0,expense:0,pending:0,accounts:A,overduePreviousItems:_(c.overduePreviousItems||[])},b=new Set(h.filter(w=>w.type==="credit").map(w=>w.id)),x=new Set(A.filter(w=>w.type==="credit").map(w=>w.id)),S=Array.isArray(y)?y:[],B=document.getElementById("dashboard-tab-content");renderSimpleHomeDashboard(B,{members:P,activeMemberFilter:s,activeMemberName:!o&&P.find(w=>M(w.id))?.name||null,summary:E,monthly:l,txs:D,potentialDuplicates:(p||[]).filter(w=>o||M(w.user_id_1)||M(w.user_id_2)),unpaidBills:D.filter(w=>w.type==="expense"&&(w.is_paid===0||w.is_paid===!1)&&!b.has(w.account_id)),openInvoices:$.filter(w=>!w.is_paid&&Number(w.amount)>0&&(o||x.has(w.card_account_id))),coach:FinancialCoach.analyze({summary:E,txs:D,month:t,year:a}),budgets:S,house:g}),bindDashboardEvents(B,{overdueItems:E.overduePreviousItems,txs:D,budgets:S,invoices:$,accounts:h})}r(renderMonthlyDashboardTab,"renderMonthlyDashboardTab");async function renderGeneralDashboardTab(){document.getElementById("dash-subtitle").innerText="O dinheiro da fam\xEDlia hoje, o que falta pagar nos cart\xF5es e os cofrinhos";const[e,t]=await Promise.all([window.api.dashboard.getGeneralSummary({userId:State.user.id}),window.api.reports.getPatrimony({userId:State.user.id})]),a=e.accounts.filter(d=>d.type==="credit").length,s=e.accounts.length-a,o=e.goals.reduce((d,c)=>d+(c.current_amount||0),0);document.getElementById("dashboard-tab-content").innerHTML=`
    <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); margin-bottom: 20px">
      <div class="kpi-card kpi-protagonist-ok">
        <div class="kpi-label">O que sobra pagando os cart\xF5es</div>
        <div class="kpi-value money-num" style="color:var(--accent-light)">${fmt.currency(e.netWorth)}</div>
        <div class="kpi-sub">dinheiro nas contas menos as faturas</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Dinheiro nas contas</div>
        <div class="kpi-value money-num">${fmt.currency(e.netWorth+e.creditCardBalance)}</div>
        <div class="kpi-sub">${s} ${s===1?"conta":"contas"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Falta pagar nos cart\xF5es</div>
        <div class="kpi-value money-num" style="color:#ef4444">${fmt.currency(e.creditCardBalance)}</div>
        <div class="kpi-sub">${a} ${a===1?"cart\xE3o":"cart\xF5es"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Guardado em cofrinhos</div>
        <div class="kpi-value money-num" style="color:#a855f7">${fmt.currency(o)}</div>
        <div class="kpi-sub">${e.goals.length} ${e.goals.length===1?"cofrinho":"cofrinhos"}</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 340px), 1fr));gap:16px;margin-bottom:16px">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div style="font-size:15px;font-weight:800;color:var(--text-primary);">\u{1F3AF} Cofrinhos & Sonhos</div>
          <button type="button" class="btn btn-secondary btn-sm" data-action="navigate" data-page="goals">Ver cofrinhos \u2192</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;padding-right:4px">
          ${e.goals.length===0?'<div class="no-data">Nenhum cofrinho criado ainda.<br><small>Crie um para imprevistos, uma viagem ou um sonho.</small></div>':e.goals.map(renderDashboardGoalItem).join("")}
        </div>
      </div>

      <div class="chart-card">
        <div style="font-size:15px;font-weight:800;color:var(--text-primary);margin-bottom:12px;">Como isso mudou nos \xFAltimos 12 meses</div>
        <canvas id="chart-patrimony" style="max-height:240px"></canvas>
      </div>
    </div>
  `;const n=document.getElementById("chart-patrimony").getContext("2d"),i=n.createLinearGradient(0,0,0,200);i.addColorStop(0,"rgba(16, 185, 129, 0.35)"),i.addColorStop(1,"rgba(16, 185, 129, 0.0)"),State.charts.patrimony=new Chart(n,{type:"line",data:{labels:t.map(d=>d.month),datasets:[{label:"O que sobra pagando os cart\xF5es",data:t.map(d=>d.net),borderColor:"#10b981",backgroundColor:i,fill:!0,tension:.35,borderWidth:3,pointBackgroundColor:"#10b981",pointRadius:4,pointHoverRadius:6}]},options:chartOptions("line")})}r(renderGeneralDashboardTab,"renderGeneralDashboardTab");function renderDashboardGoalItem(e){const t=e.target_amount>0?Math.min(100,Math.round(e.current_amount/e.target_amount*100)):0,a=Math.max(0,e.target_amount-e.current_amount),s={general:"\u{1F3AF}",emergency_fund:"\u{1F6E1}\uFE0F",dream:"\u2728",investment:"\u{1F4C8}",purchase:"\u{1F697}",debt_payoff:"\u{1F4B3}"},o=e.icon||s[e.goal_type]||"\u{1F3AF}";return`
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
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px 10px;font-size:12px;color:var(--text-secondary)">
          <span>Guardado: <b class="money-num">${fmt.currency(e.current_amount)}</b> de ${fmt.currency(e.target_amount)}</span>
          <span>Falta: <b class="money-num">${fmt.currency(a)}</b></span>
        </div>
      </div>
    </div>`}r(renderDashboardGoalItem,"renderDashboardGoalItem");function bindDashboardEvents(e,{overdueItems:t,txs:a,budgets:s,invoices:o,accounts:n}){e.querySelectorAll(".dash-filter-chip").forEach(c=>{c.onclick=()=>{State.dashboardCardMemberFilter=c.dataset.memberFilter,renderDashboard()}}),e.querySelectorAll(".btn-dash-pay-now").forEach(c=>{c.onclick=l=>{l.preventDefault(),l.stopPropagation();const u=parseInt(c.dataset.txId,10);u&&openPaymentModal(u,c.dataset.txDate||null,()=>renderDashboard())}}),e.querySelectorAll(".btn-dash-pix").forEach(c=>{c.onclick=l=>{l.preventDefault(),l.stopPropagation();const u=parseInt(c.dataset.id,10);u&&openPixPaymentModal(u,()=>renderDashboard())}});const i=e.querySelector("#pill-dedup");i&&(i.onclick=()=>openDeduplicationModal()),e.querySelectorAll(".btn-dash-pay-invoice").forEach(c=>{c.onclick=()=>{const l=o.find(u=>u.id===Number(c.dataset.invoiceId));l&&openPayInvoiceModal(l,n)}}),e.querySelectorAll("[data-open-overdue]").forEach(c=>{c.onclick=()=>showOverdueList(e.querySelector("#dash-alerts-expanded-container"),t,n)}),bindGoToTransaction(e,".priority-item-clickable"),e.querySelectorAll(".sd-acc").forEach(c=>{c.onclick=()=>openAccountHubModal(parseInt(c.dataset.accId,10))}),e.querySelectorAll("[data-spending-category]").forEach(c=>{c.onclick=()=>openCategorySpendingModal(c.dataset.spendingCategory,a,s)});const d=e.querySelector("#sd-more-cats");d&&(d.onclick=()=>{e.querySelectorAll(".sd-cats [hidden]").forEach(c=>{c.hidden=!1}),d.remove()})}r(bindDashboardEvents,"bindDashboardEvents");function bindGoToTransaction(e,t){e.querySelectorAll(t).forEach(a=>{a.onclick=s=>{s.preventDefault();const{recId:o,txId:n,type:i,month:d,year:c}=a.dataset;goToTransaction({recurringId:o,txId:n,type:i||"expense",month:d===void 0?State.currentMonth:parseInt(d,10),year:c===void 0?State.currentYear:parseInt(c,10)})}})}r(bindGoToTransaction,"bindGoToTransaction");function showOverdueList(e,t,a){const s=r(()=>{e.style.display="none",e.innerHTML=""},"close");e.style.display="block",e.innerHTML=`
    <div class="card overdue-container" style="border: 1px solid rgba(245, 158, 11, 0.4); background: var(--warning-dim); padding: 16px; border-radius: var(--radius);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <div style="font-size: 13px; font-weight: 800; color: var(--warning);">\u26A0\uFE0F Contas de meses anteriores que faltam pagar (${t.length})</div>
        <button class="btn btn-secondary btn-sm" id="btn-close-expanded-alerts">\u2715 Fechar</button>
      </div>
      <div class="overdue-items-list" style="max-height: 240px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px;">
        ${t.map(o=>{const[n,i]=(o.date||"").split("-"),d=o.invoice_year||n,c=o.invoice_month||parseInt(i,10),l=o.type==="expense";return`
            <div class="overdue-item-row" data-tx-id="${H(o.id)}" data-rec-id="${H(o.recurring_item_id||"")}" data-type="${H(o.type)}" data-month="${H(c)}" data-year="${H(d)}" style="background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; cursor: pointer;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <span class="badge" style="font-size: 12px; padding: 2px 6px;">\u{1F4C5} ${H(fmt.monthYear(c,d))}</span>
                <span style="font-size: 14px; font-weight: 700; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(o.description||o.rec_name||"")}</span>
              </div>
              <div class="money-num" style="font-size: 12.5px; font-weight: 800; color: ${l?"#ef4444":"var(--accent-light)"};">
                ${l?"\u2212 ":"+ "}${fmt.currency(o.amount)}
              </div>
              <button type="button" class="sd-pay" data-pay-tx="${H(o.id)}" data-pay-date="${H(String(o.date||"").split(" ")[0])}" ${o.invoice_month?`data-card-id="${H(o.account_id)}" data-invoice-month="${H(o.invoice_month)}" data-invoice-year="${H(o.invoice_year)}"`:""}>${o.invoice_month?"Pagar fatura":l?"Paguei":"Recebi"}</button>
            </div>
          `}).join("")}
      </div>
    </div>
  `,e.querySelector("#btn-close-expanded-alerts").onclick=s,bindGoToTransaction(e,".overdue-item-row"),e.querySelectorAll(".sd-pay").forEach(o=>{o.onclick=async n=>{n.stopPropagation();const{cardId:i,invoiceMonth:d,invoiceYear:c}=o.dataset;if(i){const u=(await window.api.invoices.getMonthly({userId:State.user.id,month:Number(d),year:Number(c)})).find(p=>p.card_account_id===Number(i)&&!p.is_paid);u?openPayInvoiceModal(u,a):renderDashboard();return}openPaymentModal(Number(o.dataset.payTx),o.dataset.payDate,()=>renderDashboard())}}),e.scrollIntoView({behavior:"smooth",block:"center"})}r(showOverdueList,"showOverdueList");const MobileShell={isMobile:!1,init(){this.detectDevice(),this.initBottomNav(),this.initMoreDrawer(),window.addEventListener("resize",()=>this.detectDevice()),window.addEventListener("orientationchange",()=>this.detectDevice())},detectDevice(){const e=!!(window.api&&window.api.isElectron);document.body.classList.toggle("is-electron-env",e),document.body.classList.toggle("is-web-env",!e),this.isMobile=window.matchMedia("(max-width: 768px)").matches,document.body.classList.toggle("is-mobile-env",this.isMobile),document.documentElement.classList.toggle("is-mobile-env",this.isMobile)},initBottomNav(){document.querySelectorAll(".mobile-nav-tab").forEach(e=>{e.addEventListener("click",()=>{const{page:t,action:a}=e.dataset;this.toggleMoreDrawer(a==="more"),a==="quick-add"?(vibrateDevice(15),MobileQuickEntry.open("expense")):t&&navigate(t)})})},initMoreDrawer(){document.getElementById("mobile-more-backdrop")?.addEventListener("click",()=>this.toggleMoreDrawer(!1));const e={theme:"app-theme-toggle",sync:"sidebar-sync-btn",logout:"sidebar-logout"};document.querySelectorAll(".mobile-more-item").forEach(t=>{t.addEventListener("click",()=>{const{page:a,action:s}=t.dataset;this.toggleMoreDrawer(!1),a?navigate(a):s==="scanner"?openNFCeScannerModal():document.getElementById(e[s])?.click()})})},toggleMoreDrawer(e){document.getElementById("mobile-more-drawer")?.classList.toggle("open",e),document.getElementById("mobile-more-backdrop")?.classList.toggle("open",e)}};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>MobileShell.init()):MobileShell.init();const MobileQuickEntry=(()=>{let e=null,t="expense",a=null,s=null,o=!1,n="idle";function i(){return e||(e=document.getElementById("mobile-quick-entry-overlay")),e}r(i,"_getOverlay");function d(b="expense",x=null){t=b,s=x,a=null,o=!1,n="idle",y();const S=i();S&&(requestAnimationFrame(()=>{S.classList.add("open")}),S.addEventListener("click",l),setTimeout(()=>{const B=document.getElementById("qe-amount-input");B&&B.focus({preventScroll:!0})},380))}r(d,"open");function c(){const b=i();b&&(b.classList.remove("open"),b.removeEventListener("click",l))}r(c,"close");function l(b){b.target===i()&&c()}r(l,"_onBackdropClick");const u=["qe-amount-input","qe-account","qe-date","qe-installments","qe-desc"];function p(){const b={};for(const x of u){const S=document.getElementById(x);S&&(b[x]=S.value)}return b}r(p,"_readDraft");async function f(){const b=r(B=>!Array.isArray(B)||B.length===0,"missing");if(n!=="idle"||!b(State.accounts)&&!b(State.categories))return;n="loading";const[x,S]=await Promise.all([window.api.accounts.getAll(State.user.id).catch(()=>null),window.api.categories.getAll(State.user.id).catch(()=>null)]);Array.isArray(x)&&(State.accounts=x),Array.isArray(S)&&(State.categories=S),n=Array.isArray(x)&&Array.isArray(S)?"done":"error",y(p())}r(f,"_loadListsOnce");function v(b){const x=r((S,B="")=>`<div class="qe-notice" role="alert"><span>${S}</span>${B}</div>`,"notice");return n==="error"?x("N\xE3o deu para carregar suas contas.",'<button type="button" class="btn btn-secondary btn-sm" id="qe-retry">Tentar de novo</button>'):n!=="done"||b?"":State.user.profile_type>2||State.permissions?.allow_accounts===0?x("Ainda n\xE3o h\xE1 uma conta para anotar. Pe\xE7a ao respons\xE1vel da fam\xEDlia para cadastrar."):x("Para anotar, cadastre uma conta primeiro.",'<button type="button" class="btn btn-primary btn-sm" id="qe-new-account">Cadastrar conta</button>')}r(v,"_noticeHtml");function y(b={}){let x=i();x||(x=document.createElement("div"),x.id="mobile-quick-entry-overlay",x.className="mobile-quick-entry-overlay",document.body.appendChild(x),e=x),f();const S=(State.accounts||[]).filter(T=>T.type!=="credit"&&T.is_active!==0),B=(State.accounts||[]).filter(T=>T.type==="credit"&&T.is_active!==0),w=[...S,...B];let C=s;if(!C){const T=localStorage.getItem("qe_last_account_id");C=T?parseInt(T):w[0]?.id||""}const q=(State.categories||[]).filter(T=>{const j=T.type||"expense";return j===t||j==="both"}),L=o?q:q.slice(0,7),I=L.length<q.length,N=L.map(T=>`
      <div class="qe-cat-chip ${a===T.id?"selected":""}"
           data-action="mqe-select-cat" data-cat-id="${H(T.id)}">
        <span class="qe-cat-emoji">${H(T.icon||"\u{1F4CC}")}</span>
        <span class="qe-cat-name">${H(T.name||"")}</span>
      </div>
    `).join(""),F=I?`<div class="qe-cat-chip" id="qe-more-cats">
           <span class="qe-cat-emoji">\u22EF</span>
           <span class="qe-cat-name">Mais</span>
         </div>`:"";x.innerHTML=`
      <div class="mobile-quick-entry-sheet" id="qe-sheet">
        <div class="quick-entry-handle"></div>

        <div class="quick-entry-header">
          <span class="quick-entry-title">
            ${t==="expense"?"\u{1F4B8} O que voc\xEA gastou?":"\u{1F4B0} O que entrou?"}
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

        ${v(w.length>0)}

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
          <div class="qe-amount-error" id="qe-amount-error" role="alert"></div>
        </div>

        <!-- Grid de Categorias -->
        <div class="quick-entry-cats">
          <div class="qe-cats-label">${t==="expense"?"Tipo de gasto":"Tipo de entrada"}</div>
          <div class="qe-cats-grid" id="qe-cats-grid">
            ${N}${F}
          </div>
          <p class="qe-cats-note" id="qe-cats-note">Sem tipo, este gasto n\xE3o entra nos seus limites.</p>
        </div>

        <!-- Detalhes -->
        <div class="quick-entry-details">
          <div class="qe-field-row">
            <div class="qe-field">
              <label for="qe-account">${t==="expense"?"Pagou com":"Entrou em"}</label>
              <select id="qe-account">${optionsHtml(w,C)}</select>
            </div>
            <div class="qe-field" style="flex:0 0 150px;max-width:150px;">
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
                ${Array.from({length:23},(T,j)=>j+2).map(T=>`<option value="${T}">${T}x</option>`).join("")}
              </select>
            </div>
            <div class="qe-installments-hint" id="qe-installments-hint" aria-live="polite"></div>
          </div>`:""}
          <div class="qe-field">
            <label for="qe-desc">Com o qu\xEA? (se quiser)</label>
            <input type="text" id="qe-desc" placeholder="Ex: Supermercado, Aluguel..." autocomplete="off" />
          </div>
        </div>

        <!-- Bot\xE3o Salvar + Link para Modo Completo -->
        <button
          class="quick-entry-submit"
          id="qe-submit-btn"
          data-action="mqe-submit"></button>
        <button type="button" class="qe-advanced-link" data-action="mqe-open-full">
          Mais op\xE7\xF5es: agendar, PIX, juros \u2192
        </button>
      </div>
    `;for(const[T,j]of Object.entries(b)){const U=document.getElementById(T);U&&j&&(U.value=j)}g();const O=document.getElementById("qe-retry");O&&(O.onclick=()=>{n="idle",f()});const z=document.getElementById("qe-new-account");z&&(z.onclick=()=>{c(),openAccountModal()});const R=document.getElementById("qe-more-cats");R&&(R.onclick=()=>{o=!0,y(p())}),["qe-installments","qe-amount-input","qe-date","qe-account"].forEach(T=>{const j=document.getElementById(T);j&&j.addEventListener(j.tagName==="SELECT"?"change":"input",k)}),k()}r(y,"_render");function g(){document.getElementById("qe-cats-note").hidden=t!=="expense"||!!a}r(g,"_updateCatNote");const h=r((b,x)=>`${fmt.monthName(b).slice(0,3).toLowerCase()}/${String(x).slice(2)}`,"_shortMonthYear"),m=r(b=>(State.accounts||[]).some(x=>x.id===b&&x.type==="credit"),"_isCreditCard");function $(b,x){const S=Math.round(b/x*100)/100,B=Math.round(S*x*100)/100;return{per:S,sum:B}}r($,"_installmentPlan");function k(){const b=document.getElementById("qe-installments-hint"),x=document.getElementById("qe-submit-btn"),S=parseInt(document.getElementById("qe-installments")?.value||"1",10),B=parseFloat(document.getElementById("qe-amount-input")?.value||"0")||0,w=document.getElementById("qe-date")?.value||"",C=m(parseInt(document.getElementById("qe-account")?.value||"0",10));if(x&&!x.disabled&&(x.textContent=t!=="expense"?"\u2713 Salvar entrada":S>1?`\u2713 Salvar compra em ${S}x`:"\u2713 Salvar gasto"),!b)return;if(S<=1){b.textContent=C?"Vai para a fatura do cart\xE3o.":"";return}if(!B){b.textContent=`Digite o valor total da compra; o app divide em ${S}x.`;return}const{per:q,sum:L}=$(B,S),[I,N]=w.split("-").map(Number);let F="";if(I&&N){const z=N-1+(S-1);F=` \xB7 de ${h(N,I)} a ${h(z%12+1,I+Math.floor(z/12))}`}const O=Math.abs(L-B)>=.005?` (total ${fmt.currency(L)})`:"";b.textContent=`${S}x de ${fmt.currency(q)}${O}${F}`}r(k,"_updateInstallmentsHint");function P(b){t=b,a=null,y(p()),requestAnimationFrame(()=>{i()?.classList.add("open"),setTimeout(()=>{document.getElementById("qe-amount-input")?.focus({preventScroll:!0})},100)})}r(P,"_switchType");function M(b){a=a===b?null:b,document.querySelectorAll(".qe-cat-chip").forEach(x=>{x.classList.toggle("selected",parseInt(x.dataset.catId)===a)}),g(),vibrateDevice(10)}r(M,"_selectCat");function _(b){const x=parseFloat(b.value)||0;document.getElementById("qe-amount-error").textContent="",b.style.color=x===0?"var(--text-muted)":t==="expense"?"#ef4444":"#10b981"}r(_,"_onAmountChange");function A(){const b=p();if(parseInt(b["qe-installments"],10)>1){toast("Para compra em parcelas, salve por aqui mesmo.","warning");return}c(),setTimeout(()=>openAvulsoModal(null,null,null,t,{amount:b["qe-amount-input"],date:b["qe-date"],description:b["qe-desc"],accountId:b["qe-account"],categoryId:a,isPaid:!m(parseInt(b["qe-account"],10))||t!=="expense"}),350)}r(A,"_openFullModal");function D(){c(),setTimeout(()=>openNFCeScannerModal(),250)}r(D,"_openScanner");async function E(){const b=parseFloat(document.getElementById("qe-amount-input")?.value||"0"),x=parseInt(document.getElementById("qe-account")?.value||"0"),S=document.getElementById("qe-date")?.value,B=document.getElementById("qe-desc")?.value?.trim()||"";if(!b||b<=0){const L=document.getElementById("qe-amount-input");L&&(document.getElementById("qe-amount-error").textContent=t==="expense"?"Digite quanto foi.":"Digite quanto entrou.",L.focus());return}const w=document.getElementById("qe-submit-btn");w&&(w.disabled=!0,w.textContent="\u23F3 Salvando...");const C=t==="expense"?Math.max(1,parseInt(document.getElementById("qe-installments")?.value||"1",10)||1):1,q=S||fmt.dateDb(new Date);try{x&&localStorage.setItem("qe_last_account_id",x);let L;if(C>1){const[I,N,F]=q.split("-").map(Number),{per:O}=$(b,C),z=(State.categories||[]).find(R=>R.id===a);L=await window.api.recurring.create({user_id:State.user?.id,name:B||z?.name||"Compra parcelada",type:"expense",amount:O,category_id:a||null,account_id:x,due_day:F,is_priority:0,notes:`Compra de ${fmt.currency(b)} em ${C}x (lan\xE7amento r\xE1pido)`,repeat_months:C,start_installment:1,competence_offset:0,created_at:`${fmt.monthDb(I,N)}-01 00:00:00`,is_paid:0})}else L=await window.api.transactions.create({account_id:x,category_id:a||null,type:t,amount:b,date:q,description:B||(t==="expense"?"Gasto":"Entrada"),is_paid:t==="expense"&&m(x)?0:1,is_avulso:1,user_id:State.user?.id||1,family_id:State.family?.id||1});if(L&&L.error)throw new Error(L.error);vibrateDevice([30,20,60]),c(),toast(C>1?`Compra em ${C}x registrada! As parcelas aparecem em Contas & Gastos.`:t==="expense"?"Gasto registrado!":"Entrada registrada!","success"),setTimeout(()=>{State.currentPage==="recurring"?renderRecurring():State.currentPage==="accounts"?renderAccounts():renderDashboard()},220)}catch(L){console.error("[MobileQuickEntry] Erro ao salvar:",L),w&&(w.disabled=!1,w.textContent="Tentar de novo"),toast("N\xE3o deu para salvar: "+(L.message||L),"error")}}return r(E,"_submit"),{open:d,close:c,_selectCat:M,_switchType:P,_openFullModal:A,_openScanner:D,_submit:E,_onAmountChange:_}})();async function showDidacticFeedback(e){if(State.permissions.can_edit_all===1){toast("Salvo!","success");return}if(e.type==="income"){toast("Anotado! Entrou dinheiro para voc\xEA. \u2B50","success");return}if(e.type==="expense")try{const t=e.date.split("-"),a=parseInt(t[0],10),s=parseInt(t[1],10),n=(await window.api.budgets.getAll({userId:State.user.id,month:s,year:a})).find(i=>i.category_id===e.category_id);if(n){const i=n.amount>0?n.spent/n.amount*100:0;n.spent>n.amount?toast(`Passou ${fmt.currency(n.spent-n.amount)} do combinado em ${n.category_name}. Converse com seus pais.`,"warning"):i>=80?toast(`Anotado! Est\xE1 quase no limite de ${n.category_name}: restam ${fmt.currency(n.amount-n.spent)}.`,"warning"):toast(`Anotado! Ainda pode gastar ${fmt.currency(n.amount-n.spent)} em ${n.category_name}.`,"success")}else toast("Anotado! Bom trabalho cuidando do seu dinheiro.","success")}catch(t){console.error("Error showing didactic feedback:",t),toast("Salvo!","success")}else toast("Salvo!","success")}r(showDidacticFeedback,"showDidacticFeedback");async function openAvulsoModal(e,t,a=null,s="expense",o=null){if(typeof e=="string"?(s=e,e=null):e&&typeof e=="object"&&!Array.isArray(e)&&(e.accountId&&(o=o||{},o.accountId=e.accountId),e=null),!Array.isArray(e)||e.length===0)try{const C=await window.api.accounts.getAll(State.user?.id||1);e=Array.isArray(C)?C:[]}catch{e=[]}if(!Array.isArray(t)||t.length===0)if(Array.isArray(State.categories)&&State.categories.length>0)t=State.categories;else try{const C=await window.api.categories.getAll(State.user?.id||1);t=Array.isArray(C)?C:[]}catch{t=[]}const n=!!a;if(n&&!canEditEntry(a)){toast("Voc\xEA s\xF3 pode ver este lan\xE7amento","error");return}const i=o||{},d=n&&a.date?a.date.split(" ")[0]:i.date||fmt.todayUtc(),c=n?a.amount:i.amount||"",l=n?a.description:i.description||"",u=n?a.account_id:i.accountId||e[0]?.id||"";let p=n?a.category_id||"":i.categoryId||"";if(!p&&i.suggestedCategory){const C=i.suggestedCategory.toLowerCase(),q=t.find(L=>L.name.toLowerCase().includes(C)||C.includes(L.name.toLowerCase()));q&&(p=q.id)}const f=n?a.type:i.type||s,v=(n?a.is_paid:i.isPaid!==!1)?"checked":"",y=n&&a.competence_date?a.competence_date.slice(0,7):i.competence||d.slice(0,7);Modal.open(n?"Editar lan\xE7amento":"Anotar gasto ou entrada",`
    <div id="avl-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    
    <div style="margin-bottom: 12px; display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap;">
      ${n?hasPixCode(a)?`
        <button type="button" class="btn btn-secondary btn-sm" id="avl-btn-open-pix" style="font-size: 12px; display: inline-flex; align-items: center; gap: 6px; border-color: rgba(6,182,212,0.4); color: #38bdf8; background: rgba(6,182,212,0.12); padding: 5px 12px; border-radius: 20px; cursor: pointer; font-weight: 700;">
          <span>\u26A1</span> Pagar com PIX
        </button>
      `:"":`
        <button type="button" class="btn btn-secondary btn-sm" id="avl-btn-scan-qr" style="font-size: 12px; display: inline-flex; align-items: center; gap: 6px; border-color: var(--accent); color: var(--accent-light); background: rgba(16,185,129,0.08); padding: 5px 12px; border-radius: 20px; cursor: pointer;">
          <span>\u{1F4F7}</span> Ler cupom ou PDF
        </button>
      `}
    </div>

    <div class="type-toggle" id="avl-type-toggle">
      <button data-type="expense" class="${f==="expense"?"active-expense":""}">\u{1F4B8} Gasto</button>
      <button data-type="income" class="${f==="income"?"active-income":""}">\u{1F4B0} Entrada</button>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor (R$)</label>
        <input type="number" id="avl-amount" step="0.01" min="0" placeholder="0,00" value="${H(c)}">
      </div>
      <div class="form-group">
        <label>Dia</label>
        <input type="date" id="avl-date" value="${H(d)}">
      </div>
    </div>
    <div class="form-group">
      <label>Com o qu\xEA?</label>
      <input type="text" id="avl-desc" placeholder="Ex: Compra no mercado, presente\u2026" value="${H(l)}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Conta ou cart\xE3o</label>
        <select id="avl-account">
          <option value="">Escolha\u2026</option>
          ${optionsHtml(e,u)}
        </select>
      </div>
      <div class="form-group">
        <label>Tipo de gasto</label>
        <select id="avl-category">
          <!-- Preenchido dinamicamente -->
        </select>
        <span class="cf-auto-cat-hint" id="avl-auto-cat-hint" style="display:none;">\u2728 Categoria sugerida pelo hist\xF3rico</span>
      </div>
    </div>
    <div class="form-group">
      <label><input type="checkbox" id="avl-paid" ${v}> J\xE1 foi pago ou recebido</label>
    </div>
    ${moreOptionsHtml(`
      <div class="form-group">
        <label>\xC9 de qual m\xEAs? (ex.: luz de mar\xE7o paga em abril)</label>
        <input type="month" id="avl-competence" value="${H(y)}" title="Exemplo: a luz de mar\xE7o paga em abril se refere a mar\xE7o">
      </div>
      <div class="form-row" id="group-credit-product-row">
        <div class="form-group">
          <label>Como foi pago</label>
          <select id="avl-credit-product">
            <option value="normal" ${!a||a.credit_product==="normal"||!a.credit_product?"selected":""}>\u{1F4B5} Dinheiro da conta</option>
            <option value="banricompras" ${a&&a.credit_product==="banricompras"?"selected":""}>\u{1F6CD}\uFE0F Banricompras (sai em outro dia)</option>
            <option value="credito_minuto" ${a&&a.credit_product==="credito_minuto"?"selected":""}>\u26A1 Empr\xE9stimo do banco (Cr\xE9dito Minuto)</option>
          </select>
        </div>
        <div class="form-group" id="group-due-date" style="${a&&a.credit_product==="banricompras"?"":"display:none"}">
          <label>Dia em que sai da conta</label>
          <input type="date" id="avl-due-date" value="${H(a&&a.due_date?a.due_date:"")}">
        </div>
      </div>
      ${lateFeesFieldsHtml("avl",a)}`,n&&!!(a.interest_rate||a.penalty_fixed_rate||a.credit_product&&a.credit_product!=="normal"||y!==d.slice(0,7)))}
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="avl-cancel">Cancelar</button>
      <button class="btn btn-primary" id="avl-save">Salvar</button>
    </div>
  `);let g=f;const h=r(C=>{const q=document.getElementById("avl-category"),L=t.filter(I=>I.type===C||I.type==="both");q.innerHTML='<option value="">Sem tipo</option>'+optionsHtml(L,q.value||p,I=>`${H(I.icon)} ${H(I.name)}`)},"updateAvulsoCategories");h(f);const m=document.getElementById("avl-desc"),$=document.getElementById("avl-category"),k=document.getElementById("avl-auto-cat-hint");let P=n&&!!a.category_id;$&&$.addEventListener("change",()=>{P=!0,k&&(k.style.display="none")}),m&&typeof TitleSuggester<"u"&&m.addEventListener("input",()=>{if(P||!$)return;const C=TitleSuggester.suggest(m.value,t,g);C&&String($.value)!==String(C)&&($.value=String(C),k&&(k.style.display="inline-block"))});const M=document.getElementById("avl-credit-product"),_=document.getElementById("group-due-date"),A=document.getElementById("avl-date"),D=document.getElementById("avl-due-date"),E=document.getElementById("avl-paid"),b=document.getElementById("avl-competence"),x=attachRealtimeDuplicateChecker({amountInput:document.getElementById("avl-amount"),dateInput:A,descInput:document.getElementById("avl-desc"),accountSelect:document.getElementById("avl-account"),typeGetter:r(()=>g,"typeGetter"),excludeId:a?.id,containerEl:document.getElementById("avl-dup-warning")});let S=n&&!!a.competence_date;b.onchange=()=>{S=!0},A.onchange=()=>{!S&&A.value&&(b.value=A.value.slice(0,7))},M.onchange=()=>{const C=M.value==="banricompras";if(_.style.display=C?"":"none",C&&(E.checked=!1,!D.value&&A.value)){const q=new Date(A.value);q.setDate(q.getDate()+30),D.value=q.toISOString().split("T")[0]}},document.querySelectorAll("#avl-type-toggle button").forEach(C=>{C.onclick=()=>{g=C.dataset.type,document.querySelectorAll("#avl-type-toggle button").forEach(q=>q.className=""),C.className=g==="income"?"active-income":"active-expense",h(g),x()}});const B=document.getElementById("avl-btn-scan-qr");B&&(B.onclick=()=>{Modal.close(),openNFCeScannerModal()});const w=document.getElementById("avl-btn-open-pix");w&&(w.onclick=()=>{Modal.close(),openPixPaymentModal(a)}),document.getElementById("avl-cancel").onclick=Modal.close,document.getElementById("avl-save").onclick=async()=>{try{const C=parseFloat(document.getElementById("avl-amount").value),q=A.value,L=parseInt(document.getElementById("avl-account").value),I=M.value||"normal",N=I==="banricompras"?D.value:null;if(!C||C<=0){toast("Informe o valor","error");return}if(!q){toast("Informe a data","error");return}if(!L){toast("Escolha a conta","error");return}const F=b.value?`${b.value}-01`:null,O={user_id:State.user.id,account_id:L,category_id:parseInt(document.getElementById("avl-category").value)||null,recurring_item_id:n?a.recurring_item_id:null,type:g,amount:C,description:document.getElementById("avl-desc").value,date:q,is_paid:E.checked?1:0,is_avulso:n?a.is_avulso:1,notes:n?a.notes:null,credit_product:I,due_date:N,competence_date:F,interest_rate:parseFloat(document.getElementById("avl-interest-rate").value)||0,interest_type:document.getElementById("avl-interest-type").value||"daily",penalty_fixed_rate:parseFloat(document.getElementById("avl-penalty-fixed-rate").value)||0};n&&(O.id=a.id);const z=n?await window.api.transactions.update(O):await window.api.transactions.create(O);if(z&&z.error){toast(z.error,"error");return}typeof TitleSuggester<"u"&&O.description&&O.category_id&&TitleSuggester.learn(O.description,O.category_id,O.type),await showDidacticFeedback(O),Modal.close(),await refreshActiveView()}catch(C){console.error(C),toast("N\xE3o deu para salvar: "+C.message,"error")}}}r(openAvulsoModal,"openAvulsoModal");async function ensureQRCodeLoaded(){if(!(typeof window.QRCode<"u"))return new Promise(e=>{const t=document.createElement("script");t.src="js/vendor/qrcode.min.js",t.onload=()=>e(),t.onerror=()=>e(),document.head.appendChild(t)})}r(ensureQRCodeLoaded,"ensureQRCodeLoaded");const PIX_QR_STYLE={margin:1,color:{dark:"#000000",light:"#ffffff"}};function _showPixQr(e,t,a){const s=document.getElementById(e);!s||typeof QRCode>"u"||!QRCode.toDataURL||QRCode.toDataURL(t,{width:a,...PIX_QR_STYLE}).then(o=>{s.src=o}).catch(o=>console.error("[Pix QR] Erro ao renderizar QR code:",o))}r(_showPixQr,"_showPixQr");function _pixCodeFromNotes(e){const t=e&&(e.match(/(00020126[0-9A-Za-z.=-]+)/i)||e.match(/(000201[0-9A-Za-z.=-]{30,})/i));return t?t[1].trim():null}r(_pixCodeFromNotes,"_pixCodeFromNotes");const BOLETO_LABELED=/(?:Linha Digit[aá]vel|C[oó]digo de Barras|Boleto)\s*[:\s]*([0-9\s.-]{47,58})/i,BOLETO_CONCESSIONARIA=/\b(8\d{47})\b/,BOLETO_BANCARIO=/\b(\d{47})\b/,BOLETO_PATTERNS_TX=[BOLETO_LABELED,/\b(8\d{11}\s*\d{12}\s*\d{12}\s*\d{12})\b/,BOLETO_CONCESSIONARIA,/\b(\d{5}\.?\d{5}\s+\d{5}\.?\d{6}\s+\d{5}\.?\d{6}\s+\d\s+\d{14})\b/,BOLETO_BANCARIO],BOLETO_PATTERNS_RECURRING=[BOLETO_LABELED,BOLETO_CONCESSIONARIA,BOLETO_BANCARIO];function _boletoFromNotes(e,t){for(const a of e?t:[]){const s=e.match(a);if(s)return s[1].replace(/[^0-9]/g,"")}return null}r(_boletoFromNotes,"_boletoFromNotes");function openPaymentModal(e,t=null,a=null){return openPaymentDateModal(e,t,a)}r(openPaymentModal,"openPaymentModal");async function openPaymentDateModal(e,t,a){await ensureQRCodeLoaded();const s=t?t.split(" ")[0]:fmt.todayUtc();let o=null,n=null;try{const M=await window.api.transactions.getAll({userId:State.user.id});o=M.find(_=>_.id==e),o&&o.recurring_item_id?n=(await window.api.recurring.getAll(State.user.id)).find(A=>A.id==o.recurring_item_id):o||(n=(await window.api.recurring.getAll(State.user.id)).find(A=>A.id==e),n&&(o=M.find(A=>A.recurring_item_id==n.id)))}catch(M){console.error(M)}const i=o?o.date.split(" ")[0]:s,d=o?o.amount:0,c=o?.type==="income",l=o?o.description||"Conta":n?n.name:"Conta",u=o?.pix_code||_pixCodeFromNotes(o?.notes)||_pixCodeFromNotes(n?.notes),p=o?.boleto_code||_boletoFromNotes(o?.notes,BOLETO_PATTERNS_TX)||_boletoFromNotes(n?.notes,BOLETO_PATTERNS_RECURRING),f={interest_rate:o?.interest_rate??(n?n.interest_rate:0),interest_type:o?.interest_type||(n?n.interest_type:"daily"),penalty_fixed_rate:o?.penalty_fixed_rate??(n?n.penalty_fixed_rate:0)},v=calculateProjectedInterest(d,i,s,f),y=o&&o.is_paid&&o.penalty_amount?d+(o.penalty_amount||0)-(o.discount_amount||0):v.projectedAmount;Modal.open(c?"Marcar como recebido":"Marcar como pago",`
    <div style="padding: 14px 16px;">
      <div style="text-align: center; margin-bottom: 14px;">
        <div style="font-size: 15px; font-weight: 800; color: var(--text-primary); margin-bottom: 2px;">${H(l)}</div>
        <div style="font-size: 26px; font-weight: 900; color: var(--accent-light); letter-spacing: -0.02em;">${fmt.currency(d)}</div>
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">${c?"Previsto para":"Vencia em"} <strong>${H(fmt.date(i))}</strong></div>
      </div>

      <!-- PAINEL PIX E BOLETO -->
      <div id="payment-pix-boleto-wrapper" style="margin-bottom: 14px;">
        ${u?`
          <div style="background: linear-gradient(135deg, rgba(6,182,212,0.12), rgba(16,185,129,0.08)); border: 1px solid rgba(6,182,212,0.35); border-radius: var(--radius-sm); padding: 12px; text-align: center; margin-bottom: 10px;">
            <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="btn-toggle-pix-qr" style="font-size: 12px; font-weight: 700; background: linear-gradient(135deg, #0284c7, #0369a1); border: none; padding: 6px 12px; display: inline-flex; align-items: center; gap: 6px;">
                <span>\u{1F4F1}</span> Mostrar QR Code do PIX
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-pix-code" style="font-size: 12px; font-weight: 600; padding: 6px 12px; display: inline-flex; align-items: center; gap: 6px;">
                <span>\u{1F4CB}</span> Copiar c\xF3digo PIX
              </button>
            </div>
            <div id="payment-pix-qr-container" style="margin-top: 8px; display: flex; flex-direction: column; align-items: center;">
              <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">Abra o app do seu banco e aponte a c\xE2mera para o QR Code:</p>
              <img id="payment-pix-qrcode-img" alt="QR Code PIX" style="width: 170px; height: 170px; border-radius: 8px; background: white; padding: 6px; box-shadow: 0 4px 14px rgba(0,0,0,0.25);">
            </div>
          </div>
        `:`
          <div style="background: rgba(255,255,255,0.03); border: 1px dashed var(--border); border-radius: var(--radius-sm); padding: 10px 12px; margin-bottom: 10px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
              <div style="font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 6px;">
                <span>\u26A1</span> <span>Quer pagar com PIX?</span>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-show-pix-input" style="font-size: 12px; padding: 4px 10px;">
                <span>\u26A1</span> Usar c\xF3digo PIX
              </button>
            </div>
            <div id="payment-pix-custom-box" style="display: none; margin-top: 10px;">
              <div style="display: flex; gap: 6px;">
                <input type="text" id="input-custom-pix-code" placeholder="Cole aqui o c\xF3digo PIX" style="flex: 1; padding: 6px 10px; font-size: 12px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary);">
                <button type="button" class="btn btn-primary btn-sm" id="btn-generate-custom-pix" style="font-size: 12px; padding: 6px 12px; background: #0284c7; border: none; font-weight: 700;">Criar QR Code</button>
              </div>
              <div id="payment-pix-custom-qr-wrap" style="display: none; text-align: center; margin-top: 10px;">
                <img id="payment-pix-custom-qrcode-img" style="width: 160px; height: 160px; border-radius: 8px; background: white; padding: 6px; margin: 0 auto; display: block; box-shadow: 0 4px 12px rgba(0,0,0,0.2);">
                <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-custom-pix" style="margin-top: 8px; font-size: 12px;">\u{1F4CB} Copiar c\xF3digo PIX</button>
              </div>
            </div>
          </div>
        `}

        ${p?`
          <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;">
            <div style="font-size: 12px; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; overflow: hidden;">
              <span>\u{1F4C4}</span> <code style="font-size: 12px; color: var(--text-muted); word-break: break-all;">${H(p)}</code>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-pay-barcode" style="font-size: 12px; padding: 4px 10px;">\u{1F4CB} Copiar c\xF3digo de barras</button>
          </div>
        `:""}
      </div>

      <!-- VALORES E DATAS DE PAGAMENTO -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
        <div class="form-group" style="margin-bottom: 0;">
          <label style="font-size:13px;font-weight:700;color:var(--text-secondary)">${c?"Que dia recebeu?":"Que dia pagou?"}</label>
          <input type="date" id="payment-date-input" value="${H(s)}" style="width: 100%; padding: 8px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-raised); color: var(--text-primary); text-align: center; font-weight: 700; font-size: 13px;">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
          <label style="font-size:13px;font-weight:700;color:var(--text-secondary)">${c?"Quanto recebeu? (R$)":"Quanto saiu da conta? (R$)"}</label>
          <input type="number" step="0.01" min="0" id="payment-amount-input" value="${y.toFixed(2)}" style="width: 100%; padding: 8px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-raised); color: var(--text-primary); text-align: center; font-weight: 800; font-size: 14px;">
        </div>
      </div>

      <!-- JUROS OU DESCONTO, EM PALAVRAS -->
      <div id="payment-interest-calc-card" style="margin-bottom: 14px;"></div>

      <div id="payment-summary-box" style="padding: 10px; background: rgba(16, 185, 129, 0.1); border-radius: var(--radius-sm); font-size: 13px; margin-bottom: 14px; text-align: center; border: 1px solid rgba(16, 185, 129, 0.3);">
        <strong>${c?"Vai entrar na conta:":"Vai sair da conta:"}</strong> <span id="payment-total-preview" style="font-weight:700; font-size:15px; color:var(--accent-light);">${fmt.currency(y)}</span>
      </div>

      <div style="display: flex; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="btn-pay-cancel" style="padding: 8px 18px;">Cancelar</button>
        <button class="btn btn-primary" id="btn-pay-confirm" style="background: linear-gradient(135deg, #10b981, #059669); border: none; font-weight: 700; padding: 8px 22px; box-shadow: 0 4px 14px rgba(16,185,129,0.3);">
          ${c?"J\xE1 recebi":"J\xE1 paguei"}
        </button>
      </div>
    </div>
  `);const g=document.getElementById("payment-date-input"),h=document.getElementById("payment-amount-input"),m=document.getElementById("payment-interest-calc-card"),$=document.getElementById("payment-total-preview");let k=!1;h.oninput=()=>{k=!0,P()},g.onchange=()=>{if(!k){const M=calculateProjectedInterest(d,i,g.value,f);h.value=M.projectedAmount.toFixed(2)}P()};function P(){const M=g.value,_=parseFloat(h.value)||0,A=Math.round((_-d)*100)/100;let D=0;if(M&&i){const S=new Date(M+"T00:00:00"),B=new Date(i+"T00:00:00");D=Math.round((S-B)/864e5)}const E=Math.max(0,D),b=Math.max(0,-D);let x="";if(A>.005)x=`
        <div style="background: linear-gradient(135deg, rgba(245,158,11,0.12), rgba(239,68,68,0.08)); border: 1px solid rgba(245,158,11,0.35); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 800; font-size: 13.5px; color: #f59e0b; margin-bottom: 6px;">
            <span>\u26A0\uFE0F</span> ${fmt.currency(A)} a mais${c?"":" de juros e multa"}
          </div>
          <div style="font-size: 12px; color: var(--text-secondary); display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;">
            ${E>0?`<span>\u{1F4C5} <strong>${E} ${E===1?"dia":"dias"} de atraso</strong>, cerca de ${fmt.currency(A/E)} por dia</span>`:"O valor \xE9 maior que o da conta"}
          </div>
        </div>
      `;else if(A<-.005){const S=Math.abs(A);x=`
        <div style="background: linear-gradient(135deg, rgba(16,185,129,0.12), rgba(6,182,212,0.08)); border: 1px solid rgba(16,185,129,0.35); border-radius: var(--radius-sm); padding: 12px; text-align: center;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; font-weight: 800; font-size: 13.5px; color: var(--accent-light); margin-bottom: 6px;">
            <span>\u{1F3F7}\uFE0F</span> ${fmt.currency(S)} ${c?"a menos":"de desconto"}
          </div>
          <div style="font-size: 12px; color: var(--text-secondary);">
            ${b>0?`\u{1F4C5} <strong>${b} ${b===1?"dia":"dias"} antes do vencimento</strong>`:"O valor \xE9 menor que o da conta"}
          </div>
        </div>
      `}else x=`
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px; text-align: center; font-size: 12px; color: var(--text-muted);">
          \u2705 Valor certo da conta, sem juros nem desconto
        </div>
      `;m.innerHTML=x,$.innerText=fmt.currency(_)}r(P,"recalcPaymentUI"),P(),u?_bindPaymentPix(u):_bindPaymentCustomPix(o),p&&(document.getElementById("btn-copy-pay-barcode").onclick=()=>{navigator.clipboard?.writeText(p),toast("\u{1F4CB} C\xF3digo de barras copiado!","success")}),document.getElementById("btn-pay-cancel").onclick=Modal.close,document.getElementById("btn-pay-confirm").onclick=async()=>{const M=g.value,_=parseFloat(h.value);if(!M){toast("Selecione uma data v\xE1lida","error");return}if(isNaN(_)||_<0){toast("Informe um valor de pagamento v\xE1lido","error");return}const A=Math.round((_-d)*100)/100,D=A>0?A:0,E=A<0?Math.abs(A):0;try{await window.api.transactions.togglePaidWithDate(e,M,{penalty_amount:D,discount_amount:E}),toast(c?"Recebimento anotado!":"Pagamento anotado!","success"),Modal.close(),a&&a()}catch(b){console.error(b),toast("N\xE3o deu para salvar: "+b.message,"error")}}}r(openPaymentDateModal,"openPaymentDateModal");function _bindPaymentPix(e){_showPixQr("payment-pix-qrcode-img",e,340),document.getElementById("btn-copy-pix-code").onclick=()=>{navigator.clipboard?.writeText(e),toast("\u{1F4CB} C\xF3digo PIX copiado! Cole no app do seu banco.","success")};const t=document.getElementById("btn-toggle-pix-qr"),a=document.getElementById("payment-pix-qr-container");t.onclick=()=>{const s=a.style.display==="none";a.style.display=s?"flex":"none",t.innerHTML=s?"<span>\u{1F4F1}</span> Esconder QR Code":"<span>\u{1F4F1}</span> Mostrar QR Code do PIX"}}r(_bindPaymentPix,"_bindPaymentPix");function _bindPaymentCustomPix(e){const t=document.getElementById("payment-pix-custom-box"),a=document.getElementById("input-custom-pix-code");document.getElementById("btn-show-pix-input").onclick=()=>{t.style.display=t.style.display==="none"?"block":"none",t.style.display==="block"&&a.focus()};const s=r(async()=>{const o=a.value.trim();if(!o){toast("Cole o c\xF3digo PIX primeiro.","warning");return}if(!(typeof QRCode>"u"||!QRCode.toDataURL))try{if(document.getElementById("payment-pix-custom-qrcode-img").src=await QRCode.toDataURL(o,{width:320,...PIX_QR_STYLE}),document.getElementById("payment-pix-custom-qr-wrap").style.display="block",toast("\u2705 QR Code pronto!","success"),e&&e.id)try{await window.api.transactions.update({id:e.id,notes:(e.notes?e.notes+`
`:"")+`PIX Copia e Cola: ${o}`})}catch{}}catch{toast("Esse c\xF3digo PIX n\xE3o funcionou. Confira se copiou inteiro.","error")}},"generate");document.getElementById("btn-generate-custom-pix").onclick=s,a.onkeydown=o=>{o.key==="Enter"&&s()},document.getElementById("btn-copy-custom-pix").onclick=()=>{a.value&&navigator.clipboard&&(navigator.clipboard.writeText(a.value.trim()),toast("\u{1F4CB} C\xF3digo PIX copiado!","success"))}}r(_bindPaymentCustomPix,"_bindPaymentCustomPix");async function openPixPaymentModal(e,t){let a=typeof e=="object"&&e!==null?e:null;if(!a&&e)try{a=(await window.api.transactions.getAll({userId:State.user.id})).find(c=>c.id==e)}catch(d){console.error(d)}if(!a){toast("Lan\xE7amento n\xE3o encontrado.","error");return}const s=a.pix_code||(a.notes?(a.notes.match(/000201[0-9A-Za-z.=-]+/)||[])[0]:null);if(!s){toast("Este lan\xE7amento n\xE3o tem c\xF3digo PIX.","warning");return}const o=a.description||"Pagamento PIX",n=a.amount||0,i=fmt.todayUtc();Modal.open("\u26A1 Pagar com PIX",`
    <div style="padding: 14px 16px; text-align: center;">
      <div style="background: linear-gradient(135deg, rgba(6,182,212,0.14), rgba(16,185,129,0.08)); border: 1px solid rgba(6,182,212,0.35); border-radius: var(--radius); padding: 16px; margin-bottom: 16px; box-shadow: 0 4px 16px rgba(0,0,0,0.15);">
        <div style="font-size: 15px; font-weight: 700; color: var(--text-primary); margin-bottom: 2px;">${H(o)}</div>
        <div style="font-size: 32px; font-weight: 900; color: var(--accent-light); letter-spacing: -0.02em; margin: 4px 0;">${fmt.currency(n)}</div>
        <div style="font-size: 12px; color: var(--text-muted);">Aponte o aplicativo do seu banco para o QR Code abaixo:</div>

        <div style="display: flex; justify-content: center; margin: 12px 0;">
          <img id="pix-direct-qrcode-img" alt="QR Code PIX" style="width: 190px; height: 190px; border-radius: 12px; background: white; padding: 8px; box-shadow: 0 6px 20px rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.2);">
        </div>

        <button type="button" class="btn btn-secondary btn-sm" id="btn-pix-direct-copy" style="font-size: 12px; font-weight: 600; padding: 6px 14px; border-radius: 8px; display: inline-flex; align-items: center; gap: 6px; margin: 0 auto;">
          <span>\u{1F4CB}</span> Copiar c\xF3digo PIX
        </button>
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px;">
        <button type="button" class="btn btn-primary" id="btn-pix-direct-confirm-paid" style="font-weight: 700; font-size: 14px; padding: 11px 20px; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; background: linear-gradient(135deg, #10b981, #059669); border: none; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3);">
          <span>\u2705</span> J\xE1 paguei
        </button>
        <button type="button" class="btn btn-secondary" id="btn-pix-direct-close" style="padding: 8px; font-size: 12.5px;">
          Pagar depois
        </button>
      </div>
    </div>
  `),_showPixQr("pix-direct-qrcode-img",s,400),document.getElementById("btn-pix-direct-copy").onclick=()=>{navigator.clipboard?.writeText(s),toast("\u{1F4CB} C\xF3digo PIX copiado com sucesso! Cole no app do seu banco.","success")},document.getElementById("btn-pix-direct-close").onclick=Modal.close,document.getElementById("btn-pix-direct-confirm-paid").onclick=async()=>{try{await window.api.transactions.togglePaidWithDate(a.id,i,{}),playScanBeep(),toast(`\u2705 Pagamento de ${fmt.currency(n)} confirmado com sucesso!`,"success"),Modal.close(),t?t():State.currentPage==="recurring"?renderRecurring():(State.currentPage==="dashboard"||!State.currentPage)&&renderDashboard()}catch(d){console.error(d),toast("N\xE3o deu para salvar: "+d.message,"error")}}}r(openPixPaymentModal,"openPixPaymentModal");function bindPasswordToggle(e,t){document.getElementById(e).onclick=()=>{const a=document.getElementById(t);a.type=a.type==="password"?"text":"password"}}r(bindPasswordToggle,"bindPasswordToggle");function toggleRecoveryForm(e){document.getElementById("recovery-form-wrap").classList.toggle("hidden",!e),document.getElementById("login-form-wrap").classList.toggle("hidden",e)}r(toggleRecoveryForm,"toggleRecoveryForm");async function initLoginScreen(){const e=document.getElementById("user-list");if(document.querySelector(".login-divider").style.display="none",localStorage.getItem("financeiro_family_id")){const t=localStorage.getItem("financeiro_family_name");e.innerHTML=`
      <div style="text-align: center; font-size: 12px; color: var(--text-muted); margin-top: 8px; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%;">
        <span>\u{1F512} Este aparelho \xE9 da <strong>${H(t||"Fam\xEDlia")}</strong></span>
        <button id="btn-change-family" style="background:none; border:none; color: var(--accent-light); cursor: pointer; text-decoration: underline; font-weight: 600; font-family: inherit; font-size: 12px; padding:0;">Trocar</button>
      </div>
    `,document.getElementById("btn-change-family").onclick=()=>{localStorage.removeItem("financeiro_family_id"),localStorage.removeItem("financeiro_family_name"),initLoginScreen()}}else e.innerHTML=`
      <div style="text-align: center; padding: 16px; font-size: 12px; color: var(--text-muted); background: rgba(255,255,255,0.01); border: 1px dashed var(--border); border-radius: var(--radius-sm); margin-bottom: 12px; line-height: 1.5;">
        Entre uma vez e este aparelho fica lembrado.
      </div>
    `}r(initLoginScreen,"initLoginScreen"),bindPasswordToggle("toggle-login-pass","login-password"),document.getElementById("go-register").onclick=e=>{e.preventDefault(),openSignUpWizard()},document.getElementById("go-recover").onclick=e=>{e.preventDefault(),toggleRecoveryForm(!0),document.getElementById("recovery-step-1").classList.remove("hidden"),document.getElementById("recovery-step-2").classList.add("hidden"),document.getElementById("recovery-error").textContent="",document.getElementById("rec-username").value="",document.getElementById("rec-answer").value="",document.getElementById("rec-new-password").value=""},document.getElementById("recovery-go-back").onclick=e=>{e.preventDefault(),toggleRecoveryForm(!1)};function btnReset(e,t){const a=document.getElementById(e);a.disabled=!1,a.textContent=t}r(btnReset,"btnReset"),document.getElementById("rec-verify-user-btn").onclick=async()=>{const e=document.getElementById("rec-username").value.trim(),t=document.getElementById("recovery-error");if(t.textContent="",!e){t.textContent="Digite seu nome de usu\xE1rio";return}try{const a=document.getElementById("rec-verify-user-btn");a.disabled=!0,a.textContent="Procurando...";const s=await window.api.auth.getRecoveryQuestion(e);if(a.disabled=!1,a.textContent="Continuar",!s.success){t.textContent=s.error;return}document.getElementById("rec-question-text").textContent=s.question,document.getElementById("recovery-step-1").classList.add("hidden"),document.getElementById("recovery-step-2").classList.remove("hidden")}catch(a){console.error(a),btnReset("rec-verify-user-btn","Continuar"),t.textContent="Sem internet. Tente de novo."}},document.getElementById("recovery-form").onsubmit=async e=>{e.preventDefault();const t=document.getElementById("rec-username").value.trim(),a=document.getElementById("rec-answer").value.trim(),s=document.getElementById("rec-new-password").value,o=document.getElementById("recovery-error");if(o.textContent="",!a||!s){o.textContent="Preencha a resposta e a nova senha";return}if(s.length<8){o.textContent="A nova senha precisa ter 8 letras ou n\xFAmeros, ou mais";return}try{const n=document.getElementById("rec-reset-btn");n.disabled=!0,n.textContent="Salvando...";const i=await window.api.auth.resetPasswordWithAnswer({username:t,answer:a,newPassword:s});if(n.disabled=!1,n.textContent="Salvar senha nova",!i.success){o.textContent=i.error;return}toast("Senha nova salva! Agora \xE9 s\xF3 entrar."),toggleRecoveryForm(!1),document.getElementById("login-username").value=t,document.getElementById("login-password").value="",document.getElementById("login-password").focus()}catch(n){console.error(n),btnReset("rec-reset-btn","Salvar senha nova"),o.textContent="Sem internet. Tente de novo."}};const SIGNUP_STEPS={1:{fill:"0%",subtitle:"Passo 1 de 3: quem \xE9 voc\xEA",back:"\u2190 Cancelar",next:"Continuar"},2:{fill:"50%",subtitle:"Passo 2 de 3: contato e fam\xEDlia",back:"\u2190 Voltar",next:"Continuar"},3:{fill:"100%",subtitle:"Passo 3 de 3: crie seu nome de usu\xE1rio e senha",back:"\u2190 Voltar",next:"Criar conta"}},PASSWORD_LEVELS=[{width:"0%",color:"#ef4444",label:""},{width:"20%",color:"#ef4444",label:"muito f\xE1cil de descobrir"},{width:"40%",color:"#f59e0b",label:"f\xE1cil de descobrir"},{width:"60%",color:"#fbbf24",label:"mais ou menos"},{width:"80%",color:"#34d399",label:"boa"},{width:"100%",color:"#10b981",label:"\xF3tima"}];let currentSignUpStep=1;function openSignUpWizard(){const e=document.getElementById("signup-wizard-overlay");e.style.display="flex",e.classList.add("active"),showSignUpStep(1),["first-name","last-name","cpf","birth-date","email","phone","family-name","username","password"].forEach(t=>{document.getElementById(`wiz-${t}`).value=""})}r(openSignUpWizard,"openSignUpWizard");function showSignUpStep(e){currentSignUpStep=e,document.getElementById("wiz-error-text").textContent="";for(let i=1;i<=3;i++){document.getElementById(`wizard-pane-${i}`).classList.toggle("hidden",i!==e);const d=document.getElementById(`step-node-${i}`);d.classList.toggle("completed",i<e),d.classList.toggle("active",i===e)}const{fill:t,subtitle:a,back:s,next:o}=SIGNUP_STEPS[e];document.getElementById("wizard-line-fill").style.width=t,document.getElementById("wizard-sub-text").textContent=a,document.getElementById("wiz-btn-next").textContent=o;const n=document.getElementById("wiz-btn-back");n.classList.remove("hidden"),n.textContent=s}r(showSignUpStep,"showSignUpStep");function readSignUpForm(){const e=r(t=>document.getElementById(`wiz-${t}`).value.trim(),"val");return{firstName:e("first-name"),lastName:e("last-name"),cpf:e("cpf"),birthDate:e("birth-date"),email:e("email"),phone:e("phone"),familyName:e("family-name"),username:e("username"),password:document.getElementById("wiz-password").value,recoveryQuestion:document.getElementById("wiz-recovery-question").value,recoveryAnswer:e("recovery-answer"),acceptedTerms:document.getElementById("wiz-accepted-terms").checked}}r(readSignUpForm,"readSignUpForm");function submitPersonalStep(e,t){if(!e.firstName||!e.lastName||!e.cpf||!e.birthDate){t.textContent="Preencha todos os campos com *";return}if(e.cpf.length<14){t.textContent="Confira o CPF";return}showSignUpStep(2)}r(submitPersonalStep,"submitPersonalStep");async function submitContactStep(e,t,a){if(!e.email||!e.phone){t.textContent="Preencha o e-mail e o celular";return}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email)){t.textContent="Confira o e-mail";return}if(e.phone.length<14){t.textContent="Confira o celular, com o DDD";return}if(e.familyName)try{a.disabled=!0,a.textContent="Verificando...";const s=await window.api.families.checkName(e.familyName);s&&s.exists&&(t.textContent="J\xE1 existe uma fam\xEDlia com este nome. Se deseja entrar nela, pe\xE7a ao respons\xE1vel para adicionar voc\xEA em Configura\xE7\xF5es \u2192 Meu perfil \u2192 Adicionar pessoa da fam\xEDlia. Para criar uma nova fam\xEDlia, escolha outro nome ou avance novamente.")}catch(s){console.error("Error verifying family name:",s)}finally{a.disabled=!1}showSignUpStep(3)}r(submitContactStep,"submitContactStep");async function submitCredentialsStep(e,t,a){if(!e.username||!e.password||!e.recoveryQuestion||!e.recoveryAnswer){t.textContent="Preencha todos os campos com *";return}if(!e.acceptedTerms){t.textContent="Marque a caixinha dos Termos de Uso e da Pol\xEDtica de Privacidade para continuar";return}if(e.password.length<8){t.textContent="A senha precisa ter 8 letras ou n\xFAmeros, ou mais";return}a.disabled=!0,a.textContent="Processando...";const s=await window.api.auth.register({name:`${e.firstName} ${e.lastName}`,first_name:e.firstName,last_name:e.lastName,cpf:e.cpf,birth_date:e.birthDate,email:e.email,phone:e.phone,familyName:e.familyName,familyId:null,username:e.username,password:e.password,recovery_question:e.recoveryQuestion,recovery_answer:e.recoveryAnswer,accepted_terms:e.acceptedTerms});if(a.disabled=!1,a.textContent=SIGNUP_STEPS[3].next,!s.success){t.textContent=s.error;return}toast("Pronto! Sua conta foi criada.");const o=document.getElementById("signup-wizard-overlay");o.classList.remove("active"),setTimeout(()=>{o.classList.contains("active")||(o.style.display="none")},300),document.getElementById("login-username").value=e.username,document.getElementById("login-password").focus(),await initLoginScreen()}r(submitCredentialsStep,"submitCredentialsStep"),document.getElementById("wiz-btn-back").onclick=()=>{currentSignUpStep===1?document.getElementById("signup-wizard-overlay").classList.remove("active"):showSignUpStep(currentSignUpStep-1)},document.getElementById("wiz-btn-next").onclick=async e=>{const t={1:submitPersonalStep,2:submitContactStep,3:submitCredentialsStep}[currentSignUpStep],a=document.getElementById("wiz-error-text");a.textContent="",await t(readSignUpForm(),a,e.currentTarget)},document.getElementById("wiz-cpf").oninput=e=>{const t=e.target.value.replace(/\D/g,"").slice(0,11);t.length>9?e.target.value=`${t.slice(0,3)}.${t.slice(3,6)}.${t.slice(6,9)}-${t.slice(9)}`:t.length>6?e.target.value=`${t.slice(0,3)}.${t.slice(3,6)}.${t.slice(6)}`:t.length>3?e.target.value=`${t.slice(0,3)}.${t.slice(3)}`:e.target.value=t},document.getElementById("wiz-phone").oninput=e=>{const t=e.target.value.replace(/\D/g,"").slice(0,11);t.length>7?e.target.value=`(${t.slice(0,2)}) ${t.slice(2,7)}-${t.slice(7)}`:t.length>2?e.target.value=`(${t.slice(0,2)}) ${t.slice(2)}`:e.target.value=t?`(${t}`:""},document.getElementById("wiz-username").oninput=e=>{e.target.value=e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g,"")},document.getElementById("wiz-password").oninput=e=>{const t=e.target.value,a=[t.length>=6,t.length>=10,/\d/.test(t),/[a-zA-Z]/.test(t),/[^a-zA-Z0-9]/.test(t)].filter(Boolean).length,{width:s,color:o,label:n}=PASSWORD_LEVELS[a],i=document.getElementById("wiz-pass-strength-bar"),d=document.getElementById("wiz-pass-strength-text");i.style.width=s,i.style.backgroundColor=o,d.textContent=n?`Senha ${n}`:"",d.style.color=o},bindPasswordToggle("toggle-wiz-pass","wiz-password");const MENU_PERMISSIONS={dashboard:"\u{1F4CA} In\xEDcio",recurring:"\u{1F504} Contas & Gastos",accounts:"\u{1F3E6} Bancos & Cart\xF5es",budget:"\u{1F4CB} Limites de Gasto",goals:"\u{1F3AF} Cofrinhos",reports:"\u{1F4C8} An\xE1lises"},FAMILY_ROLES={2:{option:"Adulto respons\xE1vel",fullAccess:!0,menus:Object.keys(MENU_PERMISSIONS),about:"V\xEA e muda tudo: contas, cart\xF5es, limites, an\xE1lises e as pessoas da fam\xEDlia."},3:{option:"Filho(a) mais velho(a)",fullAccess:!1,menus:["dashboard","recurring","goals"],about:"V\xEA: In\xEDcio, Contas & Gastos e Cofrinhos, s\xF3 com o que \xE9 dele(a). N\xE3o v\xEA: bancos, limites e an\xE1lises da fam\xEDlia. Pode anotar e mudar os pr\xF3prios gastos."},4:{option:"Filho(a) do meio",fullAccess:!1,menus:["dashboard","goals"],about:"V\xEA: In\xEDcio e Cofrinhos. N\xE3o v\xEA: contas, bancos, limites e an\xE1lises da fam\xEDlia. Pode anotar os pr\xF3prios gastos."},5:{option:"Crian\xE7a pequena",fullAccess:!1,menus:["dashboard"],about:"Uma tela s\xF3, bem simples: quanto tem, quanto j\xE1 gastou e um bot\xE3o para anotar."}},roleOptionsHtml=r(e=>Object.entries(FAMILY_ROLES).map(([t,a])=>`<option value="${t}" ${e===Number(t)?"selected":""}>${a.option}</option>`).join(""),"roleOptionsHtml");function openRegisterModal(){Modal.open("Adicionar pessoa da fam\xEDlia",`
    <div class="form-group">
      <label for="mod-role">Quem \xE9?</label>
      <select id="mod-role"><option value="">Escolha\u2026</option>${roleOptionsHtml()}</select>
      <p class="more-options-hint" id="mod-role-about"></p>
    </div>
    <div class="form-group"><label for="mod-name">Nome</label><input type="text" id="mod-name" placeholder="Ex: Lucas Silva"></div>
    <div class="form-group"><label for="mod-username">Nome para entrar</label><input type="text" id="mod-username" placeholder="Ex: lucas" autocomplete="off"></div>
    <div class="form-group"><label for="mod-password">Senha</label><input type="password" id="mod-password" placeholder="8 letras ou n\xFAmeros, ou mais" autocomplete="new-password"></div>
    <label class="terms-gate-check">
      <input type="checkbox" id="mod-consent">
      <span>Tenho autoriza\xE7\xE3o desta pessoa para cadastr\xE1-la. Se for menor de 18 anos, declaro que sou o pai, a m\xE3e ou o respons\xE1vel legal e autorizo o uso dos dados dela no app.</span>
    </label>
    <p class="auth-error" id="mod-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="mod-cancel">Cancelar</button>
      <button class="btn btn-primary" id="mod-save">Adicionar</button>
    </div>`);const e=r(t=>document.getElementById(t),"byId");e("mod-role").onchange=()=>{e("mod-role-about").textContent=FAMILY_ROLES[e("mod-role").value]?.about||""},e("mod-cancel").onclick=Modal.close,e("mod-save").onclick=async()=>{const t=Number(e("mod-role").value),a=e("mod-name").value.trim(),s=e("mod-username").value.trim(),o=e("mod-password").value,n=e("mod-error");if(!t){n.textContent="Escolha quem \xE9 esta pessoa";return}if(!a||!s||!o){n.textContent="Preencha nome, nome para entrar e senha";return}const i=e("mod-consent").checked;if(!i){n.textContent="Marque a caixinha de autoriza\xE7\xE3o para continuar";return}e("mod-save").disabled=!0;const d=await window.api.auth.register({name:a,username:s,password:o,guardian_consent:i,familyId:State.user.family_id});if(!d.success){n.textContent=d.error,e("mod-save").disabled=!1;return}const c=await saveNewMemberRole({id:d.userId,name:a,username:s,profile_type:t});Modal.close(),c?toast(`${a} j\xE1 pode entrar no app!`):toast(`${a} foi adicionado(a), mas n\xE3o deu para salvar quem \xE9. Toque em \u270F\uFE0F ao lado do nome e escolha de novo.`,"warning"),renderSettings()}}r(openRegisterModal,"openRegisterModal");async function saveNewMemberRole(e){try{const t=FAMILY_ROLES[e.profile_type];if(!(await window.api.auth.updateUser(e))?.success)return!1;const s=t.fullAccess?1:0,o={targetUserId:e.id,can_view_all:s,can_edit_all:s};for(const i of Object.keys(MENU_PERMISSIONS))o[`allow_${i}`]=t.menus.includes(i)?1:0;const n=await window.api.permissions.update(o);return!n?.error&&n?.success!==!1}catch(t){return console.error("Erro ao salvar o papel da pessoa:",t),!1}}r(saveNewMemberRole,"saveNewMemberRole");function permissionSwitchHtml(e,t,a,s){return`
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: rgba(255,255,255,0.02); border-radius: var(--radius-sm); border: 1px solid var(--border);">
      <div style="display: flex; flex-direction: column;">
        <span style="font-size: 13px; font-weight: 600;">${t}</span>
        <span style="font-size: 12px; color: var(--text-muted);">${a}</span>
      </div>
      <label class="switch-toggle">
        <input type="checkbox" id="${e}" ${s?"checked":""}>
        <span class="switch-slider"></span>
      </label>
    </div>`}r(permissionSwitchHtml,"permissionSwitchHtml");function housePermissionsHtml(e){const t=[[1,"S\xF3 o resumo: quanto gastou e em qu\xEA"],[2,"Tudo: cada gasto e quem ajudou"],[0,"Nada"]];return`
    ${permissionSwitchHtml("house-private","\u{1F512} Espa\xE7o s\xF3 dele(a)","O que ele(a) anota, s\xF3 ele(a) v\xEA, nem voc\xEA. Para a casa aparece o que for marcado como ajuda. Se desligar depois, tudo volta a aparecer para voc\xEA, e ele(a) fica sabendo.",e.private_space===1)}
    <div class="form-group" style="margin-top:12px">
      <label for="house-amount-month">Quanto combinaram de ajuda por m\xEAs (R$)</label>
      <input type="number" id="house-amount-month" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 300,00" value="${H(e.house_amount||"")}">
    </div>
    <div class="form-group">
      <label for="house-level">O que ele(a) v\xEA do dinheiro da casa</label>
      <select id="house-level">${t.map(([a,s])=>`<option value="${a}" ${e.show_house===a?"selected":""}>${s}</option>`).join("")}</select>
    </div>`}r(housePermissionsHtml,"housePermissionsHtml");const readHousePermissions=r(()=>({private_space:document.getElementById("house-private").checked?1:0,house_amount:Math.max(0,parseFloat(document.getElementById("house-amount-month").value)||0),show_house:Number(document.getElementById("house-level").value)}),"readHousePermissions");function userPermissionsHtml(e,t){return`
    <div class="settings-section" style="border-top: 1px solid var(--border); padding-top: 16px; margin-top: 16px;">
      <div style="font-size: 13px; font-weight: 700; color: var(--accent-light); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
        <span>\u{1F512}</span> O que esta pessoa pode ver e fazer
      </div>

      <div class="form-group" style="margin-bottom: 12px;">
        <label for="edit-user-profile-type">Quem \xE9?</label>
        <select id="edit-user-profile-type" style="width: 100%; padding: 10px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text-primary); font-size: 14px;">
          ${roleOptionsHtml(e.profile_type)}
        </select>
      </div>

      <div id="profile-explanation" class="more-options-hint"></div>
      <div id="house-perms-section">${housePermissionsHtml(t)}</div>

      <div style="margin-bottom: 12px;">
        <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); cursor: pointer;">
          <input type="checkbox" id="toggle-custom-perms" style="cursor: pointer;">
          <span>Escolher o que esta pessoa v\xEA</span>
        </label>
      </div>

      <div id="custom-perms-section" style="display: none;">
        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px;">
          ${permissionSwitchHtml("edit-user-view-all","Ver tudo","V\xEA os gastos e entradas de toda a fam\xEDlia",t.can_view_all===1)}
          ${permissionSwitchHtml("edit-user-edit-all","Mudar tudo","Pode mudar contas, limites e pessoas da fam\xEDlia",t.can_edit_all===1)}
        </div>

        <div style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px;">Telas que aparecem</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          ${Object.entries(MENU_PERMISSIONS).map(([a,s])=>`
            <label style="display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; padding: 6px 10px; background: rgba(255,255,255,0.01); border-radius: var(--radius-sm); border: 1px solid var(--border);">
              <input type="checkbox" id="edit-user-menu-${a}" ${t["allow_"+a]!==0?"checked":""}>
              <span>${s}</span>
            </label>`).join("")}
        </div>
      </div>
    </div>`}r(userPermissionsHtml,"userPermissionsHtml");function hasCustomPermissions(e,t){const a=e.fullAccess?1:0;return t.can_view_all!==a||t.can_edit_all!==a||Object.keys(MENU_PERMISSIONS).some(s=>t["allow_"+s]!==0!==e.menus.includes(s))}r(hasCustomPermissions,"hasCustomPermissions");function bindUserPermissions(e){const t=document.getElementById("edit-user-profile-type"),a=document.getElementById("toggle-custom-perms");a.checked=hasCustomPermissions(FAMILY_ROLES[t.value],e),document.getElementById("custom-perms-section").style.display=a.checked?"block":"none";const s=r(()=>{const o=FAMILY_ROLES[t.value];if(document.getElementById("profile-explanation").textContent=o.about,document.getElementById("house-perms-section").hidden=!["3","4"].includes(t.value),!a.checked){document.getElementById("edit-user-edit-all").checked=o.fullAccess,document.getElementById("edit-user-view-all").checked=o.fullAccess;for(const n of Object.keys(MENU_PERMISSIONS))document.getElementById(`edit-user-menu-${n}`).checked=o.menus.includes(n)}},"applyRole");t.onchange=s,a.onchange=()=>{document.getElementById("custom-perms-section").style.display=a.checked?"block":"none",a.checked||s()},s()}r(bindUserPermissions,"bindUserPermissions");async function openEditUserModal(e){let t=e.avatar_image||null;const a=await window.api.permissions.get(e.id),s=State.permissions.can_edit_all===1&&e.username!=="adm";Modal.open(e.id===State.user.id?"Mudar meus dados":`Mudar dados de ${e.name}`,`
    <div class="form-group">
      <label for="edit-user-name">Nome</label>
      <input type="text" id="edit-user-name" value="${H(e.name)}">
    </div>
    <div class="form-group">
      <label for="edit-user-username">Nome para entrar</label>
      <input type="text" id="edit-user-username" value="${H(e.username)}">
    </div>
    <div class="form-group">
      <label for="edit-user-password">Senha nova</label>
      <input type="password" id="edit-user-password" placeholder="Deixe em branco para n\xE3o mudar" autocomplete="new-password">
    </div>
    ${e.id===State.user.id?`
    <div class="form-group">
      <label>Senha atual <small>(s\xF3 para trocar a senha)</small></label>
      <input type="password" id="edit-user-current-password" autocomplete="current-password">
    </div>`:""}

    <div class="form-group">
      <label class="avatar-selector-label">Escolha uma figura</label>
      <div class="avatar-grid" id="edit-user-avatar-grid">
        ${Object.entries(AVATARS).map(([i,d])=>`<div class="avatar-grid-item ${t===i?"selected":""}" data-avatar-id="${i}">${d}</div>`).join("")}
      </div>
      <button class="btn btn-secondary btn-sm" id="btn-remove-avatar" style="width: 100%;">Usar s\xF3 as letras do nome</button>
    </div>

    ${s?userPermissionsHtml(e,a):""}

    <p class="auth-error" id="edit-user-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:12px">
      <button class="btn btn-secondary" id="edit-user-cancel">Cancelar</button>
      <button class="btn btn-primary" id="edit-user-save">Salvar</button>
    </div>
  `);const o=document.querySelectorAll("#edit-user-avatar-grid .avatar-grid-item"),n=r(i=>{o.forEach(d=>d.classList.toggle("selected",d===i)),t=i?i.dataset.avatarId:null},"selectAvatar");o.forEach(i=>{i.onclick=()=>n(i)}),document.getElementById("btn-remove-avatar").onclick=()=>n(null),s&&bindUserPermissions(a),document.getElementById("edit-user-cancel").onclick=Modal.close,document.getElementById("edit-user-save").onclick=async()=>{const i=document.getElementById("edit-user-name").value.trim(),d=document.getElementById("edit-user-username").value.trim(),c=document.getElementById("edit-user-password").value,l=document.getElementById("edit-user-error");if(!i||!d){l.textContent="Preencha o nome e o nome para entrar";return}const u=s?parseInt(document.getElementById("edit-user-profile-type").value):e.profile_type,p=await window.api.auth.updateUser({id:e.id,name:i,username:d,password:c||null,current_password:document.getElementById("edit-user-current-password")?.value,avatar_image:t,profile_type:u});if(!p.success){l.textContent=p.error||"N\xE3o deu para salvar. Tente de novo.";return}if(s){const f=r(y=>document.getElementById(y).checked?1:0,"flag"),v={targetUserId:e.id,can_view_all:f("edit-user-view-all"),can_edit_all:f("edit-user-edit-all"),...readHousePermissions()};for(const y of Object.keys(MENU_PERMISSIONS))v[`allow_${y}`]=f(`edit-user-menu-${y}`);await window.api.permissions.update(v)}toast("Dados salvos!"),e.id===State.user.id&&(Object.assign(State.user,{name:i,username:d,avatar_image:t,profile_type:u}),State.permissions=await window.api.permissions.get(e.id),applyNavigationPermissions(),renderSidebarUser()),Modal.close(),renderSettings()}}r(openEditUserModal,"openEditUserModal");function applyNavigationPermissions(){document.body.classList.toggle("is-child",State.user.profile_type>2),document.body.classList.toggle("deny-families",State.user.profile_type!==1);for(const e of Object.keys(MENU_PERMISSIONS))document.body.classList.toggle("deny-"+e,State.permissions?.["allow_"+e]===0)}r(applyNavigationPermissions,"applyNavigationPermissions");const PROFILE_LABELS={1:"Administrador do app",2:"Respons\xE1vel pela fam\xEDlia",3:"Filho(a) mais velho(a)",4:"Filho(a) do meio",5:"Filho(a) mais novo(a)"};async function startApp(e){if(State.user=e,State.budgetUserId=e.id,State.settings=await window.api.settings.get(e.id),State.permissions=await window.api.permissions.get(e.id),e.family_id){let o=null;try{const n=await window.api.families.getAll();Array.isArray(n)&&(o=n.find(i=>i.id===e.family_id))}catch(n){console.error("Error fetching family name at startup:",n)}o?(State.familyName=o.name,localStorage.setItem("financeiro_family_id",e.family_id),localStorage.setItem("financeiro_family_name",o.name)):State.familyName||(State.familyName=localStorage.getItem("financeiro_family_name")||null)}document.body.classList.toggle("cacula-layout",e.profile_type===5);let t=document.getElementById("nav-families");e.profile_type===1&&!t&&(t=document.createElement("button"),t.className="nav-item",t.id="nav-families",t.dataset.page="families",t.innerHTML=`
      <span class="nav-icon">\u{1F451}</span>
      <span class="nav-label">Fam\xEDlias</span>
    `,document.querySelector(".sidebar-nav").prepend(t)),t&&(t.style.display=e.profile_type===1?"flex":"none"),applyNavigationPermissions(),document.getElementById("login-screen").classList.add("hidden"),document.getElementById("app").classList.remove("hidden"),renderSidebarUser();const a=document.getElementById("sidebar-connect");a.style.display=window.api.isElectron?"flex":"none",a.onclick=openLanConnectModal;const s=document.getElementById("sidebar-sync-btn");s.style.display="flex",s.onclick=()=>openDeduplicationModal(),document.getElementById("sidebar-logout").onclick=logout,document.getElementById("btn-minimize").onclick=()=>window.api.window.minimize(),document.getElementById("btn-maximize").onclick=()=>window.api.window.maximize(),document.getElementById("btn-close").onclick=()=>window.api.window.close(),document.querySelectorAll(".nav-item[data-page]").forEach(o=>{o.onclick=()=>navigate(o.dataset.page)}),checkImpersonation(),navigate("dashboard")}r(startApp,"startApp");async function logout(){try{await window.api.auth.logout()}catch(e){console.error("Erro ao encerrar a sess\xE3o:",e)}sessionStorage.removeItem("impersonator_adm"),window.location.reload()}r(logout,"logout");function renderSidebarUser(){const e=document.getElementById("sidebar-avatar");e.innerHTML=renderAvatarHtml(State.user,36),e.style.background="transparent",e.style.boxShadow="none",document.getElementById("sidebar-user-name").textContent=State.user.name,document.getElementById("sidebar-user-role").textContent=PROFILE_LABELS[State.user.profile_type]||"Membro"}r(renderSidebarUser,"renderSidebarUser");function endImpersonation(){sessionStorage.removeItem("impersonator_adm"),document.body.classList.remove("impersonation-active"),document.getElementById("impersonation-banner")?.remove()}r(endImpersonation,"endImpersonation");function checkImpersonation(){if(!sessionStorage.getItem("impersonator_adm")){endImpersonation();return}document.body.classList.add("impersonation-active");let e=document.getElementById("impersonation-banner");e||(e=document.createElement("div"),e.id="impersonation-banner",document.getElementById("app").appendChild(e)),e.innerHTML=`
    <span>\u{1F6E0}\uFE0F <strong>Modo Manuten\xE7\xE3o Geral:</strong> Administrando o ambiente da <strong>${H(State.familyName||"Fam\xEDlia")}</strong> como <strong>${H(State.user?.name||"")}</strong>.</span>
    <button class="btn btn-secondary btn-sm" id="btn-stop-impersonate" style="background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.5); color: white; padding: 4px 14px; font-size: 12px; border-radius: 4px; cursor: pointer; transition: all 0.2s; font-weight: 700; white-space: nowrap;">Voltar ao ADM Dono do APP</button>
  `,document.getElementById("btn-stop-impersonate").onclick=async()=>{const t=JSON.parse(sessionStorage.getItem("impersonator_adm"));endImpersonation(),document.body.classList.remove("cacula-layout"),await startApp(t),navigate("families")}}r(checkImpersonation,"checkImpersonation"),document.getElementById("login-form").onsubmit=async e=>{e.preventDefault();const t=document.getElementById("login-username").value.trim(),a=document.getElementById("login-password").value,s=document.getElementById("login-error"),o=document.getElementById("login-btn");if(s.textContent="",!t||!a){s.textContent="Digite seu usu\xE1rio e sua senha";return}o.disabled=!0,o.textContent="Entrando...";const n=await window.api.auth.login({username:t,password:a});if(o.disabled=!1,o.textContent="Entrar",!n.success){s.textContent=n.error;return}document.getElementById("login-password").value="",!(n.user.terms_pending&&!await askToAcceptTerms(n.user))&&startApp(n.user)};function askToAcceptTerms(e){return new Promise(t=>{const a=e.profile_type>=3,s=document.createElement("div");s.className="terms-gate",s.innerHTML=`
      <div class="terms-gate-box" role="dialog" aria-modal="true" aria-labelledby="terms-gate-title">
        <h2 id="terms-gate-title">Antes de entrar</h2>
        <p>Ol\xE1, ${H(e.first_name||e.name)}! Leia como o app funciona e como cuida dos seus dados.</p>
        ${a?"<p><strong>Tem menos de 18 anos?</strong> Leia junto com seu pai, sua m\xE3e ou quem cuida de voc\xEA.</p>":""}
        <div class="terms-gate-links">
          <button type="button" class="btn btn-secondary btn-sm" id="terms-gate-terms">\u{1F4C4} Termos de Uso</button>
          <button type="button" class="btn btn-secondary btn-sm" id="terms-gate-privacy">\u{1F512} Pol\xEDtica de Privacidade</button>
        </div>
        <label class="terms-gate-check">
          <input type="checkbox" id="terms-gate-accept">
          <span>${a?"Li (ou leram comigo) e aceito":"Li e aceito"} os Termos de Uso e a Pol\xEDtica de Privacidade.</span>
        </label>
        <p class="auth-error" id="terms-gate-error"></p>
        <div class="terms-gate-actions">
          <button type="button" class="btn btn-secondary" id="terms-gate-leave">Sair</button>
          <button type="button" class="btn btn-primary" id="terms-gate-enter">Entrar</button>
        </div>
      </div>`,document.body.appendChild(s);const o=r(i=>document.getElementById(i),"byId"),n=r(i=>{s.remove(),t(i)},"finish");o("terms-gate-terms").onclick=()=>showLegalText("Termos de Uso",TERMS_OF_USE_TEXT),o("terms-gate-privacy").onclick=()=>showLegalText("Pol\xEDtica de Privacidade (LGPD)",PRIVACY_POLICY_TEXT),o("terms-gate-leave").onclick=async()=>{try{await window.api.auth.logout()}catch(i){console.error("Erro ao encerrar a sess\xE3o:",i)}n(!1)},o("terms-gate-enter").onclick=async()=>{if(!o("terms-gate-accept").checked){o("terms-gate-error").textContent="Marque a caixinha para continuar.";return}const i=await window.api.auth.acceptTerms();if(!i||!i.success){o("terms-gate-error").textContent=i&&i.error||"N\xE3o deu para salvar. Tente de novo.";return}Object.assign(e,{accepted_terms_timestamp:i.accepted_terms_timestamp,accepted_terms_version:i.accepted_terms_version,terms_pending:!1}),n(!0)}})}r(askToAcceptTerms,"askToAcceptTerms");async function openLanConnectModal(){try{const e=await window.api.server.getInfo();if(!e){toast("N\xE3o deu para abrir. Tente de novo.","error");return}const t=e.ips.map(a=>`
      <div class="lan-url-item">
        <span class="lan-url-text">http://${a}:${e.port}/app.html</span>
        <button class="lan-copy-btn" data-action="copy-text" data-copy="http://${H(a)}:${H(e.port)}/app.html">Copiar \u{1F4CB}</button>
      </div>
    `).join("");Modal.open("Usar no celular",`
      <div class="lan-modal-container">
        <div class="lan-status-badge">
          <span style="font-size: 12px;">\u{1F7E2}</span> Pronto para usar no celular
        </div>
        <p class="lan-instructions">
          Com o celular no mesmo Wi-Fi, aponte a c\xE2mera para o quadradinho (QR Code) ou digite o endere\xE7o abaixo.
        </p>
        ${e.qrCode?`
        <div class="lan-qr-wrapper">
          <img src="${e.qrCode}" class="lan-qr-image" alt="QR Code de Conex\xE3o">
        </div>
        `:""}
        <div class="lan-urls-list">
          ${t||'<div style="color:var(--text-muted)">Este computador n\xE3o est\xE1 em uma rede Wi-Fi.</div>'}
        </div>
      </div>
    `)}catch(e){console.error("Error opening LAN modal:",e),toast("O celular n\xE3o achou este computador. Confira o Wi-Fi.","error")}}r(openLanConnectModal,"openLanConnectModal"),initLoginScreen(),"serviceWorker"in navigator&&!window.api.isElectron&&(window.location.protocol==="https:"&&!window.location.hostname.includes("192.168.")&&!window.location.hostname.includes("127.0.0.1")&&window.location.hostname!=="localhost"?window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").then(e=>console.log("Service Worker registrado:",e.scope)).catch(e=>console.error("Falha ao registrar Service Worker:",e))}):navigator.serviceWorker.getRegistrations().then(e=>{for(const t of e)t.unregister()}).catch(()=>{}));const CloudSyncService=(()=>{const e="ff_last_cloud_sync_timestamp";let t=!1;function a(i){localStorage.setItem(e,i||new Date().toISOString())}r(a,"setLastSyncTimestamp");function s(){if(window.addEventListener("online",n),window.addEventListener("offline",n),window.api.isElectron){n();return}setTimeout(()=>{navigator.onLine&&o({silent:!0})},2e3)}r(s,"init");async function o({force:i=!1,silent:d=!1}={}){const c=r((u,p)=>{d||toast(u,p)},"notify");if(window.api.isElectron)return n(),c("Seus dados j\xE1 est\xE3o salvos neste computador.","info"),{success:!0,noop:!0,reason:"local-desktop"};if(!navigator.onLine)return c("Sem internet agora. Tente de novo quando a conex\xE3o voltar.","info"),n(),{success:!1,reason:"offline"};if(!State.user)return{success:!1,reason:"not-authenticated"};if(t)return{success:!1,reason:"busy"};t=!0,n();const l={familyId:State.user.family_id||void 0,userId:State.user.id,clientSyncTimestamp:localStorage.getItem(e)||"1970-01-01T00:00:00.000Z"};try{if(!i)try{const f=await window.api.sync.getStatus(l);if(f&&!f.hasChanges)return a(f.serverTime),c("Tudo salvo na internet.","info"),{success:!0,changesApplied:0,noop:!0}}catch{}const u=await window.api.sync.pushPull({...l,changes:{transactions:[],recurring:[],accounts:[],categories:[]}});if(!u||!u.success)throw new Error(u?.error||"Falha na resposta do sync");a(u.serverSyncTimestamp);const p=(u.serverChanges?.transactions?.length||0)+(u.serverChanges?.recurring?.length||0)+(u.serverChanges?.accounts?.length||0);return c(p>0?"Pronto! Chegaram novidades da fam\xEDlia.":"Tudo salvo na internet.","success"),p>0&&MobileShell.isMobile&&State.currentPage==="dashboard"&&renderDashboard(),{success:!0,result:u}}catch(u){return console.warn("[CloudSync] Erro na sincroniza\xE7\xE3o:",u),c("N\xE3o deu para atualizar agora. Tente de novo daqui a pouco.","warning"),{success:!1,error:u.message}}finally{t=!1,n()}}r(o,"sync");function n(){const i=document.getElementById("cloud-sync-status-badge"),d=document.getElementById("cloud-sync-last-time"),c=document.getElementById("btn-cloud-sync-now");if(d){const l=localStorage.getItem(e),u=new Date(l),p=r(f=>String(f).padStart(2,"0"),"pad");d.textContent=l?`${p(u.getHours())}:${p(u.getMinutes())} (${p(u.getDate())}/${p(u.getMonth()+1)})`:"Nunca"}if(i){const[l,u,p]=window.api.isElectron?["\u{1F4BB} Guardado neste computador","16, 185, 129","#34d399"]:t?["\u{1F504} Salvando na nuvem...","59, 130, 246","#60a5fa"]:navigator.onLine?["\u{1F7E2} Tudo salvo na nuvem","16, 185, 129","#34d399"]:["\u{1F7E1} Sem internet agora","245, 158, 11","#fbbf24"];i.textContent=l,i.style.background=`rgba(${u}, 0.15)`,i.style.color=p,i.style.borderColor=`rgba(${u}, 0.3)`}c&&(c.disabled=t||!navigator.onLine,c.textContent=t?"\u23F3 Salvando...":"\u{1F504} Salvar na nuvem agora")}return r(n,"updateSyncUIStatus"),{init:s,sync:o}})(),TERMS_OF_USE_TEXT=`
TERMOS DE USO

Finan\xE7asFam\xEDlia \u2014 Plataforma de Gest\xE3o Financeira Familiar

Vers\xE3o 2.0 \u2014 Vigente a partir de 25 de dezembro de 2026

Estes Termos de Uso ("Termos") regulam a rela\xE7\xE3o entre 59.229.350 WILLIAM ROBERTSON BICA NAIFF, inscrito(a) no CNPJ/CPF sob o n\xBA CNPJ sob o n\xBA 59.229.350/0001-77, com sede/domic\xEDlio em Rua Antenor Pereira, n\xBA 13/100, Bairro Itai, Eldorado do Sul/RS, CEP 92990-000 ("Finan\xE7asFam\xEDlia", "n\xF3s" ou "Prestador"), e a pessoa f\xEDsica ou o grupo familiar que utiliza o aplicativo e/ou o servi\xE7o web Finan\xE7asFam\xEDlia ("Usu\xE1rio" ou "voc\xEA"). Ao criar uma conta ou utilizar o servi\xE7o de qualquer forma, voc\xEA declara que leu, compreendeu e aceitou integralmente estes Termos e a Pol\xEDtica de Privacidade, que o integra por refer\xEAncia.

CL\xC1USULA 1\xAA \u2014 DEFINI\xC7\xD5ES

Servi\xE7o/Plataforma: o aplicativo Finan\xE7asFam\xEDlia, disponibilizado nas vers\xF5es web e/ou desktop, incluindo todas as suas funcionalidades de controle financeiro pessoal e familiar.

Usu\xE1rio: pessoa f\xEDsica que utiliza a Plataforma, seja a maior de 18 (dezoito) anos ou emancipada que cria a conta da fam\xEDlia, seja a pessoa cadastrada por ela no Grupo Familiar.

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

A cria\xE7\xE3o de uma conta de fam\xEDlia \xE9 restrita a maiores de 18 (dezoito) anos ou emancipados nos termos da lei civil brasileira. Crian\xE7as e adolescentes somente podem usar a Plataforma com perfil criado e gerido por um Administrador da Fam\xEDlia que seja seu pai, sua m\xE3e ou seu respons\xE1vel legal, o qual, no ato do cadastro, autoriza de forma espec\xEDfica o tratamento dos dados do menor, na forma do art. 14 da LGPD, e responde pelo uso feito por esse perfil.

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

Vers\xE3o 2.0 \u2014 Vigente a partir de 25 de dezembro de 2026

1. Quais dados usamos e para qu\xEA
- Cadastro (nome, CPF, data de nascimento, e-mail e telefone): identificar voc\xEA e proteger o acesso. De quem \xE9 cadastrado pelo respons\xE1vel da fam\xEDlia pedimos s\xF3 nome, usu\xE1rio e senha.
- Senha, pergunta e resposta de seguran\xE7a: entrar no app e recuperar o acesso.
- Dados financeiros que voc\xEA digita ou importa (contas, cart\xF5es, lan\xE7amentos, metas e limites): montar os relat\xF3rios da sua fam\xEDlia. O app n\xE3o acessa o seu banco.
- Registros de uso (o que foi feito, por quem, quando e o endere\xE7o IP): seguran\xE7a e hist\xF3rico da fam\xEDlia.

2. Base Legal para o Tratamento
Em conformidade com a Lei Geral de Prote\xE7\xE3o de Dados (LGPD - Lei n\xBA 13.709/2018), tratamos seus dados pessoais com base em duas hip\xF3teses:
- Consentimento (Art. 7\xBA, I): manifestado ao aceitar a caixinha de sele\xE7\xE3o no momento do cadastro.
- Execu\xE7\xE3o de Contrato (Art. 7\xBA, V): necess\xE1rio para a presta\xE7\xE3o das funcionalidades de controle financeiro contratadas por voc\xEA.
Para crian\xE7as e adolescentes, com a autoriza\xE7\xE3o espec\xEDfica do pai, da m\xE3e ou do respons\xE1vel legal (Art. 14), dada por quem faz o cadastro.

3. Onde os dados ficam e como s\xE3o protegidos
- No programa instalado, os dados ficam no computador da fam\xEDlia.
- No site, ficam em um servidor em S\xE3o Paulo, hospedado pela Fly.io, empresa com sede nos Estados Unidos, que os guarda em nosso nome.
CPF, e-mail, telefone, data de nascimento e pergunta de seguran\xE7a s\xE3o gravados com criptografia. A senha e a resposta de seguran\xE7a s\xE3o gravadas de um jeito que n\xE3o permite l\xEA-las de volta (bcrypt). Os lan\xE7amentos financeiros n\xE3o s\xE3o criptografados campo a campo, mas s\xF3 podem ser vistos por quem tem acesso \xE0 fam\xEDlia. Quem administra o servi\xE7o pode ter acesso t\xE9cnico ao banco de dados para manuten\xE7\xE3o e s\xF3 o usa para esse fim. Nenhum sistema \xE9 totalmente imune a falhas; se houver um incidente que possa causar risco a voc\xEA, avisaremos.

4. Quem pode ver seus dados
Voc\xEA e, conforme as permiss\xF5es que o respons\xE1vel da fam\xEDlia definir, as pessoas da sua fam\xEDlia. O respons\xE1vel v\xEA os dados de todos os membros. O Finan\xE7asFam\xEDlia n\xE3o vende, n\xE3o aluga e n\xE3o usa seus dados para propaganda. Fora da fam\xEDlia, s\xF3 o provedor de hospedagem citado acima os armazena, ou uma autoridade, quando a lei obrigar.

5. Por quanto tempo guardamos
Enquanto a conta existir. Ao apagar a conta, seus dados saem do app na hora e o que resta nos registros t\xE9cnicos fica sem o seu nome. As c\xF3pias de seguran\xE7a autom\xE1ticas s\xE3o substitu\xEDdas em cerca de 7 dias de uso; as do provedor de hospedagem seguem o prazo dele. Registros t\xE9cnicos do servidor s\xE3o apagados ap\xF3s 12 meses.

6. O que fica no seu aparelho
Um cookie necess\xE1rio para manter voc\xEA conectado, que \xE9 apagado ao sair, e algumas prefer\xEAncias (tema e nome da fam\xEDlia). N\xE3o usamos cookies de propaganda nem de rastreamento.

7. Direitos dos Titulares de Dados (Art. 18)
Voc\xEA pode exercer os seguintes direitos diretamente no app:
- Direito de Acesso e Retifica\xE7\xE3o: visualizar e atualizar seus dados no menu de configura\xE7\xF5es do perfil.
- Direito de Exclus\xE3o ("Direito ao Esquecimento"): apagar definitivamente todos os seus dados cadastrais e registros de transa\xE7\xF5es em Configura\xE7\xF5es \u2192 Seus dados e privacidade \u2192 Apagar minha conta.
- Direito de Portabilidade: baixar uma c\xF3pia dos seus dados em Configura\xE7\xF5es \u2192 Seus dados e privacidade \u2192 Baixar meus dados.
- Retirar o consentimento, fazer perguntas ou reclamar: fale com o encarregado abaixo. Voc\xEA tamb\xE9m pode procurar a Autoridade Nacional de Prote\xE7\xE3o de Dados (ANPD).

8. Encarregado pelos dados (DPO)
William Robertson Bica Naiff \u2014 dpo@financasfamilia.com.br

9. Mudan\xE7as nesta pol\xEDtica
Quando algo importante mudar, o app mostra a nova vers\xE3o e pede o seu aceite antes de voc\xEA continuar.`;function showLegalText(e,t){document.getElementById("lgpd-modal-title").textContent=e,document.getElementById("lgpd-modal-content").textContent=t,document.getElementById("lgpd-modal-overlay").style.display="flex"}r(showLegalText,"showLegalText");function initLgpdModals(){const e=document.getElementById("lgpd-modal-overlay"),t=r(()=>{e.style.display="none"},"hideModal");document.getElementById("lgpd-modal-close").onclick=t,document.getElementById("lgpd-modal-btn-ok").onclick=t;const a=r((s,o,n)=>{document.getElementById(s).onclick=i=>{i.preventDefault(),showLegalText(o,n)}},"bindLink");a("link-login-terms","Termos de Uso",TERMS_OF_USE_TEXT),a("link-login-privacy","Pol\xEDtica de Privacidade (LGPD)",PRIVACY_POLICY_TEXT),a("link-terms-use","Termos de Uso",TERMS_OF_USE_TEXT),a("link-privacy-policy","Pol\xEDtica de Privacidade (LGPD)",PRIVACY_POLICY_TEXT)}r(initLgpdModals,"initLgpdModals"),initLgpdModals(),document.addEventListener("keydown",e=>{if(!State.user)return;const t=e.target&&e.target.tagName?e.target.tagName.toLowerCase():"";t==="input"||t==="textarea"||t==="select"||(e.altKey&&(e.key==="d"||e.key==="D")?(e.preventDefault(),openAvulsoModal("expense")):e.altKey&&(e.key==="r"||e.key==="R")&&(e.preventDefault(),openAvulsoModal("income")))});function setAppTheme(e){["dark-emerald","light","high-contrast-dark","high-contrast-light"].includes(e)||(e="dark-emerald"),document.documentElement.setAttribute("data-theme",e),localStorage.setItem("financas_theme",e);const a=document.getElementById("app-theme-toggle");a.innerHTML=e==="light"?"\u{1F319}":"\u2600\uFE0F",a.title=e==="light"?"Mudar para Modo Escuro":"Mudar para Modo Claro"}r(setAppTheme,"setAppTheme");function initThemeSwitcher(){setAppTheme(localStorage.getItem("financas_theme")),document.getElementById("app-theme-toggle").addEventListener("click",e=>{e.stopPropagation(),setAppTheme(document.documentElement.getAttribute("data-theme")==="light"?"dark-emerald":"light")})}r(initThemeSwitcher,"initThemeSwitcher");function initSettingsTriggers(){document.querySelectorAll('[data-page="settings"], #nav-settings').forEach(e=>{e.addEventListener("click",t=>{t.preventDefault(),openSettingsModal("profile")})})}r(initSettingsTriggers,"initSettingsTriggers"),document.addEventListener("DOMContentLoaded",()=>{initThemeSwitcher(),initSettingsTriggers(),CloudSyncService.init()}),Object.assign(window,{State,fmt,escapeHtml,H,TitleSuggester,getNationalHolidays,isBusinessDay,getNextBusinessDay,isWeekendOrHoliday,calculateProjectedInterest,getCardInvoiceRef,BANKS,ACCOUNT_TYPES,BENEFIT_TYPES,COLORS,ICONS_EXPENSE,ICONS_INCOME,AVATARS,MONTHS,renderAvatarHtml,toast,Modal,navigate,renderPage,refreshActiveView,goToTransaction,buildPeriodSelector,optionsHtml,colorSwatchesHtml,bindPicker,canEditOwned,canEditEntry,hasPixCode,moreOptionsHtml,lateFeesFieldsHtml,bankLogo,renderEmvChipSvg,renderNfcWaveSvg,renderCardNetworkBrand,renderOfficialInstitutionLogo,getPhysicalCardSkin,chartOptions,setupCategoryInteractiveChart,playScanBeep,vibrateDevice,attachRealtimeDuplicateChecker,FinancialCoach,openSmartQuickEntry,togglePrivacyMode,renderDashboard,renderCaculaDashboard,openCategorySpendingModal,MobileShell,MobileQuickEntry,openAvulsoModal,openPaymentModal,openPaymentDateModal,openPixPaymentModal,initLoginScreen,openRegisterModal,openEditUserModal,applyNavigationPermissions,startApp,openLanConnectModal,CloudSyncService,setAppTheme,TERMS_OF_USE_TEXT,PRIVACY_POLICY_TEXT});
