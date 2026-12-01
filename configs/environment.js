import * as dotenv from "dotenv";
dotenv.config();

export const environment = {
  baseURL: process.env.BASE_URL || "https://testboard.avito.com",
};

export function loadCredentials() {
  return {
    email: process.env.TEST_EMAIL,
    password: process.env.TEST_PASSWORD,
  };
}
