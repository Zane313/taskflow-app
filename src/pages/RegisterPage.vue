<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card class="q-pa-lg shadow-5" style="width: 100%; max-width: 440px; border-radius: 12px;">
      <q-card-section class="text-center q-pb-none">
        <q-avatar size="64px" color="secondary" text-color="white" icon="person_add" class="q-mb-md" />
        <div class="text-h5 text-weight-bold text-grey-9">สมัครสมาชิก</div>
        <div class="text-caption text-grey-6 q-mt-xs">สร้างบัญชีเพื่อเริ่มใช้งาน</div>
      </q-card-section>

      <q-banner rounded class="bg-teal-1 text-grey-9 q-mt-md">
        <div class="text-weight-bold q-mb-xs">
          <q-icon name="help_outline" color="secondary" class="q-mr-xs" />วิธีสมัครสมาชิก
        </div>
        <ol class="q-pl-md q-my-none text-body2" style="line-height: 1.8;">
          <li>กรอก <b>ชื่อ-นามสกุล</b> (ชื่อที่จะแสดงในระบบ)</li>
          <li>ตั้ง <b>Username</b> เป็นภาษาอังกฤษ ตัวเลข หรือ _ ยาว 4–20 ตัว และต้องไม่ซ้ำกับคนอื่น</li>
          <li>ตั้ง <b>Password</b> อย่างน้อย 6 ตัว แล้วพิมพ์ <b>ยืนยัน Password</b> ให้ตรงกัน</li>
          <li>กดปุ่ม <b>สมัครสมาชิก</b> แล้วระบบจะพาไปหน้า Login เพื่อเข้าใช้งานด้วยบัญชีใหม่</li>
        </ol>
      </q-banner>

      <q-form @submit="onRegister" class="q-pt-md q-gutter-md">
        <q-input v-model.trim="form.name" label="ชื่อ-นามสกุล" outlined dense lazy-rules
          hint="เช่น สมชาย ใจดี"
          :rules="[val => !!val || 'กรุณากรอกชื่อ']">
          <template v-slot:prepend><q-icon name="badge" color="secondary" /></template>
        </q-input>

        <q-input v-model.trim="form.username" label="Username" outlined dense lazy-rules
          hint="ภาษาอังกฤษ ตัวเลข หรือ _ ยาว 4–20 ตัว เช่น somchai_01"
          :rules="[
            val => !!val || 'กรุณากรอกชื่อผู้ใช้',
            val => /^[a-zA-Z0-9_]{4,20}$/.test(val) || 'ใช้ได้เฉพาะ a-z, 0-9, _ ยาว 4–20 ตัว'
          ]">
          <template v-slot:prepend><q-icon name="person" color="secondary" /></template>
        </q-input>

        <q-input v-model="form.password" :type="showPassword ? 'text' : 'password'" label="Password"
          outlined dense lazy-rules
          hint="อย่างน้อย 6 ตัวอักษร"
          :rules="[val => (val && val.length >= 6) || 'รหัสผ่านอย่างน้อย 6 ตัวอักษร']">
          <template v-slot:prepend><q-icon name="lock" color="secondary" /></template>
          <template v-slot:append>
            <q-icon :name="showPassword ? 'visibility_off' : 'visibility'" class="cursor-pointer"
              @click="showPassword = !showPassword" />
          </template>
        </q-input>

        <q-input v-model="confirmPassword" :type="showConfirm ? 'text' : 'password'" label="ยืนยัน Password"
          outlined dense
          hint="พิมพ์รหัสผ่านเดิมอีกครั้ง"
          lazy-rules :rules="[val => val === form.password || 'รหัสผ่านไม่ตรงกัน']">
          <template v-slot:prepend><q-icon name="lock_reset" color="secondary" /></template>
          <template v-slot:append>
            <q-icon :name="showConfirm ? 'visibility_off' : 'visibility'" class="cursor-pointer"
              @click="showConfirm = !showConfirm" />
          </template>
        </q-input>

        <q-banner v-if="authStore.errorMessage" dense rounded class="bg-red-1 text-negative">
          <template v-slot:avatar><q-icon name="error" /></template>
          {{ authStore.errorMessage }}
        </q-banner>

        <q-btn type="submit" color="secondary" label="สมัครสมาชิก" class="full-width text-weight-bold"
          size="lg" unelevated :loading="authStore.loading" />
      </q-form>

      <div class="text-center q-mt-lg text-grey-7">
        มีบัญชีแล้ว?
        <router-link :to="{ name: 'login' }" class="text-primary text-weight-medium">
          เข้าสู่ระบบ
        </router-link>
      </div>
    </q-card>
  </q-page>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const form = reactive({ name: '', username: '', password: '' })
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirm = ref(false)

onMounted(() => authStore.clearError())

const onRegister = async () => {
  try {
    const user = await authStore.register({ ...form })
    $q.notify({ type: 'positive', message: 'สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ' })
    router.push({ name: 'login', query: { username: user.username } })
  } catch (error) {
    console.error(error)
  }
}
</script>
