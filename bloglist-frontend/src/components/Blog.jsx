import { useState } from "react"
import blogService from '../services/blogs'

const Blog = ({ blog, addLike }) => {
  const [visiblity, setVisibility] = useState(false)

  const blogStyle = {
    paddingTop: 10,
    paddingBottom: 5,
    paddingLeft: 5,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }
  const InfoDisplay = { display: visiblity ? '' : 'none' }

  const handleLike =  async () => {
    await blogService.updateBlog({ ...blog, likes: blog.likes + 1 })
    addLike(blog.id)
  }

  return (
    <>
      <div style={blogStyle}>
        <div>
          {blog.title} {blog.author} 
          <button 
            onClick={() => setVisibility(prev => !prev)}
          >
            {visiblity ? 'hide' : 'view'}
          </button>
        </div>
        <div style={InfoDisplay}>
          <div>{blog.url}</div>
          <div>Likes: {blog.likes} <button onClick={handleLike}>like</button></div>
          <div>{blog.user.name}</div>
        </div>
      </div>  
    </>
  )
}
export default Blog