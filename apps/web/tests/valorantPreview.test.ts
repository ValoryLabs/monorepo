import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it } from 'node:test'
import {
  PREVIEW_AGENTS,
  PREVIEW_MAPS,
  PREVIEW_RANKS,
  PREVIEW_SCENARIOS,
  PREVIEW_SPECIAL_BACKGROUNDS,
  buildPreviewScenarioData,
  getPreviewSurfaceClass,
  getPreviewSurfaceStyle,
  getPreviewSwatchStyle,
} from '../app/constants/valorantPreview'

describe('valorantPreview', () => {
  it('ships full preview and thumbnail assets for every map', () => {
    const publicDir = resolve(import.meta.dirname, '..', 'public')
    assert.equal(PREVIEW_MAPS.length, 12)
    for (const map of PREVIEW_MAPS) {
      assert.equal(
        existsSync(resolve(publicDir, `previews/${map.id}.webp`)),
        true,
        `Missing full preview image for ${map.id}`,
      )
      assert.equal(
        existsSync(resolve(publicDir, `valorant/settings/preview_thumbnails/${map.id}.webp`)),
        true,
        `Missing thumbnail image for ${map.id}`,
      )
    }
  })

  it('resolves surface classes, styles, and swatches for all backgrounds', () => {
    assert.ok(getPreviewSurfaceClass('checker').includes('preview-checkerboard'))
    assert.ok(getPreviewSurfaceClass('light').includes('#e5e7eb'))
    assert.ok(getPreviewSurfaceClass('chroma').includes('#00b140'))
    assert.ok(getPreviewSurfaceClass('none').includes('radial-gradient'))

    assert.deepEqual(getPreviewSurfaceStyle('abyss', null), {
      backgroundImage: 'url(/previews/abyss.webp)',
    })
    assert.deepEqual(getPreviewSurfaceStyle('checker', null), {})
    assert.deepEqual(getPreviewSurfaceStyle('custom', 'data:image/png;base64,abc'), {
      backgroundImage: 'url(data:image/png;base64,abc)',
    })
    assert.deepEqual(getPreviewSurfaceStyle('custom', null), {})

    for (const bg of PREVIEW_SPECIAL_BACKGROUNDS) {
      const swatch = getPreviewSwatchStyle(bg.id, 'data:image/png;base64,abc')
      assert.ok(Object.keys(swatch).length > 0, `Empty swatch style for ${bg.id}`)
    }
  })

  it('builds consistent mock payloads for all non-live scenarios', () => {
    for (const scenario of PREVIEW_SCENARIOS) {
      if (scenario === 'live') continue
      const data = buildPreviewScenarioData(scenario, null, null)
      assert.ok(data.riotId.includes('#'))
      assert.ok(Array.isArray(data.seasonal) && data.seasonal.length > 0)
      assert.ok(Array.isArray(data.seasonal[0]!.act_wins) && data.seasonal[0]!.act_wins.length > 0)

      if (scenario === 'win_streak') {
        assert.equal(data.win, 4)
        assert.equal(data.lose, 0)
        assert.ok(data.ptsDelta > 0)
        assert.ok(data.matches.every((m) => m.result === 'Win'))
      }
      if (scenario === 'lose_streak') {
        assert.equal(data.win, 0)
        assert.equal(data.lose, 4)
        assert.ok(data.ptsDelta < 0)
        assert.ok(data.matches.every((m) => m.result === 'Lose'))
      }
      if (scenario === 'draw') {
        assert.equal(data.ptsDelta, 0)
        assert.equal(data.matches[0]?.result, 'Draw')
      }
      if (scenario === 'empty') {
        assert.equal(data.matches.length, 0)
        assert.equal(data.win, 0)
        assert.equal(data.lose, 0)
      }
      if (scenario === 'long_id') {
        assert.ok(data.riotId.length >= 18)
      }
    }
  })

  it('applies rank and agent overrides cleanly', () => {
    const radiant = PREVIEW_RANKS.find((r) => r.id === 27)!
    const clove = PREVIEW_AGENTS.find((a) => a.name === 'Clove')!
    const data = buildPreviewScenarioData('win', radiant.id, clove.name)
    assert.equal(data.rankIcon, 27)
    assert.equal(data.rank, 'Radiant')
    assert.ok(data.leaderboardPlace !== null)
    assert.equal(data.matches[0]?.agent, 'Clove')
    assert.equal(data.matches[0]?.agentId, clove.id)

    const unranked = buildPreviewScenarioData('win', 0, null)
    assert.equal(unranked.rankIcon, 0)
    assert.equal(unranked.rr, 0)
    assert.equal(unranked.leaderboardPlace, null)
  })

  it('defines preview background and scenario translations in all app locales', () => {
    const localesDir = resolve(import.meta.dirname, '..', 'app', 'i18n', 'locales')
    for (const locale of ['en', 'ru', 'de', 'es']) {
      const json = JSON.parse(readFileSync(resolve(localesDir, `${locale}.json`), 'utf8'))
      for (const bg of PREVIEW_SPECIAL_BACKGROUNDS) {
        assert.ok(
          json.preview?.backgrounds?.[bg.id]?.length > 0,
          `Missing preview.backgrounds.${bg.id} in ${locale}.json`,
        )
      }
      for (const scenario of PREVIEW_SCENARIOS) {
        assert.ok(
          json.preview?.simulation?.scenarios?.[scenario]?.length > 0,
          `Missing preview.simulation.scenarios.${scenario} in ${locale}.json`,
        )
      }
      assert.ok(json.preview?.zoom?.tooltip?.length > 0, `Missing preview.zoom.tooltip in ${locale}`)
    }
  })
})
