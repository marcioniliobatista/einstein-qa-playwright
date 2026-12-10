import { test, expect } from "@playwright/test";

test.describe("API - Cadastro e Autenticação", () => {
  test("deve cadastrar usuário, realizar login e validar JWT", async ({
    request,
  }) => {
    const uniqueId = Date.now();

    // Dados dinâmicos do usuário
    const user = {
      username: `qa_${uniqueId}`,
      email: `qa_${uniqueId}@example.com`,
      password: "Einstein@123456",
    };

    // Cadastro do usuário
    const apiUrl = process.env.API_BASE_URL;

    if (!apiUrl) {
      throw new Error("API_BASE_URL não configurada");
    }

    const registerResponse = await request.post(`${apiUrl}/users`, {
      data: { user },
    });

    // Leitura da resposta da API
    const registerBody = await registerResponse.json();

    // Diagnóstico da resposta
    console.log("Status HTTP:", registerResponse.status());

    // Validação do status HTTP
    expect(registerResponse.status()).toBe(201);

    // Validação dos dados retornados
    expect(registerBody.user).toBeDefined();
    expect(registerBody.user.email).toBe(user.email);
    expect(registerBody.user.username).toBe(user.username);

    // Validação do JWT
    expect(registerBody.user.token).toBeTruthy();

    // Login do usuário cadastrado
    const loginResponse = await request.post(`${apiUrl}/users/login`, {
      data: {
        user: {
          email: user.email,
          password: user.password,
        },
      },
    });

    // Validação do status HTTP
    expect(loginResponse.status()).toBe(200);

    // Leitura da resposta
    const loginBody = await loginResponse.json();

    // Validação dos dados autenticados
    expect(loginBody.user).toBeDefined();
    expect(loginBody.user.email).toBe(user.email);
    expect(loginBody.user.username).toBe(user.username);

    // Validação do JWT
    const authToken = loginBody.user.token;

    expect(authToken).toBeTruthy();
    expect(typeof authToken).toBe("string");
  });

  test("deve rejeitar login com senha inválida", async ({ request }) => {
    const uniqueId = Date.now();

    const user = {
      username: `qa_${uniqueId}`,
      email: `qa_${uniqueId}@example.com`,
      password: "Einstein@123456",
    };

    const apiUrl = process.env.API_BASE_URL;

    if (!apiUrl) {
      throw new Error("API_BASE_URL não configurada");
    }

    // Primeiro, cadastrar um usuário válido
    const registerResponse = await request.post(`${apiUrl}/users`, {
      data: { user },
    });

    expect(registerResponse.status()).toBe(201);

    // Tentar login com senha incorreta
    const loginResponse = await request.post(`${apiUrl}/users/login`, {
      data: {
        user: {
          email: user.email,
          password: "SenhaErrada@123456",
        },
      },
    });

    // Validar rejeição do acesso
    expect([401, 403]).toContain(loginResponse.status());
  });
});
