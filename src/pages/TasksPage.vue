<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="col">
        <div class="page-title">งานของฉัน</div>
        <div class="text-grey-7">สวัสดี {{ authStore.displayName }} มีงานค้างอยู่ {{ remaining }} งาน</div>
      </div>
      <q-btn color="primary" icon="add" label="เพิ่มงาน" unelevated class="gt-xs"
        :to="{ name: 'task-create' }" />
    </div>

    <div class="row q-col-gutter-md q-mb-md">
      <div v-for="card in statCards" :key="card.label" class="col-6 col-sm-3">
        <q-card flat bordered class="stat-card">
          <q-card-section class="row items-center no-wrap">
            <q-icon :name="card.icon" :color="card.color" size="28px" class="q-mr-sm" />
            <div>
              <div class="text-h5 text-weight-bold">{{ card.value }}</div>
              <div class="text-caption text-grey-7">{{ card.label }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
    <q-linear-progress :value="taskStore.progress" color="green" track-color="grey-3"
      rounded size="10px" class="q-mb-lg" />

    <div class="row q-col-gutter-sm items-center q-mb-md">
      <div class="col-12 col-sm-6">
        <q-input v-model="search" dense outlined clearable placeholder="ค้นหางาน..." bg-color="white">
          <template v-slot:prepend><q-icon name="search" /></template>
        </q-input>
      </div>
      <div class="col-12 col-sm-6 text-right">
        <q-btn-toggle v-model="filter" unelevated rounded toggle-color="primary" color="white"
          text-color="grey-8" no-caps :options="filterOptions" />
      </div>
    </div>

    <div v-if="taskStore.loading" class="row justify-center q-my-xl">
      <q-spinner-dots color="primary" size="40px" />
    </div>

    <q-banner v-else-if="taskStore.errorMessage" rounded class="bg-red-1 text-negative">
      {{ taskStore.errorMessage }}
      <template v-slot:action>
        <q-btn flat label="ลองใหม่" @click="loadTasks" />
      </template>
    </q-banner>

    <div v-else-if="filteredTasks.length === 0" class="text-center q-my-xl text-grey-6">
      <q-icon name="inventory_2" size="64px" />
      <div class="q-mt-sm">ยังไม่มีงานในรายการนี้</div>
      <q-btn class="q-mt-md" color="primary" outline icon="add" label="เพิ่มงานแรก"
        :to="{ name: 'task-create' }" />
    </div>

    <div v-else class="q-gutter-y-sm">
      <q-card v-for="task in filteredTasks" :key="task.id" flat bordered
        class="task-card" :class="[`status-${task.status}`, { 'task-done': task.status === 'done' }]">
        <q-item>
          <q-item-section side>
            <q-checkbox :model-value="task.status === 'done'" color="green"
              @update:model-value="onToggle(task)" />
          </q-item-section>

          <q-item-section class="cursor-pointer" @click="goDetail(task)">
            <q-item-label class="task-title text-weight-medium">{{ task.title }}</q-item-label>
            <q-item-label caption lines="1">{{ task.description || 'ไม่มีรายละเอียด' }}</q-item-label>
            <q-item-label class="q-mt-xs">
              <q-chip dense square :color="statusOf(task.status).color" text-color="white"
                :icon="statusOf(task.status).icon">{{ statusOf(task.status).label }}</q-chip>
              <q-chip dense square outline :color="priorityOf(task.priority).color">
                {{ priorityOf(task.priority).label }}
              </q-chip>
              <q-chip dense square :color="isOverdue(task) ? 'red-1' : 'grey-2'"
                :text-color="isOverdue(task) ? 'negative' : 'grey-8'" icon="event">
                {{ formatDate(task.dueDate) }}<span v-if="isOverdue(task)">&nbsp;(เลยกำหนด)</span>
              </q-chip>
            </q-item-label>
          </q-item-section>

          <q-item-section side>
            <div class="row no-wrap">
              <q-btn flat round dense icon="edit" color="primary"
                :to="{ name: 'task-edit', params: { id: task.id } }">
                <q-tooltip>แก้ไข</q-tooltip>
              </q-btn>
              <q-btn flat round dense icon="delete" color="negative" @click="onDelete(task)">
                <q-tooltip>ลบ</q-tooltip>
              </q-btn>
            </div>
          </q-item-section>
        </q-item>
      </q-card>
    </div>

    <q-page-sticky position="bottom-right" :offset="[18, 18]" class="lt-sm">
      <q-btn fab icon="add" color="primary" :to="{ name: 'task-create' }" />
    </q-page-sticky>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'
import { useTaskStore } from '@/stores/task-store'
import { statusOf, priorityOf, formatDate, isOverdue } from '@/utils/task-helpers'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const taskStore = useTaskStore()

const search = ref('')
const filter = ref('all')
const filterOptions = [
  { label: 'ทั้งหมด', value: 'all' },
  { label: 'ต้องทำ', value: 'todo' },
  { label: 'กำลังทำ', value: 'doing' },
  { label: 'เสร็จ', value: 'done' }
]

const statCards = computed(() => [
  { label: 'ทั้งหมด', value: taskStore.stats.total, icon: 'list_alt', color: 'primary' },
  { label: 'ต้องทำ', value: taskStore.stats.todo, icon: 'radio_button_unchecked', color: 'red' },
  { label: 'กำลังทำ', value: taskStore.stats.doing, icon: 'autorenew', color: 'amber-8' },
  { label: 'เสร็จแล้ว', value: taskStore.stats.done, icon: 'check_circle', color: 'green' }
])

const remaining = computed(() => taskStore.stats.total - taskStore.stats.done)

const filteredTasks = computed(() => {
  const keyword = (search.value || '').toLowerCase()
  return taskStore.tasks.filter((t) => {
    const matchStatus = filter.value === 'all' || t.status === filter.value
    const matchKeyword =
      !keyword ||
      t.title?.toLowerCase().includes(keyword) ||
      t.description?.toLowerCase().includes(keyword)
    return matchStatus && matchKeyword
  })
})

const loadTasks = async () => {
  try {
    await taskStore.fetchTasks()
  } catch (error) {
    console.error(error)
  }
}

onMounted(loadTasks)

const goDetail = (task) => router.push({ name: 'task-detail', params: { id: task.id } })

const onToggle = async (task) => {
  try {
    const updated = await taskStore.toggleDone(task)
    $q.notify({
      type: 'positive',
      message: updated.status === 'done' ? 'ทำเครื่องหมายว่าเสร็จแล้ว' : 'ย้ายกลับไปเป็นงานที่ต้องทำ'
    })
  } catch {
    $q.notify({ type: 'negative', message: 'อัปเดตสถานะไม่สำเร็จ' })
  }
}

const onDelete = (task) => {
  $q.dialog({
    title: 'ลบงาน',
    message: `ต้องการลบ "${task.title}" ใช่หรือไม่?`,
    cancel: true,
    persistent: true,
    ok: { label: 'ลบ', color: 'negative', unelevated: true }
  }).onOk(async () => {
    try {
      await taskStore.removeTask(task.id)
      $q.notify({ type: 'positive', message: 'ลบงานเรียบร้อย' })
    } catch {
      $q.notify({ type: 'negative', message: 'ลบงานไม่สำเร็จ' })
    }
  })
}
</script>
