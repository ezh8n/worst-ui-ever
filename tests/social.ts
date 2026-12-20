import type { Page } from 'playwright'

export const social: Record<string, (page: Page) => Promise<void>> = {
  async rps(page) {
    const root = page.locator('.p-rps')
    await root.locator('[data-hand="1"]').click()
    await root.locator('[data-hand="2"]').click()
    await root.locator('.primary').click()
  },
  async persuade(page) {
    const root = page.locator('.p-persuade')
    for (const i of [2, 0, 1]) await root.locator(`[data-offer="${i}"]`).click()
    await root.locator('.primary').click()
  },
  async switches(page) {
    const root = page.locator('.p-switches')
    for (const i of [0, 1, 2]) await root.getByRole('switch').nth(i).click()
    await root.locator('.primary').click()
  },
  async cookies(page) {
    const root = page.locator('.p-cookies')
    await root.locator('[data-grams="4"]').click()
    await root.locator('[data-grams="7"]').click()
    await root.locator('.primary').click()
  },
  async captcha(page) {
    for (const i of [2, 1, 0]) await page.locator(`.p-captcha [data-cmd="${i}"]`).click()
  },
  async mail(page) {
    const root = page.locator('.p-mail')
    for (const i of [0, 2, 2, 3, 4, 6, 6, 6, 7]) await root.locator(`[data-pipe="${i}"]`).click()
    await root.locator('.primary').click()
  },
}
