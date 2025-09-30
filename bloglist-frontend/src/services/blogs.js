import axios from 'axios'
const baseUrl = '/api/blogs'

let token = null

const setToken = newToken => {
  token = `Bearer ${newToken}`
}

const createBlog = async (newBlog) => {
  const config = {
    headers: { Authorization: token }
  }

  const response = await axios.post(baseUrl, newBlog, config)
  return response.data
}

const getAll = () => {
  const request = axios.get(baseUrl)
  return request.then(response => response.data)
}

const updateBlog = async updatedblog => {
  const baseUrl = `/api/blogs/${updatedblog.id}`
  const { title, author, url, likes, user: { id } } = updatedblog
  const newBlog = {
    title,
    url,
    author,
    likes,
    user: id
  }

  const response = await axios.put(baseUrl, newBlog)

  return response.data
}

export default { getAll, createBlog, setToken, updateBlog }