const fontCssCache = new Map<string, Promise<string>>()

const SKIPPED_STYLE_PROPS = new Set([
  'transition',
  'transition-property',
  'transition-duration',
  'transition-delay',
  'transition-timing-function',
  'animation',
  'animation-name',
  'animation-duration',
  'animation-delay',
  'animation-timing-function',
  'animation-iteration-count',
  'animation-direction',
  'animation-fill-mode',
  'animation-play-state',
])

const TEXT_TAGS = new Set(['SPAN', 'B', 'STRONG', 'EM', 'I', 'SMALL', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LABEL'])

async function fetchAsDataUrl(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { mode: 'cors', credentials: 'omit' })
    if (!response.ok) return null
    const blob = await response.blob()
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null)
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

async function inlineImage(img: HTMLImageElement): Promise<string | null> {
  const src = img.currentSrc || img.src
  if (!src || src.startsWith('data:')) return src || null
  return fetchAsDataUrl(src)
}

async function embedExternalFontCss(href: string): Promise<string> {
  if (fontCssCache.has(href)) return fontCssCache.get(href)!

  const task = (async () => {
    try {
      const res = await fetch(href, { mode: 'cors', credentials: 'omit' })
      if (!res.ok) return ''
      const css = await res.text()
      const urls = Array.from(new Set(Array.from(css.matchAll(/url\((['"]?)(https?:\/\/[^'")]+)\1\)/g), (m) => m[2]!)))
      let inlined = css
      await Promise.all(
        urls.map(async (url) => {
          const dataUrl = await fetchAsDataUrl(url)
          if (dataUrl) {
            inlined = inlined.split(url).join(dataUrl)
          }
        }),
      )
      return inlined
    } catch {
      return ''
    }
  })()

  fontCssCache.set(href, task)
  return task
}

async function collectEmbeddedFonts(): Promise<string> {
  const links = Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href*="fonts.googleapis.com"]'),
  )
  const chunks = await Promise.all(links.map((link) => embedExternalFontCss(link.href)))
  return chunks.filter(Boolean).join('\n')
}

function isSingleLineText(el: HTMLElement): boolean {
  if (!TEXT_TAGS.has(el.tagName)) return false
  if (el.children.length > 0) return false
  const text = el.textContent?.trim()
  if (!text) return false
  const range = document.createRange()
  range.selectNodeContents(el)
  return range.getClientRects().length === 1
}

function copyComputedStyles(source: Element, target: Element): void {
  if (!(source instanceof HTMLElement || source instanceof SVGElement)) return
  if (!(target instanceof HTMLElement || target instanceof SVGElement)) return

  const computed = window.getComputedStyle(source)
  const skipSizeFreeze =
    source instanceof HTMLElement &&
    TEXT_TAGS.has(source.tagName) &&
    source.getAttribute('data-overlay-measure') === null

  const cssText: string[] = []
  for (let i = 0; i < computed.length; i++) {
    const prop = computed[i]
    if (!prop || SKIPPED_STYLE_PROPS.has(prop)) continue
    if (skipSizeFreeze && (prop === 'width' || prop === 'height' || prop === 'inline-size' || prop === 'block-size')) {
      continue
    }
    cssText.push(`${prop}:${computed.getPropertyValue(prop)};`)
  }

  if (source instanceof HTMLElement && isSingleLineText(source)) {
    cssText.push('white-space:nowrap;')
  }

  target.setAttribute('style', cssText.join(''))

  const sourceChildren = Array.from(source.children)
  const targetChildren = Array.from(target.children)
  for (let i = 0; i < sourceChildren.length && i < targetChildren.length; i++) {
    copyComputedStyles(sourceChildren[i]!, targetChildren[i]!)
  }
}

/**
 * Exports a DOM element (e.g. `[data-overlay-measure]`) as a crisp 2x PNG download
 * using native SVG foreignObject -> Canvas with embedded fonts and unclipped shadows.
 */
export async function exportElementToPng(
  element: HTMLElement,
  filename = 'valory-overlay.png',
  scale = 2,
): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready
  }

  const rect = element.getBoundingClientRect()
  const width = Math.max(1, Math.round(element.offsetWidth || rect.width))
  const height = Math.max(1, Math.round(element.offsetHeight || rect.height))
  const padding = 48
  const svgW = width + padding * 2
  const svgH = height + padding * 2

  const clone = element.cloneNode(true) as HTMLElement
  copyComputedStyles(element, clone)

  // Ensure the root measure wrapper stays crisp without shifting or clipping shadows.
  clone.style.margin = '0'
  clone.style.transform = 'none'
  clone.style.position = 'relative'
  clone.style.left = '0'
  clone.style.top = '0'
  clone.style.width = `${width}px`
  clone.style.height = `${height}px`

  const sourceImages = Array.from(element.querySelectorAll('img'))
  const clonedImages = Array.from(clone.querySelectorAll('img'))

  const [embeddedFonts] = await Promise.all([
    collectEmbeddedFonts(),
    Promise.all(
      sourceImages.map(async (img, idx) => {
        const target = clonedImages[idx]
        if (!target) return
        const dataUrl = await inlineImage(img)
        if (dataUrl) {
          target.src = dataUrl
          target.removeAttribute('srcset')
        } else {
          target.removeAttribute('src')
        }
      }),
    ),
  ])

  const serializer = new XMLSerializer()
  const xhtml = serializer.serializeToString(clone)

  // Place padding INSIDE the full-size foreignObject so drop shadows never clip.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">
    <defs>
      <style type="text/css"><![CDATA[
        ${embeddedFonts}
        * { box-sizing: border-box; }
      ]]></style>
    </defs>
    <foreignObject x="0" y="0" width="${svgW}" height="${svgH}">
      <div xmlns="http://www.w3.org/1999/xhtml" style="width:${svgW}px;height:${svgH}px;padding:${padding}px;background:transparent;display:flex;align-items:center;justify-content:center;">${xhtml}</div>
    </foreignObject>
  </svg>`

  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const svgUrl = URL.createObjectURL(svgBlob)

  try {
    const image = new Image()
    image.decoding = 'async'
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('Failed to render overlay SVG'))
      image.src = svgUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = svgW * scale
    canvas.height = svgH * scale
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.scale(scale, scale)
    ctx.drawImage(image, 0, 0)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    )
    if (!blob) throw new Error('Failed to encode PNG')

    const downloadUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}
