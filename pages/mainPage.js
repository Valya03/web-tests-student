import { BasePage } from "./basePage.js";

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.profileMenuButton = page.locator('[data-marker="user-menu-button"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.profileMenuButton.click(); // Кликаю по аватарке
    await this.page.locator('[data-marker="profile-link"]').click(); // Кликаю по "Профиль" в меню
  }
}
