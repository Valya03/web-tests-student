import { test, expect } from "@playwright/test";

test("пустая форма показывает ошибки email и пароля", async ({ page }) => {
  // 1. Открываем главную страницу (baseURL уже настроен в playwright.config.js)
  await page.goto("/");

  // 2. Открываем попап входа
  await page.locator('[data-marker="login-button-desktop"]').click();

  // 3. Отправляем пустую форму
  await page.locator('[data-marker="login-submit-button"]').click();

  // 4. Проверяем сообщение Email
  const emailError = page.locator('[data-marker="email-error"]');
  await expect(emailError).toHaveText("Email обязателен");

  // 5. Проверяем сообщение пароля
  const passwordError = page.locator('[data-marker="password-error"]');
  await expect(passwordError).toHaveText("Пароль обязателен");
});
