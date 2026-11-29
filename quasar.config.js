import { defineConfig } from '#q-app/wrappers'
import { fileURLToPath } from 'node:url'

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
