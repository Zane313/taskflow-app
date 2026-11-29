<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <q-btn flat round icon="arrow_back" @click="router.back()" />
      <div class="page-title q-ml-sm">{{ isEdit ? 'แก้ไขงาน' : 'เพิ่มงานใหม่' }}</div>
    </div>

    <div v-if="loadingTask" class="row justify-center q-my-xl">
      <q-spinner-dots color="primary" size="40px" />
    </div>

    <q-card v-else flat bordered style="max-width: 680px; border-radius: 12px;">
      <q-form @submit="onSubmit" class="q-pa-lg q-gutter-md">
        <q-input v-model.trim="form.title" label="ชื่องาน *" outlined lazy-rules maxlength="80" counter
          :rules="[val => !!val || 'กรุณากรอกชื่องาน']" />

        <q-input v-model="form.description" label="รายละเอียด" outlined type="textarea" autogrow />

        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <q-select v-model="form.status" :options="STATUS_OPTIONS" label="สถานะ" outlined
              emit-value map-options>
              <template v-slot:prepend>
                <q-icon name="circle" size="14px" :color="statusOf(form.status).color" />
              </template>
              <template v-slot:option="scope">
                <q-item v-bind="scope.itemProps">
                  <q-item-section avatar>
                    <q-icon name="circle" size="14px" :color="scope.opt.color" />
                  </q-item-section>
                  <q-item-section>{{ scope.opt.label }}</q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>
          <div class="col-12 col-sm-6">
            <q-select v-model="form.priority" :options="PRIORITY_OPTIONS" label="ความสำคัญ" outlined
              emit-value map-options />
          </div>
        </div>

        <q-input v-model="form.dueDate" label="กำหนดส่ง" outlined mask="####-##-##"
          hint="รูปแบบ YYYY-MM-DD" lazy-rules
          :rules="[val => !val || /^\d{4}-\d{2}-\d{2}$/.test(val) || 'รูปแบบวันที่ไม่ถูกต้อง']">
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                <q-date v-model="form.dueDate" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="ตกลง" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <div class="row justify-end q-gutter-sm q-pt-md">
          <q-btn flat label="ยกเลิก" color="grey-8" @click="router.back()" />
          <q-btn type="submit" unelevated color="primary" :icon="isEdit ? 'save' : 'add'"
            :label="isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มงาน'" :loading="saving" />
        </div>
      </q-form>
    </q-card>
  </q-page>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useTaskStore, STATUS_OPTIONS, PRIORITY_OPTIONS } from '@/stores/task-store'
import { statusOf } from '@/utils/task-helpers'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const taskStore = useTaskStore()

const isEdit = computed(() => !!route.params.id)
const loadingTask = ref(false)
const saving = ref(false)
const originalTask = ref(null)

const form = reactive({
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: ''
})

onMounted(async () => {
  if (!isEdit.value) return
  loadingTask.value = true
  try {
    const task = await taskStore.fetchTask(route.params.id)
    originalTask.value = task
    form.title = task.title ?? ''
    form.description = task.description ?? ''
    form.status = task.status ?? 'todo'
    form.priority = task.priority ?? 'medium'
    form.dueDate = task.dueDate ? String(task.dueDate).slice(0, 10) : ''
  } catch {
    $q.notify({ type: 'negative', message: 'โหลดข้อมูลงานไม่สำเร็จ' })
    router.replace({ name: 'tasks' })
  } finally {
    loadingTask.value = false
  }
})

const onSubmit = async () => {
  saving.value = true
  try {
    if (isEdit.value) {
      await taskStore.editTask(route.params.id, { ...originalTask.value, ...form })
      $q.notify({ type: 'positive', message: 'บันทึกการแก้ไขเรียบร้อย' })
    } else {
      await taskStore.addTask({ ...form })
      $q.notify({ type: 'positive', message: 'เพิ่มงานเรียบร้อย' })
    }
    router.push({ name: 'tasks' })
  } catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'บันทึกไม่สำเร็จ กรุณาลองใหม่' })
  } finally {
    saving.value = false
  }
}
</script>
