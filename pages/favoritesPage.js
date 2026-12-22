import { BasePage } from "./basePage.js";

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.favoriteCards = page.locator(
      '[data-marker="favorites-grid"] [data-marker="advertisement-card"]',
    );
    this.searchInput = page.getByPlaceholder(/Поиск по названию/i);
    this.emptyMessage = page.getByText("В избранном пока пусто");
  }

  async open() {
    await this.page.goto("/favorites");
  }

  getCard(title) {
    return this.favoriteCards.filter({ hasText: title }).first();
  }

  async search(query) {
    await this.searchInput.fill(query);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }

  async removeFromFavorites(title) {
    const card = this.getCard(title);
    await card.locator('[data-marker="favorite-button"]').click();
  }

  async removeFirstFromFavorites() {
    await this.page.locator('[data-marker="favorite-button"]').first().click();
  }
}
