import { test, expect } from "../../fixtures/auth.fixture.js";
import { CreateAdvertisementPage } from "../../pages/createAdvertisementPage.js";
import { ProfilePage } from "../../pages/profilePage.js";
import { CatalogPage } from "../../pages/catalogPage.js";
import { AdvertisementPage } from "../../pages/advertisementPage.js";
import path from "path";

test.describe("Создание объявления", () => {
  test("Успешное создание и поиск объявления", async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    const profilePage = new ProfilePage(authedPage);
    const catalogPage = new CatalogPage(authedPage);
    const advertisementPage = new AdvertisementPage(authedPage);

    const uniqueTitle = `Тестовое объявление ${Date.now()}`;
    const description = "Описание для тестового объявления";
    const price = "1500";
    const quantity = "3";
    const photoPath = path.join(process.cwd(), "assets", "test-photo.png");

    await createPage.open();
    await createPage.fillFullForm(
      uniqueTitle,
      description,
      price,
      photoPath,
      quantity,
    );

    // ждём POST создания и сохраняем ID
    const [response] = await Promise.all([
      authedPage.waitForResponse(
        (r) =>
          r.url().includes("/api/v1/advertisement") &&
          r.request().method() === "POST" &&
          r.status() === 201,
      ),
      createPage.submit(),
    ]);
    const createdAd = await response.json();
    expect(createdAd.id).toBeTruthy(); // ID сохранён

    // проверка в профиле
    await profilePage.openMyAdvertisements();
    await expect(
      profilePage.advertisementCards.filter({ hasText: uniqueTitle }),
    ).toBeVisible();

    // проверка в каталоге
    await catalogPage.open("/");
    await catalogPage.search(uniqueTitle);
    const catalogCard = catalogPage.getCardByTitle(uniqueTitle);
    await expect(catalogCard).toBeVisible();

    // открываем карточку и проверяем детали
    await catalogPage.openCard(uniqueTitle);
    await advertisementPage.waitForPage();
    await expect(advertisementPage.title).toHaveText(uniqueTitle);
    await expect(advertisementPage.getDescription(description)).toBeVisible();
    await expect(authedPage.locator("body")).toContainText(/1[\s]?500/);
    await expect(authedPage.locator("body")).toContainText(
      `В наличии ${quantity}`,
    );
    await expect(advertisementPage.images.first()).toBeVisible();
  });

  test("Отправка пустой формы", async ({ authedPage }) => {
    const createPage = new CreateAdvertisementPage(authedPage);
    await createPage.open();
    await createPage.submit();

    await expect(authedPage).toHaveURL(/\/advertisements\/create/);
    await expect(createPage.titleInput).toBeVisible();
    await expect(
      authedPage.getByText("Введите название объявления"),
    ).toBeVisible();
    await expect(authedPage.getByText("Добавьте описание")).toBeVisible();
    await expect(
      authedPage.getByText("Загрузите хотя бы одну фотографию"),
    ).toBeVisible();
  });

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
    await expect(createPage.titleInput).toHaveValue(uniqueTitle);
    await expect(createPage.descriptionInput).toHaveValue("Описание");
    await expect(createPage.priceInput).toHaveValue("1000001");
  });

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
    await expect(createPage.titleInput).toHaveValue(uniqueTitle);
    await expect(createPage.descriptionInput).toHaveValue("Описание");
    await expect(createPage.priceInput).toHaveValue("1500");
  });

  test("Гость не может открыть страницу создания", async ({ page }) => {
    await page.goto("/advertisements/create");
    await expect(page).toHaveURL(/.*\/auth\/login/);
    await expect(
      page.getByRole("heading", { name: "Вход в аккаунт" }),
    ).toBeVisible();
  });
});
