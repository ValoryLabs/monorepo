<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from 'reka-ui'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const questions = ['account', 'riot', 'updates', 'mobile'] as const
</script>

<template>
  <section
    id="faq"
    class="landing-wrap grid items-start gap-[clamp(24px,5vw,72px)] pb-[clamp(56px,7vw,104px)] min-[761px]:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)]"
    aria-labelledby="faq-title"
  >
    <h2 id="faq-title" class="landing-section-title">{{ t('landing.faq.title') }}</h2>
    <AccordionRoot type="single" collapsible class="border-t border-[#ffffff24]">
      <AccordionItem
        v-for="question in questions"
        :key="question"
        :value="question"
        class="border-b border-[#ffffff24]"
      >
        <AccordionHeader as="h3">
          <AccordionTrigger
            class="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-5 py-4 text-start text-[17px] font-medium"
          >
            {{ t(`landing.faq.${question}.question`) }}
            <Plus
              class="flex-none text-[#b7b7bd] group-data-[state=open]:rotate-45 motion-safe:transition-transform motion-safe:duration-160 motion-safe:ease-out"
              :size="19"
              aria-hidden="true"
            />
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent
          class="overflow-hidden text-[#b7b7bd] motion-safe:data-[state=open]:animate-accordion-down motion-safe:data-[state=closed]:animate-accordion-up"
        >
          <p class="max-w-[62ch] pr-8 pb-5 leading-[1.55]">
            {{ t(`landing.faq.${question}.answer`) }}
          </p>
        </AccordionContent>
      </AccordionItem>
    </AccordionRoot>
  </section>
</template>
