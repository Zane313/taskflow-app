<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="drawer = !drawer" />
        <q-toolbar-title class="text-weight-bold">
          <q-icon name="task_alt" class="q-mr-sm" />{{ appTitle }}
        </q-toolbar-title>

        <div v-if="authStore.user" class="row items-center no-wrap q-gutter-sm">
          <q-avatar size="32px" class="bg-white">
            <img v-if="authStore.user.avatar" :src="authStore.user.avatar" alt="avatar" />
            <q-icon v-else name="person" color="primary" />
          </q-avatar>
          <div class="gt-xs text-weight-medium">{{ authStore.displayName }}</div>
          <q-btn size="sm" color="white" text-color="primary" icon="logout"
            label="Logout" unelevated @click="onLogout" />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" show-if-above bordered :width="240">
      <q-list padding>
        <q-item-label header>เมนู</q-item-label>
        <q-item v-for="link in links" :key="link.name" clickable v-ripple
          :to="{ name: link.name }" exact active-class="text-primary bg-indigo-1">
          <q-item-section avatar><q-icon :name="link.icon" /></q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>
      </q-list>
      <div class="absolute-bottom q-pa-md text-caption text-grey-6">
        Mode: {{ mode }}<br />Quasar v{{ $q.version }}
      </div>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'
import { useTaskStore } from '@/stores/task-store'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const taskStore = useTaskStore()

const drawer = ref(false)
const appTitle = import.meta.env.QCLI_APP_TITLE || 'TaskFlow'
const mode = import.meta.env.MODE

const links = [
  { name: 'tasks', label: 'งานของฉัน', icon: 'checklist' },
  { name: 'task-create', label: 'เพิ่มงานใหม่', icon: 'add_task' },
  { name: 'profile', label: 'โปรไฟล์', icon: 'account_circle' }
]

const onLogout = () => {
  $q.dialog({
    title: 'Logout',
    message: 'ต้องการออกจากระบบใช่หรือไม่?',
    cancel: true,
    persistent: true
  }).onOk(() => {
    authStore.logout()
    taskStore.reset()
    $q.notify({ type: 'positive', message: 'ออกจากระบบเรียบร้อย' })
    router.replace({ name: 'login' })
  })
}
</script>
