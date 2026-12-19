<template>
  <div
    class="font-landing overflow-x-clip bg-black text-[#f7f7f7] [--header-height:76px] max-[801px]:[--header-height:64px] [&_:is(#preview,#setup,#faq,#community)]:scroll-mt-[calc(var(--header-height)+12px)] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-white"
  >
    <LandingHeader />
    <main>
      <slot />
    </main>
    <LandingFooter />
  </div>
</template>
