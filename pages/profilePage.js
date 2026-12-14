import { BasePage } from "./basePage.js";

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.myAdvertisementsLink = page.locator(
      '[data-marker="my-ads-dropdown-link"]',
    );
    this.advertisementCards = page.locator('[data-marker="my-ad-card"]');
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }

  // Этот метод нужен для старых тестов на логин
  emailAddress(email) {
    return this.page.getByRole("main").getByText(email, { exact: true });
  }
}
