export type AgentRole = 'duelist' | 'controller' | 'initiator' | 'sentinel'

const AGENT_ROLE_MAP: Record<string, AgentRole> = {
  iso: 'duelist',
  jett: 'duelist',
  neon: 'duelist',
  phoenix: 'duelist',
  raze: 'duelist',
  reyna: 'duelist',
  waylay: 'duelist',
  yoru: 'duelist',
  astra: 'controller',
  brimstone: 'controller',
  clove: 'controller',
  harbor: 'controller',
  omen: 'controller',
  viper: 'controller',
  breach: 'initiator',
  fade: 'initiator',
  gekko: 'initiator',
  'kay/o': 'initiator',
  skye: 'initiator',
  sova: 'initiator',
  tejo: 'initiator',
  chamber: 'sentinel',
  cypher: 'sentinel',
  deadlock: 'sentinel',
  killjoy: 'sentinel',
  sage: 'sentinel',
  veto: 'sentinel',
  vyse: 'sentinel',
}

export const AGENT_ROLE_LABEL: Record<AgentRole, string> = {
  duelist: 'Duelist',
  controller: 'Controller',
  initiator: 'Initiator',
  sentinel: 'Sentinel',
}

export const AGENT_ROLE_COLOR: Record<AgentRole, string> = {
  duelist: '#FF4655',
  controller: '#7C4DFF',
  initiator: '#22C55E',
  sentinel: '#38BDF8',
}

export function getAgentRole(agentName?: string | null): AgentRole {
  if (!agentName) return 'duelist'
  return AGENT_ROLE_MAP[agentName.trim().toLowerCase()] ?? 'duelist'
}
