const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog, addLikes, viewBlogContent } = require('./helper')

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
        
        // confirm coming dialog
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

    test('multiple blogs are ordered by likes (desc)', async ({ page }) => {
      let blog

      // create blog 1 with 0 likes
      await createBlog(page, 'Cool Adventure', 'unknown adventurer', 'www.outdoor-guy.outside') // 3rd blog(order): 0 likes
      
      // create blog 2 with 1 likes
      await createBlog(page, 'Top 5 Places to go', 'Ryan hali', 'www.blogs.fake') // 2nd blog(order): 1 likes

      blog = page.locator('.blog').filter({ hasText: 'Top 5 Places to go' })
      await blog.locator('.view-btn').click()

      await blog.locator('.like-btn').click()

      // create blog 3 with 2 likes
      await createBlog(page, 'Learning Spanish', 'Christian Royn', 'www.blogs2.fake') // 1st blog(order): 2 likes

      blog = page.locator('.blog').filter({ hasText: 'Learning Spanish' })
      await blog.locator('.view-btn').click()

      await blog.locator('.like-btn').click()
      await expect(blog).toContainText('Likes: 1')

      await blog.locator('.like-btn').click()
      await expect(blog).toContainText('Likes: 2')

      const blogWrapper = page.locator('.blog__extra-info')

      await expect(blogWrapper.nth(0)).toContainText('Likes: 2')
      await expect(blogWrapper.nth(1)).toContainText('Likes: 1')
      await expect(blogWrapper.nth(2)).toContainText('Likes: 0')
    })
  })
})