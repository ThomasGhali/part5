import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)
  const [newBlog, setNewBlog] = useState({title: '', url: '', author: ''})

  useEffect(() => {
    blogService
      .getAll()
      .then(blogs => setBlogs( blogs ))
      .catch(error => showError(error.message))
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

  const showError = (msg) => {
      setErrorMessage(msg)
      console.log(msg)
      setTimeout(() => setErrorMessage(null), 5000)
  }

  const getBlogs = () => blogService.getAll().then(blogs => setBlogs( blogs ))

  const handleLogin = async event => {
    event.preventDefault()

    try {
      const user = await loginService.login({ username, password })
      window.localStorage.setItem('loggedBlogsAppUser', JSON.stringify(user))
      setUser(user)
      setUsername('')
      setPassword('')
      blogService.setToken(user.token)

      await getBlogs()
    } catch {
      const errorMsg = 'wrong credentials'
      showError(errorMsg)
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
      setNewBlog({title: '', url: '', author: ''})
      await getBlogs()
    } catch {
      const error = 'unable to create new blog'
      showError(error)
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogsAppUser')
    setUser(null)
    setBlogs([])
  }

  const loginForm = () => (
    <>
      <h1>Log in:</h1>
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

  const blogListRender = () => (
    <>
      <h2>blogs</h2>
      <p>{user.name} is logged in <button onClick={handleLogout}>Log out</button></p>
      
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
      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </>
  )

  return (
    <>
      {errorMessage && <p>{errorMessage}</p>}
      {user === null ? loginForm() : blogListRender()}
    </>
  )
}

export default App