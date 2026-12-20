import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it } from 'node:test'
import {
  blurCapableCustomPresets,
  customPresetStyles,
  defaultPresetFont,
  presetPreviewZoom,
  shadowCapableCustomPresets,
} from '../app/constants/valorantCustomPresets'
import { valorantOverlayDefaults } from '../app/constants/valorantOverlayDefaults'
import { valorantColorThemes } from '../app/constants/valorantThemes'

describe('valorant presets and defaults consistency', () => {
  it('defines zoom and default font for every custom preset', () => {
    for (const preset of customPresetStyles) {
      assert.equal(
        typeof presetPreviewZoom[preset],
        'number',
        `missing presetPreviewZoom for ${preset}`,
      )
      assert.ok(presetPreviewZoom[preset] > 0, `invalid zoom for ${preset}`)
      assert.ok(defaultPresetFont[preset]?.length > 0, `missing defaultPresetFont for ${preset}`)
    }
    assert.ok(customPresetStyles.includes('delta_split'))
    assert.ok(customPresetStyles.includes('act_triangle'))
    assert.ok(blurCapableCustomPresets.includes('delta_split'))
    assert.ok(blurCapableCustomPresets.includes('act_triangle'))
    assert.ok(shadowCapableCustomPresets.includes('delta_split'))
    assert.ok(shadowCapableCustomPresets.includes('act_triangle'))
  })

  it('matches every custom preset against the API migration allowlist', () => {
    const migrationPath = resolve(
      import.meta.dirname,
      '..',
      '..',
      'api',
      'migrations',
      '014_valorant_stage2_presets.sql',
    )
    const sql = readFileSync(migrationPath, 'utf8')
    for (const preset of customPresetStyles) {
      assert.ok(sql.includes(`'${preset}'`), `preset ${preset} missing from 014 migration`)
    }
  })

  it('ships valid color themes with hex colors', () => {
    assert.ok(valorantColorThemes.length >= 16)
    const hexPattern = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/
    for (const theme of valorantColorThemes) {
      assert.ok(theme.id.length > 0 && theme.name.length > 0)
      assert.match(theme.backgroundColor, hexPattern)
      assert.match(theme.textColor, hexPattern)
      assert.match(theme.primaryTextColor, hexPattern)
      assert.match(theme.progressColor, hexPattern)
      assert.match(theme.winColor, hexPattern)
      assert.match(theme.loseColor, hexPattern)
    }
  })

  it('defines all new overlay defaults with valid initial values', () => {
    assert.equal(valorantOverlayDefaults.capsuleColorMode, 'static')
    assert.match(valorantOverlayDefaults.capsuleColor, /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/)
    assert.ok(
      valorantOverlayDefaults.camBarWidth >= 240 && valorantOverlayDefaults.camBarWidth <= 800,
    )
    assert.equal(valorantOverlayDefaults.cornerPosition, 'top_right')
    assert.equal(valorantOverlayDefaults.overlayLanguage, 'auto')
    assert.equal(valorantOverlayDefaults.disabledAccentBar, false)
    assert.equal(valorantOverlayDefaults.disabledBlur, false)
    assert.equal(valorantOverlayDefaults.disabledShadow, false)
    assert.equal(valorantOverlayDefaults.disabledSlotUnderline, false)
  })
})
