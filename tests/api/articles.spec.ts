import { test, expect } from "@playwright/test";

test.describe("API - Criação e Validação de Artigos", () => {
  test("deve criar um artigo autenticado e validar seu contrato", async ({
    request,
  }) => {
    // 1. Identificador único
    const uniqueId = Date.now();

    // 2. Dados do usuário
    const user = {
      username: `qa_${uniqueId}`,
      email: `qa_${uniqueId}@example.com`,
      password: "Einstein@123456",
    };

    // 3. Dados do artigo
    const userArticle = {
      title: `Artigo de teste QA ${uniqueId}`,
      description: "Artigo criado para validar a API.",
      body: "Este artigo foi criado utilizando Playwright.",
    };

    // 4. URL da API
    const apiUrl = process.env.API_BASE_URL;

    if (!apiUrl) {
      throw new Error("API_BASE_URL não configurada");
    }

    // 5. Cadastro do usuário
    const registerResponse = await request.post(`${apiUrl}/users`, {
      data: { user },
    });

    expect(registerResponse.status()).toBe(201);

    // 6. Login do usuário
    const loginResponse = await request.post(`${apiUrl}/users/login`, {
      data: {
        user: {
          email: user.email,
          password: user.password,
        },
      },
    });

    expect(loginResponse.status()).toBe(200);

    // 7. Extração do JWT
    const loginBody = await loginResponse.json();
    const authToken = loginBody.user.token;

    expect(authToken).toBeTruthy();
    expect(typeof authToken).toBe("string");

    // 8. Criação do artigo autenticado
    const articleResponse = await request.post(`${apiUrl}/articles`, {
      headers: {
        Authorization: `Token ${authToken}`,
      },
      data: {
        article: userArticle,
      },
    });

    // 9. Validação do status HTTP
    expect(articleResponse.status()).toBe(201);

    // 10. Leitura da resposta
    const articleBody = await articleResponse.json();

    // 11. Validação da tipagem dos campos do artigo
    expect(typeof articleBody.article.slug).toBe("string");
    expect(typeof articleBody.article.title).toBe("string");
    expect(typeof articleBody.article.description).toBe("string");
    expect(typeof articleBody.article.body).toBe("string");

    // 12. Validação da estrutura do autor
    expect(typeof articleBody.article.author).toBe("object");
    expect(articleBody.article.author).not.toBeNull();
    expect(typeof articleBody.article.author.username).toBe("string");

    // 13. Validação da data de criação
    expect(typeof articleBody.article.createdAt).toBe("string");
    expect(Number.isNaN(Date.parse(articleBody.article.createdAt))).toBe(false);

    // 14. Validação da estrutura do artigo
    expect(articleBody.article).toBeDefined();

    expect(articleBody.article.slug).toBeTruthy();
    expect(articleBody.article.title).toBe(userArticle.title);
    expect(articleBody.article.description).toBe(userArticle.description);
    expect(articleBody.article.body).toBe(userArticle.body);

    // 15. Validação do autor
    expect(articleBody.article.author).toBeDefined();
    expect(articleBody.article.author.username).toBe(user.username);

    // 16. Validação da data de criação
    expect(articleBody.article.createdAt).toBeTruthy();
  });

  test("deve impedir criação de artigo sem token de autorização", async ({
    request,
  }) => {
    const apiUrl = process.env.API_BASE_URL;

    if (!apiUrl) {
      throw new Error("API_BASE_URL não configurada");
    }

    const article = {
      title: "Artigo sem autenticação",
      description: "Teste de segurança",
      body: "Tentativa de criação sem token JWT.",
    };

    const response = await request.post(`${apiUrl}/articles`, {
      data: {
        article,
      },
    });

    expect(response.status()).toBe(401);
  });
});
