<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card class="q-pa-lg shadow-5" style="width: 100%; max-width: 400px; border-radius: 12px;">
      <q-card-section class="text-center q-pb-none">
        <q-avatar size="64px" color="primary" text-color="white" icon="task_alt" class="q-mb-md" />
        <div class="text-h5 text-weight-bold text-grey-9">{{ appTitle }}</div>
        <div class="text-caption text-grey-6 q-mt-xs">เข้าสู่ระบบเพื่อจัดการงานของคุณ</div>
      </q-card-section>

      <q-form @submit="onLogin" class="q-pt-md q-gutter-md">
        <q-input v-model.trim="username" label="Username" outlined dense lazy-rules
          autocomplete="username"
          :rules="[val => !!val || 'กรุณากรอกชื่อผู้ใช้']">
          <template v-slot:prepend><q-icon name="person" color="primary" /></template>
        </q-input>

        <q-input v-model="password" :type="showPassword ? 'text' : 'password'" label="Password"
          outlined dense lazy-rules autocomplete="current-password"
          :rules="[val => !!val || 'กรุณากรอกรหัสผ่าน']">
          <template v-slot:prepend><q-icon name="lock" color="primary" /></template>
          <template v-slot:append>
            <q-icon :name="showPassword ? 'visibility_off' : 'visibility'" class="cursor-pointer"
              @click="showPassword = !showPassword" />
          </template>
        </q-input>

        <q-banner v-if="authStore.errorMessage" dense rounded class="bg-red-1 text-negative">
          <template v-slot:avatar><q-icon name="error" /></template>
          {{ authStore.errorMessage }}
        </q-banner>

        <q-btn type="submit" color="primary" label="Login" class="full-width text-weight-bold"
          size="lg" unelevated :loading="authStore.loading" :disable="!username || !password" />
      </q-form>

      <div class="text-center q-mt-lg text-grey-7">
        ยังไม่มีบัญชี?
        <router-link :to="{ name: 'register' }" class="text-primary text-weight-medium">
          สมัครสมาชิก
        </router-link>
      </div>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'

const $q = useQuasar()
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const appTitle = import.meta.env.QCLI_APP_TITLE || 'TaskFlow'
const username = ref(route.query.username || '')
const password = ref('')
const showPassword = ref(false)

onMounted(() => authStore.clearError())

const onLogin = async () => {
  try {
    await authStore.login(username.value, password.value)
    $q.notify({
      type: 'positive',
      icon: 'check_circle',
      message: `ยินดีต้อนรับ, ${authStore.displayName}!`
    })
    password.value = ''
    router.push(route.query.redirect || { name: 'tasks' })
  } catch (error) {
    console.error(error)
  }
}
</script>
