import { BasePage } from "./basePage.js";

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.submitButton = page.locator('[data-marker="login-submit-button"]');
    this.emailError = page.locator('[data-marker="email-error"]');
    this.passwordError = page.locator('[data-marker="password-error"]');
    // Локатор для перехода на регистрацию
    this.registerLink = page.locator('a[href="/auth/register"]');
  }

  async submit() {
    await this.submitButton.click();
  }

  async openRegistration() {
    await this.registerLink.click();
  }
}
