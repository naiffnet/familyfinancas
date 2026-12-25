# Análise de UX/UI, Perfil do Público Leigo e Roteiro de Redesign — FinançasFamília

Este documento apresenta o diagnóstico de Experiência do Usuário (UX) do estado atual do **FinançasFamília** nos três ambientes (**PC Desktop**, **Web** e **Celular**), o mapeamento mental de como famílias sem formação financeira utilizam um aplicativo de orçamento, e o **roteiro completo de implementação** das melhorias propostas.

---

## Parte 1 — Diagnóstico do Layout e UX Atual

A base visual do app (tema Escuro Esmeralda + tema Claro em `src/renderer/css/base.css`) é moderna, porém a arquitetura da informação cresceu por acúmulo de recursos técnicos, gerando atritos reais no uso diário:

### 1.1 Problemas no PC (Electron) e Navegador Web
1. **Ausência de Ação Principal no Dashboard (`src/renderer/js/modules/dashboard-main-1a.js`):**
   - Ao abrir o app no PC ou na Web, **não existe botão `+ Registrar Gasto` ou `+ Registrar Entrada` na tela inicial**. Para lançar um gasto do dia a dia, o usuário precisa sair do Dashboard, clicar em `🔄 Planejamento` na barra lateral e escolher entre `+ Nova Variável` ou `+ Nova Fixa`.
2. **Falta de Baixa Rápida ("1 Clique") nas Contas a Pagar (`src/renderer/js/modules/dashboard-main-1b.js`):**
   - Na coluna `⏳ A Pagar` do Dashboard, clicar em uma conta não permite quitá-la ali mesmo; o clique redireciona o usuário para outra página (`Planejamento`), quebrando o fluxo visual.
3. **Excesso de Modos de Layout Competindo entre Si (`src/renderer/js/modules/dashboard-main-1a.js`):**
   - O topo exibe um seletor técnico (`🌟 Executivo`, `📑 Sub-Abas`, `🎛️ Cockpit`) somado às abas `📅 Visão Mensal` e `🌐 Visão Geral`. Para um usuário leigo, escolher "arquitetura de layout" gera paralisia de decisão.
4. **Barra de Janela Desktop Exibida Indevidamente na Web (`src/renderer/app.html`):**
   - No navegador Web (`!window.api.isElectron`), a `.titlebar` continua renderizando os botões falsos de janela do Windows (`─`, `□`, `✕`) que não fazem nada no browser, desperdiçando altura útil e confundindo o usuário.
5. **Telas Intermediárias (Notebooks 13" / Tablets 769px–1100px):**
   - A sidebar fixa de `240px` espreme o Kanban de 3 colunas e os cards de cartões em telas menores que `1200px`, enquanto em monitores ultrawide o conteúdo se estica sem `max-width` centralizado.

### 1.2 Problemas Críticos no Celular (Mobile / PWA)
1. **Gastos Avulsos Invisíveis na Tela Inicial Mobile (`src/renderer/js/modules/mobile-dashboard.js`):**
   - O Dashboard Mobile busca apenas `window.api.recurring.getAll(...)` para montar a lista `📋 Lançamentos`. Quando o usuário clica em `💸 Despesa` no celular e salva uma compra de supermercado via `mobile-quick-entry.js` (`is_avulso: 1`), **o lançamento não aparece na lista da tela inicial**, dando a sensação de que o app perdeu o registro.
2. **Duplo Cabeçalho Consumindo Tela Útil (`mobile-environment.css` + `mobile-dashboard.js`):**
   - No celular aparecem empilhados a `.titlebar` (`FinançasFamília` + tema) **e** o `.mobile-lean-header` (`Olá, Nome` + seletor de mês), empurrando os números financeiros para baixo.
3. **Duas Barras Inferiores Empilhadas só na Home (`mobile-dashboard.js`):**
   - Na Home há a `.mobile-bottom-nav` (60px) **mais** a `.mobile-action-bar` (`Despesa | Receita | 📷`) empilhada acima dela; mas ao navegar para `Contas` ou `Orçamento`, a barra de ação some (e o FAB antigo está oculto com `display: none !important`), impedindo lançamentos rápidos fora da Home.
4. **Quebras de Chamada no Mobile:**
   - O botão da câmera em `mobile-dashboard.js` chama `openNfceScannerModal()` (minúsculo), enquanto a função real chama-se `openNFCeScannerModal()`.

---

## Parte 2 — Como o Público Leigo Pensa e Usa um App Financeiro

Pessoas e famílias **sem conhecimento em contabilidade ou finanças** abandonam planilhas e apps tradicionais por dois motivos: **jargão técnico** e **ilusão de saldo**.

### A Maior Armadilha para Leigos (Hoje presente no App)
Hoje o card principal destaca `Saldo do Mês = Receitas Recebidas − Despesas Pagas`.
No dia 5 do mês, a família recebe **R$ 5.000** de salário e pagou **R$ 1.000** de contas. O app mostra **Saldo: +R$ 4.000 em verde vibrante**, dando a falsa sensação de folga — mesmo havendo **R$ 4.300 em contas fixas e faturas ainda pendentes** no mês (ou seja, **vai faltar R$ 300**!). A `Previsão de Fechamento` hoje aparece apenas em fonte `11px` cinza no rodapé.

### As 4 Perguntas Reais do Usuário Leigo (em menos de 5 segundos)
1. **"Vai sobrar ou faltar dinheiro no fim do mês?"** *(Balanço Previsto Real = Tudo que entra − Tudo que já paguei e ainda tenho que pagar).*
2. **"Quanto posso gastar hoje/por dia sem me enrolar?"** *(Valor Livre por Dia = Sobra Prevista ÷ dias restantes do mês).*
3. **"Tem alguma conta vencendo hoje ou atrasada?"** *(Lista enxuta de ação imediata com botão **Pagar** em 1 toque).*
4. **"Para onde nosso dinheiro está escapando e como está o cartão?"** *(Alerta amigável quando o cartão ou os gastos variáveis passam do limite saudável).*

### Padrão de Uso por Dispositivo
| Contexto | Momento de Uso | Duração Média | O que precisa ser imediato |
| :--- | :--- | :--- | :--- |
| **Celular (Na rua / mercado)** | Logo após passar o cartão, Pix ou pegar cupom fiscal | **5 a 10 segundos** (com uma mão / polegar) | Botão central **`+`** sempre visível na barra inferior, valor numérico grande, leitura de QR Code, ver "Quanto ainda posso gastar hoje". |
| **Web (Trabalho / Notebook)** | Pausa rápida no dia ou conferência rápida de vencimentos | **1 a 3 minutos** | Login limpo sem barra falsa de janela, visão clara das contas da semana, dar baixa em boletos/Pix com 1 clique. |
| **PC Desktop (Casa / Fim de semana)** | Reunião rápida do casal/família para fechar o mês e planejar metas | **10 a 20 minutos** | Visão completa lado a lado (Família toda ou por membro), cartões, distribuição 50-30-20 traduzida e cofrinhos. |

### Dicionário de Tradução UX (De Contabilês para Português Humano)
| Termo Atual | Novo Termo Amigável (UX Financeira) | Micro-explicação no Card |
| :--- | :--- | :--- |
| `Dashboard` | **Início** | Visão da saúde financeira da família |
| `Planejamento` | **Contas & Gastos** | Tudo que entra e sai no mês |
| `Contas` | **Bancos & Cartões** | Saldos atuais e limites de cartão |
| `Orçamento` | **Limites de Gasto** | Tetos mensais para não estourar |
| `Metas` | **Cofrinhos & Sonhos** | Dinheiro guardado para objetivos |
| `Receitas` / `Despesas` | **Entrou no Mês** / **Já Pago** | Valores efetivamente recebidos e quitados |
| `À Pagar` | **Falta Pagar** | Contas e faturas abertas até o fim do mês |
| `Previsão de Fechamento` | **Vai Sobrar no Mês** *(ou **Vai Faltar**)* | Resultado final após pagar todas as contas |
| `Regra 50-30-20` | **Equilíbrio do Mês (Essencial • Lazer • Futuro)** | Guia visual simples sem exigir teoria |

---

## Parte 3 — Arquitetura do Novo Dashboard Financeiro Didático

1. **Mentor Financeiro Automático (Farol Semafórico no Topo):**
   - 🟢 **Saudável:** *"Parabéns! Pagando todas as contas previstas, ainda sobram R$ 840,00 no mês — você pode gastar até R$ 42,00/dia com tranquilidade ou guardar uma parte no Cofrinho."*
   - 🟡 **Atenção:** *"Cuidado com o ritmo: 82% do que a família ganha já está comprometido com contas e cartões. Restam R$ 15,00/dia livres até o fim do mês."*
   - 🔴 **Alerta Vermelho:** *"Atenção: as contas previstas superam as entradas em R$ 310,00 neste mês. Priorize as contas essenciais e evite novos parcelamentos."*
2. **Índice "Livre para Gastar por Dia" (*Safe-to-Spend*):**
   - Transforma a sobra prevista mensal em um limite diário simples para quem não entende de orçamento técnico.
3. **Termômetro "Peso dos Cartões na Renda":**
   - Alerta visual claro quando as faturas abertas passam de 30%–40% da renda familiar do mês.
4. **Onboarding de Primeiros Passos (Estado Vazio Guiado):**
   - Checklist de 3 passos para novas famílias (`1. Cadastrar banco/cartão` → `2. Informar renda` → `3. Lançar primeira conta`).

---

## Parte 4 — Roteiro de Implementação (6 Fases)

- **Fase 1 — Shell Multi-Plataforma Limpo (PC × Web × Celular) e Navegação Amigável:**
  - Ocultar controles falsos de janela Electron na Web; unificar cabeçalho duplo no Mobile; criar Bottom Nav Mobile de 5 slots (`Início | Contas | [ + ] | Cartões | Mais`) acessível em qualquer tela; renomear itens do menu para português humano; centralizar layout em telas grandes (`max-width: 1400px`) e ajustar responsividade de tablets/notebooks.
- **Fase 2 — Motor de Orientação Financeira (`financial-coach.js`):**
  - Cálculo compartilhado (PC/Web/Mobile) de `Vai Sobrar/Faltar no Mês`, `Livre por Dia`, `Peso dos Cartões na Renda`, `Farol Semafórico` e `Frase-Mentora`.
- **Fase 3 — Redesign do Dashboard PC & Web (Bento Grid Orientado a Decisão):**
  - Botões rápidos `+ Registrar Gasto`, `+ Registrar Entrada` e `📷 Ler Cupom` no topo do Dashboard; Hero com Mentor Financeiro + 4 KPIs claros; lista de **Próximas Contas** com botão **`✓ Pagar` em 1 clique** direto no Dashboard; Saúde dos Cartões/Bancos + Termômetro de Equilíbrio Mensal.
- **Fase 4 — Redesign Unificado do Dashboard Mobile & Correção dos Fluxos Rápidos:**
  - Mesmo Farol Financeiro + `Livre por Dia` no Hero Card mobile; unificação de contas fixas **e** gastos avulsos na lista da Home Mobile; correção do botão de pagamento rápido e do scanner `openNFCeScannerModal`.
- **Fase 5 — Refinamento Visual, Tipografia Tabular e Contraste (Claro/Escuro):**
  - `tabular-nums` em todos os valores monetários, correção de cards com fundo escuro fixo no modo Claro e atalhos rápidos de teclado no Desktop/Web.
- **Fase 6 — Build, Testes e Servidor Ao Vivo para Homologação:**
  - Build `esbuild`, testes automatizados e inicialização do app para teste prático em PC, Web e Celular.
