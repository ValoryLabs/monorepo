import { isCustomPresetStyle } from '@/constants/valorantCustomPresets'
import { isSessionStyle } from '@/constants/valorantSession'
import type { Component } from 'vue'
import CustomPresetOverlay from './CustomPresetOverlay.vue'
import MiniOverlay from './MiniOverlay.vue'
import NewOverlay from './NewOverlay.vue'
import NewV2Overlay from './NewV2Overlay.vue'
import OldOverlay from './OldOverlay.vue'
import SessionOverlay from './SessionOverlay.vue'

export function getOverlayComponent(style?: string): Component {
  if (style && isSessionStyle(style)) return SessionOverlay
  if (style && isCustomPresetStyle(style)) return CustomPresetOverlay
  switch (style) {
    case 'old':
      return OldOverlay
    case 'minimal':
      return MiniOverlay
    case 'new_v2':
      return NewV2Overlay
    default:
      return NewOverlay
  }
}
