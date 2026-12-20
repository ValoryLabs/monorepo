interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

function parseHex(hex: string): Rgba | null {
  const clean = hex.trim().replace(/^#/, '')
  if (clean.length !== 6 && clean.length !== 8) return null
  const r = Number.parseInt(clean.slice(0, 2), 16)
  const g = Number.parseInt(clean.slice(2, 4), 16)
  const b = Number.parseInt(clean.slice(4, 6), 16)
  const a = clean.length === 8 ? Number.parseInt(clean.slice(6, 8), 16) / 255 : 1
  if ([r, g, b, a].some((v) => Number.isNaN(v))) return null
  return { r, g, b, a }
}

function blendOver(fg: Rgba, bg: Rgba): { r: number; g: number; b: number } {
  const alpha = fg.a
  return {
    r: fg.r * alpha + bg.r * (1 - alpha),
    g: fg.g * alpha + bg.g * (1 - alpha),
    b: fg.b * alpha + bg.b * (1 - alpha),
  }
}

function linearize(channel: number): number {
  const c = channel / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(rgb: { r: number; g: number; b: number }): number {
  return 0.2126 * linearize(rgb.r) + 0.7152 * linearize(rgb.g) + 0.0722 * linearize(rgb.b)
}

/**
 * Computes WCAG 2.1 contrast ratio between foreground and background hex colors.
 * Semi-transparent backgrounds are composited over a dark neutral stream backdrop.
 */
export function getContrastRatio(
  foregroundHex: string,
  backgroundHex: string,
  backdropHex = '#111318',
): number | null {
  const fg = parseHex(foregroundHex)
  const bg = parseHex(backgroundHex)
  const backdrop = parseHex(backdropHex)
  if (!fg || !bg || !backdrop) return null

  const effectiveBg = blendOver(bg, backdrop)
  const effectiveFg = blendOver(fg, { ...effectiveBg, a: 1 })
  const l1 = relativeLuminance(effectiveFg)
  const l2 = relativeLuminance(effectiveBg)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function suggestLegibleTextColor(
  backgroundHex: string,
  backdropHex = '#111318',
): '#F4F4F5' | '#121215' {
  const darkRatio = getContrastRatio('#121215', backgroundHex, backdropHex) ?? 0
  const lightRatio = getContrastRatio('#F4F4F5', backgroundHex, backdropHex) ?? 0
  return lightRatio >= darkRatio ? '#F4F4F5' : '#121215'
}
