import { request } from "@playwright/test";
import dotenv from "dotenv";
dotenv.config();

async function checkApi() {
  const apiContext = await request.newContext({
    baseURL: "https://testboard.avito.com",
  });

  // 1. Логинюсь
  const loginRes = await apiContext.post("/api/v1/auth/login", {
    data: {
      email: process.env.TEST_EMAIL,
      password: process.env.TEST_PASSWORD,
    },
  });

  if (!loginRes.ok()) throw new Error("Ошибка логина");
  const authData = await loginRes.json();
  const token = authData.token;
  console.log("Токен получен!");

  // 2. Список возможных эндпоинтов для создания
  const endpoints = [
    "/api/v1/ads",
    "/api/v1/advertisements",
    "/api/v1/items",
    "/api/v1/products",
    "/api/ads",
    "/api/advertisements",
    "/api/v1/ad",
  ];

  const payload = {
    title: "Тестовое объявление через API",
    description: "Описание",
    price: 1000,
  };

  // 3. Перебираю эндпоинты и смотрим, где будет не 404
  for (const url of endpoints) {
    try {
      const res = await apiContext.post(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        data: payload,
      });

      console.log(`\nURL: ${url}`);
      console.log(`Статус: ${res.status()}`);

      // Если это не 404, значит нашла нужный эндпоинт
      if (res.status() !== 404) {
        const body = await res.text();
        console.log(`Ответ: ${body}`);
      }
    } catch (e) {
      // Игнорирую сетевые ошибки
    }
  }

  await apiContext.dispose();
}

checkApi();
