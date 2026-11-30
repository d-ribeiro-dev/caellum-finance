<div align="center">

<img src="public/favicon.png" alt="Caellum Finance" width="110">

# 🌙 Caellum Finance

**Inteligência que agrega valor.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-Desktop-D97757?logo=claude&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-Protocol-512BD4)
![Plaid](https://img.shields.io/badge/Plaid-Sandbox-black)
![Lovable](https://img.shields.io/badge/Lovable-FF4785)
![Status](https://img.shields.io/badge/Status-Demonstração-success)

### [🚀 Experimente a Caellum Finance](https://picture-to-page-chat.lovable.app/)

</div>

---

## 📑 Navegação

- [Sobre o projeto](#-sobre-o-projeto)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#-tecnologias)
- [Arquitetura](#-arquitetura)
- [Configuração MCP](#-configuração-mcp)
- [Desenvolvimento](#-desenvolvimento)
- [Especificação](#-especificação-do-projeto)
- [Evidências](#-evidências-de-execução)
- [Segurança](#-segurança-e-confiabilidade)
- [Aprendizados](#-aprendizados)
- [Roadmap](#-roadmap)
- [Autoria](#-autoria)

## 💡 Sobre o projeto

Desenvolvi a **Caellum Finance** como projeto final do bootcamp **Bradesco — Agentes de IA do Zero à Prática**, promovido pela DIO.

O projeto atende ao desafio **O Futuro do Banco Está Fora do Banco**, explorando uma experiência financeira conversacional em português.

O assistente **Caio** foi desenvolvido para ajudar o cliente a compreender suas contas, saldos e transações de maneira simples e acessível.

A versão publicada corresponde à Etapa 1 do desafio e utiliza dados fictícios da Plaid Sandbox.

## 📊 Funcionalidades

- Consulta de contas e saldos.
- Visualização de transações recentes.
- Consultas de gastos por categoria.
- Filtros por conta e período.
- Histórico local de conversas.
- Sugestões interativas de perguntas.
- Criação automática de conversa inicial.
- Diferenciação entre recursos disponíveis e dívidas.
- Identificação explícita do modo demonstração.

## 🛠️ Tecnologias

| Tecnologia | Finalidade |
| --- | --- |
| Claude Desktop | Cliente MCP e apoio ao desenvolvimento |
| MCP | Comunicação entre a IA e fontes externas |
| Pluggy | Documentação sobre Open Finance |
| Plaid Sandbox | Dados bancários fictícios |
| Python | Consulta complementar à API REST |
| Lovable | Desenvolvimento e publicação |
| React | Interface web |
| TypeScript | Desenvolvimento da aplicação |
| Tailwind CSS | Estilização |
| TanStack | Estrutura e roteamento |
| Vite | Desenvolvimento e build |
| GitHub | Versionamento |

## 🏗️ Arquitetura

### Ambiente de desenvolvimento

```mermaid
flowchart TD
    A[Claude Desktop] --> B[Pluggy MCP]
    A --> C[Plaid MCP]
    B --> D[Documentação Open Finance]
    C --> E[Plaid Sandbox]
    E --> F[Dados fictícios]
    G[Script Python] --> E
    F --> H[Preparação dos dados]
```

Durante o desenvolvimento, utilizei o Claude Desktop como cliente MCP para conectar as fontes de informação da Pluggy e da Plaid.

O script Python foi utilizado como ferramenta complementar de consulta à API REST e organização dos dados.

### Aplicação publicada

```mermaid
flowchart TD
    A[Amostra local] --> B[Caellum Finance]
    C[Cliente] --> D[Interface conversacional]
    D --> E[Assistente Caio]
    B --> E
    E --> F[Resposta simulada]
```

A aplicação publicada utiliza uma amostra de quatro contas e cinco transações fictícias.

Nesta etapa, as respostas são simuladas, sem chamadas a APIs financeiras ou modelos de IA em tempo real.

## 🔌 Configuração MCP

### Pluggy

| Configuração | Valor |
| --- | --- |
| Cliente | Claude Desktop |
| Transporte | Streamable HTTP |
| URL | `https://mcp.pluggy.ai/mcp` |
| Autenticação | Não requerida para a documentação |

Utilizado para compreender conceitos e consultar a documentação sobre Open Finance brasileiro.

### Plaid

| Configuração | Valor |
| --- | --- |
| Cliente | Claude Desktop |
| Servidor | `mcp-server-plaid` |
| Transporte | STDIO |
| Executor | `uvx` |
| Ambiente | Sandbox |
| Autenticação | Client ID e Secret |

As credenciais devem permanecer protegidas e nunca ser adicionadas ao repositório.

## 🚀 Desenvolvimento

### Aplicação web

Pré-requisitos: Node.js e npm.

```bash
git clone https://github.com/d-ribeiro-dev/picture-to-page-chat.git
cd picture-to-page-chat
npm install
npm run dev
```

### Consulta complementar à Plaid

```bash
python scripts/consulta_plaid.py
```

Durante a execução, serão solicitadas as credenciais da Plaid Sandbox.

O script realiza consultas aos endpoints de teste e salva os resultados em `scripts/resultado_plaid.json`.

### Estrutura do projeto

| Caminho | Finalidade |
| --- | --- |
| `src/` | Código da aplicação |
| `public/` | Recursos públicos |
| `scripts/consulta_plaid.py` | Consulta complementar |
| `scripts/resultado_plaid.json` | Dados fictícios exportados |
| `docs/evidencias/` | Evidências de execução |
| `roadmap.md` | Planejamento do projeto |
| `README.md` | Documentação principal |

## 📋 Especificação do projeto

[Consulte os prompts e o histórico de desenvolvimento](docs/especificacao.md).

## 📸 Evidências de execução

### 01 — Consulta à Plaid Sandbox

Minha execução retornou 14 contas e 48 transações fictícias, referentes a um período de 90 dias.

O conjunto padrão de dados da Sandbox foi consultado e analisado durante minha própria execução.

![Consulta à Plaid](docs/evidencias/consulta-plaid.png)

### 02 — Análise de contas e saldos

Organização dos dados financeiros no Claude, diferenciando recursos disponíveis, investimentos e dívidas.

![Contas e saldos](docs/evidencias/contas-e-saldos.png)

### 03 — Desenvolvimento no Lovable

Implementação da interface da Caellum Finance e ajustes no comportamento conversacional do Caio.

![Desenvolvimento no Lovable](docs/evidencias/desenvolvimento-lovable.png)

## 🔐 Segurança e confiabilidade

- Utilização exclusiva de dados fictícios.
- Credenciais solicitadas durante a execução.
- Tokens não incluídos no JSON exportado.
- Ausência de pagamentos e transferências reais.
- Histórico de conversas armazenado localmente.
- Identificação explícita do ambiente demonstrativo.
- Separação entre dados disponíveis e dívidas.

### Reportar problemas

Encontrou um erro? Utilize a seção de [Issues](https://github.com/d-ribeiro-dev/picture-to-page-chat/issues).

Não publique senhas, tokens ou detalhes de vulnerabilidades em issues públicas.

## 📚 Aprendizados

Desenvolvi a **Caellum Finance**, um assistente financeiro chamado **Caio**, capaz de apresentar contas, saldos e transações com base em dados fictícios consultados na Plaid Sandbox.

Durante o desenvolvimento, aprendi que:

- O saldo positivo de um cartão de crédito representa uma dívida.
- O saldo de uma conta corrente representa recursos financeiros.
- Nas transações da Plaid, valores positivos representam saídas e valores negativos representam entradas.
- Uma transferência ou pagamento de dívida não representa necessariamente consumo.

Essa distinção foi aplicada ao desenvolvimento do Caio para evitar interpretações financeiras incorretas.

## 🗺️ Roadmap

- [x] Definição da identidade visual.
- [x] Configuração do ambiente MCP.
- [x] Consulta à Plaid Sandbox.
- [x] Análise dos dados financeiros.
- [x] Desenvolvimento da interface conversacional.
- [x] Implementação de filtros.
- [x] Publicação da demonstração.
- [x] Versionamento no GitHub.
- [ ] Integração dinâmica com backend.
- [ ] Integração com modelo de IA em tempo real.
- [ ] Monitoramento automatizado.

## 👩‍💻 Autoria

**Dinara Ribeiro**

Projeto educacional desenvolvido durante o bootcamp Bradesco — Agentes de IA do Zero à Prática | DIO.

[![GitHub](https://img.shields.io/badge/GitHub-d--ribeiro--dev-181717?logo=github)](https://github.com/d-ribeiro-dev)

---

<div align="center">

🌙 **Caellum Finance — Inteligência que agrega valor.**

</div>
