import { BasePage } from "./basePage.js";

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('input[placeholder="Что ищем?"]');
    this.advertisementCards = page.locator(
      '[data-marker="advertisement-card"]',
    );
  }

  async search(query) {
    await this.searchInput.fill(query);
    await this.searchInput.press("Enter");
    await this.page
      .locator('text="Загрузка..."')
      .waitFor({ state: "hidden" })
      .catch(() => {});
    await this.advertisementCards.first().waitFor({ state: "visible" });
  }

  async openCard(title) {
    await this.advertisementCards.filter({ hasText: title }).click();
  }

  async likeCard(title) {
    const card = this.advertisementCards.filter({ hasText: title }).first();
    const likeButton = card.locator('[data-marker="favorite-button"]');
    await likeButton.click();
  }
}
