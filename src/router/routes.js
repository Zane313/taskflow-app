import { Notify } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'
import { useTaskStore } from '@/stores/task-store'

const checkTaskOwner = async (to) => {
  const authStore = useAuthStore()
  const taskStore = useTaskStore()
  try {
    const task = await taskStore.fetchTask(to.params.id)
    if (String(task.userId) !== String(authStore.user?.id)) {
      Notify.create({ type: 'negative', message: 'คุณไม่มีสิทธิ์เข้าถึงงานนี้' })
      return { name: 'tasks' }
    }
    return true
  } catch {
    Notify.create({ type: 'negative', message: 'ไม่พบงานที่ต้องการ' })
    return { name: 'tasks' }
  }
}

const routes = [
  {
    path: '/',
    component: () => import('layouts/AuthLayout.vue'),
    children: [
      { path: '', redirect: { name: 'login' } },
      {
        path: 'login',
        name: 'login',
        component: () => import('pages/LoginPage.vue'),
        meta: { guestOnly: true, title: 'เข้าสู่ระบบ' }
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('pages/RegisterPage.vue'),
        meta: { guestOnly: true, title: 'สมัครสมาชิก' }
      }
    ]
  },
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'tasks',
        name: 'tasks',
        component: () => import('pages/TasksPage.vue'),
        meta: { requiresAuth: true, title: 'งานของฉัน' }
      },
      {
        path: 'tasks/new',
        name: 'task-create',
        component: () => import('pages/TaskFormPage.vue'),
        meta: { requiresAuth: true, title: 'เพิ่มงาน' }
      },
      {
        path: 'tasks/:id',
        name: 'task-detail',
        component: () => import('pages/TaskDetailPage.vue'),
        meta: { requiresAuth: true, title: 'รายละเอียดงาน' },
        beforeEnter: checkTaskOwner
      },
      {
        path: 'tasks/:id/edit',
        name: 'task-edit',
        component: () => import('pages/TaskFormPage.vue'),
        meta: { requiresAuth: true, title: 'แก้ไขงาน' },
        beforeEnter: checkTaskOwner
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('pages/ProfilePage.vue'),
        meta: { requiresAuth: true, title: 'โปรไฟล์' }
      }
    ]
  },

  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
