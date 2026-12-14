import { test as base, expect } from "@playwright/test";
import { login, applyAuthToLocalStorage } from "../helpers/auth.js";
import { loadCredentials } from "../configs/environment.js";
import {
  createAdvertisement,
  deleteAdvertisement,
} from "../helpers/advertisements.js";

export const test = base.extend({
  // Фикстура для логина в браузере (Часть 1)
  authedPage: async ({ request, page }, use) => {
    const authData = await login(request, loadCredentials());
    await applyAuthToLocalStorage(page, authData);
    await use(page);
  },

  // Новая фикстура для API (Часть 2)
  // Она создает объявление и удаляет его после теста
  advertisementAPI: async ({ request }, use) => {
    const authData = await login(request, loadCredentials());
    const token = authData.token;

    // Данные для объявления (генерирую уникальное название)
    const adData = {
      title: `Тест избранного ${Date.now()}`,
      description: "Описание для теста избранного",
      price: 100,
      quantity: null,
    };

    // Создаю объявление через API
    const createdAd = await createAdvertisement(request, token, adData);

    // Передаю данные в тест
    await use({ ...createdAd, token });

    // Очистка: удаляю объявление после теста (даже если он упал)
    await deleteAdvertisement(request, token, createdAd.id);
  },
});

export { expect };
