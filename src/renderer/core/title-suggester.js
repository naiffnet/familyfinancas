/**
 * src/renderer/core/title-suggester.js
 * Títulos Associados (inspirado no Cashew): aprende automaticamente a categoria
 * de cada estabelecimento/descrição e sugere em tempo real ao digitar.
 */
const TitleSuggester = (() => {
  const STORAGE_KEY = 'ff_title_category_map_v1';
  const BUILTIN_RULES = [
    { re: /mercado|supermercado|zaffari|carrefour|assai|atacad|padaria|acougue|hortifruti|ifood|restaurante|lanchonete|pizza|burger|cafe/i, cat: 'alimenta' },
    { re: /uber|99app|posto|gasolina|combust|estaciona|pedagio|sem parar|onibus|metro/i, cat: 'transporte' },
    { re: /farmacia|panvel|drogasil|raia|pague menos|sao joao|medico|consulta|dentista|hospital|exame|clinica/i, cat: 'saud' },
    { re: /energia|luz|agua|internet|vivo|claro|tim|aluguel|condominio|gas|enel|ceee|rge|copel|sabesp|corsan/i, cat: 'moradia' },
    { re: /netflix|spotify|disney|prime|cinema|steam|playstation|xbox|ingresso|bar|show/i, cat: 'lazer' },
    { re: /escola|faculdade|curso|livro|livraria|udemy|mensalidade escolar/i, cat: 'educa' },
    { re: /salario|freela|pro-labore|dividend|rendimento|reembolso/i, cat: 'sal' },
  ];

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function loadMap() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveMap(map) {
    try {
      const keys = Object.keys(map);
      if (keys.length > 200) {
        const trimmed = {};
        for (const k of keys.slice(-200)) trimmed[k] = map[k];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
      }
    } catch (_) {}
  }

  /** Registra associação título -> categoryId quando o usuário salva um lançamento. */
  function learn(description, categoryId, type = 'expense') {
    const key = normalize(description);
    const cid = Number(categoryId);
    if (!key || key.length < 3 || !(cid > 0)) return;
    const map = loadMap();
    map[`${type}:${key}`] = cid;
    saveMap(map);
  }

  /** Sugere o id da categoria para o texto digitado (primeiro histórico aprendido, depois palavras-chave). */
  function suggest(description, categories = [], type = 'expense') {
    const key = normalize(description);
    if (!key || key.length < 3 || !Array.isArray(categories) || categories.length === 0) return null;

    const allowed = categories.filter(c => c.type === type || c.type === 'both');
    const allowedIds = new Set(allowed.map(c => Number(c.id)));
    const map = loadMap();

    // 1. Correspondência exata ou por prefixo/token no histórico aprendido
    const exact = map[`${type}:${key}`];
    if (exact && allowedIds.has(Number(exact))) return Number(exact);

    for (const [storedKey, cid] of Object.entries(map)) {
      if (!storedKey.startsWith(`${type}:`) || !allowedIds.has(Number(cid))) continue;
      const title = storedKey.slice(type.length + 1);
      if (title.length >= 4 && (key.includes(title) || title.includes(key))) {
        return Number(cid);
      }
    }

    // 2. Fallback por palavras-chave bancárias brasileiras
    for (const rule of BUILTIN_RULES) {
      if (rule.re.test(key)) {
        const found = allowed.find(c => normalize(c.name).includes(rule.cat));
        if (found) return Number(found.id);
      }
    }
    return null;
  }

  return { learn, suggest, normalize };
})();
