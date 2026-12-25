# Relatório Técnico de Correções — FinançasFamília

**Revisão 2** · 27/11/2026 · substitui a versão de 26/11/2026.
Versão online, com os diagramas e comentários: https://claude.ai/artifact/6iuChFENs7wZYDb4XjCea5

## Sumário executivo

Recomendação: **concluir as Etapas 0, 1 e 2 antes de qualquer novo deploy multi-família**. O que resta delas cabe em cerca de 8 dias úteis de um desenvolvedor dedicado. O plano completo restante leva cerca de 6,5 semanas.

Desde a revisão 1, a árvore de trabalho avançou bastante:

- A suíte passa inteira: **119 testes verdes** (eram 61, com 10 falhando).
- Dos 80 itens do plano original, **36 estão concluídos, 35 parciais e 9 não iniciados**.
- A auditoria de 27/11 encontrou 10 bugs criados pelas correções feitas pela metade. Todos foram corrigidos e cobertos por testes em `tests/regressao/audit-bugfix-regression.test.js`.
- **Nada foi commitado.** São mais de 100 arquivos alterados na branch `fix/security-lgpd`, e esse é o maior risco imediato.

O que ainda falta se concentra em quatro frentes:

- **Controle de acesso estrutural.** Os handlers ainda recebem o payload cru do cliente.
- **Decisões de arquitetura financeira.** Ainda não foram feitas: centavos inteiros, saldo derivado e transferência em duas pernas.
- **Importação e backup.** Faltam robustez nos importadores e backup contínuo em produção.
- **Dependências vulneráveis e distribuição.** O `npm audit` acusa 9 vulnerabilidades, o Electron está fora de suporte e o instalador não é assinado.

## Arquitetura atual

O app é um monolito Node.js com duas portas de entrada: o desktop (Electron 33) e a web/celular (Express 5 no Fly.io). As duas chegam ao mesmo registro RPC, à mesma camada de dados e ao mesmo SQLite. Uma correção no registro vale para as duas entradas.

```
Desktop: renderer Electron          Web e celular: navegador
  CSP script-src 'self' ✔             cookie HttpOnly, CORS exato ✔
  (1 innerHTML sem escape;            (Bearer aceito para qualquer cliente)
   style-src 'unsafe-inline')
        │ IPC (sender validado ✔)          │ HTTPS POST /api/rpc
        ▼                                   ▼
Electron main (IPC)                 Express 5: POST /api/rpc
  sandbox, navegação bloqueada ✔      trust proxy, erro genérico ✔
  (sem validateRpcArgs no IPC;        (validação de payload em só 13 canais)
   abre no navegador link bloqueado)
        └──────────────┬────────────────────┘
                       ▼
        Registro RPC (rpc-registry.js)
          política por canal → scopeArgs → handler
          (handlers ainda leem ids do payload; falta handler(ctx, args))
                       ▼
        Camada de dados (mixins de AppDatabase)
          (saldo mutável; ~32 leituras sem filtro is_deleted; view não usada)
                       ▼
        SQLite via better-sqlite3 (WAL) + gatilhos de sync ✔
          (sem backup contínuo em produção; valores em REAL)
```

✔ = já corrigido; entre parênteses = o que ainda falta.

## Placar por etapa

| Etapa | Concluídos | Parciais | Não iniciados | Esforço restante |
| --- | --- | --- | --- | --- |
| 0 · Repositório e pipeline | 4 | 2 | 2 | 1 dia |
| 1 · Isolamento multi-família | 4 | 5 | 0 | 3 dias |
| 2 · Front-end e Electron | 10 | 6 | 0 | 4 dias |
| 3 · Integridade financeira | 8 | 5 | 0 | 1,5 semana |
| 4 · Importação, sync e backup | 3 | 8 | 1 | 1 semana |
| 5 · LGPD e sessões | 4 | 7 | 1 | 4 dias |
| 6 · Dependências e distribuição | 3 | 2 | 5 | 1,5 semana |
| **Total (80 itens)** | **36** | **35** | **9** | **≈ 6,5 semanas** |

As tabelas a seguir listam **só o que falta fazer**. Os itens concluídos estão em "Histórico do que já foi concluído", no fim do documento.

## Etapa 0 — Repositório e pipeline (1 dia)

Objetivo: versionar o trabalho feito e fazer o CI barrar regressões de segurança, não só de testes.

| # | Situação | O que falta | Tecnologia / técnica | Critério de aceite |
| --- | --- | --- | --- | --- |
| 0.1 | Não iniciado | Commitar mais de 100 arquivos alterados, separando a refatoração modular das correções | Commits atômicos por domínio (Conventional Commits), `git add -p`; PR para `main` | Histórico separa `refactor` de `fix(security)`; CI verde no PR |
| 0.3 | Não iniciado | O git recusa o repositório no disco W: ("dubious ownership") | `git config --global --add safe.directory`, ou ajuste de dono do volume NTFS | `git status` sem erro |
| 0.6 | Parcial | `scripts/security-lint.js` não verifica `innerHTML`, não varre `.html` e só detecta `onclick` | ESLint (flat config) + `eslint-plugin-no-unsanitized` + `eslint-plugin-security` no CI; regra própria para atributos `on*` em template strings e `.html` | CI falha com `innerHTML` sem `H()` ou com `on*=` inline |
| 0.7 | Parcial | `.gitattributes` feito, Prettier não | Prettier com `--check` no CI | Diffs sem ruído de formatação |
| 0.9 (novo) | — | `npm audit` roda com `continue-on-error` | Tornar bloqueante (`--audit-level=high`) assim que a Etapa 6 zerar os alertas | PR com vulnerabilidade alta falha |

## Etapa 1 — Isolamento multi-família e controle de acesso (3 dias)

Objetivo: nenhum handler confia em `familyId`, `userId` ou id de recurso vindo do cliente, inclusive no IPC do desktop.

| # | Situação | O que falta | Tecnologia / técnica | Critério de aceite |
| --- | --- | --- | --- | --- |
| 1.1 | Parcial | `scopeArgs` cobre só `sync:*`, `audit:getLogs`, `auth:getUsers` e `families:getAll`. `auth:register` e `logs:getByFamily` ainda leem ids do payload | Evoluir o `rpc-registry` para `handler(ctx, args)`, com `ctx.session` injetado pelos dois despachantes (Express e IPC) | Nenhum handler lê `familyId`/`userId` de escopo do payload |
| 1.2 | Parcial | Validação manual em `rpc-validators.js` para só 13 de cerca de 100 canais; o IPC (`main.js`) não chama `validateRpcArgs` | Esquemas `zod` por canal declarados no próprio spec do registro; validação nos dois despachantes antes do `canAccess` | Payload inválido gera 400 no Express e erro tratado no IPC, nunca exceção |
| 1.3 | Parcial | `category_id` não é conferido em `transactions:create`, `recurring:create` e `budgets:set` | `checkCategoryFamily` (leitura aceita categorias globais) no `canAccess` desses canais | Lançamento com categoria de outra família é negado |
| 1.5 | Parcial | `audit:getLogs` aplica o `LIMIT` no SQL antes de filtrar a família em JS, então as páginas vêm curtas ou vazias. O SQL ainda traz `OR family_id IS NULL` | Filtro `WHERE family_id = ?` no SQL (`system-diagnostics.js`) antes do `LIMIT` | Página de 50 itens retorna 50 da própria família |
| 1.9 | Parcial | Há cerca de 8 casos cruzados escritos à mão, sem varredura de todos os canais | Teste gerado do `rpc-manifest`: para cada canal, chamar com ids da família B estando logado como A | Todos os canais negam ou retornam vazio |
| 1.10 (novo) | — | Sem teste de regressão para 1.4, 1.6 e 1.7 | Casos HTTP em `security-tenant-isolation.test.js` | `name="%"` não revela nada; perfil 2 recebe 403 em `server:getLogs`; quotas padrão no registro público |

## Etapa 2 — Front-end, XSS e Electron (4 dias)

Objetivo: texto vindo do banco, de um QR code ou de um OFX nunca executa código e, se executar, não alcança a API nativa nem a internet.

| # | Situação | O que falta | Tecnologia / técnica | Critério de aceite |
| --- | --- | --- | --- | --- |
| 2.1 | Parcial | `features/auth/app-session.js:125` insere `State.familyName` e `State.user.name` sem escape no banner de impersonação; não há lint que garanta cobertura | `H()` nesse ponto + lint `no-unsanitized` (0.6) | Lint sem violações; nome de família `<img onerror>` não executa |
| 2.4 | Parcial | `crcValid=false` é só um flag: QR adulterado é aceito. A linha ~311 de `nfce-parser.js` ainda localiza o código por regex | Rejeitar payload com CRC16 inválido (avisar o usuário); localizar o BR Code pelo TLV | Teste com chave PIX contendo "54"/"59" e com CRC errado |
| 2.9 | Parcial | `style-src` ainda aceita `'unsafe-inline'` (centenas de `style=` nos templates) | Migrar estilos inline para classes CSS em etapas; `Content-Security-Policy-Report-Only` antes de bloquear | CSP sem `'unsafe-inline'` em `app.html` e no helmet |
| 2.10 | Parcial | `openExternalIfHttp` abre automaticamente no navegador do sistema qualquer URL http(s) bloqueada, o que vira canal de exfiltração para um XSS | Allowlist de domínios (ex.: `github.com` das notas de versão, `pag.ae`) ou `dialog.showMessageBox` pedindo confirmação | URL fora da lista não abre sem confirmação |
| 2.14 | Parcial | Snapshot antes do update só confere tamanho maior que 0 | `PRAGMA integrity_check` no snapshot (abrir só-leitura) antes do `quitAndInstall` | Snapshot corrompido aborta a atualização |
| 2.15 | Parcial | Rollback aceita perfil 2 (responsável); não verifica o snapshot; Express e IPC ficam ativos por 500 ms com o banco fechado | Exigir admin (perfil 1); `integrity_check` antes da troca; parar o servidor LAN e recusar IPC durante a restauração | Rollback só por admin e só com snapshot íntegro |
| 2.17 (novo) | — | Nenhum teste E2E da interface | Playwright (`_electron.launch` para desktop, Chromium para web) | Login, lançamento, exclusão com `Modal.confirm` e payloads de XSS cobertos |
| 2.18 (opcional) | — | A landing usa a fonte do sistema depois da remoção do Google Fonts | Fonte Inter local via `@fontsource/inter` | Mesma aparência, nenhuma requisição externa |

## Etapa 3 — Integridade financeira (1,5 semana)

Objetivo: o saldo exibido é sempre igual à soma dos lançamentos efetivados. As três decisões de arquitetura da revisão 1 continuam pendentes e são o grosso do trabalho restante:

| Decisão | Situação | O que falta | Tecnologia / técnica |
| --- | --- | --- | --- |
| Dinheiro em centavos inteiros | Não iniciado | As colunas monetárias continuam `REAL`; só existe `roundMoney` | Migração `REAL → INTEGER` (centavos) em transação, conversão só na borda (UI, importadores, sync) |
| Datas civis `YYYY-MM-DD` | Parcial | `toISOString()` ainda usado para data local em `db-transactions.js` (`toggleTransactionPaid`), `db-accounts.js` (~682 e ~691), `db-sync-dedup.js` (~274) e `autoBackup.js` | Helper único `toLocalDateString` (já existe em `db-core.js`) em todos esses pontos |
| Saldo derivado e verificável | Não iniciado | A view `active_transactions` existe, mas nenhuma consulta a usa; não há `transfer_group_id` nem job de consistência | Leituras pela view; transferência em duas pernas; job SQL `saldo = soma(lançamentos)` com alerta |

| # | Situação | O que falta | Tecnologia / técnica | Critério de aceite |
| --- | --- | --- | --- | --- |
| 3.4b (novo) | — | Antecipação mantém o `invoice_id` antigo quando a fatura de destino ainda não existe; pagar a fatura antiga marca como pagas parcelas já movidas | Limpar `invoice_id` ao mover a parcela e recalcular as duas faturas | Pagar a fatura antiga não afeta parcelas antecipadas |
| 3.9 | Parcial | Mesclar duplicatas não recalcula a fatura do cartão | Chamar `recalculateCardInvoice` das faturas afetadas após a mesclagem | Total da fatura correto logo após mesclar |
| 3.10 | Parcial | Cerca de 32 leituras de `transactions` sem filtro `is_deleted` (ex.: `dashboard-queries.js` ~101 e ~136, `db-accounts.js` ~105/148/175, `recurring-generator.js` ~49, estatísticas e exportações em `db-family-users.js`) | Trocar `FROM transactions` por `FROM active_transactions` nas leituras; teste que varre o código-fonte | Nenhuma leitura usa a tabela crua, exceto sync e auditoria |
| 3.11 | Parcial | Transferência é uma linha só com `transfer_to_account_id`: move os dois saldos, mas a conta de destino não mostra o lançamento | Duas pernas ligadas por `transfer_group_id`; migração das transferências existentes | Extrato da conta de destino mostra a entrada |
| 3.12 | Parcial | 5 `UPDATE ... balance` sem `ROUND`: `db-card-invoices.js` (~102, ~585), `db-recurring.js` (~173, ~329), `db-sync-dedup.js` (~349) | Usar `_applyBalanceEffects` (já arredonda) em todos | Nenhum `balance + ?` sem `ROUND` (teste por varredura) |
| 3.13 | Parcial | Previsão não confere fim da série (`repeat_months`) nem `created_at`; compras pendentes no cartão contam junto com a fatura | Projetar só parcelas restantes; excluir lançamentos de contas `credit` (a fatura já os representa) | Previsão = lançamentos futuros + parcelas restantes + faturas |

## Etapa 4 — Importação, sincronização, backup e migrações (1 semana)

Objetivo: dados que entram nunca duplicam, perdem ou corrompem registros, e o banco de produção pode ser recuperado em minutos.

| # | Situação | O que falta | Tecnologia / técnica | Critério de aceite |
| --- | --- | --- | --- | --- |
| 4.1 | Parcial | Linhas descartadas do OFX não são contadas; há um só teste de formato | Retornar `{ imported, rejected: [{linha, motivo}] }`; fixtures reais de 10 bancos | Relatório de importação lista as rejeitadas |
| 4.2 | Parcial | Índice `(account_id, fitid)` não é `UNIQUE`; CSV não gera identificador, então reimportar CSV duplica | `CREATE UNIQUE INDEX` (após limpar duplicatas existentes) + `INSERT ... ON CONFLICT DO NOTHING`; para CSV, `fitid` = hash de data+valor+descrição+ordem | Segunda importação (OFX e CSV) insere 0 linhas |
| 4.3 | Parcial | Parser próprio: campo entre aspas com quebra de linha quebra; sem detecção de codificação | `papaparse` + `iconv-lite` (Windows-1252/UTF-8) | CSV real de banco com acentos e quebras importa certo |
| 4.4 | Parcial | Conciliação não valida que o candidato pertence à conta; em cartão de crédito altera o saldo do cartão (contradiz a importação) | Conferir `candidate.account_id === accountId`; reusar a rotina de liquidação; não mexer em saldo de conta `credit` | Saldo bate com o extrato; candidato de outra conta é recusado |
| 4.6 | Parcial | Conta nova criada via sync aceita `balance` vindo do cliente | Ignorar `balance` no INSERT de conta via sync (saldo inicial = 0 + lançamentos) | Saldo nunca chega do cliente |
| 4.8 | Parcial | A cópia `.bak` do banco anterior é apagada após restauração bem-sucedida | Manter cópia datada com retenção (ex.: 7 dias) | Banco anterior recuperável após restaurar |
| 4.9 | Parcial | A troca do banco enviado no boot (`server.js`) não confere `user_version` | Mesma validação de 4.8 (`integrity_check` + `user_version` ≤ atual) | Banco de versão futura é recusado |
| 4.10 | Parcial | `ensureExtendedColumnsAndSyncBackfill` roda a cada boot, fora do versionamento, engolindo erros; não há teste com banco legado | Transformar em migração `002` versionada; fixture de banco `user_version=0` nos testes | Teste com banco legado preserva colunas e dados |
| 4.11 | Não iniciado | Sem backup contínuo do SQLite em produção | Litestream no container do Fly (`litestream replicate`) para armazenamento S3-compatível + snapshots do volume | RPO de minutos; restauração ensaiada e documentada |

## Etapa 5 — LGPD, autenticação e sessões (4 dias)

Objetivo: atender aos direitos do titular e ao princípio da necessidade, com credenciais de vida curta e sem vazamento por mensagens de erro.

| # | Situação | O que falta | Tecnologia / técnica | Critério de aceite |
| --- | --- | --- | --- | --- |
| 5.1 | Parcial | Exclusão não grava registro anonimizado; `audit_logs.user_name` e `server_logs` mantêm o nome do excluído | Registro `USER_DELETED` sem dados pessoais; anonimizar nome nos logs antigos (`'Usuário removido #id'`) | Após excluir, nenhum log contém o nome |
| 5.2 | Parcial | Dados de outros membros saem como `null` em vez de mascarados; sem teste | Máscara `***.***.***-12`, `a***@dominio`, `(**) *****-1234` em `maskMemberPii` | Perfil 3 recebe dados mascarados (teste) |
| 5.4 | Parcial | O perfil vem do cache da tabela `sessions`, não de `users`, a cada request | `getSession` com `JOIN users` para `profile_type`/`is_system_admin` | Rebaixamento vale na requisição seguinte (teste) |
| 5.5 | Parcial | Bearer é aceito para qualquer cliente; o teste não confere ausência do token no JSON | Aceitar Bearer só com cabeçalho/cliente móvel identificado; teste do corpo do login | Navegador só autentica por cookie |
| 5.7 | Parcial | `auth:register` responde "Usuário já existe" (enumeração); no desktop, o bloqueio usa só o username e a mensagem "Usuário bloqueado" | Mensagem genérica no registro; mesma chave (usuário+origem) e mensagem do Express no IPC | Enumeração e lockout dirigido falham nas duas entradas |
| 5.10 | Parcial | Ainda devolvem `err.message`: `updateUserPositions`, `deleteFamily`, `updateFamily`, `exportMyData` | Mensagem genérica + `errorId` do logger | Nenhuma resposta contém texto de erro do SQLite |
| 5.11 | Parcial | Sem prefixo de versão de chave; linhas antigas de agência/conta em texto puro não migradas; chave fixa fora de produção | Formato `v1:<base64>`; migração que cifra as linhas antigas; chave de dev gerada por instalação e guardada fora do repositório | Dump do banco não mostra dados bancários; rotação de chave possível |
| 5.12 | Não iniciado | Documentação LGPD | Inventário de dados (ROPA), base legal por campo, política de retenção, RIPD simplificado em `docs/lgpd/` | Documento revisado e linkado no app |
| 5.13 (novo) | — | Sem teste de regressão para 5.1–5.4 e 5.6–5.10 | Casos em `security-server-hardening.test.js` | Cada critério da etapa demonstrado por teste |

## Etapa 6 — Dependências, distribuição e observabilidade (1,5 semana)

Objetivo: zerar vulnerabilidades conhecidas, aceitar no auto-update só instaladores legítimos e enxergar falhas em produção sem registrar dados pessoais. Em 27/11, o `npm audit` acusa 9 vulnerabilidades (2 críticas, 6 altas, 1 moderada) em `xlsx`, `tar`, `proxy-addr`, `pdfjs-dist`, `ip-address`, `brace-expansion` e `qs`.

| # | Situação | O que falta | Tecnologia / técnica | Critério de aceite |
| --- | --- | --- | --- | --- |
| 6.1 | Não iniciado | `xlsx@0.18.5` (prototype pollution, ReDoS, sem correção no npm) | `exceljs` (só escrita de relatórios) ou SheetJS 0.20.x pela CDN oficial | `npm audit` sem `xlsx`; Excel exportado idêntico |
| 6.2 | Não iniciado | `tar`, `proxy-addr`, `qs`, `ip-address`, `brace-expansion` vulneráveis (transitivas) | `npm update` de `express`/`@electron/rebuild`; `overrides` no `package.json` quando não houver versão nova | Nenhum alerta crítico ou alto |
| 6.3 | Não iniciado | Electron 33 fora de suporte (atual: 45) | Upgrade em saltos de major lendo os breaking changes; rebuild do `better-sqlite3`; E2E (2.17) a cada salto | App abre e suíte + E2E passam no Electron suportado |
| 6.4 | Não iniciado | `pdfjs-dist` 3.x (vulnerável) e `bcryptjs` 2.x | `pdfjs-dist` 4+/5 (worker ESM); `bcryptjs` 3 ou `argon2id` (`@node-rs/argon2`) com rehash no login | Leitura de PDF de fatura validada |
| 6.6 | Não iniciado | Instalador sem assinatura: o auto-update aceita qualquer binário publicado no release | Certificado Authenticode (OV/EV) ou Azure Trusted Signing; `publisherName` no `electron-builder` ativa `verifyUpdateCodeSignature` | Update com assinatura diferente é recusado |
| 6.9 | Parcial | Logger próprio já redige dados pessoais, mas sem formato estruturado padrão | `pino` (JSON) com `redact` para CPF, e-mail, token e valores; id de request | Nenhum dado pessoal nos logs; logs consultáveis no Fly |
| 6.10 | Parcial | `/healthz` existe; não há monitoramento de erros | Sentry (Electron + Node) com `beforeSend` removendo dados pessoais; alerta de uptime | Alerta em até 5 min após erro em produção |

## Estratégia de testes

Regra do projeto: toda correção entra com um teste que falha antes e passa depois. Hoje a suíte (`node:test`, 119 verificações) cobre ciclo de fatura, recorrências, parsers, sync, merge, backup com WAL, exportações e isolamento entre famílias. As lacunas principais:

| Camada | Ferramenta | O que falta cobrir | Etapas |
| --- | --- | --- | --- |
| Segurança gerada | Teste derivado do `rpc-manifest` | Todos os canais com ids de outra família | 1 |
| HTTP | `fetch` contra o Express em porta efêmera | 1.4–1.7, 5.1–5.10 | 1, 5 |
| End-to-end | Playwright | Interface desktop e web, payloads de XSS, `Modal.confirm` | 2, 6 |
| Unitário por propriedade | `fast-check` | Rateio de centavos, ciclo de fatura, parser BR/US | 3, 4 |
| Migração | Fixtures de banco legado | `user_version=0` e migração de centavos | 3, 4 |
| Invariante contínuo | Job SQL de consistência | `saldo = soma(lançamentos efetivados)` por conta | 3 |

Critério de saída de cada etapa: suíte 100% verde no CI (Windows e Linux), lint de segurança limpo, `npm audit` sem alertas altos (após a Etapa 6) e os critérios de aceite da etapa demonstrados por teste.

## Cronograma e riscos

Com um desenvolvedor dedicado, o deploy multi-família pode ser liberado em cerca de 8 dias úteis (Etapas 0 a 2). O restante leva mais cerca de 5 semanas. Com dois desenvolvedores, as Etapas 3 e 4 (dados) podem correr em paralelo com 5 e 6 (segurança e plataforma), o que reduz o total para cerca de 4 semanas.

| Etapa | Início (dia útil) | Fim (dia útil) | Duração |
| --- | --- | --- | --- |
| 0 · Repositório e pipeline | 0 | 1 | 1 dia |
| 1 · Isolamento multi-família | 1 | 4 | 3 dias |
| 2 · Front-end e Electron | 4 | 8 | 4 dias |
| **Gate: deploy multi-família liberado** | 8 | — | — |
| 3 · Integridade financeira | 8 | 15,5 | 7,5 dias |
| 4 · Importação, sync e backup | 15,5 | 20,5 | 5 dias |
| 5 · LGPD e sessões | 20,5 | 24,5 | 4 dias |
| 6 · Dependências e distribuição | 24,5 | 32 | 7,5 dias |

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Perder o trabalho não commitado (mais de 100 arquivos) | Alto | Etapa 0.1 imediatamente; push da branch para o remoto |
| Migração de `REAL` para centavos inteiros corromper saldos | Alto | Migração em transação com `ROUND(valor * 100)`, conferência de totais por conta antes e depois, backup obrigatório |
| Transferência em duas pernas duplicar saldos das transferências antigas | Médio | Migrar só transferências com `transfer_to_account_id`; legadas sem destino continuam neutras |
| Upgrade do Electron 33 para 45 quebrar APIs | Médio | Saltos de major com E2E a cada passo |
| Remover `'unsafe-inline'` de `style-src` quebrar telas | Médio | `Report-Only` primeiro; migração de estilos por tela |
| Índice `UNIQUE` de `fitid` falhar por duplicatas já existentes | Baixo | Limpeza prévia das duplicatas (merge) antes de criar o índice |
| Certificado de assinatura de código demorar | Médio | Pedir o certificado já na Etapa 0; até lá, auto-update só com aprovação manual |

## Histórico do que já foi concluído

| Etapa | Itens concluídos |
| --- | --- |
| 0 | 0.2 suíte verde · 0.4 `npm test` sem travar (`scripts/run-test-env.js`) · 0.5 CI GitHub Actions Windows + Linux · 0.8 `build:check` de sincronia dos bundles |
| 1 | Isolamento de `sync:*` (`scopeArgs`) · IDOR em faturas e cartões · 1.4 `server:getLogs` só admin · 1.6 `checkName` com `ESCAPE` e resposta `{exists}` · 1.7 quotas ignoradas no registro público · 1.8 `check*Family` únicos e estritos · troca de dono de conta restrita à família (27/11) · categorias globais só pelo admin (27/11) · contas de lançamento e de destino validadas contra a família (27/11) |
| 2 | 2.2 notas de versão como texto · 2.3 `toast` com `textContent` · 2.5 sem `on*` inline em telas e landing (27/11) · 2.6 sem `getUsers` pré-login · 2.7 token fora do `localStorage` · 2.8 sem Google Fonts (27/11) · 2.11 sandbox e sender do IPC · 2.12 allowlist de rede · 2.13 bloqueio de login e sessão revalidada no IPC · 2.16 `releaseNotes` normalizado · `Modal.confirm` implementado (27/11) · exports do Electron com sessão |
| 3 | 3.1 ciclo de fatura contíguo · 3.2 vencimento limitado ao fim do mês · 3.3 reparo legado roda uma vez · 3.4 antecipação limitada às parcelas restantes e fatura líquida do desconto (27/11) · 3.5 rateio sem perder centavos · 3.6 adiar não estende a série · 3.7 reabertura de renegociação por id · 3.8 saldo rotativo removido na reabertura · transferência sem destino recusada (27/11) |
| 4 | 4.5 sync com `julianday`, gatilhos de `sync_id`/`updated_at` e efeito no saldo (27/11) · 4.7 backup via `db.backup` · 4.12 Excel com valor líquido e "Transferência" |
| 5 | 5.3 token de sessão com hash · 5.6 `trust proxy` · 5.8 senha mínima de 8 e bcrypt 12 com rehash · 5.9 CORS com allowlist exata · senha padrão `adm` removida · exportações LGPD legíveis (27/11) · exclusão preserva dados de outros membros (27/11) |
| 6 | 6.5 Dependabot semanal · 6.7 servidor LAN com opt-in e `127.0.0.1` por padrão · 6.8 `render.yaml` com disco e segredos |
