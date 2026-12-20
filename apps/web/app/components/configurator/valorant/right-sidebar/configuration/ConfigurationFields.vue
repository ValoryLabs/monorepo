<script setup lang="ts">
import { SelectFont, SelectLayout, SelectRank } from '@/components/ui'
import { ValorantRoleIcon } from '@/components/icons'
import SelectOverlayLanguage from '@/components/ui/SelectOverlayLanguage.vue'
import { ColorPicker } from '@/components/ui/color-picker'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SwitchToggle } from '@/components/ui/switch-toggle'
import { Slider } from '@/components/ui/slider'
import {
  blurCapableCustomPresets,
  isCustomPresetStyle,
  lastMatchCustomPresets,
  progressCapableCustomPresets,
  rankMetaCustomPresets,
  shadowCapableCustomPresets,
} from '@/constants/valorantCustomPresets'
import type { valorantOverlayDefaults } from '@/constants/valorantOverlayDefaults'
import { tickerFields } from '@/constants/valorantSession'
import { valorantColorThemes, type ValorantColorTheme } from '@/constants/valorantThemes'
import { AGENT_ROLE_COLOR } from '@/utils/agentRoles'
import { capsuleColorModes } from '@/utils/capsuleColor'
import { getContrastRatio, suggestLegibleTextColor } from '@/utils/colorContrast'
import { overlayBackground, progressBackground } from '@/utils/overlayColor'
import { AlertTriangle } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { ConfigurationContent, ConfigurationRoot, ConfigurationSection } from '.'

const props = defineProps<{ settings: typeof valorantOverlayDefaults }>()
const { t } = useI18n()
const fieldId = useId()
const {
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
  overlayStyle,
  goalTier,
  tickerMask,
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
  disabledProgress,
  disabledWinLose,
} = toRefs(props.settings)

const applyTheme = (theme: ValorantColorTheme) => {
  backgroundColor.value = theme.backgroundColor
  textColor.value = theme.textColor
  primaryTextColor.value = theme.primaryTextColor
  progressColor.value = theme.progressColor
  progressBgColor.value = theme.progressBgColor
  winColor.value = theme.winColor
  loseColor.value = theme.loseColor
  if (theme.capsuleColor) capsuleColor.value = theme.capsuleColor
  if (theme.disabledBackground !== undefined) disabledBackground.value = theme.disabledBackground
  if (theme.disabledBorder !== undefined) disabledBorder.value = theme.disabledBorder
  if (theme.disabledBlur !== undefined) disabledBlur.value = theme.disabledBlur
  if (theme.disabledShadow !== undefined) disabledShadow.value = theme.disabledShadow
  if (theme.disabledGlowEffect !== undefined) disabledGlowEffect.value = theme.disabledGlowEffect
}

const isThemeActive = (theme: ValorantColorTheme) =>
  backgroundColor.value.toUpperCase() === theme.backgroundColor.toUpperCase() &&
  primaryTextColor.value.toUpperCase() === theme.primaryTextColor.toUpperCase() &&
  textColor.value.toUpperCase() === theme.textColor.toUpperCase()

const textContrastRatio = computed(() => {
  if (disabledBackground.value || overlayStyle.value === 'minimal') return null
  const bg = overlayBackground(backgroundColor.value, overlayStyle.value)
  return getContrastRatio(textColor.value, bg)
})

const primaryContrastRatio = computed(() => {
  if (disabledBackground.value) return null
  const bg = overlayBackground(backgroundColor.value, overlayStyle.value)
  return getContrastRatio(primaryTextColor.value, bg)
})

const capsuleContrastRatio = computed(() => {
  if (overlayStyle.value !== 'split_capsule' || capsuleColorMode.value !== 'static') return null
  return getContrastRatio(textColor.value, capsuleColor.value)
})

const fixTextContrast = () => {
  const bg =
    overlayStyle.value === 'split_capsule' && capsuleColorMode.value === 'static'
      ? capsuleColor.value
      : overlayBackground(backgroundColor.value, overlayStyle.value)
  textColor.value = suggestLegibleTextColor(bg)
}

const fixPrimaryContrast = () => {
  const bg = overlayBackground(backgroundColor.value, overlayStyle.value)
  primaryTextColor.value = suggestLegibleTextColor(bg)
}
</script>

<template>
  <ConfigurationRoot>
    <!-- Style section -->
    <ConfigurationSection
      accordion
      accordion-value="Presets"
      :label="t('components.selectLayout.title')"
      :summary="t(`components.selectLayout.${overlayStyle}`)"
    >
      <SelectLayout v-model="overlayStyle" />
    </ConfigurationSection>

    <!-- 1-click Color Themes -->
    <ConfigurationSection
      accordion
      accordion-value="Themes"
      :label="t('sidebar.studio.themes')"
    >
      <div class="grid grid-cols-2 gap-1.5">
        <button
          v-for="theme in valorantColorThemes"
          :key="theme.id"
          type="button"
          class="flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs transition-[border-color,background-color,transform] duration-150 active:scale-[0.97]"
          :class="
            isThemeActive(theme)
              ? 'border-white/70 bg-white/10 text-white'
              : 'border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25 hover:bg-white/5'
          "
          @click="applyTheme(theme)"
        >
          <span
            class="flex shrink-0 -space-x-1"
            aria-hidden="true"
          >
            <span
              class="size-3.5 rounded-full border border-white/20"
              :style="{ backgroundColor: theme.backgroundColor }"
            />
            <span
              class="size-3.5 rounded-full border border-white/20"
              :style="{ backgroundColor: theme.primaryTextColor }"
            />
            <span
              class="size-3.5 rounded-full border border-white/20"
              :style="{ backgroundColor: theme.winColor }"
            />
          </span>
          <span class="truncate">{{ theme.name }}</span>
        </button>
      </div>
      <div class="mt-2 flex flex-col gap-2 border-t border-white/10 pt-2.5">
        <ConfigurationContent>
          <Label :for="`${fieldId}-autoAccentMode`">
            {{ t('sidebar.studio.autoAccent') }}
          </Label>
          <Select v-model="autoAccentMode">
            <SelectTrigger :id="`${fieldId}-autoAccentMode`" class="w-full cursor-pointer">
              <SelectValue class="flex-1">
                {{ t(`sidebar.studio.autoAccentModes.${autoAccentMode}`) }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent class="w-[var(--reka-select-trigger-width)]">
              <SelectGroup>
                <SelectItem
                  v-for="mode in ['off', 'rank', 'agent']"
                  :key="mode"
                  :value="mode"
                  class="cursor-pointer data-[state=checked]:bg-white/10"
                >
                  {{ t(`sidebar.studio.autoAccentModes.${mode}`) }}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </ConfigurationContent>
        <ConfigurationContent>
          <Label :for="`${fieldId}-animationsEnabled`">
            {{ t('sidebar.studio.liveAnimations') }}
          </Label>
          <SwitchToggle
            :id="`${fieldId}-animationsEnabled`"
            :model-value="!animationsEnabled"
            @update:model-value="animationsEnabled = !$event"
          />
        </ConfigurationContent>
        <ConfigurationContent>
          <Label :for="`${fieldId}-shieldIndicator`">
            {{ t('sidebar.studio.shieldIndicator') }}
          </Label>
          <SwitchToggle
            :id="`${fieldId}-shieldIndicator`"
            v-model="disabledShieldIndicator"
          />
        </ConfigurationContent>
      </div>
    </ConfigurationSection>

    <ConfigurationSection v-if="overlayStyle === 'rank_goal'">
      <Label :for="`${fieldId}-tier`">{{ t('components.selectLayout.rank_goal') }}</Label>
      <SelectRank :id="`${fieldId}-tier`" v-model="goalTier" />
    </ConfigurationSection>
    <ConfigurationSection
      v-if="overlayStyle === 'ticker'"
      accordion
      accordion-value="TickerFields"
      :label="t('sidebar.configuration.settings.label.tickerFields')"
    >
      <ConfigurationContent v-for="field in tickerFields" :key="field.bit">
        <Label :for="`${fieldId}-ticker-${field.bit}`">{{ field.label }}</Label>
        <SwitchToggle
          :id="`${fieldId}-ticker-${field.bit}`"
          :model-value="(tickerMask & field.bit) === 0"
          :disabled="tickerMask === field.bit"
          @update:model-value="tickerMask = tickerMask ^ field.bit"
        />
      </ConfigurationContent>
    </ConfigurationSection>

    <ConfigurationSection
      v-if="overlayStyle === 'agent_role_badge'"
      accordion
      accordion-value="AgentRole"
      :label="t('sidebar.studio.agentRole')"
      :summary="t(`sidebar.studio.agentRoles.${agentRoleOverride}`)"
    >
      <div class="grid grid-cols-2 gap-1.5">
        <button
          v-for="role in ['auto', 'duelist', 'controller', 'initiator', 'sentinel'] as const"
          :key="role"
          type="button"
          class="flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-[border-color,background-color,transform] duration-150 active:scale-[0.97]"
          :class="[
            role === 'auto' && 'col-span-2',
            agentRoleOverride === role
              ? 'border-white/70 bg-white/10 font-medium text-white'
              : 'border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25 hover:bg-white/5',
          ]"
          @click="agentRoleOverride = role"
        >
          <span
            v-if="role === 'auto'"
            class="size-3.5 shrink-0 rounded-full border border-white/25 bg-zinc-500/40"
            aria-hidden="true"
          />
          <ValorantRoleIcon
            v-else
            :role="role"
            class="size-3.5 shrink-0"
            :style="{ color: AGENT_ROLE_COLOR[role] }"
          />
          <span class="truncate">{{ t(`sidebar.studio.agentRoles.${role}`) }}</span>
        </button>
      </div>
    </ConfigurationSection>

    <ConfigurationSection
      v-if="overlayStyle === 'split_capsule'"
      accordion
      accordion-value="SplitCapsule"
      :label="t('sidebar.configuration.settings.label.capsule')"
      :summary="t(`sidebar.configuration.settings.capsuleColorModes.${capsuleColorMode}`)"
    >
      <ConfigurationContent>
        <Label :for="`${fieldId}-capsuleColorMode`">
          {{ t('sidebar.configuration.settings.capsuleColorMode') }}
        </Label>
        <Select v-model="capsuleColorMode">
          <SelectTrigger
            :id="`${fieldId}-capsuleColorMode`"
            class="w-full cursor-pointer data-[state=open]:border-white/25 data-[state=open]:bg-white/5 motion-safe:[&>svg]:transition-transform motion-safe:[&>svg]:duration-150 data-[state=open]:[&>svg]:rotate-180"
          >
            <SelectValue class="flex-1">
              {{ t(`sidebar.configuration.settings.capsuleColorModes.${capsuleColorMode}`) }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent class="w-[var(--reka-select-trigger-width)]">
            <SelectGroup>
              <SelectItem
                v-for="mode in capsuleColorModes"
                :key="mode"
                :value="mode"
                :text-value="t(`sidebar.configuration.settings.capsuleColorModes.${mode}`)"
                class="cursor-pointer data-[state=checked]:bg-white/10"
              >
                {{ t(`sidebar.configuration.settings.capsuleColorModes.${mode}`) }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </ConfigurationContent>
      <ConfigurationContent v-if="capsuleColorMode === 'accent'">
        <Label :for="`${fieldId}-capsuleAccentColor`">
          {{ t('sidebar.configuration.settings.capsuleAccentColor') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-capsuleAccentColor`"
          v-model="progressColor"
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <ConfigurationContent v-else-if="capsuleColorMode !== 'rank'">
        <Label :for="`${fieldId}-capsuleColor`">
          {{
            t(
              capsuleColorMode === 'static'
                ? 'sidebar.configuration.settings.capsuleColor'
                : 'sidebar.configuration.settings.capsuleFallbackColor',
            )
          }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-capsuleColor`"
          v-model="capsuleColor"
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
    </ConfigurationSection>

    <ConfigurationSection
      v-if="overlayStyle === 'corner_tag'"
      accordion
      accordion-value="CornerTag"
      :label="t('sidebar.configuration.settings.label.cornerTag')"
      :summary="t(`sidebar.configuration.settings.cornerPositions.${cornerPosition}`)"
    >
      <ConfigurationContent>
        <Label :for="`${fieldId}-cornerPosition`">
          {{ t('sidebar.configuration.settings.cornerPosition') }}
        </Label>
        <Select v-model="cornerPosition">
          <SelectTrigger
            :id="`${fieldId}-cornerPosition`"
            class="w-full cursor-pointer data-[state=open]:border-white/25 data-[state=open]:bg-white/5 motion-safe:[&>svg]:transition-transform motion-safe:[&>svg]:duration-150 data-[state=open]:[&>svg]:rotate-180"
          >
            <SelectValue class="flex-1">
              {{ t(`sidebar.configuration.settings.cornerPositions.${cornerPosition}`) }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent class="w-[var(--reka-select-trigger-width)]">
            <SelectGroup>
              <SelectItem
                v-for="pos in ['top_right', 'top_left', 'bottom_right', 'bottom_left', 'none']"
                :key="pos"
                :value="pos"
                :text-value="t(`sidebar.configuration.settings.cornerPositions.${pos}`)"
                class="cursor-pointer data-[state=checked]:bg-white/10"
              >
                {{ t(`sidebar.configuration.settings.cornerPositions.${pos}`) }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </ConfigurationContent>
      <ConfigurationContent class="flex items-center space-x-2">
        <Label for="cornerAccentBar">
          {{ t('sidebar.configuration.settings.disableLeftBar') }}
        </Label>
        <SwitchToggle id="cornerAccentBar" v-model="disabledAccentBar" />
      </ConfigurationContent>
    </ConfigurationSection>

    <ConfigurationSection
      v-if="overlayStyle === 'pure_type'"
      accordion
      accordion-value="PureType"
      :label="t('sidebar.configuration.settings.label.pureType')"
    >
      <ConfigurationContent class="flex items-center space-x-2">
        <Label for="pureTypeAccentBar">
          {{ t('sidebar.configuration.settings.disableAccentBar') }}
        </Label>
        <SwitchToggle id="pureTypeAccentBar" v-model="disabledAccentBar" />
      </ConfigurationContent>
    </ConfigurationSection>

    <ConfigurationSection
      v-if="overlayStyle === 'cam_frame_bar'"
      accordion
      accordion-value="CamFrameBar"
      :label="t('sidebar.configuration.settings.label.camFrameBar')"
      :summary="`${camBarWidth} px`"
    >
      <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between text-xs">
          <Label :for="`${fieldId}-camBarWidth`">
            {{ t('sidebar.configuration.settings.camBarWidth') }}
          </Label>
          <span class="text-second font-medium tabular-nums">{{ camBarWidth }} px</span>
        </div>
        <Slider
          :id="`${fieldId}-camBarWidth`"
          :model-value="[camBarWidth]"
          :min="240"
          :max="800"
          :step="10"
          @update:model-value="(val) => { if (val?.[0] != null) camBarWidth = val[0] }"
        />
      </div>
    </ConfigurationSection>

    <!-- Background section -->
    <ConfigurationSection
      :accordion="true"
      accordion-value="Background"
      :label="t('sidebar.configuration.settings.label.background')"
    >
      <ConfigurationContent>
        <Label :for="`${fieldId}-backgroundColor`">
          {{ t('sidebar.configuration.settings.backgroundColor') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-backgroundColor`"
          :model-value="overlayBackground(backgroundColor, overlayStyle)"
          @update:model-value="backgroundColor = $event"
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <ConfigurationContent class="flex items-center space-x-2">
        <Label for="background">
          {{ t('sidebar.configuration.settings.disableBackground') }}
        </Label>
        <SwitchToggle id="background" v-model="disabledBackground" />
      </ConfigurationContent>
      <ConfigurationContent v-if="overlayStyle === 'old'" class="flex items-center space-x-2">
        <Label for="backgroundGradient">
          {{ t('sidebar.configuration.settings.disableBackgroundGradient') }}
        </Label>
        <SwitchToggle id="backgroundGradient" v-model="disabledBackgroundGradient" />
      </ConfigurationContent>
      <ConfigurationContent v-if="overlayStyle !== 'old'" class="flex items-center space-x-2">
        <Label for="disableBorder">
          {{ t('sidebar.configuration.settings.disableBorder') }}
        </Label>
        <SwitchToggle id="disableBorder" :disabled="disabledBackground" v-model="disabledBorder" />
      </ConfigurationContent>
      <ConfigurationContent
        v-if="
          overlayStyle !== 'old' &&
          (!isCustomPresetStyle(overlayStyle) || blurCapableCustomPresets.includes(overlayStyle))
        "
        class="flex items-center space-x-2"
      >
        <Label for="disableBlur">
          {{ t('sidebar.configuration.settings.disableBlur') }}
        </Label>
        <SwitchToggle id="disableBlur" v-model="disabledBlur" />
      </ConfigurationContent>
      <ConfigurationContent
        v-if="isCustomPresetStyle(overlayStyle) && shadowCapableCustomPresets.includes(overlayStyle)"
        class="flex items-center space-x-2"
      >
        <Label for="disableShadow">
          {{ t('sidebar.configuration.settings.disableShadow') }}
        </Label>
        <SwitchToggle id="disableShadow" v-model="disabledShadow" />
      </ConfigurationContent>

      <!-- Glow effect section -->
      <ConfigurationContent class="flex items-center space-x-2" v-if="overlayStyle !== 'old'">
        <Label for="glowEffect">
          {{ t('sidebar.configuration.settings.glowEffect') }}
        </Label>
        <SwitchToggle id="glowEffect" v-model="disabledGlowEffect" />
      </ConfigurationContent>
    </ConfigurationSection>

    <!-- Rank section -->
    <ConfigurationSection
      :accordion="true"
      accordion-value="Rank"
      :label="t('sidebar.configuration.settings.label.rank')"
      v-if="
        overlayStyle === 'minimal' ||
        (isCustomPresetStyle(overlayStyle) && rankMetaCustomPresets.includes(overlayStyle)) ||
        overlayStyle === 'tactical_bracket'
      "
    >
      <ConfigurationContent
        v-if="overlayStyle === 'minimal' || overlayStyle === 'peak_vs_now'"
        class="flex items-center space-x-2"
      >
        <Label for="peakRR">
          {{ t('sidebar.configuration.settings.peakRR') }}
        </Label>
        <SwitchToggle id="peakRR" v-model="disabledPeakRR" />
      </ConfigurationContent>
      <ConfigurationContent
        v-if="overlayStyle === 'minimal' || overlayStyle === 'peak_vs_now'"
        class="flex items-center space-x-2"
      >
        <Label for="peakRankIcon">
          {{ t('sidebar.configuration.settings.peakRankIcon') }}
        </Label>
        <SwitchToggle id="peakRankIcon" v-model="disabledPeakRankIcon" />
      </ConfigurationContent>
      <ConfigurationContent class="flex items-center space-x-2">
        <Label for="leaderboardPlace">
          {{ t('sidebar.configuration.settings.leaderboardPlace') }}
        </Label>
        <SwitchToggle id="leaderboardPlace" v-model="disabledLeaderboardPlace" />
      </ConfigurationContent>
    </ConfigurationSection>

    <!-- Text section -->
    <ConfigurationSection
      :label="t('sidebar.configuration.settings.label.text')"
      :accordion="true"
      accordion-value="Text"
    >
      <ConfigurationContent>
        <Label> {{ t('sidebar.configuration.settings.font') }}</Label>
        <SelectFont v-model="overlayFont" />
      </ConfigurationContent>
      <ConfigurationContent>
        <Label :for="`${fieldId}-overlayLanguage`">
          {{ t('sidebar.configuration.settings.overlayLanguage') }}
        </Label>
        <SelectOverlayLanguage :id="`${fieldId}-overlayLanguage`" v-model="overlayLanguage" />
      </ConfigurationContent>
      <ConfigurationContent v-if="overlayStyle !== 'minimal'">
        <Label :for="`${fieldId}-textColor`">
          {{ t('sidebar.configuration.settings.text') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-textColor`"
          v-model="textColor"
          :contrast-against="
            disabledBackground
              ? undefined
              : overlayStyle === 'split_capsule' && capsuleColorMode === 'static'
                ? capsuleColor
                : overlayBackground(backgroundColor, overlayStyle)
          "
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <div
        v-if="
          (textContrastRatio !== null && textContrastRatio < 4.5) ||
          (capsuleContrastRatio !== null && capsuleContrastRatio < 4.5)
        "
        class="flex items-center justify-between gap-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-2.5 py-1.5 text-[11px] text-amber-200"
      >
        <span class="inline-flex items-center gap-1.5">
          <AlertTriangle class="size-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          {{ t('sidebar.studio.lowContrast') }}
          <span class="font-mono tabular-nums">
            {{
              (
                Math.min(
                  textContrastRatio ?? 21,
                  capsuleContrastRatio ?? 21,
                )
              ).toFixed(1)
            }}:1
          </span>
        </span>
        <button
          type="button"
          class="cursor-pointer rounded bg-amber-300/20 px-1.5 py-0.5 font-medium text-amber-100 transition-colors hover:bg-amber-300/30"
          @click="fixTextContrast"
        >
          {{ t('sidebar.studio.fixContrast') }}
        </button>
      </div>
      <ConfigurationContent>
        <Label :for="`${fieldId}-primaryTextColor`">
          {{ t('sidebar.configuration.settings.primary') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-primaryTextColor`"
          v-model="primaryTextColor"
          :contrast-against="
            disabledBackground ? undefined : overlayBackground(backgroundColor, overlayStyle)
          "
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <div
        v-if="primaryContrastRatio !== null && primaryContrastRatio < 4.5"
        class="flex items-center justify-between gap-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-2.5 py-1.5 text-[11px] text-amber-200"
      >
        <span class="inline-flex items-center gap-1.5">
          <AlertTriangle class="size-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          {{ t('sidebar.studio.lowContrast') }}
          <span class="font-mono tabular-nums">{{ primaryContrastRatio.toFixed(1) }}:1</span>
        </span>
        <button
          type="button"
          class="cursor-pointer rounded bg-amber-300/20 px-1.5 py-0.5 font-medium text-amber-100 transition-colors hover:bg-amber-300/30"
          @click="fixPrimaryContrast"
        >
          {{ t('sidebar.studio.fixContrast') }}
        </button>
      </div>
    </ConfigurationSection>

    <!-- Win/lose section -->
    <ConfigurationSection
      v-if="!['rank_goal', 'ticker'].includes(overlayStyle)"
      :label="t('sidebar.configuration.settings.label.winLose')"
      :accordion="true"
      accordion-value="Win-Lose"
    >
      <ConfigurationContent>
        <Label :for="`${fieldId}-winColor`">
          {{ t('sidebar.configuration.settings.winColor') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-winColor`"
          v-model="winColor"
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <ConfigurationContent>
        <Label :for="`${fieldId}-loseColor`">
          {{ t('sidebar.configuration.settings.loseColor') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-loseColor`"
          v-model="loseColor"
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <ConfigurationContent
        v-if="!['rank_goal', 'ticker', 'last_match', 'alerts'].includes(overlayStyle)"
        class="flex items-center space-x-2"
      >
        <Label for="winLose">
          {{ t('sidebar.configuration.settings.disableWinLose') }}
        </Label>
        <SwitchToggle id="winLose" v-model="disabledWinLose" />
      </ConfigurationContent>
      <ConfigurationContent
        class="flex items-center space-x-2"
        v-if="
          ['old', 'last_match', 'session', 'history', 'form'].includes(overlayStyle) ||
          (isCustomPresetStyle(overlayStyle) && lastMatchCustomPresets.includes(overlayStyle))
        "
      >
        <Label for="lastPoints">
          {{ t('sidebar.configuration.settings.disableLastMatchPoints') }}
        </Label>
        <SwitchToggle id="lastPoints" v-model="disabledLastMatchPoints" />
      </ConfigurationContent>
      <ConfigurationContent
        v-if="['session', 'form'].includes(overlayStyle)"
        class="flex items-center space-x-2"
      >
        <Label for="slotUnderline">
          {{ t('sidebar.configuration.settings.disableSlotUnderline') }}
        </Label>
        <SwitchToggle id="slotUnderline" v-model="disabledSlotUnderline" />
      </ConfigurationContent>
    </ConfigurationSection>

    <!-- Progress section -->
    <ConfigurationSection
      v-if="
        overlayStyle === 'old' ||
        overlayStyle === 'rank_goal' ||
        (isCustomPresetStyle(overlayStyle) && progressCapableCustomPresets.includes(overlayStyle))
      "
      :accordion="true"
      accordion-value="Progress"
      :label="t('sidebar.configuration.settings.label.progressbar')"
    >
      <ConfigurationContent>
        <Label :for="`${fieldId}-progressColor`">
          {{ t('sidebar.configuration.settings.progress') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-progressColor`"
          v-model="progressColor"
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <ConfigurationContent>
        <Label :for="`${fieldId}-progressBgColor`">
          {{ t('sidebar.configuration.settings.progressBackground') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-progressBgColor`"
          :model-value="progressBackground(progressBgColor, overlayStyle)"
          @update:model-value="progressBgColor = $event"
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <ConfigurationContent class="flex items-center space-x-2">
        <Label for="progress">
          {{ t('sidebar.configuration.settings.disableProgress') }}
        </Label>
        <SwitchToggle id="progress" v-model="disabledProgress" />
      </ConfigurationContent>
    </ConfigurationSection>
  </ConfigurationRoot>
</template>
