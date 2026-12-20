import { valorantOverlayDefaults } from '@/constants/valorantOverlayDefaults'
import type { OverlayStyleSnapshot } from '@/utils/overlayShareCode'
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
    const autoAccentMode = ref(valorantOverlayDefaults.autoAccentMode)
    const animationsEnabled = ref(valorantOverlayDefaults.animationsEnabled)
    const disabledShieldIndicator = ref(valorantOverlayDefaults.disabledShieldIndicator)
    const agentRoleOverride = ref(valorantOverlayDefaults.agentRoleOverride)
    const camBarWidth = ref(valorantOverlayDefaults.camBarWidth)
    const cornerPosition = ref(valorantOverlayDefaults.cornerPosition)
    const disabledAccentBar = ref(valorantOverlayDefaults.disabledAccentBar)

    const isInitialized = ref(false)
    let saveTimeout: NodeJS.Timeout | null = null
    let historyTimeout: ReturnType<typeof setTimeout> | null = null
    let suppressHistory = false
    const hasPendingChanges = ref(false)

    interface SavedOverlayRecord extends Partial<OverlayStyleSnapshot> {
      id: string
      name: string
    }

    const activeOverlayId = ref<string | null>(null)
    const overlaysList = ref<SavedOverlayRecord[]>([])
    const overlaysLoading = ref(false)

    const MAX_HISTORY = 40
    const historyPast = ref<string[]>([])
    const historyFuture = ref<string[]>([])
    const lastCommittedSnapshot = ref<string>('')
    const baselineSnapshot = ref<OverlayStyleSnapshot | null>(null)
    const compareAfterSnapshot = ref<OverlayStyleSnapshot | null>(null)
    const isComparingBefore = ref(false)

    const refMap = {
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
      autoAccentMode,
      animationsEnabled,
      disabledShieldIndicator,
      agentRoleOverride,
      camBarWidth,
      cornerPosition,
      disabledAccentBar,
    }

    const getSnapshot = (): OverlayStyleSnapshot => ({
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
      autoAccentMode: autoAccentMode.value,
      animationsEnabled: animationsEnabled.value,
      disabledShieldIndicator: disabledShieldIndicator.value,
      agentRoleOverride: agentRoleOverride.value,
      camBarWidth: camBarWidth.value,
      cornerPosition: cornerPosition.value,
      disabledAccentBar: disabledAccentBar.value,
    })

    const applyRawSnapshot = (snapshot: Partial<OverlayStyleSnapshot>): void => {
      ;(Object.keys(refMap) as Array<keyof typeof refMap>).forEach((key) => {
        if (key in snapshot && snapshot[key] !== undefined) {
          ;(refMap[key] as Ref<unknown>).value = snapshot[key]
        }
      })
    }

    const commitHistorySnapshot = (): void => {
      const current = JSON.stringify(getSnapshot())
      if (!lastCommittedSnapshot.value) {
        lastCommittedSnapshot.value = current
        return
      }
      if (current === lastCommittedSnapshot.value) return
      historyPast.value.push(lastCommittedSnapshot.value)
      if (historyPast.value.length > MAX_HISTORY) {
        historyPast.value.shift()
      }
      historyFuture.value = []
      lastCommittedSnapshot.value = current
    }

    const scheduleHistoryCommit = (): void => {
      if (!isInitialized.value || suppressHistory || isComparingBefore.value) return
      if (historyTimeout) clearTimeout(historyTimeout)
      historyTimeout = setTimeout(() => {
        commitHistorySnapshot()
      }, 280)
    }

    const applySnapshot = (
      snapshot: Partial<OverlayStyleSnapshot>,
      options?: { recordHistory?: boolean; save?: boolean },
    ): void => {
      const record = options?.recordHistory !== false
      const shouldSave = options?.save !== false
      if (isComparingBefore.value) {
        isComparingBefore.value = false
        compareAfterSnapshot.value = null
      }
      if (record) {
        if (historyTimeout) {
          clearTimeout(historyTimeout)
          historyTimeout = null
        }
        commitHistorySnapshot()
      }
      suppressHistory = true
      applyRawSnapshot(snapshot)
      const serialized = JSON.stringify(getSnapshot())
      if (record && serialized !== lastCommittedSnapshot.value) {
        historyPast.value.push(lastCommittedSnapshot.value)
        if (historyPast.value.length > MAX_HISTORY) historyPast.value.shift()
        historyFuture.value = []
      }
      lastCommittedSnapshot.value = serialized
      nextTick(() => {
        suppressHistory = false
        if (shouldSave) debouncedSaveSettings()
      })
    }

    const canUndo = computed(() => historyPast.value.length > 0)
    const canRedo = computed(() => historyFuture.value.length > 0)

    const undo = (): boolean => {
      if (!historyPast.value.length) return false
      if (isComparingBefore.value) setCompareBefore(false)
      if (historyTimeout) {
        clearTimeout(historyTimeout)
        historyTimeout = null
      }
      const prevRaw = historyPast.value.pop()!
      const currentRaw = JSON.stringify(getSnapshot())
      historyFuture.value.push(currentRaw)
      suppressHistory = true
      applyRawSnapshot(JSON.parse(prevRaw) as OverlayStyleSnapshot)
      lastCommittedSnapshot.value = prevRaw
      nextTick(() => {
        suppressHistory = false
        debouncedSaveSettings()
      })
      return true
    }

    const redo = (): boolean => {
      if (!historyFuture.value.length) return false
      if (isComparingBefore.value) setCompareBefore(false)
      if (historyTimeout) {
        clearTimeout(historyTimeout)
        historyTimeout = null
      }
      const nextRaw = historyFuture.value.pop()!
      const currentRaw = JSON.stringify(getSnapshot())
      historyPast.value.push(currentRaw)
      suppressHistory = true
      applyRawSnapshot(JSON.parse(nextRaw) as OverlayStyleSnapshot)
      lastCommittedSnapshot.value = nextRaw
      nextTick(() => {
        suppressHistory = false
        debouncedSaveSettings()
      })
      return true
    }

    const hasBaselineChanges = computed(() => {
      if (!baselineSnapshot.value) return false
      return JSON.stringify(getSnapshot()) !== JSON.stringify(baselineSnapshot.value)
    })

    const setCompareBefore = (active: boolean): void => {
      if (!baselineSnapshot.value || isComparingBefore.value === active) return
      suppressHistory = true
      if (active) {
        compareAfterSnapshot.value = getSnapshot()
        isComparingBefore.value = true
        applyRawSnapshot(baselineSnapshot.value)
      } else {
        isComparingBefore.value = false
        if (compareAfterSnapshot.value) {
          applyRawSnapshot(compareAfterSnapshot.value)
          compareAfterSnapshot.value = null
        }
      }
      nextTick(() => {
        suppressHistory = false
      })
    }

    const toggleCompareBefore = (): void => {
      setCompareBefore(!isComparingBefore.value)
    }

    const saveSettingsToServer = async (): Promise<void> => {
      if (!isInitialized.value || isComparingBefore.value) return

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
          autoAccentMode: autoAccentMode.value,
          animationsEnabled: animationsEnabled.value,
          disabledShieldIndicator: disabledShieldIndicator.value,
          agentRoleOverride: agentRoleOverride.value,
          camBarWidth: camBarWidth.value,
          cornerPosition: cornerPosition.value,
          disabledAccentBar: disabledAccentBar.value,
        }

        if (activeOverlayId.value) {
          await axios.patch(
            `${backendUrl}/api/users/me/overlays/${activeOverlayId.value}`,
            settings,
            { withCredentials: true },
          )
        } else {
          const { data } = await axios.post(`${backendUrl}/api/users/me/overlay`, settings, {
            withCredentials: true,
          })
          if (data?.settings?.id) {
            activeOverlayId.value = String(data.settings.id)
          }
        }

        hasPendingChanges.value = false
      } catch (error) {
        console.error('Failed to save overlay settings:', error)
      }
    }

    const loadOverlays = async (): Promise<void> => {
      overlaysLoading.value = true
      try {
        const { data } = await axios.get(`${backendUrl}/api/users/me/overlays`, {
          withCredentials: true,
        })
        const items: SavedOverlayRecord[] = Array.isArray(data?.overlays) ? data.overlays : []
        overlaysList.value = items
        if (!items.length) return
        const match = items.find((o) => o.id === activeOverlayId.value) ?? items[0]!
        activeOverlayId.value = match.id
      } catch (error) {
        console.error('Failed to load overlays:', error)
      } finally {
        overlaysLoading.value = false
      }
    }

    const switchOverlay = (id: string): void => {
      const target = overlaysList.value.find((o) => o.id === id)
      if (!target) return
      activeOverlayId.value = target.id
      applySnapshot(target, { recordHistory: true, save: false })
      baselineSnapshot.value = getSnapshot()
    }

    const createOverlay = async (name: string): Promise<boolean> => {
      try {
        const snapshot = getSnapshot()
        const { data } = await axios.post(
          `${backendUrl}/api/users/me/overlays`,
          { ...snapshot, name: name.trim() || 'Overlay' },
          { withCredentials: true },
        )
        const created = data?.settings as SavedOverlayRecord | undefined
        if (created?.id) {
          overlaysList.value = [...overlaysList.value, created]
          activeOverlayId.value = created.id
          return true
        }
        return false
      } catch (error) {
        console.error('Failed to create overlay:', error)
        return false
      }
    }

    const renameOverlay = async (id: string, name: string): Promise<boolean> => {
      const trimmed = name.trim()
      if (!trimmed) return false
      try {
        const { data } = await axios.patch(
          `${backendUrl}/api/users/me/overlays/${id}`,
          { name: trimmed },
          { withCredentials: true },
        )
        const updated = data?.settings as SavedOverlayRecord | undefined
        overlaysList.value = overlaysList.value.map((o) =>
          o.id === id ? { ...o, ...(updated ?? {}), name: trimmed } : o,
        )
        return true
      } catch (error) {
        console.error('Failed to rename overlay:', error)
        return false
      }
    }

    const deleteOverlay = async (id: string): Promise<boolean> => {
      if (overlaysList.value.length <= 1) return false
      try {
        await axios.delete(`${backendUrl}/api/users/me/overlays/${id}`, {
          withCredentials: true,
        })
        overlaysList.value = overlaysList.value.filter((o) => o.id !== id)
        if (activeOverlayId.value === id && overlaysList.value[0]) {
          switchOverlay(overlaysList.value[0].id)
        }
        return true
      } catch (error) {
        console.error('Failed to delete overlay:', error)
        return false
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
        autoAccentMode,
        animationsEnabled,
        disabledShieldIndicator,
        agentRoleOverride,
        camBarWidth,
        cornerPosition,
        disabledAccentBar,
      ]

      settingsToWatch.forEach((setting) => {
        watch(setting, () => {
          if (suppressHistory || isComparingBefore.value) return
          scheduleHistoryCommit()
          debouncedSaveSettings()
        })
      })

      setTimeout(() => {
        const initial = getSnapshot()
        lastCommittedSnapshot.value = JSON.stringify(initial)
        baselineSnapshot.value = initial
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
      autoAccentMode.value = valorantOverlayDefaults.autoAccentMode
      animationsEnabled.value = valorantOverlayDefaults.animationsEnabled
      disabledShieldIndicator.value = valorantOverlayDefaults.disabledShieldIndicator
      agentRoleOverride.value = valorantOverlayDefaults.agentRoleOverride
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
      if (historyTimeout) {
        clearTimeout(historyTimeout)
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
      autoAccentMode,
      animationsEnabled,
      disabledShieldIndicator,
      agentRoleOverride,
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
      activeOverlayId,
      overlaysList,
      overlaysLoading,
      loadOverlays,
      switchOverlay,
      createOverlay,
      renameOverlay,
      deleteOverlay,
      getSnapshot,
      applySnapshot,
      canUndo,
      canRedo,
      undo,
      redo,
      hasBaselineChanges,
      isComparingBefore,
      setCompareBefore,
      toggleCompareBefore,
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
