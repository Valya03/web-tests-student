import { test as base } from "@playwright/test";
import { login, applyAuthToLocalStorage } from "../helpers/auth.js";
import { loadCredentials } from "../configs/environment.js";

export const test = base.extend({
  authedPage: async ({ request, page }, use) => {
    const authData = await login(request, loadCredentials());
    await applyAuthToLocalStorage(page, authData);
    await use(page);
  },
});

export { expect } from "@playwright/test";
