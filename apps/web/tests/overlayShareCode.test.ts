import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { valorantOverlayDefaults } from '../app/constants/valorantOverlayDefaults'
import { decodeOverlayStyleCode, encodeOverlayStyleCode } from '../app/utils/overlayShareCode'

describe('overlayShareCode', () => {
  it('round-trips valid overlay style snapshots', () => {
    const code = encodeOverlayStyleCode({
      ...valorantOverlayDefaults,
      overlayStyle: 'agent_role_badge',
      agentRoleOverride: 'controller',
      autoAccentMode: 'rank',
      backgroundColor: '#112233E6',
      disabledBlur: true,
    })
    assert.ok(code.startsWith('valory:'))

    const decoded = decodeOverlayStyleCode(code)
    assert.ok(decoded !== null)
    assert.equal(decoded.overlayStyle, 'agent_role_badge')
    assert.equal(decoded.agentRoleOverride, 'controller')
    assert.equal(decoded.autoAccentMode, 'rank')
    assert.equal(decoded.backgroundColor, '#112233E6')
    assert.equal(decoded.disabledBlur, true)
  })

  it('decodes full studio share links and rejects invalid inputs', () => {
    const code = encodeOverlayStyleCode({ overlayStyle: 'map_winrate_strip', goalTier: 27 })
    const decoded = decodeOverlayStyleCode(
      `https://valory.su/studio/valorant?style=${encodeURIComponent(code)}`,
    )
    assert.equal(decoded?.overlayStyle, 'map_winrate_strip')
    assert.equal(decoded?.goalTier, 27)

    assert.equal(decodeOverlayStyleCode(''), null)
    assert.equal(decodeOverlayStyleCode('not-valid-base64!!!'), null)
    assert.equal(decodeOverlayStyleCode('https://valory.su/studio/valorant'), null)
  })
})
