import tailwindcss from '@tailwindcss/vite'
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devServer: { host: '0.0.0.0', port: 3005 },
  devtools: { enabled: false },
  components: [{ path: '~/components', extensions: ['vue'] }],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      backendUrl: process.env.APP_BACKEND || '',
    },
  },
  routeRules: {
    '/**': { ssr: false },
    '/': { ssr: true },
    '/overlay/demo': { ssr: true },
  },
  vite: {
    plugins: [tailwindcss()],
    server: { allowedHosts: ['valory.su', 'api.valory.su'] },
  },
  app: {
    head: {
      link: [{ rel: 'icon', href: '/favicon.ico' }],
      script:
        process.env.APP_DEV === 'true'
          ? []
          : [
              {
                src: 'https://tracking.valory.su/api/script.js',
                defer: true,
                'data-site-id': '286193869f46',
              },
            ],
    },
  },
})
