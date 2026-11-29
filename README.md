# TaskFlow – Mini Task Manager (Lab 8)

Mini Front-end Project ของรายวิชา 968-362 Front-end Development พัฒนาด้วย **Quasar Framework (Vue 3)**
ใช้ **Vue Router + Route Guards**, **Pinia** (พร้อม persisted state), **Axios + Interceptor**
และ **MockAPI.io** เป็น REST API บนอินเทอร์เน็ต แล้ว Deploy ขึ้น **Vercel**

## ตรวจตามเงื่อนไข Lab 8

| เงื่อนไข | ทำไว้ที่ |
|---|---|
| Vue Router, Route Guards | `src/router/index.js` (Global Guard: `requiresAuth`, `guestOnly`), `src/router/routes.js` (Per-route Guard `beforeEnter` ตรวจว่าเป็นเจ้าของงาน) |
| Pinia | `src/stores/auth-store.js`, `src/stores/task-store.js` (state / getters / actions + persist) |
| อย่างน้อย 3 หน้า เพิ่ม ลบ แก้ไขได้ | Login, Register, งานของฉัน, เพิ่ม/แก้ไขงาน, รายละเอียดงาน, โปรไฟล์ |
| REST API / Mock API บนอินเทอร์เน็ต | MockAPI.io resource `users` และ `tasks` (GET / POST / PUT / DELETE) |
| Authentication | สมัครสมาชิก (มีคำอธิบายวิธีสมัคร + ตรวจ username ซ้ำ), Login, Logout, เก็บ token ใน Pinia, แนบ `Authorization: Bearer` ด้วย Interceptor, ตรวจ token ตอนเปิดแอป (`src/boot/auth.js`) |
| Deploy ขึ้น Cloud | Vercel + `vercel.json` (rewrites สำหรับ history mode) + Environment Variables |

## โครงสร้างหน้า (Routes)

| Path | หน้า | Guard |
|---|---|---|
| `/` | ส่งไปหน้า Login เสมอ | - |
| `/login` | เข้าสู่ระบบ | guestOnly |
| `/register` | สมัครสมาชิก พร้อมกล่องอธิบายวิธีสมัคร | guestOnly |
| `/tasks` | รายการงาน สถิติ ค้นหา กรองสถานะ ติ๊กเสร็จ และลบ | requiresAuth |
| `/tasks/new` | เพิ่มงาน | requiresAuth |
| `/tasks/:id` | รายละเอียดงาน | requiresAuth + เจ้าของงานเท่านั้น |
| `/tasks/:id/edit` | แก้ไขงาน | requiresAuth + เจ้าของงานเท่านั้น |
| `/profile` | โปรไฟล์และความคืบหน้า | requiresAuth |

## การเข้าใช้งาน สีสถานะ และการสมัครสมาชิก

- เปิดเว็บแล้วจะเริ่มที่หน้า **Login** เสมอ เพราะ session เก็บใน `sessionStorage`
  Refresh แล้วยังอยู่ในระบบ แต่ถ้าปิดแท็บแล้วเปิดใหม่ต้อง Login ใหม่
- สีสถานะงาน: 🔴 **แดง = ต้องทำ**, 🟡 **เหลือง = กำลังทำ**, 🟢 **เขียว = เสร็จแล้ว**
  ใช้กับป้ายสถานะ แถบสีด้านซ้ายของการ์ดงาน การ์ดสถิติ และตัวเลือกสถานะในฟอร์ม
- หน้าสมัครสมาชิกมีกล่อง **"วิธีสมัครสมาชิก"** บอกขั้นตอน 4 ข้อ และมีคำแนะนำใต้แต่ละช่อง
  ถ้า Username ซ้ำกับคนอื่น ระบบจะแจ้งว่า "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว"

---

## ขั้นตอนที่ 1: สร้าง Mock API บน MockAPI.io

1. เข้า https://mockapi.io แล้ว Login (ใช้ GitHub หรือ Google ได้) แล้วกด **New Project** ตั้งชื่อ เช่น `taskflow`
   (ช่อง API prefix ใส่ `/api/v1` หรือเว้นว่างก็ได้)
2. สร้าง Resource ชื่อ **`users`** แล้วกำหนด Schema ดังนี้ (ลบ field ตัวอย่างที่ระบบใส่มาให้ออก)

   | Field | Type |
   |---|---|
   | id | Object ID |
   | createdAt | Faker.js → date.recent (หรือ Date) |
   | name | String |
   | username | String |
   | password | String |
   | avatar | String |

3. สร้าง Resource ชื่อ **`tasks`**

   | Field | Type |
   |---|---|
   | id | Object ID |
   | createdAt | Faker.js → date.recent (หรือ Date) |
   | title | String |
   | description | String |
   | status | String (ใช้ค่า `todo` / `doing` / `done`) |
   | priority | String (ใช้ค่า `low` / `medium` / `high`) |
   | dueDate | String (รูปแบบ `YYYY-MM-DD`) |
   | userId | String |

4. ให้ทั้ง 2 resource เปิด endpoint ครบทั้ง GET, POST, PUT, DELETE
5. **ลบข้อมูลสุ่ม (Faker)** ที่ MockAPI สร้างไว้ หรือตั้งจำนวนแถวเป็น 0 เพราะเราจะสร้างข้อมูลเองผ่านหน้า Register และหน้าเพิ่มงาน
6. คัดลอก Endpoint ของโปรเจค เช่น `https://6ae311ce933120ae20f83aa4.mockapi.io/api/v1`
7. (แนะนำ) ทดสอบด้วย Postman: `GET {endpoint}/users` และ `GET {endpoint}/tasks`

> หมายเหตุ: MockAPI ไม่มีระบบ Login จริง แอปจึงจำลองการตรวจ username/password จาก resource `users`
> แล้วสร้าง mock token เก็บไว้ใน Pinia ส่วนรหัสผ่านเก็บแบบ plain text ซึ่งใช้เพื่อการเรียนรู้เท่านั้น

## ขั้นตอนที่ 2: รันบนเครื่อง (Development)

```bash
npm install
# ถ้ายังไม่มี Quasar CLI: npm install -g @quasar/cli
```

แก้ไฟล์ `.env` ที่ root ของโปรเจค (ถ้ายังไม่มี ให้คัดลอกจาก `.env.example`)

```
QCLI_API_URL=https://<ของคุณ>.mockapi.io/api/v1
QCLI_APP_TITLE=TaskFlow
```

```bash
quasar dev          # หรือ npm run dev
```

ลองสมัครสมาชิก → Login → เพิ่ม / แก้ไข / ลบ / ติ๊กงานว่าเสร็จ → Logout

> ถ้า `npm install` ใช้ไม่ได้เพราะ version ไม่ตรงกับเครื่อง ให้สร้างโปรเจคใหม่ด้วย `npm init quasar`
> (เลือก JavaScript, Quasar App CLI with Vite, Composition API `<script setup>`, Pinia, Axios)
> ติดตั้ง `npm install pinia-plugin-persistedstate` แล้วคัดลอกโฟลเดอร์ `src/` รวมทั้งไฟล์ `vercel.json`, `.env`
> และส่วน `boot`, `build.vueRouterMode`, `build.alias`, `framework.plugins` ใน `quasar.config.js` ไปทับ

## ขั้นตอนที่ 3: ทดสอบ Build (Production)

```bash
quasar build
quasar serve dist/spa
```

## ขั้นตอนที่ 4: Push ขึ้น GitHub

สร้าง Repository ใหม่ (ไม่ต้องติ๊ก README, .gitignore หรือ license) แล้วรันคำสั่งที่ **root ของโปรเจค**

```bash
git init
git add .
git commit -m "Lab8: TaskFlow mini project"
git branch -M main
git remote add origin https://github.com/<USERNAME>/taskflow-app.git
git push -u origin main
```

ไฟล์ `.gitignore` กันไว้แล้ว ไม่ให้ `node_modules/`, `dist/` และ `.env` ขึ้นไปบน GitHub

## ขั้นตอนที่ 5: Deploy บน Vercel

1. Vercel → **Add New → Project** → Import repository `taskflow-app`
2. Application Preset: **Other**
3. Build and Output Settings
   - Build Command: `npm run build`
   - Output Directory: `dist/spa`
   - Install Command: `npm install`
4. Environment Variables (สำคัญมาก เพราะ `.env` ไม่ได้ขึ้นไปบน GitHub)
   - `QCLI_API_URL` = Endpoint ของ MockAPI
   - `QCLI_APP_TITLE` = `TaskFlow`
5. กด **Deploy** แล้วเปิด URL ที่ได้ ลองกด Refresh ที่หน้า `/tasks` ต้องไม่ขึ้น 404 (เพราะมี `vercel.json` แล้ว)

แก้โค้ดภายหลัง: `git add .` → `git commit -m "..."` → `git push` จากนั้น Vercel จะ Deploy ใหม่ให้อัตโนมัติ

---

## สิ่งที่ต้องส่ง

- [ ] URL ของ GitHub Repository
- [ ] URL ของโปรเจคบน Vercel
- [ ] Screenshot (แนะนำ: หน้า Login, Register, รายการงาน, ฟอร์มเพิ่มงาน, ฟอร์มแก้ไข, Dialog ยืนยันการลบ, Notify ตอนพิมพ์ `/tasks` โดยยังไม่ Login, หน้า Vercel ที่ Deploy สำเร็จ)
- [ ] วิดีโอ 2–3 นาที

### ลำดับเดโมในวิดีโอ (ประมาณ 2:30 นาที)

1. (0:00) เปิด URL ของ Vercel แนะนำชื่อแอป
2. (0:10) ชี้ให้เห็นว่าเข้าเว็บแล้วเริ่มที่หน้า Login, ลองพิมพ์ `/tasks` ตรงๆ จะเห็น Route Guard แจ้งเตือน
3. (0:25) กด "สมัครสมาชิก" ชี้กล่องวิธีสมัคร แล้วกรอกตามขั้นตอน → Login
4. (0:50) เพิ่มงาน 2–3 งานที่สถานะและความสำคัญต่างกัน
5. (1:20) แก้ไขงาน 1 งาน, ติ๊กให้เสร็จ, ดูสีสถานะ (แดง/เหลือง/เขียว) ตัวเลขสถิติ และ progress bar ที่เปลี่ยน (Pinia getters)
6. (1:45) ค้นหาและกรองสถานะ, เปิดหน้ารายละเอียด, ลบงานผ่าน Dialog
7. (2:05) Refresh หน้าเว็บแล้วยังอยู่ในระบบ (persisted state ใน sessionStorage), เปิด MockAPI ให้เห็นข้อมูลที่บันทึกจริง
8. (2:20) Logout แล้วลองกลับเข้า `/tasks` อีกครั้ง จะถูกส่งไปหน้า Login
