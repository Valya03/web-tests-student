import { BasePage } from "./basePage.js";

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="ad-title"]');
    this.description = page.getByText(/Описание для/); // подстроим ниже
    this.price = page.locator("body");
    this.images = page.locator('[data-marker="ad-detail-page"] img, img');
  }

  async waitForPage() {
    await this.page.waitForURL(/\/advertisements\/[a-f0-9-]+$/);
    await this.page.waitForTimeout(1000);
  }

  async expectTitle(title) {
    await this.title.waitFor({ state: "visible" });
    return this.title;
  }

  getDescription(text) {
    return this.page.getByText(text);
  }
}
