import { environment } from "../configs/environment.js";

export async function login(request, credentials) {
  const res = await request.post("/api/v1/auth/login", { data: credentials });
  if (!res.ok()) throw new Error("Ошибка входа: " + res.status());
  return res.json();
}

export async function applyAuthToLocalStorage(page, { user, token }) {
  await page.addInitScript(
    ({ origin, user, token }) => {
      if (location.origin !== origin) return;

      localStorage.setItem(
        "auth-storage",
        JSON.stringify({ state: { user, token }, version: 0 }),
      );
      localStorage.setItem("auth_token", token);
      localStorage.setItem("auth_user", JSON.stringify(user));
    },
    { origin: new URL(environment.baseURL).origin, user, token },
  );

  await page.goto("/", { waitUntil: "domcontentloaded" });
}
