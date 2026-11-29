import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth-store'
import {
  getTasks, getTask, createTask, updateTask, deleteTask
} from '@/services/task.service'

export const STATUS_OPTIONS = [
  { label: 'ต้องทำ', value: 'todo', color: 'red', icon: 'radio_button_unchecked' },
  { label: 'กำลังทำ', value: 'doing', color: 'amber-8', icon: 'autorenew' },
  { label: 'เสร็จแล้ว', value: 'done', color: 'green', icon: 'check_circle' }
]

export const PRIORITY_OPTIONS = [
  { label: 'ต่ำ', value: 'low', color: 'blue-grey-5' },
  { label: 'ปานกลาง', value: 'medium', color: 'deep-purple-4' },
  { label: 'สูง', value: 'high', color: 'pink-7' }
]

export const useTaskStore = defineStore('task', () => {
  const tasks = ref([])
  const loading = ref(false)
  const errorMessage = ref('')

  const stats = computed(() => ({
    total: tasks.value.length,
    todo: tasks.value.filter((t) => t.status === 'todo').length,
    doing: tasks.value.filter((t) => t.status === 'doing').length,
    done: tasks.value.filter((t) => t.status === 'done').length
  }))

  const progress = computed(() =>
    stats.value.total === 0 ? 0 : stats.value.done / stats.value.total
  )

  const fetchTasks = async () => {
    const auth = useAuthStore()
    loading.value = true
    errorMessage.value = ''
    try {
      const response = await getTasks(auth.user.id)
      tasks.value = response.data
        .filter((t) => String(t.userId) === String(auth.user.id))
        .sort((a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0))
    } catch (error) {
      if (error.response?.status === 404) {
        tasks.value = []
      } else {
        errorMessage.value = 'โหลดรายการงานไม่สำเร็จ'
        throw error
      }
    } finally {
      loading.value = false
    }
  }

  const fetchTask = async (id) => {
    const response = await getTask(id)
    return response.data
  }

  const addTask = async (payload) => {
    const auth = useAuthStore()
    const response = await createTask({ ...payload, userId: String(auth.user.id) })
    tasks.value.push(response.data)
    return response.data
  }

  const editTask = async (id, payload) => {
    const response = await updateTask(id, payload)
    const index = tasks.value.findIndex((t) => t.id === id)
    if (index !== -1) tasks.value[index] = response.data
    return response.data
  }

  const removeTask = async (id) => {
    await deleteTask(id)
    tasks.value = tasks.value.filter((t) => t.id !== id)
  }

  const toggleDone = async (task) => {
    const status = task.status === 'done' ? 'todo' : 'done'
    return editTask(task.id, { ...task, status })
  }

  const reset = () => {
    tasks.value = []
    errorMessage.value = ''
  }

  return {
    tasks, loading, errorMessage,
    stats, progress,
    fetchTasks, fetchTask, addTask, editTask, removeTask, toggleDone, reset
  }
})
