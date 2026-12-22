import fs from "fs";
import path from "path";

export async function createAdvertisement(request, token, data) {
  // Путь к картинке-заглушке (она должна быть в папке assets)
  const photoPath = path.join(process.cwd(), "assets", "test-photo.png");
  const res = await request.post("/api/v1/advertisement", {
    // Content-Type не указываем, Playwright сам поставит multipart/form-data с нужным boundary
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      title: data.title,
      description: data.description,
      price: data.price.toString(),
      // Передаем файл. Имя поля может быть 'photos', 'images' или 'photo'.
      // Обычно на таких сайтах это 'photos' (массив) или 'photo'. Попробуем 'photo'.
      // Если не сработает, мы проверим Network в браузере, как называется поле.
      photos: {
        name: "test-photo.png",
        mimeType: "image/png",
        buffer: fs.readFileSync(photoPath),
      },
    },
  });
  if (!res.ok()) {
    const errorText = await res.text();
    throw new Error(`Ошибка создания объявления: ${res.status()} ${errorText}`);
  }
  const body = await res.json();
  console.log(`Создано объявление с ID: ${body.id}`); // логируем ID сразу
  return body;
}

export async function deleteAdvertisement(request, token, id) {
  const res = await request.delete("/api/v1/advertisement", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      id: id,
    },
  });

  if (!res.ok()) {
    throw new Error(
      `Не удалось удалить объявление с ID ${id}: статус ${res.status()}`,
    );
  }
  return true;
}
