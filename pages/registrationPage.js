import { BasePage } from "./basePage.js";

export class RegistrationPage extends BasePage {
  constructor(page) {
    super(page);
    this.firstNameInput = page.locator('[data-marker="first-name-input"]');
    this.lastNameInput = page.locator('[data-marker="last-name-input"]');
    this.emailInput = page.locator('[data-marker="email-input"]');
    this.passwordInput = page.locator('[data-marker="password-input"]');
    this.confirmPasswordInput = page.locator(
      '[data-marker="confirm-password-input"]',
    );
    this.birthdateInput = page.locator('[data-marker="birthdate-input"]');
    this.submitButton = page.locator('[data-marker="submit-button"]');
  }

  async register(user) {
    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.confirmPasswordInput.fill(user.password); // Подтверждаем пароль
    await this.birthdateInput.fill("2000-05-15"); // Пример даты рождения
    await this.submitButton.click();
  }
}
