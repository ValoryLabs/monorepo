import type { PreviewAlignTarget, PreviewScenario } from '@/constants/valorantPreview'
import { defineStore } from 'pinia'
import type { Ref } from 'vue'

export const useSettingsStore = defineStore(
  'settingsStore',
  () => {
    const profileActive: Ref<boolean> = ref(true)
    const configuratorActive: Ref<boolean> = ref(false)
    const previewActive: Ref<boolean> = ref(false)
    const previewImage: Ref<string | null> = ref('abyss')
    const previewDraggable: Ref<boolean> = ref(true)
    const previewZoom: Ref<'fit' | number> = ref('fit')
    const previewGrid: Ref<boolean> = ref(false)
    const previewFrame16x9: Ref<boolean> = ref(false)
    const previewCamMockup: Ref<boolean> = ref(true)
    const previewEffectiveScale: Ref<number> = ref(1)
    const previewScenario: Ref<PreviewScenario> = ref('live')
    const previewRankOverride: Ref<number | null> = ref(null)
    const previewAgentOverride: Ref<string | null> = ref(null)
    const customPreviewUrl: Ref<string | null> = ref(null)
    const isPreviewFullscreen: Ref<boolean> = ref(false)
    const previewAlignRequest: Ref<{ target: PreviewAlignTarget; seq: number } | null> = ref(null)
    const previewAnimationEvent: Ref<{
      type: 'rank_up' | 'derank' | 'rr_gain' | 'rr_loss' | 'streak'
      seq: number
    } | null> = ref(null)
    let alignSeq = 0
    let animationSeq = 0
    let customObjectUrl: string | null = null
    const overlayDimensions: Ref<string | null> = ref('0 x 0')
    const showLeftSidebar: Ref<boolean> = ref(true)
    const showRightSidebar: Ref<boolean> = ref(true)
    const showShortcuts: Ref<boolean> = ref(true)
    const settingsActive: Ref<boolean> = ref(false)
    const betaModalActive: Ref<boolean> = ref(true)

    const MAX_PERSISTED_IMAGE_BYTES = 2 * 1024 * 1024

    const toggleConfigurator = (): void => {
      configuratorActive.value = !configuratorActive.value
    }

    const togglePreview = (): void => {
      previewActive.value = !previewActive.value
    }

    const toggleFullscreen = async (): Promise<void> => {
      if (typeof document === 'undefined') return

      if (document.fullscreenElement || isPreviewFullscreen.value) {
        isPreviewFullscreen.value = false
        if (document.fullscreenElement) {
          try {
            await document.exitFullscreen()
          } catch {
            // Ignore exit errors
          }
        }
        return
      }

      isPreviewFullscreen.value = true
      if (document.documentElement.requestFullscreen) {
        try {
          await document.documentElement.requestFullscreen()
        } catch {
          // Keep CSS edge-to-edge preview fullscreen even if browser blocks native API
        }
      }
    }

    const setCustomPreviewFile = (file: File): void => {
      if (!file.type.startsWith('image/')) return
      if (customObjectUrl) {
        URL.revokeObjectURL(customObjectUrl)
        customObjectUrl = null
      }
      if (file.size <= MAX_PERSISTED_IMAGE_BYTES && typeof FileReader !== 'undefined') {
        const reader = new FileReader()
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            customPreviewUrl.value = reader.result
            previewImage.value = 'custom'
          }
        }
        reader.readAsDataURL(file)
        return
      }
      customObjectUrl = URL.createObjectURL(file)
      customPreviewUrl.value = customObjectUrl
      previewImage.value = 'custom'
    }

    const clearCustomPreview = (): void => {
      if (customObjectUrl) {
        URL.revokeObjectURL(customObjectUrl)
        customObjectUrl = null
      }
      customPreviewUrl.value = null
      if (previewImage.value === 'custom') {
        previewImage.value = 'abyss'
      }
    }

    const requestPreviewAlign = (target: PreviewAlignTarget): void => {
      alignSeq += 1
      previewAlignRequest.value = { target, seq: alignSeq }
    }

    const triggerPreviewAnimation = (
      type: 'rank_up' | 'derank' | 'rr_gain' | 'rr_loss' | 'streak',
    ): void => {
      animationSeq += 1
      previewAnimationEvent.value = { type, seq: animationSeq }
    }

    const resetPreviewSimulation = (): void => {
      previewScenario.value = 'live'
      previewRankOverride.value = null
      previewAgentOverride.value = null
    }

    const isPreviewSimulated = computed(
      () =>
        previewScenario.value !== 'live' ||
        previewRankOverride.value !== null ||
        previewAgentOverride.value !== null,
    )

    return {
      profileActive,
      configuratorActive,
      previewActive,
      previewImage,
      previewDraggable,
      previewZoom,
      previewGrid,
      previewFrame16x9,
      previewCamMockup,
      previewEffectiveScale,
      previewScenario,
      previewRankOverride,
      previewAgentOverride,
      customPreviewUrl,
      isPreviewFullscreen,
      previewAlignRequest,
      previewAnimationEvent,
      isPreviewSimulated,
      overlayDimensions,
      showLeftSidebar,
      showRightSidebar,
      showShortcuts,
      settingsActive,
      toggleConfigurator,
      toggleFullscreen,
      togglePreview,
      setCustomPreviewFile,
      clearCustomPreview,
      requestPreviewAlign,
      triggerPreviewAnimation,
      resetPreviewSimulation,
      betaModalActive,
    }
  },
  {
    persist: {
      pick: [
        'settingsActive',
        'profileActive',
        'configuratorActive',
        'previewActive',
        'previewImage',
        'previewDraggable',
        'previewZoom',
        'previewGrid',
        'previewFrame16x9',
        'previewCamMockup',
        'previewScenario',
        'previewRankOverride',
        'previewAgentOverride',
        'customPreviewUrl',
        'overlayDimensions',
        'showLeftSidebar',
        'showRightSidebar',
        'showShortcuts',
        'resetShortcut',
        'fullShortcut',
        'betaModalActive',
      ],
      afterHydrate: ({ store }) => {
        if (store.customPreviewUrl?.startsWith('blob:')) {
          store.customPreviewUrl = null
        }
        if (store.previewImage === 'custom' && !store.customPreviewUrl) {
          store.previewImage = 'abyss'
        }
      },
    },
  },
)
