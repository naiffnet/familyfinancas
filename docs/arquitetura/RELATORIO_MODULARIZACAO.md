# Relatório Arquitetural: Estratégia de Modularização Profunda — FinançasFamília (✅ Implementado — v6.0)

> **Status da Execução:** Todas as 5 etapas deste plano arquitetural foram implementadas, compiladas e validadas com sucesso (`app.bundle.js` reduzido de **835,9 KB → 291,4 KB**, **8 Lazy Chunks** totalizando **546,4 KB** carregados sob demanda, **Contrato RPC Único** em `src/shared/rpc-manifest.js`, **Migrations e Subdomínios SQLite** e **100% dos arquivos-fonte abaixo de 960 linhas**).

Este relatório analisa a estrutura interna atual do **FinançasFamília** (~33.500 linhas de código somando JS e CSS) sob a perspectiva de **Arquitetura de Software e Engenharia Sênior**, identificando gargalos reais de manutenção, performance e acoplamento, e propondo um modelo moderno de **Modularização por Domínio (Feature-Sliced + Domain-Driven Lite)** aplicável de forma **incremental e sem quebrar nada**.

---

## 1. Radiografia Quantitativa do Estado Atual

| Camada | Arquivos Ativos | Linhas Totais | Peso Bruto / Final | Maiores Concentradores ("God Files") |
| :--- | :---: | :---: | :---: | :--- |
| **Frontend JS** (`src/renderer/js/modules/`) | 28 | **18.525** | 1.013 KB → **836 KB** | `dashboard-main-1b.js` (1.634 L), `accounts.js` (1.607 L), `planning-main-1.js` (1.233 L), `budget-goals-reports.js` (1.192 L), `settings-1b.js` (1.050 L), `nfce-scanner.js` (1.000 L) |
| **Estilos CSS** (`src/renderer/css/`) | 5 | **7.242** | 190 KB → **131 KB** | `views.css` (2.219 L), `responsive-features.css` (1.674 L), `mobile-environment.css` (1.556 L) |
| **Banco & Domínio** (`src/database/`) | 12 | **6.798** | 292 KB | `db-reports.js` (1.538 L), `db-core.js` (1.310 L), `db-family-users.js` (827 L) |
| **Servidor & RPC** (`src/server/`) | 1 | **968** | 44 KB | `core.js` (968 L concentrando Auth, HTTP, Backup, Excel e ~85 rotas RPC) |

---

## 2. Os 4 Gargalos Arquiteturais Atuais

1. **Frontend concatenado em escopo global (`scripts/concat-modules.js`):**
   - Arquivos fatiados por tamanho (`-1a`, `-1b`, `-2`) em vez de domínio real (`budget-goals-reports.js` mistura 3 páginas inteiras; `settings-1b.js` e `manual-a/b.js` somam mais de 160 KB de textos estáticos carregados no boot inicial).
   - Impede *Code Splitting* / *Lazy Loading* e *Tree-Shaking*.
2. **Contrato RPC Quádruplo:**
   - Criar 1 endpoint exige editar manualmente 4 arquivos (`db-*.js`, `server/core.js` handlers + ownershipChecks, `preload.js` e `rpc-bridge.js`).
   - `server/core.js` também mistura 150 linhas de geração de Excel (`XLSX`) com infraestrutura HTTP.
3. **Banco de Dados em Herança Linear de 7 Mixins (`AppDatabase` God Class):**
   - ~95 métodos expostos no mesmo `this`; `db-core.js` (1.310 L) acumula 530 linhas de migrations históricas e `db-reports.js` (1.538 L) acumula todos os relatórios e simuladores.
4. **CSS dividido por época em vez de componente:**
   - Gera cascata de sobrescritas e excesso de `!important` entre `views.css`, `responsive-features.css` e `mobile-environment.css`.

---

## 3. Plano de Migração Incremental em 5 Etapas (Risco Zero)

- **Etapa 1 — Manifesto RPC Único & Modularização do `server/core.js`:**
  - Routers declarativos por domínio (`access` obrigatório + handler) alimentando Express, Electron IPC, `preload.js` e `rpc-bridge.js` a partir de uma única fonte da verdade, mais extração do `excel-exporter.js`.
- **Etapa 2 — Separação de Domínios no Frontend (Fim dos arquivos > 1.000 linhas):**
  - Dividir `budget-goals-reports.js` em `budget/`, `goals/` e `reports/`; extrair `ui/physical-card.js`; separar textos estáticos da Wiki/Manual; modularizar `accounts/` (carteira vs modal vs conciliação OFX).
- **Etapa 3 — ES Modules Reais + Lazy Loading com `esbuild` (`splitting: true`):**
  - Carregar sob demanda Manual, Wiki, Scanner QR, Relatórios Avançados e Admin, reduzindo o bundle inicial de ~836 KB para ~180 KB.
- **Etapa 4 — CSS Modular por Feature/Componente:**
  - `tokens.css` + `shell.css` + estilos co-localizados por feature empacotados pelo `esbuild`, eliminando conflitos de `!important`.
- **Etapa 5 — Repositórios SQLite + Migrations Numeradas (`migrations/001..00N.js`):**
  - Extrair migrations do `db-core.js`, dividir `db-reports.js` em 3 serviços (`dashboard-queries`, `financial-analytics`, `forecasting-engine`) mantendo `AppDatabase` como *Facade* compatível com os testes atuais.
