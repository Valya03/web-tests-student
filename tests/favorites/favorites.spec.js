import { test, expect } from "../../fixtures/auth.fixture.js";
import { CatalogPage } from "../../pages/catalogPage.js";
import { FavoritesPage } from "../../pages/favoritesPage.js";

test.describe("Избранное (гость)", () => {
  // 1. Пустое избранное
  test("Пустое избранное у гостя", async ({ page }) => {
    await page.goto("/favorites");
    await expect(
      page.getByRole("heading", { name: "Избранное" }),
    ).toBeVisible();
    await expect(page.getByText("В избранном пока пусто")).toBeVisible();
  });

  // 2. Добавление в избранное через каталог
  test("Добавление в избранное через каталог", async ({
    page,
    advertisementAPI,
  }) => {
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);

    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);
    await catalogPage.likeCard(advertisementAPI.title);

    await favoritesPage.open();
    await expect(page.getByText(advertisementAPI.title).first()).toBeVisible();
  });

  // 3. Сохранение после обновления страницы
  test("Избранное сохраняется после обновления страницы", async ({
    page,
    advertisementAPI,
  }) => {
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);

    // Добавляем в избранное
    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);
    await catalogPage.likeCard(advertisementAPI.title);

    // Открываем избранное и обновляем страницу
    await favoritesPage.open();
    await page.reload(); // Обновление страницы!

    // Проверяем, что карточка на месте и сердечко выбрано
    await expect(page.getByText(advertisementAPI.title).first()).toBeVisible();
    // Проверяем, что сердечко красное (выбрано)
    const likeButton = page.locator('[data-marker="favorite-button"]').first();
    await expect(likeButton).toHaveAttribute("aria-pressed", "true");
  });

  // 4. Удаление из избранного через сердечко
  test("Удаление объявления из избранного", async ({
    page,
    advertisementAPI,
  }) => {
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);

    // Сначала добавляем
    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);
    await catalogPage.likeCard(advertisementAPI.title);

    // Переходим в избранное
    await favoritesPage.open();

    // Нажимаем на сердечко в избранном, чтобы удалить
    await page.locator('[data-marker="favorite-button"]').first().click();

    // Проверяем, что карточка исчезла и появилось сообщение о пустоте
    await expect(page.getByText(advertisementAPI.title)).not.toBeVisible();
    await expect(page.getByText("В избранном пока пусто")).toBeVisible();

    // Идем в каталог и проверяем, что сердечко больше не выбрано
    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);

    // Находим кнопку сердечка в каталоге и проверяем, что она не красная
    const catalogLikeButton = page
      .locator('[data-marker="favorite-button"]')
      .first();
    await expect(catalogLikeButton).toHaveAttribute("aria-pressed", "false");
  });

  // 5. Негативный сценарий с поиском в избранном
  test("Поиск в избранном по несуществующему названию", async ({
    page,
    advertisementAPI,
  }) => {
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);

    // Добавляем объявление в избранное
    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);
    await catalogPage.likeCard(advertisementAPI.title);

    await favoritesPage.open();

    // Вводим в поиск слово, которого нет (используем getByPlaceholder)
    const searchInput = page.getByPlaceholder(/Поиск по названию/i);
    await searchInput.fill("НесуществующееСлово");

    // Проверяем, что карточек нет и видно сообщение
    await expect(page.getByText("В избранном пока пусто")).toBeVisible();

    // Очищаем поиск
    await searchInput.clear();

    // Проверяем, что карточка вернулась
    await expect(page.getByText(advertisementAPI.title).first()).toBeVisible();
  });
});
