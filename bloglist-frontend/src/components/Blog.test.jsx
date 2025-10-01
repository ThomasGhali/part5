import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test } from 'vitest'
import Blog from './Blog'
import userEvent from '@testing-library/user-event'

describe('<Blog />', () => {
  let container

  beforeEach(() => {
    const demoBlog = {
      title: 'demo title',
      author: 'demo author',
      url: 'demo url',
      likes: 5,
      user: { name: 'demo name' }
    }

    container = render(<Blog blog={demoBlog} />).container
  })

  test('displays only blog\'s title and author by default', () => {
    const blogTitle = screen.getByText(/demo title/i)
    const blogAuthor = screen.getByText(/demo author/i)
    const blogDetails = container.querySelector('.blog__extra-info')

    expect(blogTitle).toBeVisible()
    expect(blogAuthor).toBeVisible()

    expect(blogDetails).not.toBeVisible()
  })

  test('displays url and author when button is clicked', async () => {
    const user = userEvent.setup()

    const viewBtn = screen.getByText(/view/i)
    await user.click(viewBtn)

    const blogLikes = screen.getByText(/Likes: 5/i)
    const blogUrl = screen.getByText(/demo url/i)

    expect(blogLikes).toBeVisible()
    expect(blogUrl).toBeVisible()
  })
})