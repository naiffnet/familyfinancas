# Revisão de Design da Landing Page — Metodologia Impeccable (`pbakaus/impeccable`)

> **Metodologia aplicada:** **[pbakaus/impeccable](https://github.com/pbakaus/impeccable)** (`audit` + `critique` + `distill` + `typeset` + `polish`).  
> **Modo de Produto:** **Persuade** (landing page de conversão para famílias brasileiras) — exige ponto de vista claro, hierarquia visual forte e zero clichês genéricos de "AI slop".  
> **Arquivos auditados:** [index.html](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/index.html) (718 linhas), [landing-hero-features.css](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/landing/landing-hero-features.css) (859 linhas), [landing-pricing-responsive.css](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/landing/landing-pricing-responsive.css) (841 linhas) e [landing-conversion.css](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/landing/landing-conversion.css) (447 linhas).

---

## 1. Diagnóstico Determinístico (`impeccable detect` — Anti-Patterns Encontrados)

A landing page atual tem **excelente copy de conversão** (clara, sem jargão, focada em dor real de família), mas visualmente acumula **6 anti-patterns clássicos** que a skill **Impeccable** sinaliza como *"cara de site gerado por IA"*:

| # | Anti-Pattern Impeccable | Onde aparece hoje | Comando Impeccable |
| :---: | :--- | :--- | :---: |
| **1** | **Orbs luminosos animados + Glassmorphism clichê** | `.landing-bg` com 3 esferas borradas (`.landing-orb-1..3`) + `--glow: 0 0 24px rgba(...)` em [index.html](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/index.html#L16-L20) | `/quieter` + `/distill` |
| **2** | **Sopa de emojis no lugar de iconografia** | 26+ emojis (`💰 🚀 ✨ ⚖️ 📊 ❓ ⚡ 🔒 💳 💼 🛒 🤝 👨‍👩‍👧‍👦 📲 🔄 🛡️ ☕ 🚨`) em navbar, hero, passos, cards e modal | `/polish` |
| **3** | **Cards dentro de cards + badges flutuantes sobrepostos** | `.mockup-window` contém 5 sub-cards com borda + 2 `.floating-badge` (`Fatura paga`, `Seus dados são seus`) tampando a prévia do app ([index.html](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/index.html#L103-L217)) | `/distill` |
| **4** | **Grades uniformes monótonas (peso visual igual)** | 4 caixas iguais (`.metrics-ribbon`) → 3 caixas iguais (`.steps-grid`) → 6 caixas iguais (`.features-grid`, todas repetindo *"Ver como funciona ➔"*) | `/bolder` |
| **5** | **"Inter for Everything" sem hierarquia editorial** | `font-family: 'Inter', system-ui` (e a CSP bloqueia Google Fonts, então cai direto em `system-ui` sem ajuste fino de tracking/peso) | `/typeset` |
| **6** | **Contraste no limite + 2.150 linhas de CSS sobrepostas** | `--text-muted: #64748b` sobre `#0a0d14` (~4.5:1 no limite WCAG AA), 4 arquivos CSS com sobrescritas em cascata e `!important` excessivo | `/audit` + `/harden` |

---

## 2. Alinhamento com a Referência Visual Enviada

A referência visual enviada traz exatamente a linguagem que resolve os 6 anti-patterns acima:

- **Superfícies escuras limpas com cápsulas translúcidas de alto contraste** (pílulas escuras bem definidas, sem "névoa neon" ou orbs coloridos atrás).
- **Estado ativo de altíssimo contraste** (cápsula branca sólida com ícone e rótulo escuros, destacando imediatamente o foco principal — como no botão ativo `Lotes` da referência).
- **Iconografia SVG monocromática de traço fino consistente (`1.75px` stroke)** substituindo 100% dos emojis de interface.
- **Indicadores compactos em linha (pílulas de status)** com contraste semântico sutil (âmbar para atenção/falta, neutro/esmeralda para sobra) e números tabulares (`tabular-nums`).

---

## 3. Plano de Refinamento Impeccable (Preservando Copy, Conversão e CSP)

### 3.1. `/distill` + `/quieter` — Limpeza de Ruído Visual
1. **Remover os 3 `.landing-orb` animados** e sombras neon (`--glow`). Usar fundo sólido calmo com grade sutilíssima de `1px` em baixíssima opacidade no hero.
2. **Remover os 2 `.floating-badge` sobrepostos** no mockup do hero e eliminar bordas redundantes dentro do `.mockup-window` (usar divisores `1px` e respiro negativo em vez de cards dentro de cards).
3. **Transformar `.metrics-ribbon`** de 4 cards isolados em **uma barra horizontal única** com divisores verticais sutis (menos 4 caixas desnecessárias logo abaixo do hero).

### 3.2. `/polish` — Iconografia SVG Monocromática & Barra Estilo Dock
1. **Substituir os emojis funcionais por SVGs inline monocromáticos (traço `1.75px`)** no logo, navbar mobile, 3 passos, 6 recursos, comparativo e seção de apoio — 100% offline e compatível com `CSP script-src 'self'`.
2. **Adicionar uma barra de navegação interativa em cápsulas no Hero Showcase** (inspirada diretamente na sua imagem de referência: fundo escuro translúcido + ícones monocromáticos + aba ativa em branco de alto contraste) permitindo pré-visualizar os módulos reais do app (**Início**, **Cartões**, **Calendário**, **Emprestado**, **Projetos**).

### 3.3. `/bolder` — Quebrar a Monotonia da Grade de Recursos (Bento Assimétrico)
1. Trocar a grade uniforme 3×2 de `.features-grid` por um **layout Bento assimétrico**:
   - **Card destaque (largura 2 colunas):** *Cartões, Faturas & Acordos* (com mini-visualização limpa do limite e fatura).
   - **Cards complementares:** *Contas Fixas & Calendário do Mês*, *Divisão Justa & Tela dos Filhos*, *Emprestado / A Receber & Projetos*, *Privacidade LGPD + AES-256-GCM* — já refletindo as novidades do Cashew que acabaram de ir ao ar!
2. Remover a repetição de *"Ver como funciona ➔"* em todos os 6 cards (usar seta discreta no canto superior direito que aparece/desliza no hover).

### 3.4. `/typeset` + `/audit` — Tipografia, Contraste e Acessibilidade
1. **Hierarquia tipográfica:** `letter-spacing: -0.035em` em `h1`/`h2`, `line-height: 1.08` no hero, micro-rótulos em caixa alta com `letter-spacing: 0.1em`, `text-wrap: balance` em títulos e `text-wrap: pretty` em parágrafos.
2. **Contraste WCAG AA garantido:** subir `--text-muted` no tema escuro de `#64748b` para `#8b9bb4` (contraste > 6.5:1) e no tema claro para `#475569`.
3. **Respeito a `prefers-reduced-motion: reduce`** e foco visível consistente (`:focus-visible`).
4. **Enxugar o CSS da landing** removendo regras mortas/sobrescritas entre `landing-hero-features.css`, `landing-pricing-responsive.css` e `landing-conversion.css` (mantendo cada arquivo abaixo do teto de 960 linhas).

---

## 4. Decisão Necessária (Regra Impeccable: *Refinement vs. Redesign*)

Antes de alterar [index.html](file:///w:/Programas/MEUS%20APPs/app.financeiro/src/renderer/index.html) e `src/renderer/landing/*.css`, escolha o nível desejado:

- **Opção A — Refinamento Impeccable (Recomendado):** mantém a identidade esmeralda + tema claro/escuro + toda a estrutura de conversão (Hero, 3 Passos, Bento de Recursos, Comparativo, Simulador, FAQ), aplicando a limpeza de orbs/emojis, ícones SVG monocromáticos, barra de cápsulas inspirada na sua imagem, Bento assimétrico e contraste AA.
- **Opção B — Redesign Completo:** reescreve o visual inteiro da landing adotando estritamente a estética de cápsulas escuras + pílula branca ativa + layout editorial minimalista da imagem de referência (mantendo a copy e o simulador).
