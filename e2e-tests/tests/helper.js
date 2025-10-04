const { expect } = require("@playwright/test")
const { title } = require("process")

const loginWith = async (page, username, password) => {
  await page.getByLabel(/username/i).fill(username)
  await page.getByLabel(/password/i).fill(password)
  await page.getByRole('button', { name: /log in/i}).click()
}

const createBlog = async (page, title, author, url, likesCount = 0) => {
  await page.getByRole('button', { name: 'Create new blog' }).click();

  await page.getByRole('textbox', { name: 'Title:' }).fill(title);
  await page.getByRole('textbox', { name: 'Author:' }).fill(author);
  await page.getByRole('textbox', { name: 'URL:' }).fill(url);

  await page.getByRole('button', { name: 'Create' }).click();

  // version (2) for adding likes - complex but reusable
  // await addLikes(page, title, author, likesCount)
}

// version (2)
/* 
const addLikes = async (page, title, author, likesCount = 0) => {
  if (likesCount === 0) return

  let blog = page.locator('.blog')
    .filter({ hasText: title })
    .filter({ hasText: author })

  await blog.locator('.view-btn').click()

  for (let i = 0; i < likesCount; i++) {
    blog = page.locator('.blog')
      .filter({ hasText: title })
      .filter({ hasText: author })

    await blog.locator('.like-btn').click()
    await expect(blog.locator('.likes-count')).toHaveText(`Likes: ${i + 1}`)
  }
}
*/

module.exports = { loginWith, createBlog }