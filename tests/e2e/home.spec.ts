import { expect, test } from "@playwright/test";

test("redirects guests to login", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "로그인" })).toBeVisible();
  await expect(page.getByRole("link", { name: "회원가입" })).toBeVisible();
});
