export const customPresetStyles = [
  'chip',
  'corner_tag',
  'vertical_totem',
  'pure_type',
  'pixel_badge',
  'vct_lower_third',
  'tactical_bracket',
  'split_capsule',
  'broadcast_ticker',
  'match_scorestrip',
  'radial_gauge',
  'road_to_next_tier',
  'rr_sparkline',
  'session_grid',
  'peak_vs_now',
  'frost_glass',
  'cam_frame_bar',
  'agent_card',
] as const

export type CustomPresetStyle = (typeof customPresetStyles)[number]

export const isCustomPresetStyle = (style: string): style is CustomPresetStyle =>
  customPresetStyles.some((id) => id === style)

export const progressCapableCustomPresets: readonly CustomPresetStyle[] = [
  'vertical_totem',
  'vct_lower_third',
  'tactical_bracket',
  'pixel_badge',
  'radial_gauge',
  'road_to_next_tier',
  'frost_glass',
]

export const rankMetaCustomPresets: readonly CustomPresetStyle[] = [
  'peak_vs_now',
  'broadcast_ticker',
]

export const lastMatchCustomPresets: readonly CustomPresetStyle[] = [
  'chip',
  'pure_type',
  'pixel_badge',
  'vct_lower_third',
  'tactical_bracket',
  'split_capsule',
  'radial_gauge',
  'session_grid',
  'peak_vs_now',
  'frost_glass',
  'cam_frame_bar',
]

export const presetPreviewZoom: Record<CustomPresetStyle, number> = {
  chip: 0.42,
  corner_tag: 0.4,
  vertical_totem: 0.28,
  pure_type: 0.36,
  pixel_badge: 0.34,
  vct_lower_third: 0.26,
  tactical_bracket: 0.3,
  split_capsule: 0.33,
  broadcast_ticker: 0.21,
  match_scorestrip: 0.25,
  radial_gauge: 0.34,
  road_to_next_tier: 0.28,
  rr_sparkline: 0.29,
  session_grid: 0.3,
  peak_vs_now: 0.29,
  frost_glass: 0.31,
  cam_frame_bar: 0.31,
  agent_card: 0.28,
}

export const defaultPresetFont: Record<CustomPresetStyle, string> = {
  chip: 'Geist',
  corner_tag: 'Oxanium',
  vertical_totem: 'Geist Mono',
  pure_type: 'Inter Tight',
  pixel_badge: 'Jersey 15',
  vct_lower_third: 'Rajdhani',
  tactical_bracket: 'JetBrains Mono',
  split_capsule: 'Space Grotesk',
  broadcast_ticker: 'Geist',
  match_scorestrip: 'Inter Tight',
  radial_gauge: 'Geist',
  road_to_next_tier: 'Space Grotesk',
  rr_sparkline: 'Geist Mono',
  session_grid: 'Geist',
  peak_vs_now: 'Manrope',
  frost_glass: 'Geist',
  cam_frame_bar: 'Space Grotesk',
  agent_card: 'Outfit',
}
