import { Page, Locator, expect } from "@playwright/test";

export class ArticlePage {
  readonly page: Page;
  readonly newArticleLink: Locator;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly bodyInput: Locator;
  readonly publishButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.newArticleLink = page.getByRole("link", {
      name: /new article/i,
    });

    this.titleInput = page.getByPlaceholder("Article Title");

    this.descriptionInput = page.getByPlaceholder("What's this article about?");

    this.bodyInput = page.getByPlaceholder("Write your article (in markdown)");

    this.publishButton = page.getByRole("button", {
      name: "Publish Article",
    });
  }

  async openNewArticleForm() {
    await this.newArticleLink.click();
  }

  async fillArticle(title: string, description: string, body: string) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.bodyInput.fill(body);
  }

  async publishArticle() {
    await this.publishButton.click();
  }

  async validateArticleTitle(title: string) {
    await expect(
      this.page.getByRole("heading", {
        name: title,
        exact: true,
      })
    ).toBeVisible();
  }

  async validateArticleBody(body: string) {
    await expect(this.page.getByText(body, { exact: true })).toBeVisible();
  }
}
