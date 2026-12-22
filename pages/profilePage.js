import { BasePage } from "./basePage.js";

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.myAdvertisementsLink = page.locator(
      '[data-marker="my-ads-dropdown-link"]',
    );
    this.advertisementCards = page.locator('[data-marker="my-ad-card"]');
  }

  async openUserMenu() {
    await this.userMenuButton.click();
  }

  async openMyAdvertisements() {
    await this.openUserMenu();
    await this.myAdvertisementsLink.click();
  }

  emailAddress(email) {
    return this.page.getByRole("main").getByText(email, { exact: true });
  }
}
