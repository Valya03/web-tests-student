import { test, expect } from "../../fixtures/auth.fixture.js";
import { CreateAdvertisementPage } from "../../pages/createAdvertisementPage.js";
import { ProfilePage } from "../../pages/profilePage.js";
import { CatalogPage } from "../../pages/catalogPage.js";
import path from "path";

test.describe("Создание объявления", () => {
  // 1. ПОЗИТИВНЫЙ СЦЕНАРИЙ
  test("Успешное создание и поиск объявления", async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    const profilePage = new ProfilePage(authedPage);
    const catalogPage = new CatalogPage(authedPage);

    const uniqueTitle = `Тестовое объявление ${Date.now()}`;
    const description = "Описание для тестового объявления";
    const price = "1500";
    const quantity = "3";
    const photoPath = path.join(process.cwd(), "assets", "test-photo.png");

    // Создание
    await createPage.open();
    await createPage.fillFullForm(
      uniqueTitle,
      description,
      price,
      photoPath,
      quantity,
    );
    await createPage.submit();

    // Проверка в профиле
    await authedPage.locator('[data-marker="user-menu-button"]').click();
    await profilePage.openMyAdvertisements();
    await expect(
      profilePage.advertisementCards.filter({ hasText: uniqueTitle }),
    ).toBeVisible();

    // Проверка в каталоге
    await catalogPage.open("/");
    await catalogPage.search(uniqueTitle);
    const catalogCard = catalogPage.advertisementCards.filter({
      hasText: uniqueTitle,
    });
    await expect(catalogCard).toBeVisible();

    // Открытие карточки и проверки на странице объявления
    await catalogPage.openCard(uniqueTitle);
    await authedPage.waitForURL(/\/advertisements\/[a-f0-9-]+$/);
    await authedPage.waitForTimeout(1000);

    await expect(authedPage.locator('[data-marker="ad-title"]')).toHaveText(
      uniqueTitle,
    );
    await expect(authedPage.getByText(description)).toBeVisible();
    await expect(authedPage.locator("body")).toContainText(/1[\s]?500/);
    await expect(authedPage.locator("body")).toContainText(
      `В наличии ${quantity}`,
    );
    await expect(authedPage.locator("img").first()).toBeVisible();
  });

  // 2. НЕГАТИВНЫЙ: ПУСТАЯ ФОРМА
  test("Отправка пустой формы", async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    await createPage.open();

    await createPage.submit();

    await expect(
      authedPage.getByText("Введите название объявления"),
    ).toBeVisible();
    await expect(authedPage.getByText("Добавьте описание")).toBeVisible();
    await expect(
      authedPage.getByText("Загрузите хотя бы одну фотографию"),
    ).toBeVisible();
  });

  // 3. НЕГАТИВНЫЙ: ЦЕНА БОЛЬШЕ 1 000 000
  test("Ввод цены больше 1 000 000", async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    const uniqueTitle = `Тест цены ${Date.now()}`;
    const photoPath = path.join(process.cwd(), "assets", "test-photo.png");

    await createPage.open();
    await createPage.fillFullForm(
      uniqueTitle,
      "Описание",
      "1000001",
      photoPath,
    );
    await createPage.submit();

    await expect(
      authedPage.getByText("Цена не должна превышать 1 000 000 ₽"),
    ).toBeVisible();

    // Проверяю, что значения остались в форме
    await expect(createPage.priceInput).toHaveValue("1000001");
  });

  // 4. НЕГАТИВНЫЙ: КОЛИЧЕСТВО БОЛЬШЕ 100
  test("Ввод количества больше 100", async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    const uniqueTitle = `Тест количества ${Date.now()}`;
    const photoPath = path.join(process.cwd(), "assets", "test-photo.png");

    await createPage.open();
    await createPage.fillFullForm(
      uniqueTitle,
      "Описание",
      "1500",
      photoPath,
      "101",
    );
    await createPage.submit();

    await expect(
      authedPage.getByText("Количество не должно превышать 100"),
    ).toBeVisible();

    // Проверяю, что значения остались в форме
    await expect(createPage.quantityInput).toHaveValue("101");
  });

  // 5. НЕГАТИВНЫЙ: ГОСТЬ НЕ МОЖЕТ СОЗДАТЬ
  test("Гость не может открыть страницу создания", async ({ page }) => {
    // Использую обычный page (гость)
    await page.goto("/advertisements/create");

    await expect(page).toHaveURL(/.*\/auth\/login/);
    await expect(
      page.getByRole("heading", { name: "Вход в аккаунт" }),
    ).toBeVisible();
  });
});
