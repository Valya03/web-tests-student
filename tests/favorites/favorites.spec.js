import { test, expect } from "../../fixtures/auth.fixture.js";
import { CatalogPage } from "../../pages/catalogPage.js";
import { FavoritesPage } from "../../pages/favoritesPage.js";

test.describe("Избранное (гость)", () => {
  // 1. Первое посещение: проверяю заголовок, пустое сообщение и что карточек 0
  test("Пустое избранное у гостя", async ({ page }) => {
    const favoritesPage = new FavoritesPage(page);
    await favoritesPage.open();

    await expect(
      page.getByRole("heading", { name: "Избранное" }),
    ).toBeVisible();
    await expect(favoritesPage.emptyMessage).toBeVisible();
    await expect(favoritesPage.favoriteCards).toHaveCount(0); // проверка, что список пуст
  });

  // 2. Добавление из каталога: кликаю сердечко и сверяю название карточки в избранном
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
    // сверяю, что карточка содержит ожидаемое название
    await expect(favoritesPage.getCard(advertisementAPI.title)).toContainText(
      advertisementAPI.title,
    );
  });

  // 3. Обновление страницы: карточка остаётся, сердечко всё ещё выбрано
  test("Избранное сохраняется после обновления страницы", async ({
    page,
    advertisementAPI,
  }) => {
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);

    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);
    await catalogPage.likeCard(advertisementAPI.title);

    await favoritesPage.open();
    await page.reload(); // перезагрузка страницы

    await expect(favoritesPage.getCard(advertisementAPI.title)).toBeVisible();
    // сердечко должно остаться выбранным
    const favoriteButton = favoritesPage
      .getCard(advertisementAPI.title)
      .locator('[data-marker="favorite-button"]');
    await expect(favoriteButton).toHaveAttribute("aria-pressed", "true");
  });

  // 4. Удаление из избранного: нажимаю сердечко в избранном, карточка исчезает, в каталоге сердечко больше не выбрано
  test("Удаление объявления из избранного", async ({
    page,
    advertisementAPI,
  }) => {
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);

    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);
    await catalogPage.likeCard(advertisementAPI.title);

    await favoritesPage.open();
    await favoritesPage.removeFirstFromFavorites(); // удаляю через метод Page Object

    await expect(page.getByText(advertisementAPI.title)).not.toBeVisible();
    await expect(favoritesPage.emptyMessage).toBeVisible();

    // возвращаюсь в каталог и проверяю, что сердечко не выбрано
    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);
    const favoriteButton = catalogPage.getFavoriteButton(
      advertisementAPI.title,
    );
    await expect(favoriteButton).toHaveAttribute("aria-pressed", "false");
  });

  // 5. Поиск без совпадений: ввожу несуществующее слово, вижу пустое сообщение, очищаю поиск — карточка снова видна
  test("Поиск в избранном по несуществующему названию", async ({
    page,
    advertisementAPI,
  }) => {
    const catalogPage = new CatalogPage(page);
    const favoritesPage = new FavoritesPage(page);

    await catalogPage.open("/");
    await catalogPage.search(advertisementAPI.title);
    await catalogPage.likeCard(advertisementAPI.title);

    await favoritesPage.open();
    await favoritesPage.search("НесуществующееСлово"); // работа с поиском через FavoritesPage
    await expect(favoritesPage.emptyMessage).toBeVisible();

    await favoritesPage.clearSearch(); // очищаю поиск через метод
    await expect(favoritesPage.getCard(advertisementAPI.title)).toBeVisible();
  });
});
