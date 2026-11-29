<template>
  <div class="fullscreen bg-primary text-white text-center q-pa-md flex flex-center">
    <div>
      <div style="font-size: 30vh">404</div>
      <div class="text-h4" style="opacity: 0.6">ไม่พบหน้าที่ต้องการ</div>
      <q-btn class="q-mt-xl" color="white" text-color="primary" unelevated
        :to="{ name: 'login' }" label="กลับหน้าแรก" no-caps />
    </div>
  </div>
</template>
