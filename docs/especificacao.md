# 📋 Especificação e histórico de desenvolvimento

## 01 — Prompt inicial enviado ao Lovable

Crie uma aplicação web chamada Caellum Finance, com um chat para consultar contas, saldos e transações e entender gastos em linguagem simples.

Lema da marca: "Inteligência que agrega valor."

É uma demonstração educacional de IA, MCP e APIs financeiras. Todos os registros bancários são fictícios, provenientes da Plaid Sandbox. Caellum Finance é uma marca fictícia da interface.

### Identidade

- Marca: Caellum Finance.
- Assistente: Caio.
- Idioma: português brasileiro.
- Utilizar o logo anexado, com monograma C e estrelas, no topo e como favicon.
- Cores: azul-noite profundo, lavanda clara, branco e cinza claro.
- Estilo de banco digital moderno e acolhedor.
- Layout responsivo para desktop e celular.
- Aplicativo focado em conversa, não uma landing page.
- Mostrar sempre o aviso "Demonstração · Dados fictícios".

### Saudação inicial

"Olá, tudo bem? Eu sou o Caio, seu assistente pessoal da Caellum. Estou aqui para ajudar com suas contas, saldos e gastos. O que você gostaria de entender sobre suas finanças hoje?"

### Sugestões clicáveis

- Mostrar minhas contas.
- Consultar meus saldos.
- Ver minhas últimas transações.
- Quanto gastei com alimentação?
- Resumir minhas movimentações.

### Chat

- Campo de mensagem fixo.
- Botão de envio.
- Indicador de carregamento.
- Mensagens de erro compreensíveis.
- Histórico de conversas.
- Enter para enviar.
- Shift+Enter para quebrar linha.
- Impedir mensagens vazias.
- Botão "Nova conversa".
- Respostas com cartões, tabelas e gráficos simples, legíveis no celular.

### Funcionalidades

1. Listar contas, tipos e moedas.
2. Mostrar saldo atual e disponível por conta.
3. Separar dinheiro disponível, dívidas e limites.
4. Listar transações por período e conta.
5. Mostrar as cinco transações mais recentes.
6. Resumir movimentações por categoria.
7. Responder apenas com base nos dados disponíveis.
8. Iniciar novas conversas e consultar o histórico.

Não incluir pagamentos, transferências, contratação de crédito ou operações bancárias de escrita.

### Regras de negócio

- Preservar os valores em USD.
- Utilizar formatação monetária brasileira, como US$ 110,00.
- Não converter valores para reais.
- Saldos devedores não representam dinheiro disponível.
- Campos ausentes devem apresentar "Não informado".
- Transações positivas representam saídas.
- Transações negativas representam entradas.
- Separar transações pendentes das confirmadas.
- Não tratar toda transferência como consumo.
- Informar período e quantidade de registros analisados.
- Não inventar transações, categorias ou conclusões.
- Não simular atualizações em tempo real.
- Explicar as limitações quando os dados não permitirem responder.

### Etapa 1 — Demonstração local

Construir uma interface funcional com dados locais fictícios, sem solicitar credenciais.

Mostrar "Modo demonstração" e a data de referência 29/11/2026.

Identificar as respostas de Caio como simuladas.

Separar os dados locais da interface por uma camada de serviços substituível, permitindo integração futura.

### Dados locais de exemplo

#### Contas

| Conta | Saldo atual | Disponível |
| --- | ---: | ---: |
| Plaid Checking | US$ 110,00 | US$ 100,00 |
| Plaid Saving | US$ 210,00 | US$ 200,00 |
| Plaid Credit Card | US$ 410,00 (dívida) | Não informado |
| Plaid Business Credit Card | US$ 5.020,00 (dívida) | US$ 4.980,00 (limite) |

#### Transações confirmadas

| Data | Descrição | Valor | Conta | Categoria |
| --- | --- | ---: | --- | --- |
| 25/11/2026 | United Airlines | US$ 500,00 | Plaid Credit Card | Viagens |
| 23/11/2026 | Uber 072515 SF**POOL** | US$ 6,33 | Plaid Checking | Transporte |
| 20/11/2026 | Tectra Inc | US$ 500,00 | Plaid Credit Card | Outros |
| 19/11/2026 | AUTOMATIC PAYMENT - THANK | US$ 2.078,50 | Plaid Credit Card | Pagamentos de dívida |
| 19/11/2026 | KFC | US$ 500,00 | Plaid Credit Card | Alimentação e bebidas |

Informar que os dados representam uma amostra de quatro contas e cinco transações, não o conjunto completo.

### Etapa 2 — Evolução futura

Não implementar nesta etapa.

Prever um backend com credenciais protegidas exclusivamente no servidor, consultando:

- `POST /accounts/get`
- `POST /transactions/get`

Ambiente: `https://sandbox.plaid.com`.

Não armazenar credenciais no navegador ou no chat.

Não implementar webhooks nesta versão.

### Critérios de aceite

- Identidade visual consistente.
- Interface utilizável em desktop e celular.
- Envio de mensagens por botão e Enter.
- Sugestões clicáveis.
- Consultas claras de contas, saldos e transações.
- Totais coerentes com a amostra.
- Tratamento de perguntas sem dados disponíveis.
- Estados de carregamento, erro e conjunto vazio.
- Histórico e novas conversas funcionais.
- Identificação explícita do modo demonstração.
- Ausência de credenciais no navegador.
- Ausência de operações bancárias reais.

Começar pela Etapa 1, explicar as funcionalidades entregues e identificar o que falta para a Etapa 2.

Não solicitar segredos pelo chat nem publicar automaticamente.

---

## 02 — Revisão

Durante a avaliação inicial, identifiquei um problema na apresentação dos valores financeiros.

Solicitei uma revisão baseada no guia do desafio, substituindo as referências ao Banco Wister pela Caellum Finance.

O Lovable informou que a Etapa 1 estava pronta e que a integração dinâmica com a Plaid permaneceria para a Etapa 2.

---

## 03 — Prompt de validação funcional

Solicitei ao Lovable:

> Revise o Caellum Finance usando a especificação anterior. Teste o envio de mensagens, as sugestões, contas, transações, cálculos, nova conversa e histórico no desktop e no celular. Teste também se o histórico continua disponível ao recarregar a página.
>
> Confira os valores em USD e a separação entre saldo, dívida e limite. Verifique se a interface distingue demonstração local de integração ativa e se o aviso "Demonstração · Dados fictícios" está sempre visível.
>
> Confirme que o botão de limpar histórico funciona e pede confirmação antes de apagar. Corrija problemas encontrados e liste somente o que continua pendente.
>
> Não solicite segredos pelo chat e não publique automaticamente.

Também solicitei a inclusão de um botão "Limpar histórico", limitado às conversas armazenadas no navegador e protegido por uma confirmação.

### Correções reportadas pelo Lovable

- Correção da exibição de valores zero negativos.
- Correção do resumo financeiro.
- Execução de testes.
- Revisão da versão mobile.

---

## 04 — Melhoria da experiência do usuário

Solicitei ao Lovable:

> Quando não houver nenhuma conversa aberta (ao abrir o app com o histórico vazio, ou depois de "Limpar histórico"), crie automaticamente uma nova conversa com a saudação do Caio e as sugestões clicáveis.
>
> Se alguém clicar numa sugestão sem conversa aberta, crie a conversa e envie o pedido. Nenhuma tela deve ficar vazia ou sem ação.
>
> Considere a revisão concluída. Não faça novas alterações.

### Resultado reportado

- Criação automática de conversas.
- Saudação inicial do Caio.
- Sugestões clicáveis disponíveis.
- Envio imediato das perguntas sugeridas.
- Prevenção de telas vazias.
- Preservação do escopo da Etapa 1.

---

## 05 — Encerramento

A revisão foi considerada concluída.

A aplicação foi publicada como demonstração funcional, utilizando dados fictícios da Plaid Sandbox.

A integração dinâmica com APIs financeiras e modelos de IA permanece como evolução futura.

**Status: Etapa 1 concluída.**

[Conheça a Caellum Finance](https://picture-to-page-chat.lovable.app/)
