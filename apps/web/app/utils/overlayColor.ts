// Six-digit colors predate the opacity control. Explicit alpha, including FF,
// always takes precedence over the original preset's default.
export function withDefaultAlpha(color: string, alpha: string) {
  return color.length === 7 ? color + alpha : color
}

export function overlayBackground(color: string, style: string) {
  return withDefaultAlpha(color, style === 'old' ? '40' : '99')
}

export function progressBackground(color: string, style: string) {
  return withDefaultAlpha(color, style === 'old' ? '45' : '33')
}
