import { useState, useEffect, useRef } from 'react'
import Blog from './components/Blog'
import blogService from './services/blogs'
import loginService from './services/login'
import Notification from './components/Notification'
import Togglable from './components/Togglable'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const [newBlog, setNewBlog] = useState({title: '', url: '', author: ''})
  const blogFormRef = useRef()

  useEffect(() => {
    blogService
      .getAll()
      .then(blogs => setBlogs( blogs ))
      .catch(error => showNotification(error.message))
  }, [])

  // check saved loggins onMount
  useEffect(() => {
    const loggedInUser = window.localStorage.getItem('loggedBlogsAppUser')
    if (loggedInUser) {
      const userData = JSON.parse(loggedInUser)
      setUser(userData)
      blogService.setToken(userData.token)
    }
  }, [])

  const showNotification = (message, isError = true) => {
      setNotification({message, isError})
      setTimeout(() => setNotification(null), 5000)
  }

  const getBlogs = () => blogService.getAll().then(blogs => setBlogs( blogs ))

  const handleLogin = async event => {
    event.preventDefault()

    try {
      const user = await loginService.login({ username, password })
      window.localStorage.setItem('loggedBlogsAppUser', JSON.stringify(user))
      setUser(user)
      showNotification(`Welcome back ${username}`, false)
      setUsername('')
      setPassword('')
      blogService.setToken(user.token)

      await getBlogs()
    } catch {
      const errorMsg = 'wrong username or password'
      showNotification(errorMsg)
    }
  }

  const handleNewBlogInputs = (event) => {
    const { value, name } = event.target
    setNewBlog(prev => ({...prev, [name]: value}))
  }

  const handleCreateBlog = async (event) => {
    event.preventDefault()
    try {
      await blogService.createBlog(newBlog)
      blogFormRef.current.toggleVisibility()
      await getBlogs()

      showNotification(`a new blog ${newBlog.title} by ${newBlog.author} added`, false)
      setNewBlog({title: '', url: '', author: ''})
    } catch {
      const error = 'unable to create new blog'
      showNotification(error)
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogsAppUser')
    showNotification('logged out successfully', false)
    setUser(null)
    setBlogs([])
  }

  const loginForm = () => (
    <>
      <form onSubmit={handleLogin}>
        <div>
          <label>
            Username
            <input 
              type="text"
              value={username} 
              onChange={({ target }) => setUsername(target.value)} 
            />
          </label>
        </div>
        <div>
          <label>
            Password
            <input 
              type="password"
              value={password} 
              onChange={({ target }) => setPassword(target.value)} 
            />
          </label>
        </div>
        <button type="submit">Log in</button>
      </form>
    </>
  )

  const blogListForm = () => (
    <>      
      <h2>Create New</h2>
      <form onSubmit={handleCreateBlog}>
        <div>
          <label>Title: 
            <input 
              type="text" 
              name='title' 
              onChange={handleNewBlogInputs}
              value={newBlog.title} 
            />
            </label>
        </div>
        <div>
          <label>Author: 
            <input 
              type="text" 
              name='author' 
              onChange={handleNewBlogInputs}
              value={newBlog.author} 
            />
            </label>
        </div>
        <div>
          <label>URL: 
            <input 
              type="text" 
              name='url' 
              onChange={handleNewBlogInputs}
              value={newBlog.url} 
            />
            </label>
        </div>
        <button>Create</button>
      </form>
    </>
  )
  
  const blogListRender = () => (
    <>
      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </>
  )

  return (
    <>
      {notification && <Notification notification={notification} />}
      {user === null 
        ? <>
            <h2>Log in:</h2> 
            {loginForm()}
          </>
        : <>
            <h2>blogs</h2>
            <p>{user.name} is logged in <button onClick={handleLogout}>Log out</button></p>
            <Togglable buttonLabel="Create new blog" ref={blogFormRef}>
              {blogListForm()}
            </Togglable>
            {blogListRender()}
          </>
      }
    </>
  )
}

export default App