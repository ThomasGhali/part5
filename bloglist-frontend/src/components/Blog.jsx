import { useState } from "react"

const Blog = ({ blog }) => {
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
          <div>Likes: {blog.likes} <button>like</button></div>
          <div>{blog.user.name}</div>
        </div>
      </div>  
    </>
  )
}
export default Blog