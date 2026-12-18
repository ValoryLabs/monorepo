import { defineNuxtPlugin, useCookie, useRequestHeader, useState } from '#imports'
import { resolveLocale } from '@/i18n'
import de from '@/i18n/locales/de.json'
import en from '@/i18n/locales/en.json'
import es from '@/i18n/locales/es.json'
import ru from '@/i18n/locales/ru.json'
import { watch } from 'vue'
import { createI18n } from 'vue-i18n'

export default defineNuxtPlugin((app) => {
  const language = useCookie('lang', { sameSite: 'lax', maxAge: 31536000 })
  const initial = useState('initial-locale', () => {
    const browser = import.meta.server ? useRequestHeader('accept-language') : navigator.language
    return resolveLocale(language.value) ?? resolveLocale(browser) ?? 'en'
  })
  const i18n = createI18n({
    legacy: false,
    locale: initial.value,
    fallbackLocale: 'en',
    messages: { en, ru, es, de },
  })
  app.vueApp.use(i18n)

  if (import.meta.client) {
    app.hook('app:mounted', () => {
      // Preserve the original SPA preference without changing server-rendered text during hydration.
      const saved = resolveLocale(localStorage.getItem('lang'))
      if (!language.value && saved) i18n.global.locale.value = saved
      watch(
        i18n.global.locale,
        (locale) => {
          language.value = locale
          localStorage.setItem('lang', locale)
        },
        { immediate: true },
      )
    })
  }
})
