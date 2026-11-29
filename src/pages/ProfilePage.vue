<template>
  <q-page padding>
    <div class="page-title q-mb-md">โปรไฟล์ของฉัน</div>

    <q-card flat bordered style="max-width: 520px; border-radius: 12px;">
      <q-card-section class="row items-center q-gutter-md">
        <q-avatar size="80px" class="bg-indigo-1">
          <img v-if="authStore.user?.avatar" :src="authStore.user.avatar" alt="avatar" />
          <q-icon v-else name="person" color="primary" size="48px" />
        </q-avatar>
        <div>
          <div class="text-h6 text-weight-bold">{{ authStore.user?.name }}</div>
          <div class="text-grey-7">@{{ authStore.user?.username }}</div>
          <div class="text-caption text-grey-6">สมาชิกตั้งแต่ {{ formatDate(authStore.user?.createdAt) }}</div>
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="text-subtitle2 text-grey-7 q-mb-sm">ความคืบหน้างาน</div>
        <q-linear-progress :value="taskStore.progress" color="green" track-color="grey-3"
          rounded size="12px" />
        <div class="row q-mt-md text-center">
          <div class="col"><div class="text-h6 text-red">{{ taskStore.stats.todo }}</div><div class="text-caption">ต้องทำ</div></div>
          <div class="col"><div class="text-h6 text-amber-8">{{ taskStore.stats.doing }}</div><div class="text-caption">กำลังทำ</div></div>
          <div class="col"><div class="text-h6 text-green">{{ taskStore.stats.done }}</div><div class="text-caption">เสร็จแล้ว</div></div>
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section class="text-caption text-grey-7">
        <div>API: {{ apiUrl }}</div>
        <div>Mode: {{ mode }}</div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth-store'
import { useTaskStore } from '@/stores/task-store'
import { formatDate } from '@/utils/task-helpers'

const authStore = useAuthStore()
const taskStore = useTaskStore()
const apiUrl = import.meta.env.QCLI_API_URL
const mode = import.meta.env.MODE

onMounted(async () => {
  try {
    await authStore.checkAuth()
    if (taskStore.tasks.length === 0) await taskStore.fetchTasks()
  } catch (error) {
    console.error(error)
  }
})
</script>
