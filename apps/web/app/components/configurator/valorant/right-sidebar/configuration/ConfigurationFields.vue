<script setup lang="ts">
import { SelectFont, SelectLayout, SelectRank } from '@/components/ui'
import { ColorPicker } from '@/components/ui/color-picker'
import { Label } from '@/components/ui/label'
import { SwitchToggle } from '@/components/ui/switch-toggle'
import {
  isCustomPresetStyle,
  lastMatchCustomPresets,
  progressCapableCustomPresets,
  rankMetaCustomPresets,
} from '@/constants/valorantCustomPresets'
import type { valorantOverlayDefaults } from '@/constants/valorantOverlayDefaults'
import { tickerFields } from '@/constants/valorantSession'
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
  winColor,
  loseColor,
  overlayStyle,
  goalTier,
  tickerMask,
  overlayFont,
  disabledPeakRR,
  disabledLeaderboardPlace,
  disabledPeakRankIcon,
  disabledBackground,
  disabledBackgroundGradient,
  disabledBorder,
  disabledGlowEffect,
  disabledLastMatchPoints,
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
