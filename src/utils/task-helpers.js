import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '@/stores/task-store'

export const statusOf = (value) =>
  STATUS_OPTIONS.find((s) => s.value === value) ?? STATUS_OPTIONS[0]

export const priorityOf = (value) =>
  PRIORITY_OPTIONS.find((p) => p.value === value) ?? PRIORITY_OPTIONS[1]

export const formatDate = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const isOverdue = (task) => {
  if (!task.dueDate || task.status === 'done') return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(task.dueDate) < today
}
