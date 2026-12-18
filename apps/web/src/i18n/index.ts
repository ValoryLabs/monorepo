export const AVAILABLE_LOCALES = [
  { code: 'en', name: 'English' },
  { code: 'ru', name: 'Русский' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
] as const

export function resolveLocale(value?: string | null) {
  const code = value?.toLowerCase().split(/[-,;]/)[0]
  return AVAILABLE_LOCALES.find((language) => language.code === code)?.code
}
