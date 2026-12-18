import tailwindcss from '@tailwindcss/vite'
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  srcDir: 'src/',
  compatibilityDate: '2026-12-01',
  devServer: { host: '0.0.0.0', port: 3005 },
  devtools: { enabled: false },
  components: false,
  imports: { scan: false },
  css: ['~/assets/main.css'],
  routeRules: {
    '/**': { ssr: false },
    '/': { ssr: true },
    '/overlay/demo': { ssr: true },
  },
  vite: {
    plugins: [tailwindcss()],
    server: { allowedHosts: ['valory.su', 'api.valory.su'] },
    define: {
      'import.meta.env.APP_BACKEND': JSON.stringify(process.env.APP_BACKEND || ''),
      'import.meta.env.APP_DEV': JSON.stringify(process.env.APP_DEV || 'false'),
    },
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
