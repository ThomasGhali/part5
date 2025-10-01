import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import Blog from './Blog'

describe('<Blog />', () => {
  test('displays only blog\'s title and author by default', () => {
    const demoBlog = {
      title: 'demo title',
      author: 'demo author',
      url: 'demo url',
      likes: 5,
      user: { name: 'demo name' }
    }

    const { container } = render(<Blog blog={demoBlog} />)

    const blogTitle = screen.getByText(/demo title/i)
    const blogAuthor = screen.getByText(/demo author/i)
    const blogDetails = container.querySelector('.blog__extra-info')

    expect(blogTitle).toBeVisible()
    expect(blogAuthor).toBeVisible()

    expect(blogDetails).not.toBeVisible()
  })
})