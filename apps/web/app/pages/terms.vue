<script setup lang="ts">
import {
  Content,
  ContentContainer,
  ContentHeader,
  ContentPageLastMod,
  ContentPageTitle,
  ContentParagraph,
  ContentParagraphTitle,
} from '@/components/ui/content'
import { useI18n } from 'vue-i18n'

definePageMeta({ name: 'terms' })

const { t } = useI18n()

useHead({
  title: t('pages.terms'),
})
</script>

<template>
  <Content>
    <ContentHeader>
      <ContentPageTitle>{{ t('pages.terms') }}</ContentPageTitle>
      <ContentPageLastMod>{{ t('pages.termsPage.lastUpdated') }}</ContentPageLastMod>
    </ContentHeader>
    <ContentContainer>
      <ContentParagraph>{{ t('pages.termsPage.intro1') }}</ContentParagraph>
      <ContentParagraph>{{ t('pages.termsPage.intro2') }}</ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s1t') }}</ContentParagraphTitle>
      <ContentParagraph>{{ t('pages.termsPage.s1p1') }}</ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s2t') }}</ContentParagraphTitle>
      <ContentParagraph>{{ t('pages.termsPage.s2p1') }}</ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s3t') }}</ContentParagraphTitle>
      <ContentParagraph>{{ t('pages.termsPage.s3p1') }}</ContentParagraph>
      <ContentParagraph>{{ t('pages.termsPage.s3p2') }}</ContentParagraph>
      <ContentParagraph>{{ t('pages.termsPage.s3p3') }}</ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s4t') }}</ContentParagraphTitle>
      <ContentParagraph>{{ t('pages.termsPage.s4p1') }}</ContentParagraph>
      <ContentParagraph
        >{{ t('pages.termsPage.s4p2a')
        }}<strong class="text-white">contact@valory.su</strong>{{ t('pages.termsPage.s4p2b')
        }}</ContentParagraph
      >
      <ContentParagraph>{{ t('pages.termsPage.s4dmca') }}</ContentParagraph>
      <ContentParagraph>{{ t('pages.termsPage.s4p3') }}</ContentParagraph>
      <ContentParagraph>
        <ul class="list-inside list-disc space-y-2">
          <li v-for="item in 6" :key="item">{{ t(`pages.termsPage.s4li${item}`) }}</li>
        </ul>
      </ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s5t') }}</ContentParagraphTitle>
      <ContentParagraph>{{ t('pages.termsPage.s5p1') }}</ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s6t') }}</ContentParagraphTitle>
      <ContentParagraph>{{ t('pages.termsPage.s6p1') }}</ContentParagraph>
      <ContentParagraph>{{ t('pages.termsPage.s6p2') }}</ContentParagraph>
      <ContentParagraph>{{ t('pages.termsPage.s6p3') }}</ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s7t') }}</ContentParagraphTitle>
      <ContentParagraph>{{ t('pages.termsPage.s7p1') }}</ContentParagraph>
      <ContentParagraph>{{ t('pages.termsPage.s7p2') }}</ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s8t') }}</ContentParagraphTitle>
      <ContentParagraph>{{ t('pages.termsPage.s8p1') }}</ContentParagraph>
      <ContentParagraph>{{ t('pages.termsPage.s8p2') }}</ContentParagraph>
      <ContentParagraphTitle>{{ t('pages.termsPage.s9t') }}</ContentParagraphTitle>
      <ContentParagraph
        >{{ t('pages.termsPage.s9p1a')
        }}<strong class="text-white">contact@valory.su</strong></ContentParagraph
      >
    </ContentContainer>
  </Content>
</template>
