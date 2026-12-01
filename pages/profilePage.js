import { BasePage } from "./basePage.js";

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
  }

  emailAddress(email) {
    return this.page.getByRole("main").getByText(email, { exact: true });
  }
}
