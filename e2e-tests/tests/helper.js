const { expect } = require("@playwright/test")
const { title } = require("process")

const loginWith = async (page, username, password) => {
  await page.getByLabel(/username/i).fill(username)
  await page.getByLabel(/password/i).fill(password)
  await page.getByRole('button', { name: /log in/i}).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('button', { name: 'Create new blog' }).click();

  await page.getByRole('textbox', { name: 'Title:' }).fill(title);
  await page.getByRole('textbox', { name: 'Author:' }).fill(author);
  await page.getByRole('textbox', { name: 'URL:' }).fill(url);

  await page.getByRole('button', { name: 'Create' }).click();
  
}

module.exports = { loginWith, createBlog }