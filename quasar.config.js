import { defineConfig } from '#q-app/wrappers'
import { fileURLToPath } from 'node:url'
import { existsSync, readFileSync } from 'node:fs'

const readDotEnv = () => {
  const file = fileURLToPath(new URL('./.env', import.meta.url))
  if (!existsSync(file)) return {}
  return Object.fromEntries(
    readFileSync(file, 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => [line.slice(0, line.indexOf('=')).trim(), line.slice(line.indexOf('=') + 1).trim()])
  )
}

const dotEnv = readDotEnv()

export default defineConfig(() => {
  return {
    boot: ['pinia', 'axios', 'auth'],

    css: ['app.scss'],

    extras: ['roboto-font', 'material-icons'],

    build: {
      target: {
        browser: ['es2022', 'firefox115', 'chrome115', 'safari14'],
        node: 'node20'
      },
      vueRouterMode: 'history',
      env: {
        QCLI_API_URL: process.env.QCLI_API_URL || dotEnv.QCLI_API_URL || '',
        QCLI_APP_TITLE: process.env.QCLI_APP_TITLE || dotEnv.QCLI_APP_TITLE || 'TaskFlow'
      },
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },

    devServer: {
      open: true
    },

    framework: {
      config: {
        notify: { position: 'top', timeout: 2000 }
      },
      lang: 'th',
      plugins: ['Notify', 'Dialog', 'Loading']
    },

    animations: []
  }
})
