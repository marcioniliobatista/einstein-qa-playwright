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
├── .github/
│   └── workflows/
│       └── ci.yml
├── data/
├── fixtures/
├── pages/
│   └── ArticlePage.ts
├── tests/
│   ├── api/
│   │   ├── articles.spec.ts
│   │   └── authentication.spec.ts
│   └── e2e/
│       └── articles.spec.ts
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

- Node.js 22 instalado.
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

### Executar todos os testes

```bash
npm test
```

O comando executa toda a suíte de testes em modo headless (sem abrir o navegador), que é o comportamento padrão do Playwright.

### Executar somente os testes de API

```bash
npm run test:api
```

### Executar somente os testes End-to-End (E2E)

```bash
npm run test:e2e
```

### Executar em modo visual

```bash
npx playwright test --headed
```

Abre o navegador durante a execução dos testes, permitindo acompanhar as interações com a aplicação.

### Executar com Playwright UI

````bash
npm run test:ui

### Executar em modo de depuração

```bash
npx playwright test --debug
````

Abre o Playwright Inspector para permitir a análise passo a passo da execução.

## 7. Relatórios

Para visualizar o relatório HTML:

```bash
npm run test:report
```

O Playwright também disponibiliza evidências de execução, como screenshots, vídeos e traces, conforme a configuração do projeto.

## 8. Integração Contínua (CI/CD)

O projeto utiliza GitHub Actions para executar automaticamente os testes automatizados.

O workflow está definido em `.github/workflows/ci.yml` e é acionado nos seguintes eventos:

- Push na branch `master`.
- Pull Requests direcionados à branch `master`.
- Execução manual pelo GitHub Actions.

Durante a execução, o pipeline realiza:

1. Checkout do repositório.
2. Configuração do Node.js.
3. Instalação das dependências.
4. Instalação do navegador Chromium.
5. Execução de toda a suíte de testes em modo headless.
6. Armazenamento dos relatórios do Playwright como artefatos.

Os relatórios ficam disponíveis no GitHub Actions por 14 dias, inclusive quando ocorre falha na execução dos testes.

## 9. Configurações de qualidade e prevenção de Flakiness

O projeto adota práticas para aumentar a estabilidade, previsibilidade e confiabilidade dos testes automatizados.

As principais estratégias utilizadas são:

- **Seletores resilientes:** utilização de seletores semânticos do Playwright, como `getByRole`, `getByPlaceholder` e `getByText`.
- **Sincronização automática:** utilização das esperas automáticas do Playwright e de `expect` para aguardar as condições esperadas, evitando esperas fixas.
- **Isolamento de dados:** geração de usuários e artigos com identificadores únicos para evitar conflitos entre execuções.
- **Limpeza de dados:** exclusão automática do artigo criado no cenário E2E de sucesso por meio do `afterEach`, evitando o acúmulo desses artigos no ambiente.
- **Execução controlada:** configuração de execução paralela local e controle de workers e retentativas no ambiente de CI.
- **Diagnóstico de falhas:** captura de screenshots, vídeos e traces para facilitar a investigação de problemas.
- **Sincronização de requisições:** utilização de `waitForResponse` para validar respostas da API durante os fluxos E2E.
- **Simulação de falhas:** utilização de Network Mocking para validar o comportamento da interface diante de erros do servidor.

## 10. Considerações finais

O projeto demonstra a aplicação de práticas de automação de testes de API e interface web, com foco em confiabilidade, validação de comportamento, isolamento de dados e tratamento de falhas.

O objetivo é garantir maior cobertura dos fluxos críticos da aplicação e demonstrar boas práticas de Engenharia de Qualidade de Software.
