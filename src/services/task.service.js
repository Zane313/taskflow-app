import { api } from '@/boot/axios'

export const getTasks = (userId) => api.get('/tasks', { params: { userId } })
export const getTask = (id) => api.get(`/tasks/${id}`)
export const createTask = (task) => api.post('/tasks', task)
export const updateTask = (id, task) => api.put(`/tasks/${id}`, task)
export const deleteTask = (id) => api.delete(`/tasks/${id}`)
