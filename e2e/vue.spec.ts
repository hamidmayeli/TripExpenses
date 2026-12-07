import { test, expect } from '@playwright/test'

test('visits the app root url', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('body')).toBeVisible()
})

test('adds participants and splits the remainder from the mobile tab bar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const mobileTabBar = page.locator('.mobile-tabbar')
  await expect(mobileTabBar).toBeVisible()
  await expect
    .poll(() => mobileTabBar.evaluate((element) => getComputedStyle(element).position))
    .toBe('fixed')

  await mobileTabBar.getByRole('link', { name: 'People' }).click()
  for (const name of ['W1', 'W2', 'W3']) {
    await page.locator('#person-name').fill(name)
    await page.getByRole('button', { name: /Add person/ }).click()
  }

  await mobileTabBar.getByRole('link', { name: 'Expenses' }).click()
  await page.locator('.form-grid select').first().selectOption('W1')
  await page.locator('.form-grid input[type="number"]').fill('20.01')
  await page.getByPlaceholder('Dinner by the river').fill('Dinner')
  await page.locator('.share-row select').first().selectOption('W1')
  await page.locator('.share-amount input').first().fill('10')
  await page.getByRole('button', { name: 'W2', exact: true }).click()
  await page.getByRole('button', { name: 'W3', exact: true }).click()
  await page.getByRole('button', { name: /Split between 2/ }).click()

  await expect
    .poll(() => page.locator('.share-amount input').evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value)))
    .toEqual(['10', '5.01', '5'])
  await page.getByRole('button', { name: /Save expense/ }).click()
  await expect(page.locator('.cost-title-row h3')).toHaveText('Dinner')
})
