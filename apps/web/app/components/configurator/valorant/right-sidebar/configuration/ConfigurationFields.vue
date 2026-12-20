<script setup lang="ts">
import { SelectFont, SelectLayout, SelectRank } from '@/components/ui'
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
import { capsuleColorModes } from '@/utils/capsuleColor'
import { overlayBackground, progressBackground } from '@/utils/overlayColor'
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
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
      <ConfigurationContent>
        <Label :for="`${fieldId}-primaryTextColor`">
          {{ t('sidebar.configuration.settings.primary') }}
        </Label>
        <ColorPicker
          :id="`${fieldId}-primaryTextColor`"
          v-model="primaryTextColor"
          show-value
          output-format="hex8"
        />
      </ConfigurationContent>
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
