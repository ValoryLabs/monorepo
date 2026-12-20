import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  agentCapsuleColor,
  capsuleColorModes,
  capsuleTextPalette,
  isCapsuleColorMode,
  rankCapsuleColor,
  resolveCapsuleColor,
  type ResolveCapsuleColorInput,
} from '../app/utils/capsuleColor'

const baseInput: ResolveCapsuleColorInput = {
  mode: 'static',
  staticColor: '#f4f4f6',
  tierId: 18,
  progressColor: '#00FFE3',
  winColor: '#10b981',
  loseColor: '#ef4444',
  ptsDelta: 0,
  netSessionRR: 0,
  win: 0,
  lose: 0,
  games: [],
  lastMatches: [],
}

describe('capsuleColor', () => {
  it('validates supported capsule color modes', () => {
    for (const mode of capsuleColorModes) {
      assert.equal(isCapsuleColorMode(mode), true)
    }
    assert.equal(isCapsuleColorMode('unknown'), false)
    assert.equal(isCapsuleColorMode(''), false)
  })

  it('maps rank tier IDs to capsule colors', () => {
    assert.equal(rankCapsuleColor(0), '#3c4149')
    assert.equal(rankCapsuleColor(3), '#5a5e63')
    assert.equal(rankCapsuleColor(6), '#8f623d')
    assert.equal(rankCapsuleColor(9), '#7f8b96')
    assert.equal(rankCapsuleColor(12), '#c99a32')
    assert.equal(rankCapsuleColor(15), '#2d8e94')
    assert.equal(rankCapsuleColor(18), '#9b59b6')
    assert.equal(rankCapsuleColor(21), '#1e8c68')
    assert.equal(rankCapsuleColor(24), '#a8324c')
    assert.equal(rankCapsuleColor(27), '#3b3322')
  })

  it('resolves agent colors case-insensitively and handles missing agents', () => {
    assert.equal(agentCapsuleColor('Jett'), '#76c7e8')
    assert.equal(agentCapsuleColor('  KAY/O  '), '#4e7ea6')
    assert.equal(agentCapsuleColor('UnknownAgent'), null)
    assert.equal(agentCapsuleColor(null), null)
    assert.equal(agentCapsuleColor(''), null)
  })

  it('computes legible text palette from background luminance and alpha', () => {
    const lightBg = capsuleTextPalette('#f4f4f6')
    assert.equal(lightBg.text, '#121215')
    assert.equal(lightBg.needsIconShadow, true)

    const midLightBg = capsuleTextPalette('#c99a32')
    assert.equal(midLightBg.text, '#f5f6f8')
    assert.equal(midLightBg.needsIconShadow, false)

    const darkBg = capsuleTextPalette('#111827')
    assert.equal(darkBg.text, '#f5f6f8')
    assert.equal(darkBg.needsIconShadow, false)

    const transparentBg = capsuleTextPalette('#ffffff33')
    assert.equal(transparentBg.text, '#f5f6f8')
    assert.equal(transparentBg.needsIconShadow, false)

    const invalidBg = capsuleTextPalette('not-hex')
    assert.equal(invalidBg.text, '#f5f6f8')
  })

  it('resolves static, rank, accent, and agent modes', () => {
    assert.equal(resolveCapsuleColor({ ...baseInput, mode: 'static' }), '#f4f4f6')
    assert.equal(resolveCapsuleColor({ ...baseInput, mode: 'rank', tierId: 24 }), '#a8324c')
    assert.equal(resolveCapsuleColor({ ...baseInput, mode: 'accent' }), '#00FFE3')
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'agent', latestAgent: 'Clove' }),
      '#e066a6',
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'agent', latestAgent: 'Unknown' }),
      '#f4f4f6',
    )
  })

  it('resolves last_match mode from ptsDelta then latestResult', () => {
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'last_match', ptsDelta: 21 }),
      baseInput.winColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'last_match', ptsDelta: -18 }),
      baseInput.loseColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'last_match', latestResult: 'Win' }),
      baseInput.winColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'last_match', latestResult: 'Lose' }),
      baseInput.loseColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'last_match', latestResult: 'Draw' }),
      baseInput.staticColor,
    )
  })

  it('resolves session mode from netSessionRR then win/lose count', () => {
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'session', netSessionRR: 15 }),
      baseInput.winColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'session', netSessionRR: -12 }),
      baseInput.loseColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'session', win: 3, lose: 1 }),
      baseInput.winColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'session', win: 1, lose: 2 }),
      baseInput.loseColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'session', win: 2, lose: 2 }),
      baseInput.staticColor,
    )
  })

  it('resolves streak mode only for streaks of 2 or more', () => {
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'streak', lastMatches: ['Win', 'Lose'] }),
      baseInput.staticColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'streak', lastMatches: ['Win', 'Win', 'Lose'] }),
      baseInput.winColor,
    )
    assert.equal(
      resolveCapsuleColor({ ...baseInput, mode: 'streak', lastMatches: ['Lose', 'Lose', 'Win'] }),
      baseInput.loseColor,
    )
  })
})
