import { valorantOverlayDefaults } from '@/constants/valorantOverlayDefaults'
import axios from 'axios'
import { defineStore } from 'pinia'
import { toast } from 'vue-sonner'

export const useValorantOverlayStore = defineStore(
  'valorantOverlayStore',
  () => {
    const backendUrl = useBackendUrl()
    const goalTier = ref(valorantOverlayDefaults.goalTier)
    const tickerMask = ref(valorantOverlayDefaults.tickerMask)
    const overlayStyle = ref(valorantOverlayDefaults.overlayStyle)

    const backgroundColor = ref(valorantOverlayDefaults.backgroundColor)
    const disabledBackground = ref(valorantOverlayDefaults.disabledBackground)
    const disabledBorder = ref(valorantOverlayDefaults.disabledBorder)
    const disabledBlur = ref(valorantOverlayDefaults.disabledBlur)
    const disabledShadow = ref(valorantOverlayDefaults.disabledShadow)
    const disabledBackgroundGradient = ref(valorantOverlayDefaults.disabledBackgroundGradient)
    const disabledGlowEffect = ref(valorantOverlayDefaults.disabledGlowEffect)
    const disabledPeakRankIcon = ref(valorantOverlayDefaults.disabledPeakRankIcon)
    const disabledLeaderboardPlace = ref(valorantOverlayDefaults.disabledLeaderboardPlace)
    const disabledPeakRR = ref(valorantOverlayDefaults.disabledPeakRR)
    const textColor = ref(valorantOverlayDefaults.textColor)
    const primaryTextColor = ref(valorantOverlayDefaults.primaryTextColor)
    const overlayFont = ref(valorantOverlayDefaults.overlayFont)
    const overlayLanguage = ref(valorantOverlayDefaults.overlayLanguage)
    const winColor = ref(valorantOverlayDefaults.winColor)
    const loseColor = ref(valorantOverlayDefaults.loseColor)
    const disabledWinLose = ref(valorantOverlayDefaults.disabledWinLose)
    const disabledLastMatchPoints = ref(valorantOverlayDefaults.disabledLastMatchPoints)
    const disabledSlotUnderline = ref(valorantOverlayDefaults.disabledSlotUnderline)
    const disabledProgress = ref(valorantOverlayDefaults.disabledProgress)
    const progressColor = ref(valorantOverlayDefaults.progressColor)
    const progressBgColor = ref(valorantOverlayDefaults.progressBgColor)
    const capsuleColorMode = ref(valorantOverlayDefaults.capsuleColorMode)
    const capsuleColor = ref(valorantOverlayDefaults.capsuleColor)
    const camBarWidth = ref(valorantOverlayDefaults.camBarWidth)
    const cornerPosition = ref(valorantOverlayDefaults.cornerPosition)
    const disabledAccentBar = ref(valorantOverlayDefaults.disabledAccentBar)

    const isInitialized = ref(false)
    let saveTimeout: NodeJS.Timeout | null = null
    const hasPendingChanges = ref(false)

    const saveSettingsToServer = async (): Promise<void> => {
      if (!isInitialized.value) return

      try {
        const settings = {
          goalTier: goalTier.value,
          tickerMask: tickerMask.value,
          overlayStyle: overlayStyle.value,
          backgroundColor: backgroundColor.value,
          disabledBackground: disabledBackground.value,
          disabledBorder: disabledBorder.value,
          disabledBlur: disabledBlur.value,
          disabledShadow: disabledShadow.value,
          disabledBackgroundGradient: disabledBackgroundGradient.value,
          disabledGlowEffect: disabledGlowEffect.value,
          disabledPeakRankIcon: disabledPeakRankIcon.value,
          disabledLeaderboardPlace: disabledLeaderboardPlace.value,
          disabledPeakRR: disabledPeakRR.value,
          textColor: textColor.value,
          primaryTextColor: primaryTextColor.value,
          overlayFont: overlayFont.value,
          overlayLanguage: overlayLanguage.value,
          winColor: winColor.value,
          loseColor: loseColor.value,
          disabledWinLose: disabledWinLose.value,
          disabledLastMatchPoints: disabledLastMatchPoints.value,
          disabledSlotUnderline: disabledSlotUnderline.value,
          disabledProgress: disabledProgress.value,
          progressColor: progressColor.value,
          progressBgColor: progressBgColor.value,
          capsuleColorMode: capsuleColorMode.value,
          capsuleColor: capsuleColor.value,
          camBarWidth: camBarWidth.value,
          cornerPosition: cornerPosition.value,
          disabledAccentBar: disabledAccentBar.value,
        }

        await axios.post(`${backendUrl}/api/users/me/overlay`, settings, {
          withCredentials: true,
        })

        hasPendingChanges.value = false
      } catch (error) {
        console.error('Failed to save overlay settings:', error)
      }
    }

    const debouncedSaveSettings = (): void => {
      if (!isInitialized.value) return

      hasPendingChanges.value = true

      if (saveTimeout) {
        clearTimeout(saveTimeout)
      }

      saveTimeout = setTimeout(() => {
        saveSettingsToServer()
      }, 1000)
    }

    const setupWatchers = (): void => {
      const settingsToWatch = [
        goalTier,
        tickerMask,
        overlayStyle,
        backgroundColor,
        disabledBackground,
        disabledBorder,
        disabledBlur,
        disabledShadow,
        disabledBackgroundGradient,
        disabledGlowEffect,
        disabledPeakRankIcon,
        disabledLeaderboardPlace,
        disabledPeakRR,
        textColor,
        primaryTextColor,
        overlayFont,
        overlayLanguage,
        winColor,
        loseColor,
        disabledWinLose,
        disabledLastMatchPoints,
        disabledSlotUnderline,
        disabledProgress,
        progressColor,
        progressBgColor,
        capsuleColorMode,
        capsuleColor,
        camBarWidth,
        cornerPosition,
        disabledAccentBar,
      ]

      settingsToWatch.forEach((setting) => {
        watch(setting, () => {
          debouncedSaveSettings()
        })
      })

      setTimeout(() => {
        isInitialized.value = true
      }, 100)
    }

    const forceSave = async (): Promise<void> => {
      if (hasPendingChanges.value && saveTimeout) {
        clearTimeout(saveTimeout)
        await saveSettingsToServer()
      }
    }

    const togglePeakRR = (): void => {
      disabledPeakRR.value = !disabledPeakRR.value
    }

    const toggleLeaderboardPlace = (): void => {
      disabledLeaderboardPlace.value = !disabledLeaderboardPlace.value
    }

    const togglePeakRankIcon = (): void => {
      disabledPeakRankIcon.value = !disabledPeakRankIcon.value
    }

    const toggleBackground = (): void => {
      disabledBackground.value = !disabledBackground.value
    }

    const toggleBorder = (): void => {
      if (!disabledBackground.value) {
        disabledBorder.value = !disabledBorder.value
      }
    }

    const toggleBackgroundGradient = (): void => {
      disabledBackgroundGradient.value = !disabledBackgroundGradient.value
    }

    const toggleGlowEffect = (): void => {
      disabledGlowEffect.value = !disabledGlowEffect.value
    }

    const toggleLastMatchPoints = (): void => {
      disabledLastMatchPoints.value = !disabledLastMatchPoints.value
    }

    const toggleWinLose = (): void => {
      disabledWinLose.value = !disabledWinLose.value
    }

    const toggleProgress = (): void => {
      disabledProgress.value = !disabledProgress.value
    }

    const defaultStyle = (): void => {
      isInitialized.value = false

      if (saveTimeout) {
        clearTimeout(saveTimeout)
      }

      goalTier.value = valorantOverlayDefaults.goalTier
      tickerMask.value = valorantOverlayDefaults.tickerMask
      backgroundColor.value = '#07090E'
      textColor.value = '#f2f2f2'
      primaryTextColor.value = '#f2f2f2'
      progressColor.value = '#00FFE3'
      progressBgColor.value = '#f2f2f2'
      capsuleColorMode.value = valorantOverlayDefaults.capsuleColorMode
      capsuleColor.value = valorantOverlayDefaults.capsuleColor
      camBarWidth.value = valorantOverlayDefaults.camBarWidth
      cornerPosition.value = valorantOverlayDefaults.cornerPosition
      disabledAccentBar.value = valorantOverlayDefaults.disabledAccentBar
      winColor.value = '#00FFE3'
      loseColor.value = '#FF7986'
      overlayFont.value = 'Inter'
      overlayLanguage.value = valorantOverlayDefaults.overlayLanguage

      disabledPeakRR.value = false
      disabledLeaderboardPlace.value = false
      disabledPeakRankIcon.value = false
      disabledBackground.value = false
      disabledBackgroundGradient.value = false
      disabledBorder.value = false
      disabledBlur.value = false
      disabledShadow.value = false
      disabledGlowEffect.value = false
      disabledLastMatchPoints.value = false
      disabledSlotUnderline.value = false
      disabledWinLose.value = false
      disabledProgress.value = false

      localStorage.removeItem('overlayStore')

      setTimeout(() => {
        isInitialized.value = true
        debouncedSaveSettings()
      }, 100)
    }

    const reset = (): void => {
      toast.success('Overlay settings reset')
      defaultStyle()
    }

    const getSettingsAsQuery = (): string => {
      const settings = {
        backgroundColor: backgroundColor.value,
        textColor: textColor.value,
        primaryTextColor: primaryTextColor.value,
        progressColor: progressColor.value,
        progressBgColor: progressBgColor.value,
        capsuleColorMode: capsuleColorMode.value,
        capsuleColor: capsuleColor.value,
        camBarWidth: camBarWidth.value,
        cornerPosition: cornerPosition.value,
        disabledAccentBar: disabledAccentBar.value,
        winColor: winColor.value,
        loseColor: loseColor.value,
        goalTier: goalTier.value,
        tickerMask: tickerMask.value,
        overlayStyle: overlayStyle.value,
        overlayFont: overlayFont.value,
        overlayLanguage: overlayLanguage.value,
        disabledPeakRR: disabledPeakRR.value,
        disabledLeaderboardPlace: disabledLeaderboardPlace.value,
        disabledPeakRankIcon: disabledPeakRankIcon.value,
        disabledBackground: disabledBackground.value,
        disabledBackgroundGradient: disabledBackgroundGradient.value,
        disabledBorder: disabledBorder.value,
        disabledBlur: disabledBlur.value,
        disabledShadow: disabledShadow.value,
        disabledLastMatchPoints: disabledLastMatchPoints.value,
        disabledSlotUnderline: disabledSlotUnderline.value,
        disabledWinLose: disabledWinLose.value,
        disabledProgress: disabledProgress.value,
        disabledGlowEffect: disabledGlowEffect.value,
      }

      const queryString = Object.keys(settings)
        .map((key) => {
          const value = settings[key as keyof typeof settings]
          if (typeof value === 'boolean') {
            return `${key}=${value ? 'true' : 'false'}`
          } else {
            return `${key}=${encodeURIComponent(value)}`
          }
        })
        .join('&')

      return queryString
    }

    const updateFromQuery = function (
      this: { [key: string]: unknown },
      params: Record<string, string>,
    ): void {
      isInitialized.value = false

      if (saveTimeout) {
        clearTimeout(saveTimeout)
      }

      Object.entries(params).forEach(([key, value]) => {
        if (key in this) {
          if (key === 'goalTier' || key === 'tickerMask' || key === 'camBarWidth') {
            this[key] = Number(value)
          } else if (value === 'true' || value === 'false') {
            this[key] = value === 'true'
          } else {
            this[key] = decodeURIComponent(value)
          }
        }
      })

      setTimeout(() => {
        isInitialized.value = true
      }, 100)
    }

    const cleanup = (): void => {
      if (saveTimeout) {
        clearTimeout(saveTimeout)
      }
    }

    setupWatchers()

    return {
      backgroundColor,
      textColor,
      primaryTextColor,
      progressColor,
      progressBgColor,
      capsuleColorMode,
      capsuleColor,
      camBarWidth,
      cornerPosition,
      disabledAccentBar,
      winColor,
      loseColor,
      goalTier,
      tickerMask,
      overlayStyle,
      overlayFont,
      overlayLanguage,
      disabledPeakRR,
      disabledLeaderboardPlace,
      disabledPeakRankIcon,
      disabledBackground,
      disabledBackgroundGradient,
      disabledBorder,
      disabledBlur,
      disabledShadow,
      disabledGlowEffect,
      disabledLastMatchPoints,
      disabledSlotUnderline,
      disabledWinLose,
      disabledProgress,

      togglePeakRR,
      toggleLeaderboardPlace,
      togglePeakRankIcon,
      toggleBackground,
      toggleBackgroundGradient,
      toggleBorder,
      toggleGlowEffect,
      toggleLastMatchPoints,
      toggleWinLose,
      toggleProgress,

      reset,
      getSettingsAsQuery,
      updateFromQuery,
      saveSettingsToServer,
      forceSave,
      hasPendingChanges,
      cleanup,
    }
  },
  {
    persist: true,
  },
)
