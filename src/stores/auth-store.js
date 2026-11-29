import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  login as loginService,
  register as registerService,
  getProfile,
  usernameExists
} from '@/services/auth.service'

const describeError = (error, fallback) => {
  const apiUrl = process.env.QCLI_API_URL
  if (!apiUrl || apiUrl.includes('xxxx')) {
    return 'ยังไม่ได้ตั้งค่า QCLI_API_URL ในไฟล์ .env (แก้แล้วต้องปิดและรัน quasar dev ใหม่)'
  }
  if (error.code === 'ECONNABORTED') {
    return 'เซิร์ฟเวอร์ตอบช้าเกินไป กรุณากดอีกครั้ง'
  }
  if (!error.response) {
    return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง'
  }
  const status = error.response.status
  if (status === 404) {
    return `ไม่พบ resource "users" ที่ ${apiUrl}/users ตรวจสอบ URL และชื่อ resource บน MockAPI`
  }
  if (typeof error.response.data?.message === 'string') return error.response.data.message
  return `${fallback} (HTTP ${status})`
}

export const useAuthStore = defineStore(
  'auth',
  () => {
    const user = ref(null)
    const accessToken = ref(null)
    const loading = ref(false)
    const errorMessage = ref('')

    const isAuthenticated = computed(() => accessToken.value !== null)
    const displayName = computed(() => user.value?.name || user.value?.username || '')

    const login = async (username, password) => {
      loading.value = true
      errorMessage.value = ''
      try {
        const response = await loginService(username, password)
        accessToken.value = response.data.data.accessToken
        user.value = response.data.data.user
        return response
      } catch (error) {
        errorMessage.value = describeError(error, 'ไม่สามารถเข้าสู่ระบบได้')
        throw error
      } finally {
        loading.value = false
      }
    }

    const register = async (payload) => {
      loading.value = true
      errorMessage.value = ''
      try {
        return await registerService(payload)
      } catch (error) {
        errorMessage.value = describeError(error, 'ไม่สามารถสมัครสมาชิกได้')
        throw error
      } finally {
        loading.value = false
      }
    }

    const checkAuth = async () => {
      if (!accessToken.value || !user.value?.id) {
        logout()
        return false
      }
      try {
        const response = await getProfile(user.value.id)
        user.value = { ...user.value, name: response.data.name, avatar: response.data.avatar }
        return true
      } catch (error) {
        if ([401, 403, 404].includes(error.response?.status)) {
          logout()
        }
        return false
      }
    }

    const isUsernameTaken = async (username) => {
      return await usernameExists(username)
    }

    const clearError = () => {
      errorMessage.value = ''
    }

    const logout = () => {
      accessToken.value = null
      user.value = null
      errorMessage.value = ''
      loading.value = false
    }

    return {
      user, accessToken, loading, errorMessage,
      isAuthenticated, displayName,
      login, register, checkAuth, isUsernameTaken, clearError, logout
    }
  },
  {
    persist: {
      storage: sessionStorage,
      pick: ['user', 'accessToken']
    }
  }
)
