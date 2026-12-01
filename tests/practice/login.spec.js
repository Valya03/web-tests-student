import { test, expect } from "../../fixtures/auth.fixture.js";
import { MainPage } from "../../pages/mainPage.js";
import { LoginPopupPage } from "../../pages/loginPopupPage.js";
import { ProfilePage } from "../../pages/profilePage.js";
import { RegistrationPage } from "../../pages/registrationPage.js";
import { loadCredentials } from "../../configs/environment.js";
import { randomUUID } from "crypto";

test.describe("Авторизация и профиль", () => {
  test("Пустая форма", async ({ page }) => {
    // Arrange
    const mainPage = new MainPage(page);
    const popup = new LoginPopupPage(page);
    await mainPage.open();
    await mainPage.openLogin();

    // Act
    await popup.submit();

    // Assert
    await expect(popup.emailError).toHaveText("Email обязателен");
    await expect(popup.passwordError).toHaveText("Пароль обязателен");
  });

  test("Вход через API", async ({ authedPage }) => {
    // Arrange
    const mainPage = new MainPage(authedPage);
    const profilePage = new ProfilePage(authedPage);
    const { email } = loadCredentials();

    await mainPage.open();
    await mainPage.openProfile();

    // Assert
    await expect(profilePage.emailAddress(email)).toBeVisible();
  });

  test("Регистрация через форму", async ({ page }) => {
    // Arrange
    const mainPage = new MainPage(page);
    const popup = new LoginPopupPage(page);
    const registration = new RegistrationPage(page);
    const profilePage = new ProfilePage(page);

    const user = {
      firstName: "Иван",
      lastName: "Иванов",
      email: `ui-practice-${randomUUID()}@example.com`,
      password: "Qq123456!",
      birthdate: "2000-05-15",
    };

    await mainPage.open();
    await mainPage.openLogin();
    await popup.openRegistration();

    // Act
    await registration.register(user);

    // Assert
    await mainPage.openProfile();
    await expect(profilePage.emailAddress(user.email)).toBeVisible();
  });
});
