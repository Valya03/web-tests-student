import { BasePage } from "./basePage.js";

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = page.locator('[data-marker="title-input"]');
    this.descriptionInput = page.locator('[data-marker="description-input"]');
    this.priceInput = page.locator('[data-marker="price-input"]');

    this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = page.locator('[data-marker="quantity-input"]');

    this.fileInput = page.locator('input[type="file"]');

    this.submitButton = page.locator('[data-marker="submit-button"]');
  }

  async open() {
    await this.page.goto("/advertisements/create");
  }

  async fillTitle(title) {
    await this.titleInput.fill(title);
  }

  async fillDescription(desc) {
    await this.descriptionInput.fill(desc);
  }

  async fillPrice(price) {
    await this.priceInput.fill(price.toString());
  }

  async enableMultipleItems() {
    await this.quantityToggle.click();
  }

  async fillQuantity(quantity) {
    await this.quantityInput.fill(quantity.toString());
  }

  async uploadPhoto(filePath) {
    await this.fileInput.setInputFiles(filePath);
  }

  async submit() {
    await this.submitButton.click();
  }

  // Удобный метод для заполнения всей формы за один раз
  async fillFullForm(title, desc, price, photoPath, quantity = null) {
    await this.fillTitle(title);
    await this.fillDescription(desc);
    if (price !== null) await this.fillPrice(price);
    if (quantity !== null) {
      await this.enableMultipleItems();
      await this.fillQuantity(quantity);
    }
    await this.uploadPhoto(photoPath);
  }
}
