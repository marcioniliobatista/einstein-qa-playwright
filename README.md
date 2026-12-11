# Einstein QA — Automação de Testes com Playwright

## 1. Sobre o projeto

Projeto desenvolvido como parte de um desafio técnico de Quality Assurance e Engenharia de Testes.

O objetivo é demonstrar a aplicação de testes automatizados de API e testes End-to-End (E2E), utilizando Playwright com TypeScript.

A automação contempla validações de autenticação, contratos de API, criação de artigos, interação com a interface web, limpeza de dados e simulação de falhas de servidor.

## 2. Tecnologias utilizadas

- Node.js
- TypeScript
- Playwright
- Playwright Test
- Dotenv
- Git e GitHub

## 3. Estrutura do projeto

```text
einstein-qa-playwright/
├── data/
├── fixtures/
├── pages/
│ └── ArticlePage.ts
├── tests/
│ ├── api/
│ │ ├── articles.spec.ts
│ │ └── authentication.spec.ts
│ └── e2e/
│     └── articles.spec.ts
├── utils/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.ts
└── README.md
```

## 4. Configuração do ambiente

### Pré-requisitos

- Node.js instalado.
- npm instalado.
- Acesso à aplicação Conduit e à API.

### Instalação

Clone o repositório:

```bash
git clone https://github.com/marcioniliobatista/einstein-qa-playwright.git
```

Entre na pasta:

```bash
cd einstein-qa-playwright
```

Instale as dependências:

```bash
npm install
```

Instale o navegador Chromium:

```bash
npx playwright install chromium
```

### Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto, utilizando `.env.example` como referência.

Configure:

```env
WEB_BASE_URL=https://conduit.bondaracademy.com

API_BASE_URL=https://conduit-api.bondaracademy.com/api
```

**Importante:** O arquivo `.env` contém configurações locais e não deve ser enviado ao repositório. Utilize `.env.example` para compartilhar as configurações necessárias.

## 5. Escopo dos testes

### Parte A — Testes de API

**Cadastro e autenticação**

- Cadastro de usuário.
- Login e validação da autenticação.
- Extração e validação do JWT.
- Rejeição de login com senha inválida.

**Criação e validação de artigos**

- Criação de artigo autenticado.
- Validação do status HTTP.
- Validação do contrato e dos campos retornados.
- Validação dos dados do autor.
- Rejeição de criação sem token de autorização.

### Parte B — Testes End-to-End

**Cenário 1 — Happy Path**

- Cadastro de usuário via API.
- Login via API.
- Captura do JWT.
- Injeção do token no Local Storage.
- Publicação de artigo pela interface web.
- Validação do artigo publicado na página e no feed.

**Cenário 2 — Teardown**

- Identificação do artigo criado.
- Exclusão via API utilizando DELETE.
- Validação da exclusão.
- Confirmação de resposta HTTP 404 após a remoção.

**Cenário 3 — Network Mocking**

- Interceptação da requisição POST /api/articles.
- Simulação de erro HTTP 500.
- Validação da mensagem de erro na interface.
- Verificação da permanência dos dados preenchidos no formulário.

## 6. Execução dos testes

Executar todos os testes:

```bash
npm test
```

Executar somente os testes de API:

```bash
npm run test:api
```

Executar somente os testes E2E:

```bash
npm run test:e2e
```

Executar em modo visual:

```bash
npx playwright test --headed
```

Executar em modo de depuração:

```bash
npx playwright test --debug
```

## 7. Relatórios

Para visualizar o relatório HTML:

```bash
npm run test:report
```

O Playwright também disponibiliza evidências de execução, como screenshots, vídeos e traces, conforme a configuração do projeto.

## 8. Configurações de qualidade

O projeto utiliza configurações de execução e controle de qualidade, incluindo:

- Execução paralela de testes.
- Isolamento de execução.
- Configuração de timeout.
- Retentativas em ambiente de CI.
- Captura de evidências em falhas.
- Relatórios HTML e de execução em lista.

## 9. Considerações finais

O projeto demonstra a aplicação de práticas de automação de testes de API e interface web, com foco em confiabilidade, validação de comportamento, isolamento de dados e tratamento de falhas.

O objetivo é garantir maior cobertura dos fluxos críticos da aplicação e demonstrar boas práticas de Engenharia de Qualidade de Software.
