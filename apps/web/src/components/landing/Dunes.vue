<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ scene: 'hero' | 'closing' }>()
const distant = useTemplateRef('distant')
const ridge = useTemplateRef('ridge')
const { locale } = useI18n()
let refresh: (() => void) | undefined
// A translation can change the height of both scenes and the section between them.
if (props.scene === 'hero') watch(locale, () => refresh?.(), { flush: 'post' })
let dispose: (() => void) | undefined

onMounted(async () => {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  const section = distant.value?.parentElement
  if (!section) return

  gsap.registerPlugin(ScrollTrigger)
  refresh = () => ScrollTrigger.refresh()
  const media = gsap.matchMedia()
  const hero = props.scene === 'hero'
  dispose = () => media.revert()

  media.add(
    {
      desktop: '(min-width: 1200px)',
      small: '(max-width: 1199px)',
      reduce: '(prefers-reduced-motion: reduce)',
    },
    ({ conditions }) => {
      if (conditions?.reduce) return

      const desktop = conditions?.desktop
      const timeline = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: section,
          start: hero ? 'top top' : 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })
      const preview = section.querySelector('[data-parallax-preview]')
      if (!preview) return
      if (hero) {
        timeline
          .to(distant.value, { yPercent: desktop ? 28 : 12 }, 0)
          .to(ridge.value, { yPercent: desktop ? 4 : 5 }, 0)
        if (desktop) timeline.to(preview, { yPercent: 33 }, 0)
      } else {
        timeline
          .fromTo(distant.value, { yPercent: -12 }, { yPercent: 12 }, 0)
          .fromTo(preview, { yPercent: desktop ? -14 : -4 }, { yPercent: desktop ? 14 : 4 }, 0)
          .fromTo(ridge.value, { yPercent: 8 }, { yPercent: -6 }, 0)
      }
    },
  )
})
onBeforeUnmount(() => dispose?.())
</script>

<template>
  <div
    ref="distant"
    class="pointer-events-none absolute inset-x-0 bottom-0 -z-1 bg-[url('/home/dunes.webp')] bg-size-[100%_100%] bg-center bg-no-repeat"
    :class="
      scene === 'hero'
        ? 'h-full [mask-image:linear-gradient(black_68%,transparent)] max-[801px]:bg-size-[150%_100%]'
        : 'h-4/5 [mask-image:linear-gradient(transparent_15%,black_65%,transparent_97%)] max-[801px]:h-[54%]'
    "
    aria-hidden="true"
  ></div>
  <!-- Follow the two near crests in dunes.webp, leaving the sky behind the editor. -->
  <div
    ref="ridge"
    class="pointer-events-none absolute inset-x-0 bottom-0 z-1 bg-[url('/home/dunes.webp')] bg-size-[100%_100%] bg-center bg-no-repeat [clip-path:polygon(0_39.5%,3%_42%,7%_46.5%,12%_53%,17%_58.5%,23%_64.5%,30%_70%,37%_74.5%,44%_78.5%,51%_81%,57%_83%,64%_81.5%,70%_79%,76%_75%,82%_69%,88%_61.5%,94%_53%,97%_49.5%,100%_47.5%,100%_100%,0_100%)] [mask-image:linear-gradient(black_83%,transparent_98%)]"
    :class="
      scene === 'hero'
        ? 'h-[clamp(440px,42vw,680px)] max-[1024px]:h-[180px] max-[801px]:h-[110px]'
        : 'h-[90%] [transform:scaleX(-1)] max-[801px]:h-[54%]'
    "
    aria-hidden="true"
  ></div>
  <div
    class="pointer-events-none absolute inset-x-0 bottom-0 z-1 h-[15%] bg-[linear-gradient(transparent,black_96%)]"
    aria-hidden="true"
  ></div>
</template>
