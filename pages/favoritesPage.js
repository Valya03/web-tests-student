import { BasePage } from "./basePage.js";

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    // Ищю карточки внутри сетки избранного
    this.favoriteCards = page.locator(
      '[data-marker="favorites-grid"] [data-marker="advertisement-card"]',
    );
  }

  async open() {
    await this.page.goto("/favorites");
  }

  getCard(title) {
    return this.favoriteCards.filter({ hasText: title });
  }
}
