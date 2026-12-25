/**
 * src/renderer/features/manual/manual-simple.js
 * Tela "Ajuda" em linguagem simples: busca, primeiros passos, dúvidas por assunto e glossário.
 * Os caminhos citados nas respostas seguem os rótulos reais das telas — ao mudar um botão,
 * atualize a resposta correspondente aqui.
 * O manual completo (manual-full.js) continua acessível pelo link "manual completo".
 */

// Primeiros passos — cada um leva direto para a tela certa
const HELP_FIRST_STEPS = [
  { icon: '🏦', title: 'Cadastre onde fica o dinheiro', text: 'Conta do banco, poupança, dinheiro na carteira e cartões. Só precisa do nome e do saldo de hoje.', cta: 'Abrir Bancos & Cartões', go: { page: 'accounts' } },
  { icon: '🔁', title: 'Cadastre as contas de todo mês', text: 'Aluguel, luz, água, internet, escola — e também o salário. O app mostra o que vence primeiro.', cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { icon: '✍️', title: 'Anote os gastos do dia a dia', text: 'Mercado, farmácia, lanche. Leva poucos segundos e mostra para onde vai o dinheiro.', cta: 'Anotar um gasto', go: { quick: 'expense' } },
  { icon: '🎯', title: 'Combine limites e crie um cofrinho', text: 'Defina quanto pode gastar em cada coisa e junte dinheiro para um sonho.', cta: 'Abrir Limites de Gasto', go: { page: 'budget' } }
];

const HELP_GROUPS = [
  { id: 'dia', icon: '✍️', title: 'No dia a dia' },
  { id: 'fixas', icon: '🔁', title: 'Contas de todo mês e parcelas' },
  { id: 'cartao', icon: '💳', title: 'Cartão de crédito' },
  { id: 'bancos', icon: '🏦', title: 'Bancos, saldo e extrato' },
  { id: 'aperto', icon: '🆘', title: 'Quando o dinheiro aperta (ou sobra)' },
  { id: 'familia', icon: '👨‍👩‍👧', title: 'Família, celular e segurança' },
  { id: 'palavras', icon: '📚', title: 'O que quer dizer…' }
];

// Dúvidas — respostas curtas com o caminho exato na tela
const HELP_FAQ = [
  // ── No dia a dia ──
  { cat: 'dia', q: 'Como anoto um gasto ou um dinheiro que entrou?', keys: 'lançar lancamento despesa receita gastei recebi novo pix dinheiro',
    a: ['Clique em <strong>Anotar</strong> no menu (no celular, no <strong>+</strong> embaixo), ou em <strong>Gastei</strong> / <strong>Recebi</strong> na tela inicial.', 'Digite o valor, toque no tipo de gasto (Mercado, Lazer…) e escolha a conta ou o cartão. Comprou parcelado? Escolha as <strong>Parcelas</strong>.', 'Clique em <strong>Salvar gasto</strong>. O saldo e os resumos se atualizam na hora.'],
    cta: 'Anotar agora', go: { quick: 'expense' } },
  { cat: 'dia', q: 'Anotei errado. Como corrijo ou apago?', keys: 'errado erro corrigir editar apagar excluir deletar mudar valor',
    a: ['Abra <strong>Contas & Gastos</strong> e clique na linha do lançamento: aparecem os botões <strong>✏️ Editar</strong> e <strong>🗑️ Excluir</strong>.', 'Também dá pelo <strong>Ver extrato</strong> da conta em Bancos & Cartões (✏️ e 🗑 em cada linha).', 'Se for uma conta de todo mês, o app pergunta se a mudança vale <strong>só para este mês</strong> ou para todos.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { cat: 'dia', q: 'Como marco que paguei uma conta?', keys: 'pagar paguei pago quitar baixa vencimento conta boleto',
    a: ['Na tela inicial, em <strong>Para fazer agora</strong>, clique em <strong>Paguei</strong>. Ou, em Contas & Gastos, clique no círculo ✓ da conta.', 'Confira <strong>que dia pagou</strong> e <strong>quanto saiu da conta</strong>.', 'Confirme. Marcou por engano? Clique no ✓ de novo para desfazer.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { cat: 'dia', q: 'Paguei uma conta atrasada, com juros. Como anoto?', keys: 'atraso atrasada juros multa encargos desconto paguei a mais',
    a: ['Marque como paga normalmente (botão <strong>Paguei</strong> ou ✓).', 'Em <strong>Quanto saiu da conta?</strong>, digite o valor que você pagou de verdade, já com os juros.', 'O app mostra quanto foi de juros e guarda isso. Em <strong>Análises → Juros e multas</strong> você vê quanto perdeu com atrasos.'],
    cta: 'Abrir Análises', go: { page: 'reports' } },
  { cat: 'dia', q: 'Como leio o cupom fiscal do mercado?', keys: 'cupom nota fiscal qr code nfce scanner camera mercado ler foto pdf chave',
    a: ['Clique em <strong>Ler cupom</strong> na tela inicial (ou em Contas & Gastos).', 'Aponte a câmera para o QR Code. Sem câmera? Use <strong>Enviar foto ou PDF</strong> ou, em <strong>Digitar o código</strong>, cole a chave de 44 números.', 'Confira o valor e clique em <strong>Salvar gasto</strong>.'],
    cta: 'Ler um cupom', go: { scanner: true } },
  { cat: 'dia', q: 'Recebi uma devolução (estorno) de uma compra. E agora?', keys: 'estorno devolucao devolvi reembolso cancelei compra dinheiro voltou',
    a: ['O app ainda não tem um botão de estorno.', 'Se a compra foi devolvida inteira, apague o lançamento (ou a parcela) dela.', 'Se voltou só uma parte, edite o lançamento e coloque o valor que ficou.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { cat: 'dia', q: 'Como vejo outro mês?', keys: 'mes anterior passado proximo outro mes ver historico voltar',
    a: ['Use as setas <strong>‹ ›</strong> ao lado do nome do mês, no alto da tela.', 'Funciona em Início, Contas & Gastos, Limites de Gasto e Análises.', 'Bancos & Cartões acompanha o mês escolhido nas outras telas.'],
    cta: 'Ver a tela inicial', go: { page: 'dashboard' } },
  { cat: 'dia', q: 'Apareceu um aviso de lançamento repetido. O que faço?', keys: 'duplicado repetido dobrado duas vezes igual mesclar',
    a: ['Na tela inicial, clique no aviso <strong>…parece repetido · conferir</strong>.', 'Para cada par, escolha <strong>É o mesmo: juntar em um</strong> ou <strong>São dois gastos</strong>.', 'Salários de pessoas diferentes não são tratados como repetidos.'],
    cta: 'Ver a tela inicial', go: { page: 'dashboard' } },

  // ── Contas de todo mês e parcelas ──
  { cat: 'fixas', q: 'Como cadastro uma conta que vem todo mês (luz, aluguel)?', keys: 'fixa recorrente mensal aluguel luz agua internet escola cadastrar',
    a: ['Abra <strong>Contas & Gastos</strong>, aba <strong>Gastos e contas</strong>, e clique em <strong>+ Conta de todo mês</strong>.', 'Coloque o nome, o valor, o dia que vence e de qual conta sai.', 'Ela aparece todo mês sozinha. Marque a ⭐ nas contas que não podem atrasar.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { cat: 'fixas', q: 'Como cadastro meu salário (ou outra renda de todo mês)?', keys: 'salario renda fixa receita pensao aposentadoria beneficio entrada mensal',
    a: ['Abra <strong>Contas & Gastos</strong> e mude para a aba <strong>Dinheiro que entra</strong>.', 'Clique em <strong>+ Renda de todo mês</strong>.', 'Coloque o valor, o dia que cai e em qual conta. Quando cair, marque o ✓ de recebido.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { cat: 'fixas', q: 'A conta veio com valor diferente este mês. Como ajusto?', keys: 'valor diferente mudou conta de luz variavel este mes ajustar',
    a: ['Em <strong>Contas & Gastos</strong>, clique na conta e em <strong>✏️ Editar</strong>.', 'Escolha <strong>Só este mês</strong> e digite o <strong>Valor deste mês</strong>.', 'Clique em <strong>Salvar este mês</strong>. Os outros meses continuam como estavam.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { cat: 'fixas', q: 'Comprei parcelado. Como anoto as parcelas?', keys: 'parcelado parcela parcelas prestacao carne vezes 10x 12x crediario financiamento',
    a: ['Clique em <strong>Anotar</strong> e digite o <strong>valor total</strong> da compra.', 'Em <strong>Parcelas</strong>, escolha quantas vezes (2x a 24x). O app mostra quanto fica cada parcela e de qual mês a qual mês.', 'Salve. Cada parcela cai no seu mês (e na fatura certa, se for no cartão) e aparece em Contas & Gastos com "1/3", "2/3"…'],
    cta: 'Anotar uma compra', go: { quick: 'expense' } },
  { cat: 'fixas', q: 'Não vou conseguir pagar uma parcela este mês. Dá para adiar?', keys: 'adiar postergar pular parcela nao consigo pagar empurrar proximo mes',
    a: ['Em <strong>Contas & Gastos</strong>, clique na parcela, depois em <strong>🗑️ Excluir</strong>, e escolha <strong>Só este mês</strong>.', 'Na janela seguinte, escolha <strong>Deixar para o mês que vem</strong>: ela e as próximas vão um mês para frente.', 'Antes, combine com a loja ou o banco: atrasar sem combinar costuma gerar juros e multa.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },

  // ── Cartão de crédito ──
  { cat: 'cartao', q: 'Como funciona a fatura do cartão?', keys: 'cartao credito fatura fecha vence fechamento vencimento compras',
    a: ['Cadastre o cartão em <strong>Bancos & Cartões</strong> com o limite, o dia que a fatura <strong>fecha</strong> e o dia que <strong>vence</strong>.', 'Cada compra lançada no cartão (à vista ou parcelada) cai sozinha na fatura certa. Para ver as compras, clique em <strong>Ver fatura e compras</strong>.', 'A fatura aparece na tela inicial, em <strong>Para fazer agora</strong>, perto do vencimento, e em <strong>Contas & Gastos → Faturas dos cartões</strong>.'],
    cta: 'Abrir Bancos & Cartões', go: { page: 'accounts' } },
  { cat: 'cartao', q: 'Como pago a fatura do cartão?', keys: 'pagar fatura quitar cartao pagamento conta pagadora',
    a: ['Na tela inicial, clique em <strong>Pagar fatura</strong> (ou abra <strong>Contas & Gastos → Faturas dos cartões</strong>).', 'Escolha de qual conta saiu o dinheiro e o dia. Se teve juros ou desconto, abra <strong>Mais opções</strong>.', 'Clique em <strong>Já paguei a fatura</strong>. Pagou errado? Use <strong>Desfazer pagamento</strong>.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { cat: 'cartao', q: 'Não consigo pagar a fatura inteira. O que faço?', keys: 'fatura inteira minimo rotativo parcial nao consigo pagar acordo parcelar fatura',
    a: ['Evite pagar só o mínimo: o resto vai para o <strong>rotativo</strong>, que tem juros entre os mais altos que existem.', 'Ligue para o banco e peça para <strong>parcelar a fatura</strong>. Compare a taxa com um empréstimo pessoal.', 'Fechou acordo? Em <strong>Faturas dos cartões</strong>, clique em <strong>🤝 Parcelar</strong> e coloque a entrada, as parcelas e a taxa.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },
  { cat: 'cartao', q: 'Quero adiantar parcelas do cartão. Como registro?', keys: 'antecipar adiantar parcelas desconto quitar antes',
    a: ['Em <strong>Faturas dos cartões</strong>, clique em <strong>⚡ Adiantar parcelas</strong>.', 'Escolha a compra parcelada, quantas parcelas e o desconto que o banco deu.', 'Confirme: as parcelas entram na fatura atual com o desconto.'],
    cta: 'Abrir Contas & Gastos', go: { page: 'recurring' } },

  // ── Bancos, saldo e extrato ──
  { cat: 'bancos', q: 'O saldo no app não bate com o do banco. Como acerto?', keys: 'saldo errado nao bate diferente acertar corrigir saldo banco',
    a: ['Primeiro, veja no <strong>Ver extrato</strong> da conta se faltou anotar algo (é o mais comum).', 'Para acertar direto: <strong>Ver extrato → ⚙️ Editar → Saldo hoje</strong>, coloque o saldo do banco e clique em <strong>Salvar</strong>.', 'Dica: anotar os gastos no mesmo dia evita a diferença.'],
    cta: 'Abrir Bancos & Cartões', go: { page: 'accounts' } },
  { cat: 'bancos', q: 'Dá para trazer o extrato do banco em vez de digitar?', keys: 'importar extrato ofx csv arquivo banco internet banking conciliar',
    a: ['No site ou app do banco, baixe o extrato em arquivo <strong>OFX</strong> ou <strong>CSV</strong>.', 'Em <strong>Bancos & Cartões</strong>, clique em <strong>📥 Importar extrato</strong>, escolha a conta e o arquivo.', 'Confira a lista: o que já estava anotado aparece marcado; o resto é novo. Clique em <strong>Trazer lançamentos</strong>.'],
    cta: 'Abrir Bancos & Cartões', go: { page: 'accounts' } },
  { cat: 'bancos', q: 'Passei dinheiro de uma conta para outra. Como anoto?', keys: 'transferencia transferir pix entre contas poupanca mover',
    a: ['Em <strong>Bancos & Cartões</strong>, clique em <strong>Passar entre contas</strong>.', 'Escolha de onde saiu, para onde foi e o valor.', 'Assim o dinheiro não é contado como gasto nem como entrada.'],
    cta: 'Abrir Bancos & Cartões', go: { page: 'accounts' } },
  { cat: 'bancos', q: 'Como uso o vale-alimentação ou vale-refeição no app?', keys: 'vale alimentacao refeicao va vr beneficio recarga flash caju',
    a: ['Em <strong>Bancos & Cartões</strong>, clique em <strong>+ Adicionar banco ou cartão</strong> e escolha o tipo <strong>Cartão Benefício</strong>.', 'Anote os gastos do mercado nesse cartão, como em qualquer conta.', 'Atenção: a recarga do mês <strong>não entra sozinha</strong>. No dia da recarga, anote uma entrada nele ou atualize o saldo em ⚙️ Editar.'],
    cta: 'Abrir Bancos & Cartões', go: { page: 'accounts' } },
  { cat: 'bancos', q: 'Guardo dinheiro em casa (em espécie). Como controlo?', keys: 'dinheiro vivo especie carteira em casa cofre caixa',
    a: ['Crie uma conta do tipo <strong>Carteira</strong> em Bancos & Cartões, com quanto tem hoje.', 'Anote os gastos pagos em dinheiro nessa conta.', 'Sacou no banco? Use <strong>Passar entre contas</strong> do banco para a carteira.'],
    cta: 'Abrir Bancos & Cartões', go: { page: 'accounts' } },

  // ── Quando o dinheiro aperta (ou sobra) ──
  { cat: 'aperto', q: 'O dinheiro não vai dar até o fim do mês. O que faço?', keys: 'apertado nao vai dar falta dinheiro vermelho negativo divida crise ajuda',
    a: ['Veja em <strong>Para fazer agora</strong> o que vence primeiro. Pague antes o essencial: moradia, luz, água, comida e remédios.', 'Corte primeiro lazer, delivery e assinaturas (em <strong>Análises → Assinaturas</strong> você vê todas).', 'Evite o <strong>cheque especial</strong> e o <strong>rotativo do cartão</strong>. Se for atrasar algo, ligue antes e peça para parcelar.'],
    cta: 'Ver a tela inicial', go: { page: 'dashboard' } },
  { cat: 'aperto', q: 'O que quer dizer "Ainda dá para gastar"?', keys: 'sobra sobrar dinheiro livre seguro gastar por dia tela inicial tranquilo atencao apertado',
    a: ['É o dinheiro que deve sobrar até o fim do mês <strong>depois de pagar as contas já cadastradas</strong>.', 'O valor "por dia" divide essa sobra pelos dias que faltam. Tranquilo, Atenção e Apertado mostram como está.', 'Quanto mais contas e gastos você anota, mais certo fica esse número.'],
    cta: 'Ver a tela inicial', go: { page: 'dashboard' } },
  { cat: 'aperto', q: 'Entrou um dinheiro extra (13º, bico, restituição). O que faço?', keys: 'extra 13 decimo terceiro bico restituicao bonus ferias premio sobrou',
    a: ['Anote como entrada (<strong>Recebi</strong>), para o app saber que ele existe.', 'Se tem dívida com juros (cartão, cheque especial), pagar ela costuma ser o melhor uso.', 'Sem dívidas? Guarde uma parte num cofrinho, começando pela <strong>reserva para emergências</strong>.'],
    cta: 'Abrir Cofrinhos & Sonhos', go: { page: 'goals' } },
  { cat: 'aperto', q: 'Como coloco um limite para não gastar demais?', keys: 'limite orcamento teto gastar demais controlar categoria estourou',
    a: ['Abra <strong>Limites de Gasto</strong> e clique em <strong>+ Criar limite</strong>.', 'Escolha o tipo de gasto (por exemplo, Lazer) e quanto pode gastar no mês.', 'O cartão do limite fica amarelo em 80% e vermelho quando passa.'],
    cta: 'Abrir Limites de Gasto', go: { page: 'budget' } },
  { cat: 'aperto', q: 'Como junto dinheiro para um sonho?', keys: 'cofrinho meta sonho viagem reserva emergencia guardar juntar poupar',
    a: ['Abra <strong>Cofrinhos & Sonhos</strong> e crie um cofrinho com quanto quer juntar e até quando.', 'O app diz quanto guardar por mês para chegar lá.', 'Cada vez que separar dinheiro, clique em <strong>+ Guardar dinheiro</strong>.'],
    cta: 'Abrir Cofrinhos & Sonhos', go: { page: 'goals' } },
  { cat: 'aperto', q: 'Como dividir as despesas da casa de forma justa?', keys: 'dividir casal quem paga justo metade proporcional renda acerto',
    a: ['Abra <strong>Análises</strong> e, em <strong>Mais</strong>, a aba <strong>Quem paga o quê</strong>.', 'Escolha <strong>Quem ganha mais paga mais</strong> ou <strong>Partes iguais</strong>.', 'O app mostra quem precisa repassar quanto para quem. Ele só calcula, não move dinheiro.'],
    cta: 'Abrir Análises', go: { page: 'reports' } },

  // ── Família, celular e segurança ──
  { cat: 'familia', q: 'Como coloco outra pessoa da família no app?', keys: 'adicionar pessoa membro esposa marido filho usuario familia convidar',
    a: ['Quem é <strong>responsável pela família</strong> abre <strong>Configurações → Família e celular</strong> e clica em <strong>+ Adicionar pessoa da família</strong>.', 'Escolha quem é (filhos veem menos coisas) e crie o nome para entrar e a senha.', 'Peça para a pessoa entrar e cadastrar a <strong>pergunta para recuperar a senha</strong> em Meu perfil.'],
    cta: 'Abrir Família e celular', go: { settings: 'family' } },
  { cat: 'familia', q: 'Meu filho quer cuidar do próprio dinheiro. Dá para ele ter privacidade?', keys: 'filho privado reservado espaco privacidade mesada escondido so dele',
    a: ['Sim. Em <strong>Nossa Casa</strong>, clique em <strong>Dar um espaço só dele(a)</strong>.', 'O que ele anotar só ele vê. Para a família aparece o que ele marcar como ajuda para a casa.', 'Combine ali mesmo quanto ele ajuda por mês e o que ele pode ver dos gastos da casa.'],
    cta: 'Abrir Nossa Casa', go: { page: 'house' } },
  { cat: 'familia', q: 'Como o filho mostra que ajudou em casa?', keys: 'ajuda contribuir contribuicao filho deu dinheiro pagou conta combinado conferir',
    a: ['O filho abre <strong>Nossa Casa</strong> e toca em <strong>Já dei o dinheiro</strong> ou <strong>Paguei uma conta</strong>.', 'O responsável confere: <strong>Foi para a casa</strong> ou <strong>Foi gasto pessoal</strong>.', 'Só depois de conferido o valor conta na renda da família.'],
    cta: 'Abrir Nossa Casa', go: { page: 'house' } },
  { cat: 'familia', q: 'Como divido o rodízio, o cinema ou a viagem por pessoa?', keys: 'dividir passeio rodizio cinema viagem gasolina por pessoa rachar',
    a: ['Em <strong>Nossa Casa</strong>, clique em <strong>Dividir um passeio</strong>.', 'Marque quem foi e digite os valores: por pessoa (rodízio) ou no total (gasolina).', 'O app mostra quanto saiu para cada um.'],
    cta: 'Abrir Nossa Casa', go: { page: 'house' } },
  { cat: 'familia', q: 'Como vejo só os gastos de uma pessoa?', keys: 'filtrar pessoa membro so meus gastos esposa filho familia toda',
    a: ['Na tela inicial, toque no nome da pessoa nos botões do topo.', 'Aparece o aviso "Mostrando só os lançamentos de…".', 'Para voltar, toque em <strong>Família toda</strong>.'],
    cta: 'Ver a tela inicial', go: { page: 'dashboard' } },
  { cat: 'familia', q: 'Como abro o app no celular?', keys: 'celular telefone wifi qr code mobile acessar',
    a: ['O app precisa estar aberto no computador. Nele, abra <strong>Configurações → Família e celular</strong> (só o responsável pela família vê).', 'Ligue <strong>Usar no celular pelo Wi-Fi de casa</strong> e clique em <strong>Mostrar QR Code</strong>.', 'Com o celular no <strong>mesmo Wi-Fi</strong>, aponte a câmera para o QR Code.'],
    cta: 'Abrir Família e celular', go: { settings: 'family' } },
  { cat: 'familia', q: 'Esqueci minha senha. E agora?', keys: 'senha esqueci recuperar login entrar acesso pergunta',
    a: ['Na tela de entrada, clique em <strong>Esqueci minha senha</strong>, digite o usuário e responda a pergunta de segurança.', 'Não tem pergunta cadastrada? Peça ao responsável pela família: em Meu perfil, no ✏️ ao lado do seu nome, ele cria uma senha nova.', 'Depois de entrar, cadastre a pergunta em <strong>Configurações → Meu perfil</strong>.'],
    cta: 'Abrir Meu perfil', go: { settings: 'profile' } },
  { cat: 'familia', q: 'Como escondo os valores quando tem gente perto?', keys: 'esconder valores privacidade discreto embacar ocultar',
    a: ['Na tela inicial, clique em <strong>👁️ Valores</strong> no alto (no celular, no ícone de olho).', 'Os valores em R$ ficam embaçados até você clicar de novo.', 'Também dá em <strong>Configurações → Aparência</strong>, onde você troca entre tema claro e escuro.'],
    cta: 'Abrir Aparência', go: { settings: 'appearance' } },
  { cat: 'familia', q: 'O app me avisa das contas que vão vencer?', keys: 'aviso alerta lembrete notificacao vencimento vencer',
    a: ['Sim, dentro do app: a tela inicial mostra em <strong>Para fazer agora</strong> o que está atrasado ou vence nos próximos 7 dias.', 'Em Contas & Gastos, aparece <strong>Vence em N dias</strong>. Quantos dias antes avisar você escolhe em Meu perfil.', 'O app <strong>não manda notificação</strong> no celular: abra o app pelo menos uma vez por semana.'],
    cta: 'Ver a tela inicial', go: { page: 'dashboard' } },
  { cat: 'familia', q: 'Alguém apagou um lançamento. Dá para saber quem?', keys: 'quem apagou mudou alterou historico auditoria sumiu',
    a: ['Abra <strong>Configurações → Quem mudou o quê</strong>.', 'Lá aparece tudo o que foi criado, alterado ou apagado, com quem fez e quando.', 'Use o filtro do alto para ver só lançamentos, bancos ou contas de todo mês.'],
    cta: 'Abrir o histórico', go: { settings: 'audit' } },
  { cat: 'familia', q: 'Como guardo uma cópia dos meus dados?', keys: 'seguranca copia backup excel planilha perder dados exportar guardar',
    a: ['Em <strong>Configurações → Cópias e planilhas</strong>, baixe a <strong>Planilha para o Excel</strong> do mês ou do ano.', 'Em <strong>Seus dados e privacidade</strong>, o botão <strong>Baixar meus dados</strong> gera um arquivo com tudo o que é seu.', 'Guarde os arquivos num pendrive ou no seu e-mail. Para levar o app inteiro para outro computador, fale com o administrador do app.'],
    cta: 'Abrir Cópias e planilhas', go: { settings: 'backups' } },
  { cat: 'familia', q: 'Quero apagar minha conta e meus dados.', keys: 'apagar conta excluir dados lgpd privacidade sair do app',
    a: ['Abra <strong>Configurações → Seus dados e privacidade</strong>.', 'Se quiser guardar algo, clique antes em <strong>Baixar meus dados</strong>.', 'Clique em <strong>Apagar minha conta para sempre</strong> e confirme com a sua senha. Não dá para desfazer.'],
    cta: 'Abrir Seus dados', go: { settings: 'lgpd' } },

  // ── O que quer dizer… (glossário) ──
  { cat: 'palavras', q: 'Fatura: o que é "fecha" e "vence"?', keys: 'fatura fechamento vencimento fecha vence melhor dia de compra',
    a: ['<strong>Fecha</strong>: dia em que o banco junta as compras do mês na fatura. Compras depois desse dia vão para a próxima.', '<strong>Vence</strong>: último dia para pagar sem juros.', 'Comprar logo depois do fechamento dá mais tempo para pagar.'] },
  { cat: 'palavras', q: 'Limite do cartão', keys: 'limite cartao credito disponivel usado',
    a: ['É o máximo que o banco deixa você dever no cartão.', 'Cada compra (e cada parcela futura) "usa" o limite; ele volta quando você paga.', 'Limite não é dinheiro seu: é empréstimo que precisa ser pago na fatura.'] },
  { cat: 'palavras', q: 'Rotativo e pagamento mínimo', keys: 'rotativo minimo pagamento minimo juros cartao',
    a: ['Se você paga só uma parte da fatura (o mínimo), o resto vira <strong>rotativo</strong>.', 'Os juros do rotativo estão entre os mais caros que existem.', 'Se não der para pagar tudo, parcelar a fatura com o banco costuma sair mais barato.'] },
  { cat: 'palavras', q: 'Cheque especial', keys: 'cheque especial limite conta negativo lis',
    a: ['É um dinheiro do banco que fica disponível quando a conta fica negativa.', 'Parece prático, mas os juros são altos e cobrados por dia.', 'No app, "Com cheque especial" mostra o saldo somado a esse limite. Use só em emergência e por poucos dias.'] },
  { cat: 'palavras', q: 'Juros e multa', keys: 'juros multa encargos atraso',
    a: ['<strong>Multa</strong>: valor cobrado uma vez quando você atrasa.', '<strong>Juros</strong>: valor que cresce a cada dia ou mês de atraso.', 'Em <strong>Análises → Juros e multas</strong> o app mostra quanto a família já pagou com atrasos.'] },
  { cat: 'palavras', q: 'Parcela e "quantas vezes"', keys: 'parcela parcelado vezes sem juros com juros prestacao',
    a: ['Parcelar é dividir uma compra em pagamentos mensais.', '"Sem juros" significa que a soma das parcelas é igual ao preço à vista. Desconfie se o preço à vista for bem menor.', 'Cada parcela já compromete o dinheiro dos próximos meses.'] },
  { cat: 'palavras', q: 'Reserva para emergências', keys: 'reserva emergencia colchao imprevisto',
    a: ['Dinheiro guardado só para imprevistos: desemprego, doença, conserto urgente.', 'O ideal é juntar o equivalente a 3 meses das contas básicas, aos poucos.', 'Com ela, você não precisa de cheque especial nem de empréstimo quando algo dá errado.'] },
  { cat: 'palavras', q: 'Rendimento (% ao ano)', keys: 'rendimento render poupanca cdi juros ao ano investimento',
    a: ['É quanto o dinheiro guardado cresce sozinho por ano, pago pelo banco.', 'Exemplo: R$ 1.000 rendendo 6% ao ano viram cerca de R$ 1.060 depois de um ano.', 'Nos cofrinhos, se você informar o rendimento, o app desconta isso do que falta guardar.'] }
];

function _helpNormalize(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function _helpGo(go) {
  if (!go) return;
  if (go.page) return navigate(go.page);
  if (go.quick && typeof window.openSmartQuickEntry === 'function') return window.openSmartQuickEntry(go.quick);
  if (go.scanner && typeof window.openNFCeScannerModal === 'function') return window.openNFCeScannerModal();
  if (go.settings && typeof window.openSettingsModal === 'function') return window.openSettingsModal(go.settings);
}

function _helpQuestionHtml(f, i) {
  return `
    <details class="hs-q" data-help-q="${i}">
      <summary>${f.q}</summary>
      <ol>${f.a.map(line => `<li>${line}</li>`).join('')}</ol>
      ${f.cta ? `<button type="button" class="btn btn-primary btn-sm" data-help-go="${i}">${f.cta} →</button>` : '<div class="hs-q-pad"></div>'}
    </details>`;
}

async function renderManual() {
  const page = document.getElementById('page-manual');
  if (!page) return;

  page.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">Ajuda</h2>
        <p class="page-subtitle">Respostas curtas para o que você quer fazer no app.</p>
      </div>
      <button type="button" class="btn btn-secondary" id="help-top-full">📖 Manual completo</button>
    </div>

    <div class="hs-search">
      <span aria-hidden="true">🔍</span>
      <input type="search" id="help-search" placeholder="Digite sua dúvida (ex: fatura, parcelado, senha)" aria-label="Procurar na ajuda" autocomplete="off">
    </div>

    <section class="hs-section" id="help-steps">
      <h3 class="hs-title">Comece por aqui</h3>
      <ol class="hs-steps">
        ${HELP_FIRST_STEPS.map((s, i) => `
          <li class="hs-step">
            <span class="hs-step-num" aria-hidden="true">${i + 1}</span>
            <div class="hs-step-body">
              <div class="hs-step-title"><span aria-hidden="true">${s.icon}</span> ${s.title}</div>
              <p>${s.text}</p>
              <button type="button" class="btn btn-secondary btn-sm" data-help-step="${i}">${s.cta} →</button>
            </div>
          </li>`).join('')}
      </ol>
    </section>

    <nav class="hs-chips" id="help-chips" aria-label="Assuntos">
      ${HELP_GROUPS.map(g => `<button type="button" class="hs-chip" data-help-jump="${g.id}"><span aria-hidden="true">${g.icon}</span> ${g.title}</button>`).join('')}
    </nav>

    ${HELP_GROUPS.map(g => `
      <section class="hs-section hs-group" id="help-group-${g.id}" data-help-group="${g.id}">
        <h3 class="hs-title"><span aria-hidden="true">${g.icon}</span> ${g.title}</h3>
        <div class="hs-faq">
          ${HELP_FAQ.map((f, i) => f.cat === g.id ? _helpQuestionHtml(f, i) : '').join('')}
        </div>
      </section>`).join('')}

    <div class="hs-none" id="help-none" hidden>
      Não achamos nada com essas palavras. Tente outra palavra ou abra o <button type="button" class="hs-link" id="help-none-full">manual completo</button>.
    </div>

    <p class="hs-foot">Não achou o que procurava? O <button type="button" class="hs-link" id="help-foot-full">manual completo</button> explica para que serve cada função, com imagens de exemplo.</p>
  `;

  page.querySelectorAll('#help-top-full, #help-none-full, #help-foot-full').forEach(btn => {
    btn.onclick = () => renderManualFull();
  });
  page.querySelectorAll('[data-help-step]').forEach(btn => {
    btn.onclick = () => _helpGo(HELP_FIRST_STEPS[Number(btn.dataset.helpStep)]?.go);
  });
  page.querySelectorAll('[data-help-go]').forEach(btn => {
    btn.onclick = () => _helpGo(HELP_FAQ[Number(btn.dataset.helpGo)]?.go);
  });
  page.querySelectorAll('[data-help-jump]').forEach(btn => {
    btn.onclick = () => page.querySelector(`#help-group-${btn.dataset.helpJump}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  const search = page.querySelector('#help-search');
  const steps = page.querySelector('#help-steps');
  const chips = page.querySelector('#help-chips');
  const none = page.querySelector('#help-none');
  const items = [...page.querySelectorAll('.hs-q')];
  const groups = [...page.querySelectorAll('.hs-group')];
  const haystack = items.map(el => {
    const f = HELP_FAQ[Number(el.dataset.helpQ)];
    return _helpNormalize(`${f.q} ${f.keys} ${f.a.join(' ').replace(/<[^>]+>/g, '')}`);
  });
  search.oninput = () => {
    const words = _helpNormalize(search.value).split(/\s+/).filter(w => w.length > 1);
    let shown = 0;
    items.forEach((el, i) => {
      const match = !words.length || words.every(w => haystack[i].includes(w));
      el.hidden = !match;
      el.open = !!words.length && match && shown === 0;
      if (match) shown++;
    });
    groups.forEach(g => { g.hidden = !g.querySelector('.hs-q:not([hidden])'); });
    steps.hidden = words.length > 0;
    chips.hidden = words.length > 0;
    none.hidden = shown > 0;
  };
}
