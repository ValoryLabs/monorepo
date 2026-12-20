import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it } from 'node:test'
import {
  OVERLAY_LANGUAGES,
  getOverlayCopy,
  getOverlayEventCopy,
  localizeRank,
  localizeRole,
  localizeShortRank,
  resolveOverlayLocale,
} from '../app/utils/overlayI18n'

describe('overlayI18n', () => {
  it('ships a flag asset for every overlay language', () => {
    const publicDir = resolve(import.meta.dirname, '..', 'public')
    assert.equal(OVERLAY_LANGUAGES.length, 10)
    for (const lang of OVERLAY_LANGUAGES) {
      const flagPath = resolve(publicDir, lang.flag.replace(/^\//, ''))
      assert.equal(existsSync(flagPath), true, `Missing flag asset: ${lang.flag}`)
    }
  })

  it('resolves explicit, fallback, BCP-47, and unknown locales', () => {
    assert.equal(resolveOverlayLocale('ru', 'en'), 'ru')
    assert.equal(resolveOverlayLocale('auto', 'pt-BR'), 'pt')
    assert.equal(resolveOverlayLocale('auto', 'zh-CN'), 'zh')
    assert.equal(resolveOverlayLocale('auto', 'ja-JP'), 'ja')
    assert.equal(resolveOverlayLocale('auto', 'ko'), 'ko')
    assert.equal(resolveOverlayLocale('unknown', 'fr-FR'), 'fr')
    assert.equal(resolveOverlayLocale('auto', 'xx-YY'), 'en')
    assert.equal(resolveOverlayLocale(undefined, undefined), 'en')
  })

  it('provides complete copy and formatters for every language', () => {
    for (const lang of OVERLAY_LANGUAGES) {
      const copy = getOverlayCopy(lang.code)
      assert.ok(copy.rating.length > 0, `empty rating for ${lang.code}`)
      assert.ok(copy.win.length > 0, `empty win for ${lang.code}`)
      assert.ok(copy.lose.length > 0, `empty lose for ${lang.code}`)
      assert.ok(copy.rrLeft(25).includes('25'), `rrLeft missing number for ${lang.code}`)
      assert.ok(copy.games(3).includes('3'), `games missing number for ${lang.code}`)
      assert.ok(copy.actWins(5).includes('5'), `actWins missing number for ${lang.code}`)
      assert.ok(copy.ranksLeft(2).includes('2'), `ranksLeft missing number for ${lang.code}`)
    }
  })

  it('localizes full and short rank names while preserving division numbers', () => {
    assert.equal(localizeRank('Radiant', 'en'), 'Radiant')
    assert.equal(localizeRank('Diamond 2', 'ru'), 'Алмаз 2')
    assert.equal(localizeRank('Unranked', 'de'), 'Keine Wertung')
    assert.equal(localizeShortRank('Ascendant 3', 'en'), 'ASC 3')
    assert.equal(localizeShortRank('Immortal 1', 'ru'), 'БЕС 1')
    assert.equal(localizeRank('Custom Tier', 'en'), 'Custom Tier')
  })

  it('localizes agent roles and live event copy for every overlay language', () => {
    for (const lang of OVERLAY_LANGUAGES) {
      for (const role of ['duelist', 'controller', 'initiator', 'sentinel'] as const) {
        assert.ok(localizeRole(role, lang.code).length > 0, `empty role ${role} for ${lang.code}`)
      }
      const events = getOverlayEventCopy(lang.code)
      assert.ok(events.rankUp.length > 0)
      assert.ok(events.derank.length > 0)
      assert.ok(events.victory.length > 0)
      assert.ok(events.defeat.length > 0)
      assert.ok(events.winStreak.length > 0)
      assert.ok(events.onFire.length > 0)
      assert.ok(events.shieldTitle(2).includes('2'))
    }
    assert.equal(localizeRole('controller', 'ru'), 'Специалист')
    assert.equal(localizeRole('sentinel', 'ru'), 'Страж')
    assert.equal(getOverlayEventCopy('ru').victory, 'ПОБЕДА')
    assert.equal(getOverlayEventCopy('ru').defeat, 'ПОРАЖЕНИЕ')
  })
})
