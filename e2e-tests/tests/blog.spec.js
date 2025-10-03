const { test, expect, beforeEach, describe } = require('@playwright/test')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3001/api/testing/reset')
    await request.post('http://localhost:3001/api/users', {
      data: {
        username: 'tom',
        name: 'Thomas Ghali',
        password: '1234'
      }
    })

    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    const loginHeader = page.getByText(/log in:/i)
    const username = page.getByLabel(/username/i)
    const password = page.getByLabel(/password/i)

    await expect(loginHeader).toBeVisible()
    await expect(username).toBeVisible()
    await expect(password).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      const username = page.getByLabel(/username/i)
      const password = page.getByLabel(/password/i)
      const loginBtn = page.getByRole('button', { name: /log in/i})

      await username.fill('tom')
      await password.fill('1234')
      await loginBtn.click()

      await expect(page.getByText(/is logged in/i)).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      const username = page.getByLabel(/username/i)
      const password = page.getByLabel(/password/i)
      const loginBtn = page.getByRole('button', { name: /log in/i})

      await username.fill('tom')
      await password.fill('wrong password')
      await loginBtn.click()

      await expect(page.getByText(/wrong username or password/i)).toBeVisible()
    })
  })
})