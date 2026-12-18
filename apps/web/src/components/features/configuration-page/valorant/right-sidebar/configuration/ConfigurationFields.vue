<script setup lang="ts">
import { InputWithIcon, SelectFont, SelectLayout } from '@/components/ui'
import { ColorPicker } from '@/components/ui/color-picker'
import { Label } from '@/components/ui/label'
import { SwitchToggle } from '@/components/ui/switch-toggle'
import type { valorantOverlayDefaults } from '@/data/valorantOverlayDefaults'
import { toRefs, useId } from 'vue'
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
    <ConfigurationSection :accordion="false">
      <SelectLayout v-model="overlayStyle" />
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
        <InputWithIcon :id="`${fieldId}-backgroundColor`" v-model="backgroundColor">
          <ColorPicker v-model="backgroundColor" />
        </InputWithIcon>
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
      v-if="overlayStyle === 'minimal'"
    >
      <ConfigurationContent class="flex items-center space-x-2">
        <Label for="peakRR">
          {{ t('sidebar.configuration.settings.peakRR') }}
        </Label>
        <SwitchToggle id="peakRR" v-model="disabledPeakRR" />
      </ConfigurationContent>
      <ConfigurationContent class="flex items-center space-x-2">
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
        <InputWithIcon :id="`${fieldId}-textColor`" v-model="textColor">
          <ColorPicker v-model="textColor" />
        </InputWithIcon>
      </ConfigurationContent>
      <ConfigurationContent>
        <Label :for="`${fieldId}-primaryTextColor`">
          {{ t('sidebar.configuration.settings.primary') }}
        </Label>
        <InputWithIcon :id="`${fieldId}-primaryTextColor`" v-model="primaryTextColor">
          <ColorPicker v-model="primaryTextColor" />
        </InputWithIcon>
      </ConfigurationContent>
    </ConfigurationSection>

    <!-- Win/lose section -->
    <ConfigurationSection
      :label="t('sidebar.configuration.settings.label.winLose')"
      :accordion="true"
      accordion-value="Win-Lose"
    >
      <ConfigurationContent>
        <Label :for="`${fieldId}-winColor`">
          {{ t('sidebar.configuration.settings.winColor') }}
        </Label>
        <InputWithIcon :id="`${fieldId}-winColor`" v-model="winColor">
          <ColorPicker v-model="winColor" />
        </InputWithIcon>
      </ConfigurationContent>
      <ConfigurationContent>
        <Label :for="`${fieldId}-loseColor`">
          {{ t('sidebar.configuration.settings.loseColor') }}
        </Label>
        <InputWithIcon :id="`${fieldId}-loseColor`" v-model="loseColor">
          <ColorPicker v-model="loseColor" />
        </InputWithIcon>
      </ConfigurationContent>
      <ConfigurationContent class="flex items-center space-x-2">
        <Label for="winLose">
          {{ t('sidebar.configuration.settings.disableWinLose') }}
        </Label>
        <SwitchToggle id="winLose" v-model="disabledWinLose" />
      </ConfigurationContent>
      <ConfigurationContent class="flex items-center space-x-2" v-if="overlayStyle === 'old'">
        <Label for="lastPoints">
          {{ t('sidebar.configuration.settings.disableLastMatchPoints') }}
        </Label>
        <SwitchToggle id="lastPoints" v-model="disabledLastMatchPoints" />
      </ConfigurationContent>
    </ConfigurationSection>

    <!-- Progress section -->
    <ConfigurationSection
      v-if="overlayStyle === 'old'"
      :accordion="true"
      accordion-value="Progress"
      :label="t('sidebar.configuration.settings.label.progressbar')"
    >
      <ConfigurationContent>
        <Label :for="`${fieldId}-progressColor`">
          {{ t('sidebar.configuration.settings.progress') }}
        </Label>
        <InputWithIcon :id="`${fieldId}-progressColor`" v-model="progressColor">
          <ColorPicker v-model="progressColor" />
        </InputWithIcon>
      </ConfigurationContent>
      <ConfigurationContent>
        <Label :for="`${fieldId}-progressBgColor`">
          {{ t('sidebar.configuration.settings.progressBackground') }}
        </Label>
        <InputWithIcon :id="`${fieldId}-progressBgColor`" v-model="progressBgColor">
          <ColorPicker v-model="progressBgColor" />
        </InputWithIcon>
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
