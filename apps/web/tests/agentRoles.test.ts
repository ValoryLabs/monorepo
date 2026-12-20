import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { AGENT_ROLE_COLOR, AGENT_ROLE_LABEL, getAgentRole } from '../app/utils/agentRoles'

describe('agentRoles', () => {
  it('maps Valorant agents to the correct role case-insensitively', () => {
    assert.equal(getAgentRole('Jett'), 'duelist')
    assert.equal(getAgentRole('  Omen '), 'controller')
    assert.equal(getAgentRole('KAY/O'), 'initiator')
    assert.equal(getAgentRole('Sage'), 'sentinel')
    assert.equal(getAgentRole('UnknownAgent'), 'duelist')
    assert.equal(getAgentRole(null), 'duelist')
  })

  it('defines labels and colors for all four roles', () => {
    for (const role of ['duelist', 'controller', 'initiator', 'sentinel'] as const) {
      assert.ok(AGENT_ROLE_LABEL[role].length > 0)
      assert.match(AGENT_ROLE_COLOR[role], /^#[0-9a-fA-F]{6}$/)
    }
  })
})
