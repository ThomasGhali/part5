const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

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
      await loginWith(page, 'tom', '1234')

      await expect(page.getByText(/is logged in/i)).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'tom', 'wrong password')

      await expect(page.getByText(/wrong username or password/i)).toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'tom', '1234')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'Cool Adventure', 'unknown adventurer', 'www.outdoor-guy.outside')
      
      await expect(page.getByText('Cool Adventure unknown adventurer')).toBeVisible();
    })

    describe('When a blog is created', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, 'Cool Adventure', 'unknown adventurer', 'www.outdoor-guy.outside')
      })

      test('the blog can be liked', async ({ page }) => {
        const blogContainer = page.getByText('Cool Adventure unknown').locator('..')
        
        await blogContainer.getByRole('button', { name: 'view' }).click()
        await blogContainer.getByRole('button', { name: 'like' }).click()

        await expect(blogContainer.getByText('Likes: 1')).toBeVisible()
      })

      test('the blog can be removed', async ({ page }) => {
        const blogContainer = page.getByText('Cool Adventure unknown').locator('..')
        
        await blogContainer.getByRole('button', { name: 'view' }).click()
        
        // confirm comming dialog
        page.once('dialog', dialog => dialog.accept())

        await blogContainer.getByRole('button', { name: 'Remove' }).click()

        await expect(page.getByText('Blog deleted')).toBeVisible()
        await expect(blogContainer).toHaveCount(0)
      })

      test('its remove button can only be seen by its creator', async ({ page, request }) => {
        // blog's creator logout
        await page.getByRole('button', { name: 'Log out' }).click()

        await request.post('http://localhost:3001/api/users', {
          data: {
            username: 'ben',
            name: 'Benyamin',
            password: '1234'
          }
        })
        
        // different user login
        await loginWith(page, 'ben', '1234')

        // blog wrapper
        const blogContainer = page.getByText('Cool Adventure unknown').locator('..')
        
        await blogContainer.getByRole('button', { name: 'view' }).click()
        await expect(blogContainer.getByRole('button', { name: 'Remove' })).not.toBeVisible()
      })
    })
  })
})