/**
 * src/renderer/ui/physical-card/physical-card.js
 * Visual de bancos e cartões: logos das instituições, chip EMV, ícone NFC, bandeiras
 * (Mastercard/Visa/Elo) e skins.
 */

/** Desenho de cada banco: [viewBox, conteúdo do SVG]. Quem não está aqui aparece pela sigla. */
const BANK_LOGOS = {
  nubank: ['0 0 64 36', `
    <path d="M5 31V11.5C5 6.8 8.6 3.5 13.5 3.5C18.4 3.5 22 6.8 22 11.5V31H16.6V12.2C16.6 9.9 15.3 8.4 13.5 8.4C11.7 8.4 10.4 9.9 10.4 12.2V31H5Z" fill="white"/>
    <path d="M29 5V24.5C29 29.2 32.6 32.5 37.5 32.5C42.4 32.5 46 29.2 46 24.5V5H40.6V23.8C40.6 26.1 39.3 27.6 37.5 27.6C35.7 27.6 34.4 26.1 34.4 23.8V5H29Z" fill="white"/>`],
  banrisul: ['0 0 100 100', `
    <rect x="20" y="20" width="60" height="60" rx="10" transform="rotate(45 50 50)" fill="#00A3E0"/>
    <rect x="29" y="29" width="42" height="42" rx="7" transform="rotate(45 50 50)" fill="white"/>
    <rect x="38" y="38" width="24" height="24" rx="4" transform="rotate(45 50 50)" fill="#004E98"/>`],
  carrefour: ['0 0 120 80', `
    <path d="M52 10L16 40L52 70C46 61 43 51 43 40C43 29 46 19 52 10Z" fill="#E31B23"/>
    <path d="M68 10C74 19 77 29 77 40C77 51 74 61 68 70L104 40L68 10Z" fill="#1D63B8"/>
    <path d="M57 22C47 22 40 30 40 40C40 50 47 58 57 58C64 58 69 54 72 48H63C61 50 59 51 57 51C51 51 48 46 48 40C48 34 51 29 57 29C59 29 61 30 63 32H72C69 26 64 22 57 22Z" fill="white"/>`],
  itau: ['0 0 40 40', `
    <rect x="2" y="2" width="36" height="36" rx="9" fill="#003399"/>
    <text x="20" y="25" fill="#FFDE00" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="14px" text-anchor="middle" letter-spacing="-0.5px">Itaú</text>`],
  bradesco: ['0 0 100 100', `
    <path d="M25 80H75V86H25V80Z" fill="white"/>
    <path d="M32 40C32 55 42 70 50 75C58 70 68 55 68 40V30H32V40Z" fill="white" opacity="0.9"/>
    <path d="M46 72V38H54V72H46Z" fill="#CC092F"/>`],
  santander: ['0 0 100 100', `
    <path d="M50 15C50 15 58 28 58 40C58 48 52 54 45 56C58 55 68 48 68 35C68 25 50 15 50 15Z" fill="white"/>
    <path d="M38 45C38 35 48 25 48 25C48 25 44 38 44 48C44 54 48 58 54 58C44 58 38 52 38 45Z" fill="white" opacity="0.8"/>
    <path d="M25 72C35 68 65 68 75 72L50 82L25 72Z" fill="white"/>`],
  bb: ['0 0 100 100', `
    <path d="M30 30C40 20 60 20 70 30L60 40C55 35 45 35 40 40L30 30Z" fill="#003399"/>
    <path d="M70 70C60 80 40 80 30 70L40 60C45 65 55 65 60 60L70 70Z" fill="#003399"/>
    <path d="M30 70C20 60 20 40 30 30L40 40C35 45 35 55 40 60L30 70Z" fill="#FFD700"/>
    <path d="M70 30C80 40 80 60 70 70L60 60C65 55 65 45 60 40L70 30Z" fill="#FFD700"/>`],
  caixa: ['0 0 100 100', `
    <path d="M20 20L45 50L20 80H35L52 58L70 80H85L60 50L85 20H70L52 42L35 20H20Z" fill="white"/>
    <rect x="52" y="32" width="16" height="16" fill="#F47920"/>`],
  inter: ['0 0 24 24', `
    <path d="M4 4H10V6H6V18H10V20H4V4Z" fill="white"/>
    <path d="M20 4H14V6H18V18H14V20H20V4Z" fill="white"/>
    <path d="M9 9H15V11H13V15H11V11H9V9Z" fill="white" opacity="0.9"/>`],
  c6: ['0 0 24 24', `
    <text x="12" y="16" fill="white" font-family="'Courier New', monospace" font-weight="900" font-size="12px" text-anchor="middle">C6</text>`],
  sicredi: ['0 0 100 100', `
    <circle cx="50" cy="30" r="16" fill="#A4C639"/>
    <circle cx="30" cy="50" r="16" fill="#3B823E"/>
    <circle cx="70" cy="50" r="16" fill="#A4C639"/>
    <circle cx="50" cy="70" r="16" fill="#3B823E"/>`],
  xp: ['0 0 24 24', `
    <text x="12" y="17" fill="#FFD700" font-family="'Impact', sans-serif" font-weight="bold" font-size="15px" text-anchor="middle" letter-spacing="1px">XP</text>`],
  visa: ['0 0 100 100', `
    <text x="50" y="58" fill="white" font-family="'Georgia', serif" font-weight="bold" font-style="italic" font-size="28px" text-anchor="middle">Visa</text>
    <path d="M15 28L25 28L32 68H22L15 28Z" fill="#F7B600" opacity="0.3"/>`],
  mastercard: ['0 0 100 100', `
    <circle cx="40" cy="50" r="24" fill="#EB001B"/>
    <circle cx="60" cy="50" r="24" fill="#F79E1B" fill-opacity="0.85"/>`],
  elo: ['0 0 100 100', `
    <circle cx="32" cy="50" r="14" fill="#00A4E4"/>
    <circle cx="50" cy="50" r="14" fill="#F58220"/>
    <circle cx="68" cy="50" r="14" fill="#EC1C24"/>
    <text x="50" y="86" fill="white" font-family="Arial, sans-serif" font-weight="bold" font-size="12px" text-anchor="middle">elo</text>`],
  ticket: ['0 0 100 100', `
    <circle cx="50" cy="50" r="40" fill="#EC1C24"/>
    <circle cx="50" cy="50" r="24" fill="white"/>
    <path d="M50 35L54 44L64 45L56 51L59 61L50 55L41 61L44 51L36 45L46 44L50 35Z" fill="#EC1C24"/>`],
  vr: ['0 0 100 100', `
    <circle cx="50" cy="50" r="40" fill="#009A44"/>
    <text x="50" y="60" fill="white" font-family="Arial, sans-serif" font-weight="900" font-size="32px" text-anchor="middle">VR</text>`],
  sodexo: ['0 0 100 100', `
    <rect x="10" y="10" width="80" height="80" rx="10" fill="#0F2C59"/>
    <path d="M30 40L38 48L46 32" stroke="white" stroke-width="8" stroke-linecap="round"/>
    <path d="M48 60L58 70L78 45" stroke="#EC1C24" stroke-width="8" stroke-linecap="round"/>`],
  sicoob: ['0 0 100 100', `
    <path d="M50 15 L78 63 L22 63 Z" fill="#9bc835" />
    <circle cx="38" cy="50" r="16" fill="#00ae9d" opacity="0.9"/>
    <circle cx="62" cy="50" r="16" fill="#003641" opacity="0.9"/>`],
  safra: ['0 0 100 100', `
    <text x="50" y="58" fill="#D4AF37" font-family="'Times New Roman', serif" font-weight="bold" font-size="24px" text-anchor="middle" letter-spacing="1px">SAFRA</text>
    <rect x="15" y="66" width="70" height="4" fill="#D4AF37"/>`],
  btgpactual: ['0 0 100 100', `
    <rect x="10" y="10" width="80" height="80" rx="12" fill="#0A2540"/>
    <text x="50" y="58" fill="white" font-family="Arial, sans-serif" font-weight="900" font-size="26px" text-anchor="middle" letter-spacing="1px">BTG</text>`],
  bmg: ['0 0 100 100', `
    <circle cx="50" cy="50" r="40" fill="#FF5A00"/>
    <text x="50" y="60" fill="white" font-family="'Impact', sans-serif" font-weight="bold" font-size="28px" text-anchor="middle" letter-spacing="1px">bmg</text>`],
  pagbank: ['0 0 100 100', `
    <rect x="10" y="10" width="80" height="80" rx="12" fill="#00B159"/>
    <circle cx="40" cy="50" r="18" fill="white"/>
    <circle cx="60" cy="50" r="18" fill="#FFD700" opacity="0.9"/>`],
  mercadopago: ['0 0 100 100', `
    <path d="M20 70 L35 30 L50 60 L65 30 L80 70" stroke="white" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`],
  dinheiro: ['0 0 24 24', `
    <rect x="2" y="5" width="20" height="14" rx="2" fill="white"/>
    <circle cx="12" cy="12" r="3.5" fill="#10b981"/>`],
};

/** Quadrado na cor do banco com o logo (ou a sigla) no centro. */
function bankLogo(bank, size = 40) {
  const b = BANKS[bank] || BANKS.outro;
  const innerSize = Math.round(size * 0.65);
  const [viewBox, art] = BANK_LOGOS[bank] || [];

  return `
    <div style="width:${size}px;height:${size}px;border-radius:${size/4}px;background:${b.color};display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 2px 8px ${b.color}55">
      ${art
        ? `<svg width="${innerSize}" height="${innerSize}" viewBox="${viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg">${art}</svg>`
        : `<div style="color:white;font-size:${size*0.32}px;font-weight:800">${b.abbr}</div>`}
    </div>
  `;
}

function renderEmvChipSvg(tone = 'gold') {
  const isSilver = tone === 'silver';
  const gradId = isSilver ? 'chipSilver' : 'chipGold';
  const stroke = isSilver ? '#64748b' : '#92610b';
  return `
    <svg class="phys-emv-chip" width="38" height="28" viewBox="0 0 44 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="44" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${isSilver ? '#f1f5f9' : '#fef08a'}"/>
          <stop offset="50%" stop-color="${isSilver ? '#cbd5e1' : '#eab308'}"/>
          <stop offset="100%" stop-color="${isSilver ? '#94a3b8' : '#b45309'}"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="42" height="30" rx="5.5" fill="url(#${gradId})" stroke="${stroke}" stroke-width="1"/>
      <line x1="15" y1="1" x2="15" y2="31" stroke="${stroke}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="1" x2="29" y2="31" stroke="${stroke}" stroke-width="0.9" opacity="0.75"/>
      <line x1="1" y1="11" x2="15" y2="11" stroke="${stroke}" stroke-width="0.9" opacity="0.75"/>
      <line x1="1" y1="21" x2="15" y2="21" stroke="${stroke}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="11" x2="43" y2="11" stroke="${stroke}" stroke-width="0.9" opacity="0.75"/>
      <line x1="29" y1="21" x2="43" y2="21" stroke="${stroke}" stroke-width="0.9" opacity="0.75"/>
      <rect x="15" y="10" width="14" height="12" rx="2" fill="none" stroke="${stroke}" stroke-width="0.9" opacity="0.75"/>
    </svg>
  `;
}

function renderNfcWaveSvg() {
  return `
    <svg class="phys-nfc-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M8.5 8.5a5 5 0 0 1 0 7" opacity="0.65"/>
      <path d="M12 6a8.5 8.5 0 0 1 0 12" opacity="0.82"/>
      <path d="M15.5 3.5a12 12 0 0 1 0 17"/>
    </svg>
  `;
}

function renderCardNetworkBrand(network = 'mastercard') {
  if (network === 'visa') {
    return `<span class="phys-net-visa">VISA</span>`;
  }
  if (network === 'elo') {
    return `
      <span class="phys-net-elo">
        <i style="background:#00A4E4"></i><i style="background:#FFCB05"></i><i style="background:#EF4123"></i>
        <span>elo</span>
      </span>
    `;
  }
  // Mastercard oficial
  return `
    <svg class="phys-net-mc" width="34" height="22" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Mastercard">
      <circle cx="14" cy="12" r="9.5" fill="#EB001B"/>
      <circle cx="24" cy="12" r="9.5" fill="#F79E1B" fill-opacity="0.88"/>
    </svg>
  `;
}

/** Marca no topo do cartão. O nome da conta também conta: muita gente cadastra "Nu PJ" com o banco "Outro". */
function renderOfficialInstitutionLogo(bank, accName = '') {
  const nm = (accName || '').toLowerCase();
  if (bank === 'nubank' || nm.includes('nu ')) {
    const isPj = nm.includes('pj');
    return `
      <div class="phys-brand-mark">
        <svg width="34" height="20" viewBox="0 0 64 36" fill="none">
          <path d="M4 31V11.5C4 6.5 7.8 3 13 3C18.2 3 22 6.5 22 11.5V31H16.4V12.2C16.4 9.7 15 8.2 13 8.2C11 8.2 9.6 9.7 9.6 12.2V31H4Z" fill="white"/>
          <path d="M28 5V24.5C28 29.5 31.8 33 37 33C42.2 33 46 29.5 46 24.5V5H40.4V23.8C40.4 26.3 39 27.8 37 27.8C35 27.8 33.6 26.3 33.6 23.8V5H28Z" fill="white"/>
        </svg>
        ${isPj ? '<span class="phys-tier-tag">PJ</span>' : ''}
      </div>
    `;
  }
  if (bank === 'banrisul' || nm.includes('banri')) {
    const isPlat = nm.includes('platinum');
    return `
      <div class="phys-brand-mark">
        <svg width="24" height="24" viewBox="0 0 100 100" fill="none">
          <rect x="20" y="20" width="60" height="60" rx="10" transform="rotate(45 50 50)" fill="#00B5E2"/>
          <rect x="30" y="30" width="40" height="40" rx="6" transform="rotate(45 50 50)" fill="#ffffff"/>
          <rect x="40" y="40" width="20" height="20" rx="3" transform="rotate(45 50 50)" fill="#004E98"/>
        </svg>
        <span class="phys-wordmark" style="letter-spacing:-0.02em;">Banrisul</span>
        ${isPlat ? '<span class="phys-tier-tag">PLATINUM</span>' : ''}
      </div>
    `;
  }
  if (bank === 'carrefour' || nm.includes('carrefour')) {
    return `
      <div class="phys-brand-mark">
        <svg width="30" height="22" viewBox="0 0 120 80" fill="none">
          <path d="M52 8L12 40L52 72C45 62 42 51 42 40C42 29 45 18 52 8Z" fill="#E31B23"/>
          <path d="M68 8C75 18 78 29 78 40C78 51 75 62 68 72L108 40L68 8Z" fill="#3B82F6"/>
          <path d="M58 21C47 21 39 29 39 40C39 51 47 59 58 59C65 59 71 55 74 49H64C62 51 60 52 58 52C52 52 48 47 48 40C48 33 52 28 58 28C60 28 62 29 64 31H74C71 25 65 21 58 21Z" fill="white"/>
        </svg>
        <span class="phys-wordmark">Carrefour</span>
      </div>
    `;
  }
  if (bank === 'mercadopago' || nm.includes('mercado')) {
    const isML = nm.includes('livre');
    return `
      <div class="phys-brand-mark">
        <svg width="30" height="22" viewBox="0 0 60 40" fill="none">
          <ellipse cx="30" cy="20" rx="27" ry="17" fill="${isML ? '#FFE600' : '#ffffff'}" stroke="${isML ? '#FFE600' : '#009EE3'}" stroke-width="2"/>
          <path d="M16 20C20 15 26 15 30 19C34 15 40 15 44 20" stroke="#2D3277" stroke-width="3" stroke-linecap="round"/>
          <path d="M19 24C24 27 36 27 41 24" stroke="#2D3277" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
        <span class="phys-wordmark" style="color:${isML ? '#FFE600' : '#ffffff'};font-size:13px;">${isML ? 'mercado livre' : 'mercado pago'}</span>
      </div>
    `;
  }
  if (bank === 'itau' || nm.includes('itaú') || nm.includes('itau')) {
    return `
      <div class="phys-brand-mark">
        <svg width="26" height="26" viewBox="0 0 40 40" fill="none">
          <rect x="2" y="2" width="36" height="36" rx="9" fill="#003399"/>
          <text x="20" y="25" fill="#FFDE00" font-family="Inter, Arial, sans-serif" font-weight="900" font-size="14px" text-anchor="middle">Itaú</text>
        </svg>
        <span class="phys-wordmark">Itaú</span>
      </div>
    `;
  }
  if (bank === 'bradesco' || nm.includes('bradesco')) {
    return `<div class="phys-brand-mark">${bankLogo('bradesco', 24)}<span class="phys-wordmark">bradesco</span></div>`;
  }
  if (bank === 'santander' || nm.includes('santander')) {
    return `<div class="phys-brand-mark">${bankLogo('santander', 24)}<span class="phys-wordmark">Santander</span></div>`;
  }
  if (bank === 'bb' || nm.includes('banco do brasil')) {
    return `<div class="phys-brand-mark">${bankLogo('bb', 24)}<span class="phys-wordmark" style="color:#FEF08A;">Banco do Brasil</span></div>`;
  }
  if (bank === 'caixa') {
    return `<div class="phys-brand-mark">${bankLogo('caixa', 24)}<span class="phys-wordmark">CAIXA</span></div>`;
  }
  if (bank === 'inter') {
    return `<div class="phys-brand-mark"><span class="phys-wordmark" style="font-size:18px;letter-spacing:-0.04em;">inter</span></div>`;
  }
  if (bank === 'c6') {
    return `<div class="phys-brand-mark"><span class="phys-wordmark" style="letter-spacing:0.08em;">C6 BANK</span></div>`;
  }
  const b = BANKS[bank] || BANKS.outro;
  return `<div class="phys-brand-mark">${bankLogo(bank, 24)}<span class="phys-wordmark">${escapeHtml(b.name)}</span></div>`;
}

/** Fundo, borda, cor do chip e bandeira do cartão, pelo banco ou pelo nome da conta. */
function getPhysicalCardSkin(acc) {
  const nm = (acc.name || '').toLowerCase();
  const bank = acc.bank || 'outro';

  if (bank === 'nubank' || nm.includes('nu ')) {
    if (nm.includes('pj') || nm.includes('ultravioleta')) {
      return { bg: 'linear-gradient(135deg, #321258 0%, #1d0936 52%, #110521 100%)', border: 'rgba(192, 132, 252, 0.35)', chip: 'silver', network: 'mastercard' };
    }
    return { bg: 'linear-gradient(135deg, #9112E5 0%, #7308BC 52%, #4E0582 100%)', border: 'rgba(216, 180, 254, 0.35)', chip: 'silver', network: 'mastercard' };
  }
  if (bank === 'banrisul' || nm.includes('banri')) {
    if (nm.includes('platinum')) {
      return { bg: 'linear-gradient(135deg, #334155 0%, #0F3D75 48%, #071E3D 100%)', border: 'rgba(148, 197, 255, 0.35)', chip: 'gold', network: 'visa' };
    }
    return { bg: 'linear-gradient(135deg, #006BB6 0%, #004785 55%, #002B54 100%)', border: 'rgba(56, 189, 248, 0.35)', chip: 'silver', network: 'visa' };
  }
  if (bank === 'carrefour' || nm.includes('carrefour')) {
    return { bg: 'linear-gradient(135deg, #004E9E 0%, #003470 55%, #1A1F3C 100%)', border: 'rgba(239, 68, 68, 0.38)', chip: 'gold', network: 'mastercard' };
  }
  if (bank === 'mercadopago' || nm.includes('mercado')) {
    if (nm.includes('livre')) {
      return { bg: 'linear-gradient(135deg, #1E2538 0%, #101522 58%, #070A12 100%)', border: 'rgba(255, 230, 0, 0.42)', chip: 'gold', network: 'visa' };
    }
    return { bg: 'linear-gradient(135deg, #00A8EC 0%, #0073C2 55%, #004680 100%)', border: 'rgba(125, 211, 252, 0.4)', chip: 'silver', network: 'visa' };
  }
  if (bank === 'itau' || nm.includes('itaú')) {
    return { bg: 'linear-gradient(135deg, #EC7000 0%, #C24E00 58%, #1E293B 100%)', border: 'rgba(251, 146, 60, 0.4)', chip: 'gold', network: 'mastercard' };
  }
  if (bank === 'bradesco') {
    return { bg: 'linear-gradient(135deg, #CC092F 0%, #8A0620 60%, #450411 100%)', border: 'rgba(248,113,113,0.4)', chip: 'gold', network: 'elo' };
  }
  if (bank === 'santander') {
    return { bg: 'linear-gradient(135deg, #EC0000 0%, #9E0000 62%, #470000 100%)', border: 'rgba(248,113,113,0.4)', chip: 'gold', network: 'mastercard' };
  }
  if (bank === 'bb') {
    return { bg: 'linear-gradient(135deg, #003882 0%, #002357 65%, #001536 100%)', border: 'rgba(250,204,21,0.45)', chip: 'gold', network: 'elo' };
  }
  if (bank === 'inter') {
    return { bg: 'linear-gradient(135deg, #FF7A00 0%, #D95B00 60%, #7A2E00 100%)', border: 'rgba(251,146,60,0.45)', chip: 'silver', network: 'mastercard' };
  }
  if (bank === 'c6' || bank === 'xp') {
    return { bg: 'linear-gradient(135deg, #27272a 0%, #18181b 60%, #09090b 100%)', border: 'rgba(255,255,255,0.2)', chip: 'silver', network: 'mastercard' };
  }
  if (bank === 'dinheiro') {
    return { bg: 'linear-gradient(135deg, #059669 0%, #047857 58%, #064E3B 100%)', border: 'rgba(52,211,153,0.4)', chip: 'silver', network: 'visa' };
  }
  return { bg: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', border: 'rgba(148,163,184,0.28)', chip: 'silver', network: 'mastercard' };
}
