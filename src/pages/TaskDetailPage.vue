<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <q-btn flat round icon="arrow_back" :to="{ name: 'tasks' }" />
      <div class="page-title q-ml-sm">รายละเอียดงาน</div>
    </div>

    <div v-if="loading" class="row justify-center q-my-xl">
      <q-spinner-dots color="primary" size="40px" />
    </div>

    <q-card v-else-if="task" flat bordered :class="`status-${task.status}`"
      style="max-width: 680px; border-radius: 12px;">
      <q-card-section>
        <div class="text-h6 text-weight-bold">{{ task.title }}</div>
        <div class="q-mt-sm">
          <q-chip dense square :color="statusOf(task.status).color" text-color="white"
            :icon="statusOf(task.status).icon">{{ statusOf(task.status).label }}</q-chip>
          <q-chip dense square outline :color="priorityOf(task.priority).color">
            ความสำคัญ: {{ priorityOf(task.priority).label }}
          </q-chip>
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="text-subtitle2 text-grey-7">รายละเอียด</div>
        <div class="q-mt-xs" style="white-space: pre-line;">{{ task.description || '-' }}</div>
      </q-card-section>
      <q-card-section class="row q-col-gutter-md">
        <div class="col-6">
          <div class="text-subtitle2 text-grey-7">กำหนดส่ง</div>
          <div :class="isOverdue(task) ? 'text-negative text-weight-bold' : ''">
            {{ formatDate(task.dueDate) }}<span v-if="isOverdue(task)"> (เลยกำหนด)</span>
          </div>
        </div>
        <div class="col-6">
          <div class="text-subtitle2 text-grey-7">สร้างเมื่อ</div>
          <div>{{ formatDate(task.createdAt) }}</div>
        </div>
      </q-card-section>
      <q-separator />
      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat color="green" :icon="task.status === 'done' ? 'undo' : 'check'"
          :label="task.status === 'done' ? 'ยกเลิกเสร็จ' : 'ทำเครื่องหมายว่าเสร็จ'" @click="onToggle" />
        <q-btn flat color="negative" icon="delete" label="ลบ" @click="onDelete" />
        <q-btn unelevated color="primary" icon="edit" label="แก้ไข"
          :to="{ name: 'task-edit', params: { id: task.id } }" />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useTaskStore } from '@/stores/task-store'
import { statusOf, priorityOf, formatDate, isOverdue } from '@/utils/task-helpers'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const taskStore = useTaskStore()

const task = ref(null)
const loading = ref(true)

onMounted(async () => {
  try {
    task.value = await taskStore.fetchTask(route.params.id)
  } catch {
    $q.notify({ type: 'negative', message: 'ไม่พบงานที่ต้องการ' })
    router.replace({ name: 'tasks' })
  } finally {
    loading.value = false
  }
})

const onToggle = async () => {
  try {
    task.value = await taskStore.toggleDone(task.value)
    $q.notify({ type: 'positive', message: 'อัปเดตสถานะเรียบร้อย' })
  } catch {
    $q.notify({ type: 'negative', message: 'อัปเดตสถานะไม่สำเร็จ' })
  }
}

const onDelete = () => {
  $q.dialog({
    title: 'ลบงาน',
    message: `ต้องการลบ "${task.value.title}" ใช่หรือไม่?`,
    cancel: true,
    persistent: true,
    ok: { label: 'ลบ', color: 'negative', unelevated: true }
  }).onOk(async () => {
    try {
      await taskStore.removeTask(task.value.id)
      $q.notify({ type: 'positive', message: 'ลบงานเรียบร้อย' })
      router.replace({ name: 'tasks' })
    } catch {
      $q.notify({ type: 'negative', message: 'ลบงานไม่สำเร็จ' })
    }
  })
}
</script>
