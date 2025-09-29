import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)

  useEffect(() => {
    blogService.getAll().then(blogs =>
      setBlogs( blogs )
    )
  }, [])

  // check saved loggins onMount
  useEffect(() => {
    const loggedInUser = window.localStorage.getItem('loggedBlogsAppUser')
    if (loggedInUser) {
      const userData = JSON.parse(loggedInUser)
      setUser(userData)
    }
  }, [])

  const handleLogin = async event => {
    event.preventDefault()

    try {
      const user = await loginService.login({ username, password })
      window.localStorage.setItem('loggedBlogsAppUser', JSON.stringify(user))
      setUser(user)
      setUsername('')
      setPassword('')

      const blogs = await blogService.getAll()
      setBlogs(blogs)
    } catch {
      console.log('wrong credentials')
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
      
      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </>
  )

  return (
    <div>
      {user === null ? loginForm() : blogListRender()}
    </div>
  )
}

export default App