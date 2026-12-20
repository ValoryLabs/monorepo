import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getContrastRatio, suggestLegibleTextColor } from '../app/utils/colorContrast'

describe('colorContrast', () => {
  it('computes WCAG contrast ratios accurately', () => {
    const bw = getContrastRatio('#FFFFFF', '#000000')
    assert.ok(bw !== null && Math.abs(bw - 21) < 0.05)

    const same = getContrastRatio('#334155', '#334155')
    assert.ok(same !== null && Math.abs(same - 1) < 0.01)

    assert.equal(getContrastRatio('invalid', '#000000'), null)
  })

  it('handles semi-transparent backgrounds over backdrop', () => {
    const ratio = getContrastRatio('#FFFFFF', '#0A0D14E6')
    assert.ok(ratio !== null && ratio > 15)
  })

  it('suggests legible dark or light foreground colors', () => {
    assert.equal(suggestLegibleTextColor('#F4F6FA'), '#121215')
    assert.equal(suggestLegibleTextColor('#0A0D14'), '#F4F4F5')
  })
})
