# Inventário de Dados Pessoais (ROPA) e Política de Retenção — FinançasFamília

> Documento de conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD), art. 37 e art. 18.

## 1. Registro das Operações de Tratamento (ROPA)

| Tabela / Entidade | Dados Pessoais Tratados | Proteção em Repouso | Base Legal (LGPD) | Finalidade | Retenção |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `users` | Nome, sobrenome, data de nascimento, usuário, CPF, e-mail, telefone, senha, pergunta/resposta de recuperação | **AES-256-GCM** (`cpf`, `email`, `phone`) + **bcrypt custo 12** (`password_hash`, `recovery_answer`) | Execução de contrato (art. 7º, V) e Consentimento (art. 7º, I) | Autenticação, perfil familiar e recuperação de acesso | Enquanto a conta estiver ativa; eliminação imediata via `deleteUserAccount` |
| `accounts` | Nome da conta, instituição, agência, número da conta, últimos 4 dígitos do cartão | **AES-256-GCM** (`agency`, `account_number`) | Execução de contrato (art. 7º, V) | Gestão financeira pessoal/familiar e conciliação bancária | Enquanto a conta/usuário existir; purgado na exclusão da conta |
| `transactions`, `invoices`, `recurring_items`, `budgets`, `goals` | Lançamentos, descrições, valores, datas, categorias, comprovantes/notas | Isolamento multi-família (`family_id`) | Execução de contrato (art. 7º, V) | Controle de orçamento familiar e relatórios | Purgado integralmente na exclusão da conta (`_purgeUserData`) |
| `sessions` | Token de sessão, expiração, metadados do usuário | **SHA-256** do token + cookie `HttpOnly` / `SameSite=Lax` | Execução de contrato (art. 7º, V) | Manutenção de sessão autenticada | Expiração automática ou revogação imediata em logout / troca de senha / alteração de perfil |
| `audit_logs` / `server_logs` | Ação executada, entidade, timestamp, resumo de alteração | Acesso restrito por `family_id` / `system-admin` | Legítimo interesse e segurança (art. 7º, IX) | Trilha de auditoria e investigação de incidentes | Rotação recomendada de 90–365 dias; `user_id` definido como `NULL` na exclusão do titular |

## 2. Direitos do Titular (Art. 18 da LGPD)

- **Acesso e Portabilidade (`auth:exportMyData`):** Exportação completa em JSON dos dados do titular. Dados pessoais (CPF/e-mail/telefone) de outros membros da família só são exibidos ao Responsável (perfil 2) ou Administrador Geral (perfil 1).
- **Retificação (`auth:updateUser`):** Atualização de cadastro com re-criptografia automática e revogação de sessões em caso de troca de senha ou perfil.
- **Eliminação (`auth:deleteMyAccount`):** Exclusão transacional definitiva de metas, depósitos, orçamentos, transações, faturas, recorrências, contas, categorias pessoais, permissões, configurações, sessões e registro do usuário.
- **Consentimento:** Registro de timestamp (`accepted_terms_timestamp`) e versão (`accepted_terms_version`) no cadastro.

## 3. Operadores e Infraestrutura

- **Modo Desktop (Electron):** Dados armazenados exclusivamente no dispositivo local (`userData/financeiro.db`), com backups locais em `backups_auto/`.
- **Modo Nuvem (Fly.io / Render):** Banco SQLite em volume persistente sob TLS, chave de criptografia via variável de ambiente `DATA_ENCRYPTION_KEY` (obrigatória em produção).
