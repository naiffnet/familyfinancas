# Relatório Técnico — Auditoria Ponytail (`full`) no FinançasFamília

> **Metodologia aplicada:** Skill **[Ponytail](https://github.com/dietrichgebert/ponytail)** (modo `full` — *"the laziest senior dev in the room"*).  
> **Regra de ouro:** *"O melhor código é o código que você nunca escreveu."* Deletar supera adicionar; plataforma nativa e biblioteca padrão vencem código artesanal; complexidade sem ganho proporcional é dívida.  
> **Fronteiras intocáveis (nunca cortar):** validação nas bordas de confiança, isolamento entre famílias (`access-gate.js`), proteção contra perda de dados (SQLite WAL / backups), segurança/CSP e funcionalidades explicitamente pedidas pelo usuário.

---

## 1. Raio-X Quantitativo do Repositório

| Camada | Arquivos | Linhas | Observação Ponytail |
| :--- | ---: | ---: | :--- |
| `src/` (código-fonte, sem bundles/vendor) | 220 | 36.264 | Base saudável, mas com focos claros de acúmulo em CSS, build e manual |
| `scripts/` | 10 | 924 | `concat-modules.js` sozinho tem 429 linhas (46% da pasta) |
| `tests/` | 29 | 4.980 | **281/281 testes passando** — excelente rede de segurança para deletar código com confiança |
| `docs/` | 12 | 1.875 | Documentos sobrepostos (`SPEC.md`, `PROJECT_SPEC.md`, `EXPLICACAO.md`, `WIKI.md`) |
| CSS da Landing (`src/renderer/landing/`) | 4 | **2.150** | Quase o mesmo tamanho do CSS do app inteiro (2.641 linhas em `styles/`) |
| Uso de `!important` no CSS | 12 arq. | **465** | Sintoma clássico de guerra de especificidade / camadas sobrepostas |

---

## 2. O que a Ponytail **NÃO** corta (Acertos Arquiteturais a Preservar)

Antes de apontar o que cortar ou simplificar, vale registrar o que já está no nível certo de simplicidade e rigor:

1. **Stack enxuta sem framework pesado:** Vanilla JS + Express + SQLite (`better-sqlite3`) evita megabytes de runtime React/Next e dezenas de dependências transitivas.
2. **Trava central de segurança em [access-gate.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/access-gate.js):** 187 linhas que protegem *todos* os canais RPC contra vazamento entre famílias e espaço reservado dos filhos.
3. **Manifesto único de RPC em [rpc-manifest.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/shared/rpc-manifest.js):** evita duplicar contratos entre Electron e Web.
4. **Suíte de 281 testes isolados** com `node:test` (biblioteca padrão do Node — zero Jest/Mocha/Vitest).

---

## 3. Melhorias Priorizadas pela Escada de Decisão Ponytail

### P0 — Cortes Seguros & Riscos Diretos (Maior retorno, menor esforço)

#### 3.1. Dependência morta em `package.json`: `jsqr`
- **Onde:** [package.json](file:///w:/Programas/MEUS%20APPs/app.financeiro/package.json#L80)
- **Degrau Ponytail:** *1. Isso precisa existir?* (YAGNI) + *5. Já existe no projeto?*
- **Evidência:** `require('jsqr')` tem **0 referências** em `src/`, `scripts/` e `server.js`. O scanner no navegador usa a cópia vendored em [jsQR.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/js/vendor/jsQR.js) (260,7 KB).
- **Ação:** remover `"jsqr"` de `package.json` (`npm uninstall jsqr`). Menos superfície de ataque e `node_modules` menor.

#### 3.2. `xlsx@0.18.5` (versão arquivada com CVEs conhecidas)
- **Onde:** [package.json](file:///w:/Programas/MEUS%20APPs/app.financeiro/package.json#L82), usado em 1 único arquivo ([excel-exporter.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/domains/export/excel-exporter.js)).
- **Degrau Ponytail:** *Fronteira intocável: Segurança* + *5. Dependência enxuta*.
- **Evidência:** o pacote `xlsx` no npm foi congelado em `0.18.5` há anos e acumula vulnerabilidades conhecidas (Prototype Pollution / ReDoS).
- **Ação:** substituir por `exceljs` ou `write-excel-file` (ou gerar `.xlsx` minimalista / baixar tarball oficial da CDN SheetJS com integridade travada), mantendo a assinatura de `exportFinancialWorkbook` intacta.

#### 3.3. Config de deploy órfã na raiz: `render.yaml`
- **Onde:** [render.yaml](file:///w:/Programas/MEUS%20APPs/app.financeiro/render.yaml)
- **Degrau Ponytail:** *Deleção vence adição*.
- **Evidência:** a produção oficial roda no Fly.io ([fly.toml](file:///w:/Programas/MEUS%20APPs/app.financeiro/fly.toml)). Manter `render.yaml` desatualizado gera confusão operacional.
- **Ação:** remover `render.yaml` (o histórico continua no Git se um dia precisar).

---

### P1 — Simplificação Estrutural (Onde está o maior excesso de código)

#### 3.4. Bundler artesanal de 429 linhas convivendo com `esbuild` já instalado
- **Onde:** [concat-modules.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/scripts/concat-modules.js) (429 linhas) vs `esbuild` em [package.json](file:///w:/Programas/MEUS%20APPs/app.financeiro/package.json#L87).
- **Degrau Ponytail:** *5. Uma dependência já instalada resolve isso?*
- **Problema real:** hoje o build concatena arquivos manualmente como strings, exige listar cada arquivo novo em arrays gigantes (`CORE_MODULES`, `LAZY_CHUNKS`, `CSS_MODULES`) e ainda exige exportar manualmente cada global em `Object.assign(window, { State, fmt, ..., TitleSuggester })`. Esquecer 1 nome ali quebra a tela em runtime.
- **Ação recomendada:** migrar gradualmente para **ES Modules nativos com `esbuild` (`bundle: true`, `splitting: true`, `format: 'esm'`)**:
  - Elimina ~300 linhas de `concat-modules.js`.
  - Elimina o `Object.assign(window, { ... })` manual e o risco de colisão de globais.
  - Ativa *tree-shaking* real e *content hashing* automático para cache-busting (substituindo `?v=6.0` manual em [app.html](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/app.html#L15-L16)).

#### 3.5. 2.150 linhas de CSS na Landing + 465 `!important` no CSS geral
- **Onde:**
  - [landing-hero-features.css](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/landing/landing-hero-features.css) (859 linhas)
  - [landing-pricing-responsive.css](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/landing/landing-pricing-responsive.css) (841 linhas)
  - [landing-conversion.css](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/landing/landing-conversion.css) (447 linhas — camada de override sobre os outros dois!)
  - `src/renderer/styles/*.css` (2.641 linhas)
- **Degrau Ponytail:** *Deleção vence adição* + *4. Recurso nativo do navegador (`@layer`)*.
- **Problema real:** `landing-conversion.css` foi empilhado por cima dos dois arquivos anteriores para sobrescrever layout, cores e tipografia. O total de **465 `!important`** torna cada ajuste visual futuro frágil e imprevisível.
- **Ação recomendada:**
  1. Consolidar os 3 arquivos da landing em 1 único `landing.css` limpo, removendo regras mortas/sobrescritas (~600–900 linhas deletadas de imediato).
  2. Usar `@layer base, components, pages, overrides;` (CSS nativo suportado em 100% dos browsers modernos e Electron 33) para zerar a guerra de `!important` em `src/renderer/styles/`.

#### 3.6. Dois manuais dentro do bundle JS (62 KB de prosa compilada)
- **Onde:** [manual-content.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/features/manual/manual-content.js) (434 linhas, 32 KB) + [manual-simple.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/features/manual/manual-simple.js) (290 linhas, 30 KB) + [manual-full.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/features/manual/manual-full.js) (77 linhas) + 51 imagens `.webp` em `src/renderer/assets/manual/` (~1,1 MB).
- **Degrau Ponytail:** *1. Precisa de duas versões?* + *2. Reuso*.
- **Problema real:** o chunk `manual.chunk.js` pesa 61 KB de texto HTML dentro de JS, com dois fluxos paralelos (`manual-simple` e `manual-full`) que precisam ser atualizados em dobro a cada novidade (ex.: os novos módulos do Cashew ainda não estão refletidos lá).
- **Ação recomendada:** manter **uma única fonte de verdade** (um JSON/HTML estático carregado via `fetch()` sob demanda quando o usuário clicar em *Ajuda*, ou consolidar em um único manual progressivo com `<details>` nativo), reduzindo manutenção pela metade.

#### 3.7. `db-family-users.js` (748 linhas) e `bcryptjs` bloqueante
- **Onde:** [db-family-users.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/database/family/db-family-users.js)
- **Degrau Ponytail:** *3. Biblioteca padrão do Node (`crypto.scrypt`)* + *coesão*.
- **Problema real:**
  - `db-family-users.js` é o maior arquivo JS de todo o `src/` (mistura autenticação, recuperação de senha, LGPD/exportação, gestão de famílias e permissões).
  - `bcryptjs` é implementação em JavaScript puro e bloqueia o event loop durante login/cadastro no servidor Fly.io (perceptível nos testes: cada `register` custa ~300–600 ms de CPU).
- **Ação recomendada:**
  - Manter leitura compatível com hashes `$2a$`/`$2b$` existentes e migrar novos hashes (ou re-hash transparente no login) para `crypto.scrypt` assíncrono nativo do Node (`node:crypto`), eliminando uma dependência e o travamento do event loop.
  - Dividir `db-family-users.js` apenas onde há fronteira natural: `db-auth.js` (login/senha/recuperação) e `db-families.js` (CRUD de famílias/membros/LGPD).

---

### P2 — Higiene, Cache & Manutenibilidade (Limpeza Rápida)

#### 3.8. Duplicação de QR Code (`qrcode` no Node + `qrcode.min.js` no browser)
- **Onde:** `qrcode` em [package.json](file:///w:/Programas/MEUS%20APPs/app.financeiro/package.json#L81) (usado em [sync-system.rpc.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/domains/sync-system.rpc.js)) + [qrcode.min.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/js/vendor/qrcode.min.js) (usado em `payment-modal.js` e `nfce-camera.js`).
- **Degrau Ponytail:** *2. Já existe no projeto?*
- **Ação:** escolher **um** lado para gerar QR Codes (ex.: sempre no renderer com `qrcode.min.js`, que já está lá, removendo `qrcode` do `package.json`; ou sempre via endpoint/helper único).

#### 3.9. Cache-busting manual (`?v=6.0`) e `app.html` inchado (456 linhas)
- **Onde:** [app.html](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/app.html)
- **Problema real:** `?v=6.0` fica congelado entre deploys (o usuário precisa dar Ctrl+F5 se algum proxy/browser segurar cache, mesmo com `Cache-Control: no-cache` no servidor).
- **Ação:** se mantiver `concat-modules.js`, injetar automaticamente o hash curto do conteúdo no query param ou usar `esbuild` com `[hash]`.

#### 3.10. Proliferação de documentação de arquitetura em `docs/`
- **Onde:** `docs/arquitetura/` contém 5 arquivos (`AI_RULES.md`, `EXPLICACAO.md`, `PROJECT_SPEC.md`, `RELATORIO_MODULARIZACAO.md`, `SPEC.md`) + `README.md` (23,8 KB) na raiz.
- **Degrau Ponytail:** *1. Precisa existir?* — documentação duplicada mente mais rápido do que código.
- **Ação:** manter **1 documento de arquitetura vivo** (ex.: `docs/arquitetura/ARQUITETURA.md`) + `README.md` enxuto + `docs/juridico/LGPD_INVENTARIO_ROPA.md`, arquivando ou removendo os specs antigos que já ficaram defasados.

#### 3.11. `001_legacy_schema_upgrades.js` (350 linhas) vs `migration-runner.js` (260 linhas)
- **Onde:** [001_legacy_schema_upgrades.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/database/migrations/001_legacy_schema_upgrades.js) e [migration-runner.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/database/migrations/migration-runner.js)
- **Ação:** garantir que `001_legacy_schema_upgrades.js` só rode quando `PRAGMA user_version < 1` (evitando rodar dezenas de `PRAGMA table_info` em todo boot de produção), acelerando o cold-start no Fly.io e no Electron.

---

## 4. Resumo Executivo de Impacto

| Prioridade | Ação | Redução Estimada | Risco |
| :---: | :--- | :--- | :---: |
| **P0** | Remover `jsqr` morto de `package.json` + `render.yaml` órfão | -1 dep, -1 arquivo morto | Baixíssimo |
| **P0** | Trocar `xlsx@0.18.5` (CVEs) por alternativa mantida | Elimina CVEs de segurança | Baixo |
| **P1** | Consolidar CSS da Landing (3 → 1) e adotar `@layer` para reduzir 465 `!important` | **-600 a -900 linhas CSS** | Baixo |
| **P1** | Substituir `concat-modules.js` manual por `esbuild` ESM + hash de cache | **-300 linhas build**, fim dos globais manuais | Médio |
| **P1** | Unificar Manual em 1 fonte de verdade carregada sob demanda | **-30 KB JS**, metade do esforço de atualização | Baixo |
| **P1** | `bcryptjs` → `crypto.scrypt` nativo (com migração transparente no login) | -1 dep, fim do bloqueio de CPU no login | Médio |
| **P2** | Unificar geração de QR Code + enxugar `docs/arquitetura/` + short-circuit em `001_legacy` | Menos drift e boot mais rápido | Baixíssimo |

> **Conclusão Ponytail:** o FinançasFamília está **muito bem protegido** (281 testes, `access-gate.js` rigoroso, zero framework inchado). O próximo salto de qualidade não vem de adicionar mais camadas — vem de **enxugar o que acumulou** (CSS da landing + `!important`, bundler manual convivendo com `esbuild`, dependência morta `jsqr`, `xlsx` legado e manual duplicado).
