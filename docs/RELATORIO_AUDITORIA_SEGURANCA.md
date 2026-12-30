# Relatório Técnico de Auditoria de Segurança — FinançasFamília

> **Metodologia aplicada:** **[cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill)** (auditoria defensiva offline em código-fonte em 3 fases: **Fase 1 Reconhecimento** → **Fase 2 Caça por Classe de Ameaça** → **Fase 3 Verificação Independente** para eliminação de falsos positivos).  
> **Escopo:** `src/`, `server.js`, `package.json`, `Dockerfile`, `fly.toml` e `tests/` (sem tocar em nenhum banco de dados real ou endpoint externo).

---

## Fase 1 — Reconhecimento (Superfície de Ataque e Fronteiras de Confiança)

### 1.1. Stack e Modos de Execução
- **Web / Nuvem (Fly.io):** Node 22 (`node:22-slim`, 256 MB RAM, 1 vCPU), Express 5, SQLite (`better-sqlite3` em volume `/data/financeiro.db`), HTTPS forçado ([fly.toml](file:///w:/Programas/MEUS%20APPs/app.financeiro/fly.toml)).
- **Desktop (Windows):** Electron 33 (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`) com `preload.js` restrito e auto-update via `electron-updater` ([main.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/desktop/main.js), [updater-service.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/desktop/updater-service.js)).

### 1.2. Atores (Principals) e Privilégios
| Ator | Identificação | Fronteira de Acesso |
| :--- | :--- | :--- |
| **Visitante não autenticado** | Sem sessão | Landing (`index.html`), `/health`, 7 canais públicos em `PUBLIC_CHANNELS` |
| **Membro / Filho** | `profile_type = 3` (ou espaço reservado) | Próprios dados; vê/edita família apenas conforme `user_permissions` |
| **Responsável da família** | `profile_type = 2` | Todos os dados da própria família, **exceto** espaço reservado de filhos |
| **Administrador global** | `profile_type = 1` / `is_system_admin = 1` | Gestão de famílias, métricas, backup/restore — **sem acesso** ao espaço reservado de filhos |
| **Operador de backup** | Header `x-admin-key` | Apenas `GET /api/admin/backup` (snapshot WAL-safe) |

### 1.3. Pontos de Entrada Principais
- `POST /api/rpc` — despachante unificado (valida payload → extrai cookie `ff_session` ou `Bearer` → `access-gate.js` + `canAccess` → `scopeArgs` → handler).
- `GET /api/admin/backup` — download de snapshot SQLite protegido por `ADMIN_OPERATION_KEY` (`crypto.timingSafeEqual`) + rate limit 5 req/15 min.
- Parsers de dados externos: OFX, CSV, PDF/NFC-e, QR Code PIX e restauração de backup SQLite.

---

## Fase 2 & 3 — Achados Confirmados (Após Verificação Independente)

### SEC-01 — Dependência de produção arquivada com CVEs conhecidas (`xlsx@0.18.5`) e dependência morta (`jsqr`)
- **Severidade:** **ALTA** (Supply Chain)
- **Evidência:** [package.json](file:///w:/Programas/MEUS%20APPs/app.financeiro/package.json#L80-L82) e [excel-exporter.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/domains/export/excel-exporter.js).
- **Análise:**
  - `xlsx@0.18.5` está congelada no registro npm há anos e possui CVEs públicas de *Prototype Pollution* e *ReDoS* sem correção na versão do npm. Embora hoje seja usada apenas para **escrita** (exportação de planilha), permanece no grafo de produção (`npm ci --omit=dev`).
  - `jsqr@1.4.0` está em `dependencies` sem nenhuma referência `require('jsqr')` no backend (o browser usa `src/renderer/js/vendor/jsQR.js`).
- **Remediação:**
  1. Remover `jsqr` de `package.json`.
  2. Substituir `xlsx@0.18.5` por `exceljs` ou `write-excel-file` (mantidos no npm) — ou pelo tarball oficial atualizado da SheetJS com hash de integridade fixado no `package-lock.json`.

---

### SEC-02 — Lacunas de validação estrutural em `rpc-validators.js` para novos canais e campos visuais
- **Severidade:** **MÉDIA** (Validação de Entrada / Fronteira RPC)
- **Evidência:** [rpc-validators.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/rpc-validators.js#L16-L120) e [planning-goals.rpc.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/domains/planning-goals.rpc.js#L49-L90).
- **Análise:**
  - Os novos canais `loans:create`, `loans:settle`, `eventBudgets:create` e `eventBudgets:addEntry` ainda não têm schema explícito em `CHANNEL_VALIDATORS`.
  - `DATE_FIELDS` valida `date`, `due_date`, `start_date` e `end_date`, mas ainda **não inclui** `loan_date`, `settled_date` e `entry_date`.
  - Campos visuais (`color`, `avatar_color`, `icon`) não têm validação de formato/tamanho específico no servidor (hoje caem no teto genérico `MAX_TEXT = 5000`). Embora o frontend escape a maioria das saídas com `H()`, validar `color` como hex (`^#[0-9a-fA-F]{3,8}$`) e `icon` (≤ 16 chars) na borda RPC elimina qualquer risco de injeção de estilo/atributo.
- **Remediação:** adicionar `loan_date`, `settled_date` e `entry_date` em `DATE_FIELDS`, restringir `color`/`avatar_color` via regex hex e `icon` a 16 caracteres, e registrar schemas em `CHANNEL_VALIDATORS` para `loans:*` e `eventBudgets:*`.

---

### SEC-03 — Defesa em profundidade contra CSRF em `POST /api/rpc` (validação explícita de `Origin`)
- **Severidade:** **MÉDIA** (Autenticação / CSRF — Defesa em Profundidade)
- **Evidência:** [core.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/core.js#L69-L80) e [security.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/security.js#L67-L76).
- **Análise:**
  - Hoje a proteção contra CSRF em `POST /api/rpc` depende de duas barreiras indiretas: `SameSite=Lax` no cookie `ff_session` e `express.json()` exigindo `Content-Type: application/json` (que dispara preflight CORS em navegadores modernos).
  - Contudo, o middleware `cors()` apenas **omite** o cabeçalho `Access-Control-Allow-Origin` quando a origem não está na allowlist — ele **não interrompe** o processamento da requisição no servidor.
- **Remediação:** adicionar um middleware de 6 linhas antes de `POST /api/rpc` que, sempre que o cabeçalho `Origin` estiver presente e `!isOriginAllowed(origin, allowedOrigins)`, retorne imediatamente `HTTP 403` no servidor (antes mesmo de ler sessão ou executar qualquer handler).

---

### SEC-04 — Canal público `families:checkName` fora do rate limit sensível
- **Severidade:** **MÉDIA** (Enumeração / Abuso de Endpoint Público)
- **Evidência:** [identity.rpc.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/domains/identity.rpc.js#L208-L212) e [security.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/security.js#L22-L27).
- **Análise:**
  - `families:checkName` já mitiga vazamento devolvendo apenas `{ exists }`, porém está fora de `SENSITIVE_CHANNELS`. Assim, um cliente não autenticado pode consultar até **200 nomes de família por minuto** pelo rate limit geral.
- **Remediação:** incluir `families:checkName` em um rate limit dedicado mais restritivo (ex.: 20 consultas/15 min por IP) ou incluí-lo em `SENSITIVE_CHANNELS`.

---

### SEC-05 — Limite global de payload JSON (`15mb`) em container de 256 MB de RAM
- **Severidade:** **BAIXA** (Disponibilidade / DoS de Memória)
- **Evidência:** [core.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/core.js#L80) e [fly.toml](file:///w:/Programas/MEUS%20APPs/app.financeiro/fly.toml#L40).
- **Análise:**
  - `app.use(express.json({ limit: '15mb' }))` permite que qualquer requisição não autenticada a `/api/rpc` (ex.: `auth:login`) envie até 15 MB de JSON antes de ser rejeitada. Em uma VM Fly.io com `memory = '256mb'`, poucas requisições concorrentes podem pressionar o coletor de lixo / causar OOM.
- **Remediação:** reduzir o limite padrão do `express.json()` para `512kb` (suficiente para 99% das chamadas RPC) e aceitar payloads grandes (`15mb`) apenas em uma rota dedicada autenticada (ou condicionada à presença de sessão válida de administrador/membro para `backup:restore` e importadores OFX/CSV).

---

### SEC-06 — `bcryptjs` síncrono (CPU blocking) e ausência de gerenciamento de sessões ativas
- **Severidade:** **BAIXA** (Criptografia / Gestão de Sessão)
- **Evidência:** [db-family-users.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/database/family/db-family-users.js) e [security.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/security.js#L9-L10).
- **Análise:**
  - `bcryptjs` roda em JS puro na thread principal, consumindo ~300–600 ms de CPU bloqueante por operação (observável na própria suíte de testes). Sob pico de logins/cadastros em 1 vCPU compartilhada no Fly.io, trava requisições de outras famílias.
  - Sessões duram 7 dias fixos sem expiração por inatividade nem botão *"Sair de todos os dispositivos"* na UI (embora `revokeUserSessions` já exista no backend!).
- **Remediação:**
  1. Migrar gradualmente para `crypto.scrypt` assíncrono (`node:crypto`), mantendo verificação transparente para hashes bcrypt legados com upgrade no login.
  2. Expor botão *"Encerrar sessões em outros aparelhos"* em **Configurações → Segurança** chamando `revokeUserSessions`.

---

### SEC-07 — Hardening de Imagem Docker e Cabeçalhos HTTP (`Permissions-Policy`)
- **Severidade:** **BAIXA** (Infraestrutura / Hardening)
- **Evidência:** [Dockerfile](file:///w:/Programas/MEUS%20APPs/app.financeiro/Dockerfile#L27) e [core.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/core.js#L49-L64).
- **Análise:**
  - O `Dockerfile` copia a pasta `scripts/` inteira (build, lint, gerador de chaves, test runner) para a imagem de produção sem necessidade em runtime.
  - A resposta HTTP não inclui `Permissions-Policy` restringindo recursos de hardware do navegador (microfone, geolocalização, pagamento, USB) enquanto mantém `camera=(self)` para o leitor de QR Code.
- **Remediação:**
  1. Remover `COPY --chown=node:node scripts/ ./scripts/` do estágio final do `Dockerfile`.
  2. Adicionar cabeçalho `Permissions-Policy: camera=(self), microphone=(), geolocation=(), payment=(), usb=()` no Express.

---

## Fase 3 — Controles Verificados & Falsos Positivos Eliminados

Seguindo `VALIDATION-AND-REPORTING.md` da skill da Cloudflare, os candidatos abaixo foram auditados diretamente no código-fonte e **confirmados como seguros (falsos positivos descartados)**:

1. **Isolamento multi-família e Espaço Reservado dos Filhos (`IDOR`):** [access-gate.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/server/access-gate.js) percorre recursivamente todos os IDs do payload antes de qualquer canal não público (incluindo os novos `loan` e `eventBudget`), garantindo *fail-closed* e bloqueio absoluto do espaço reservado até para o responsável e o administrador global. Validado por 281 testes automatizados.
2. **XSS em `Modal.open(title)` e `Modal.confirm(message)`:** verificado em [router.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/core/router.js#L29-L56) — ambos atribuem via `textContent`, não `innerHTML`.
3. **SQL Injection em `_syncFind` / `_syncSave`:** verificado em [db-sync-dedup.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/database/sync/db-sync-dedup.js#L64-L89) — todos os nomes de tabelas e colunas interpolados são literais internos do código e todos os valores usam *prepared statements* parametrizados.
4. **Criptografia de PII em repouso:** verificado em [crypto-utils.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/database/core/crypto-utils.js) — usa `AES-256-GCM` com IV aleatório de 12 bytes, exige `DATA_ENCRYPTION_KEY` de 64 hex em produção e usa `safeStorage` no Electron empacotado.
5. **Isolamento Electron:** verificado em [main.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/desktop/main.js#L52-L75) — `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `will-navigate` bloqueado e `openExternal` restrito a `http:`/`https:`.
6. **Cache de dados financeiros em Service Worker:** verificado em [sw.js](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/sw.js) — o SW atual apenas limpa caches antigos e se desregistra, sem reter respostas da API.

---

## Resumo & Ordem Recomendada de Correção

| ID | Severidade | Ação | Esforço |
| :---: | :---: | :--- | :---: |
| **SEC-01** | **ALTA** | Remover `jsqr` morto e substituir `xlsx@0.18.5` por biblioteca mantida | Baixo |
| **SEC-02** | **MÉDIA** | Completar `rpc-validators.js` (`loans:*`, `eventBudgets:*`, datas e hex `color`) | Baixo |
| **SEC-03** | **MÉDIA** | Rejeitar `Origin` não autorizado no servidor em `POST /api/rpc` (HTTP 403) | Baixíssimo |
| **SEC-04** | **MÉDIA** | Aplicar rate limit restritivo em `families:checkName` | Baixíssimo |
| **SEC-05** | **BAIXA** | Limite JSON padrão `512kb` e `15mb` só para backup/importação autenticada | Baixo |
| **SEC-06** | **BAIXA** | Botão "Sair de todos os aparelhos" + plano de migração `bcryptjs` → `scrypt` | Médio |
| **SEC-07** | **BAIXA** | Remover `scripts/` do `Dockerfile` final + header `Permissions-Policy` | Baixíssimo |

> **Veredito geral:** a postura de segurança do **FinançasFamília** já está **acima da média** para apps pessoais/familiares (isolamento multi-tenant auditado, CSP estrita sem fontes externas, cookies `HttpOnly`, AES-256-GCM, Electron sandboxed e 281 testes de regressão). Resolver **SEC-01 a SEC-04** fecha praticamente todas as lacunas reais restantes com baixo esforço e risco mínimo.
