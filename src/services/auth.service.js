import { api } from '@/boot/axios'

const createError = (status, message) => {
  const error = new Error(message)
  error.response = { status, data: { message } }
  return error
}

const findUserByUsername = async (username) => {
  try {
    const response = await api.get('/users', { params: { username } })
    return response.data.find((u) => u.username === username) ?? null
  } catch (error) {
    if (error.response?.status === 404) return null
    throw error
  }
}

const toSafeUser = (user) => ({
  id: user.id,
  name: user.name,
  username: user.username,
  avatar: user.avatar,
  createdAt: user.createdAt
})

export const login = async (username, password) => {
  const user = await findUserByUsername(username)
  if (!user || user.password !== password) {
    throw createError(401, 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')
  }
  const accessToken = `mock-token-${user.id}-${Date.now()}`
  return { data: { data: { accessToken, user: toSafeUser(user) } } }
}

export const register = async ({ name, username, password }) => {
  const exists = await findUserByUsername(username)
  if (exists) {
    throw createError(409, 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว')
  }
  const avatar = `https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(username)}`
  const response = await api.post('/users', { name, username, password, avatar })
  return toSafeUser(response.data)
}

export const usernameExists = async (username) => {
  return (await findUserByUsername(username)) !== null
}

export const getProfile = (id) => {
  return api.get(`/users/${id}`)
}
