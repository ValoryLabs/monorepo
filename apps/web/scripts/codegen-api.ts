import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { generateApi } from 'swagger-typescript-api'

const output = fileURLToPath(new URL('../shared/api/', import.meta.url))
const backend = process.env.NUXT_PUBLIC_BACKEND_URL || process.env.APP_BACKEND || 'http://localhost:8000'

async function generate(fileName: string, origin: string) {
  const url = `${origin.replace(/\/+$/, '')}/openapi.json`
  const attempts = 10
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await generateApi({
        fileName,
        url,
        output,
        generateClient: true,
        httpClientType: 'fetch',
        singleHttpClient: true,
        extractEnums: true,
        defaultResponseAsSuccess: true,
        patch: true,
        generateResponses: true,
      })
      return
    } catch (error) {
      if (attempt === attempts) throw error
      console.warn(`${fileName}: attempt ${attempt}/${attempts} failed, retrying`, error)
      await delay(1000)
    }
  }
}

await generate('backend-openapi.ts', backend)
await generate('henrikdev-openapi.ts', 'https://beta.api.henrikdev.xyz')
