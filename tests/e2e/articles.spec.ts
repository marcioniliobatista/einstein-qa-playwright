import { test, expect } from "@playwright/test";

// Dados necessários para a limpeza do teste
let cleanupData: {
  apiUrl: string;
  authToken: string;
  articleSlug: string | null;
} | null = null;

test.describe("E2E - Criação de Artigos", () => {
  // 1. Preparar dados de limpeza antes de cada teste
  test.beforeEach(async () => {
    cleanupData = null;
  });

  // ==================================================
  // CENÁRIO 1 - HAPPY PATH
  // ==================================================

  test("deve publicar um artigo pela interface com usuário autenticado via API", async ({
    request,
    page,
  }) => {
    // 1. Identificador único
    const uniqueId = Date.now();

    // 2. Dados do usuário
    const user = {
      username: `qa_e2e_${uniqueId}`,
      email: `qa_e2e_${uniqueId}@example.com`,
      password: "Einstein@123456",
    };

    // 3. URLs
    const apiUrl = process.env.API_BASE_URL;
    const webUrl = process.env.WEB_BASE_URL;

    if (!apiUrl || !webUrl) {
      throw new Error("URLs não configuradas no arquivo .env");
    }

    // 4. Cadastro do usuário pela API
    const registerResponse = await request.post(`${apiUrl}/users`, {
      data: { user },
    });

    expect(registerResponse.status()).toBe(201);

    // 5. Login pela API
    const loginResponse = await request.post(`${apiUrl}/users/login`, {
      data: {
        user: {
          email: user.email,
          password: user.password,
        },
      },
    });

    expect(loginResponse.status()).toBe(200);

    // 6. Captura do JWT
    const loginBody = await loginResponse.json();
    const authToken = loginBody.user.token;

    expect(authToken).toBeTruthy();

    // Preparar dados para o teardown
    cleanupData = {
      apiUrl,
      authToken,
      articleSlug: null,
    };

    // 7. Injeção do JWT no Local Storage
    await page.addInitScript((token) => {
      window.localStorage.setItem("jwtToken", token);
    }, authToken);

    // 8. Acessar a aplicação
    await page.goto(webUrl);

    // 9. Validar autenticação na interface
    await expect(
      page.getByRole("link", { name: /new article/i })
    ).toBeVisible();

    // 10. Dados do artigo
    const article = {
      title: `Artigo E2E QA ${uniqueId}`,
      description: "Artigo publicado automaticamente pelo Playwright.",
      body: "Este artigo valida a publicação pela interface web.",
    };

    // 11. Acessar formulário de publicação
    await page
      .getByRole("link", {
        name: /new article/i,
      })
      .click();

    // 12. Preencher os campos
    await page.getByPlaceholder("Article Title").fill(article.title);

    await page
      .getByPlaceholder("What's this article about?")
      .fill(article.description);

    await page
      .getByPlaceholder("Write your article (in markdown)")
      .fill(article.body);

    // 13. Preparar captura da resposta de publicação
    const articleResponsePromise = page.waitForResponse((response) => {
      const url = new URL(response.url());
      const pathname = url.pathname.replace(/\/+$/, "");

      return (
        response.request().method() === "POST" && pathname.endsWith("/articles")
      );
    });

    // Publicar artigo
    await page
      .getByRole("button", {
        name: "Publish Article",
      })
      .click();

    // Capturar resposta da API
    const articleResponse = await articleResponsePromise;

    expect(articleResponse.status()).toBe(201);

    // 14. Capturar o slug do artigo criado
    const articleBody = await articleResponse.json();
    const articleSlug = articleBody.article.slug;

    expect(articleSlug).toBeTruthy();

    if (!cleanupData) {
      throw new Error("Dados de limpeza não inicializados");
    }

    cleanupData.articleSlug = articleSlug;

    // 15. Validar publicação na página do artigo
    await expect(
      page.getByRole("heading", {
        name: article.title,
      })
    ).toBeVisible();

    await expect(page.getByText(article.body, { exact: true })).toBeVisible();

    // 16. Retornar para a página inicial
    await page
      .getByRole("link", {
        name: "Home",
      })
      .click();

    // 17. Validar artigo no feed
    await expect(page.getByText(article.title, { exact: true })).toBeVisible();

    await expect(
      page.getByText(article.description, { exact: true })
    ).toBeVisible();
  });

  // ==================================================
  // CENÁRIO 2 - NETWORK MOCKING
  // ==================================================

  test("deve tratar erro 500 ao publicar artigo", async ({ request, page }) => {
    // 1. Identificador único
    const uniqueId = Date.now();

    // 2. Dados do usuário
    const user = {
      username: `mock_${uniqueId}`,
      email: `mock_${uniqueId}@example.com`,
      password: "Einstein@123456",
    };

    // 3. URLs
    const apiUrl = process.env.API_BASE_URL;
    const webUrl = process.env.WEB_BASE_URL;

    if (!apiUrl || !webUrl) {
      throw new Error("URLs não configuradas no arquivo .env");
    }

    // 4. Cadastro do usuário pela API
    const registerResponse = await request.post(`${apiUrl}/users`, {
      data: { user },
    });

    // Diagnóstico do cadastro
    const registerBody = await registerResponse.text();

    console.log("Status do cadastro:", registerResponse.status());
    console.log("Resposta do cadastro:", registerBody);

    expect(registerResponse.status()).toBe(201);

    // 5. Login pela API
    const loginResponse = await request.post(`${apiUrl}/users/login`, {
      data: {
        user: {
          email: user.email,
          password: user.password,
        },
      },
    });

    expect(loginResponse.status()).toBe(200);

    // 6. Captura do JWT
    const loginBody = await loginResponse.json();
    const authToken = loginBody.user.token;

    expect(authToken).toBeTruthy();

    // 7. Injeção do JWT no Local Storage
    await page.addInitScript((token) => {
      window.localStorage.setItem("jwtToken", token);
    }, authToken);

    // 8. Acessar a aplicação
    await page.goto(webUrl);

    // 9. Validar autenticação
    await expect(
      page.getByRole("link", { name: /new article/i })
    ).toBeVisible();

    // 10. Dados do artigo
    const article = {
      title: `Artigo Mock QA ${uniqueId}`,
      description: "Artigo utilizado para simular uma falha HTTP.",
      body: "Este artigo testa o tratamento de erro 500.",
    };

    // 11. Acessar formulário de publicação
    await page
      .getByRole("link", {
        name: /new article/i,
      })
      .click();

    // 12. Preencher os campos
    await page.getByPlaceholder("Article Title").fill(article.title);

    await page
      .getByPlaceholder("What's this article about?")
      .fill(article.description);

    await page
      .getByPlaceholder("Write your article (in markdown)")
      .fill(article.body);

    // 13. Interceptar a requisição de publicação
    const apiBase = new URL(apiUrl);

    const articlesPath = `${apiBase.pathname.replace(/\/+$/, "")}/articles`;

    await page.route(
      (url) => {
        return (
          url.origin === apiBase.origin &&
          url.pathname.replace(/\/+$/, "") === articlesPath
        );
      },
      async (route) => {
        // Interceptar somente o POST
        if (route.request().method() !== "POST") {
          await route.continue();
          return;
        }

        // Simular erro interno do servidor
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({
            errors: {
              body: ["Internal Server Error"],
            },
          }),
        });
      }
    );

    // 14. Preparar captura da resposta simulada
    const errorResponsePromise = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        response.request().method() === "POST" &&
        url.origin === apiBase.origin &&
        url.pathname.replace(/\/+$/, "") === articlesPath
      );
    });

    // 15. Tentar publicar o artigo
    await page
      .getByRole("button", {
        name: "Publish Article",
      })
      .click();

    // 16. Validar erro HTTP 500
    const errorResponse = await errorResponsePromise;

    expect(errorResponse.status()).toBe(500);

    // 17. Validar que a interface continua funcional
    await expect(page.getByPlaceholder("Article Title")).toBeVisible();

    await expect(page.getByPlaceholder("Article Title")).toHaveValue(
      article.title
    );

    await expect(
      page.getByPlaceholder("What's this article about?")
    ).toHaveValue(article.description);

    await expect(
      page.getByPlaceholder("Write your article (in markdown)")
    ).toHaveValue(article.body);

    await expect(
      page.getByRole("button", {
        name: "Publish Article",
      })
    ).toBeVisible();

    console.log("Erro HTTP 500 simulado e interface permaneceu funcional!");
  });

  // ==================================================
  // TEARDOWN - LIMPEZA AUTOMÁTICA
  // ==================================================

  test.afterEach(async ({ request }) => {
    if (!cleanupData || !cleanupData.articleSlug) {
      return;
    }

    // 1. Excluir artigo criado durante o teste
    const deleteResponse = await request.delete(
      `${cleanupData.apiUrl}/articles/${encodeURIComponent(
        cleanupData.articleSlug
      )}`,
      {
        headers: {
          Authorization: `Token ${cleanupData.authToken}`,
        },
      }
    );

    // 2. Validar exclusão
    expect([200, 204]).toContain(deleteResponse.status());

    // 3. Confirmar que o artigo realmente foi excluído
    const verificationResponse = await request.get(
      `${cleanupData.apiUrl}/articles/${encodeURIComponent(
        cleanupData.articleSlug
      )}`,
      {
        headers: {
          Authorization: `Token ${cleanupData.authToken}`,
        },
      }
    );

    expect(verificationResponse.status()).toBe(404);

    console.log("Artigo excluído com sucesso!");

    // 4. Limpar dados armazenados
    cleanupData = null;
  });
});
