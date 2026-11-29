import { defineRouter } from '#q-app/wrappers'
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory
} from 'vue-router'
import routes from './routes.js'
import { useAuthStore } from '@/stores/auth-store.js'
import { Notify } from 'quasar'

export default defineRouter(function () {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE)
  })

  Router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      Notify.create({ type: 'warning', message: 'กรุณาเข้าสู่ระบบก่อน' })
      next({ name: 'login', query: { redirect: to.fullPath } })
      return
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
      next({ name: 'tasks' })
      return
    }

    next()
  })

  Router.afterEach((to) => {
    const appTitle = import.meta.env.QCLI_APP_TITLE || 'TaskFlow'
    document.title = to.meta.title ? `${to.meta.title} | ${appTitle}` : appTitle
  })

  return Router
})
