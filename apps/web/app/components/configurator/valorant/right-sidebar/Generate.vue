<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useSettingsStore, useUserStore, useValorantOverlayStore } from '@/stores'
import { decodeOverlayStyleCode, encodeOverlayStyleCode } from '@/utils/overlayShareCode'
import { useClipboard } from '@vueuse/core'
import { Check, Copy, Link2, Pencil, Plus, Trash2, X } from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { toast } from 'vue-sonner'

const { t, te } = useI18n()

const settingsStore = useSettingsStore()
const { overlayDimensions } = storeToRefs(settingsStore)
const overlayStore = useValorantOverlayStore()
const userStore = useUserStore()
const { user } = storeToRefs(userStore)

const url = computed(
  () =>
    `${window.location.origin}/overlay/${overlayStore.activeOverlayId || user?.value?.overlay_id || ''}`,
)
const { copy, copied } = useClipboard({ source: url })

const newOverlayName = ref('')
const editingOverlayId = ref<string | null>(null)
const editingOverlayName = ref('')
const creatingOverlay = ref(false)
const importInput = ref('')
const cssCopied = ref(false)
const codeCopied = ref(false)
const linkCopied = ref(false)

let codeTimer: ReturnType<typeof setTimeout> | null = null
let linkTimer: ReturnType<typeof setTimeout> | null = null
let cssTimer: ReturnType<typeof setTimeout> | null = null

const presetLabel = (style?: string) => {
  if (!style) return ''
  const key = `components.selectLayout.${style}`
  return te(key) ? t(key) : style
}

const handleCreateOverlay = async () => {
  if (creatingOverlay.value) return
  creatingOverlay.value = true
  try {
    const ok = await overlayStore.createOverlay(
      newOverlayName.value || `Overlay ${overlayStore.overlaysList.length + 1}`,
    )
    if (ok) {
      newOverlayName.value = ''
      toast.success(t('sidebar.generate.overlays.created'))
    } else {
      toast.error(t('sidebar.generate.overlays.error'))
    }
  } finally {
    creatingOverlay.value = false
  }
}

const startRename = (id: string, currentName: string) => {
  editingOverlayId.value = id
  editingOverlayName.value = currentName
}

const submitRename = async (id: string) => {
  const ok = await overlayStore.renameOverlay(id, editingOverlayName.value)
  if (ok) {
    toast.success(t('sidebar.generate.overlays.renamed'))
  }
  editingOverlayId.value = null
}

const handleDeleteOverlay = async (id: string) => {
  const ok = await overlayStore.deleteOverlay(id)
  if (ok) {
    toast.success(t('sidebar.generate.overlays.deleted'))
  }
}

watch(
  () => user.value?.id,
  (id) => {
    if (id) {
      void overlayStore.loadOverlays()
    }
  },
  { immediate: true },
)

const copyUrl = async () => {
  await copy(url.value)
  if (copied.value) toast.success(t('sidebar.generate.tooltip'))
}

const copyStyleCode = async () => {
  const code = encodeOverlayStyleCode(overlayStore.getSnapshot())
  try {
    await navigator.clipboard.writeText(code)
    codeCopied.value = true
    toast.success(t('sidebar.generate.share.copiedCode'))
    if (codeTimer) clearTimeout(codeTimer)
    codeTimer = setTimeout(() => {
      codeCopied.value = false
    }, 1800)
  } catch {
    // Ignore clipboard errors
  }
}

const copyShareLink = async () => {
  const code = encodeOverlayStyleCode(overlayStore.getSnapshot())
  const shareUrl = `${window.location.origin}/studio/valorant?style=${encodeURIComponent(code)}`
  try {
    await navigator.clipboard.writeText(shareUrl)
    linkCopied.value = true
    toast.success(t('sidebar.generate.share.copiedLink'))
    if (linkTimer) clearTimeout(linkTimer)
    linkTimer = setTimeout(() => {
      linkCopied.value = false
    }, 1800)
  } catch {
    // Ignore clipboard errors
  }
}

const importStyle = () => {
  const decoded = decodeOverlayStyleCode(importInput.value)
  if (!decoded) {
    toast.error(t('sidebar.generate.share.invalidCode'))
    return
  }
  overlayStore.applySnapshot(decoded, { recordHistory: true, save: true })
  importInput.value = ''
  toast.success(t('sidebar.generate.share.imported'))
}

interface CssToken {
  type: 'comment' | 'selector' | 'prop' | 'var' | 'hex' | 'keyword' | 'punct' | 'text'
  value: string
}

const cssLines = computed<CssToken[][]>(() => [
  [{ type: 'comment', value: '/* Valory OBS Custom CSS */' }],
  [
    { type: 'selector', value: ':root' },
    { type: 'punct', value: ' {' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'var', value: '--valory-bg' },
    { type: 'punct', value: ': ' },
    { type: 'hex', value: overlayStore.backgroundColor },
    { type: 'punct', value: ';' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'var', value: '--valory-text' },
    { type: 'punct', value: ': ' },
    { type: 'hex', value: overlayStore.textColor },
    { type: 'punct', value: ';' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'var', value: '--valory-primary' },
    { type: 'punct', value: ': ' },
    { type: 'hex', value: overlayStore.primaryTextColor },
    { type: 'punct', value: ';' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'var', value: '--valory-accent' },
    { type: 'punct', value: ': ' },
    { type: 'hex', value: overlayStore.progressColor },
    { type: 'punct', value: ';' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'var', value: '--valory-win' },
    { type: 'punct', value: ': ' },
    { type: 'hex', value: overlayStore.winColor },
    { type: 'punct', value: ';' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'var', value: '--valory-lose' },
    { type: 'punct', value: ': ' },
    { type: 'hex', value: overlayStore.loseColor },
    { type: 'punct', value: ';' },
  ],
  [{ type: 'punct', value: '}' }],
  [],
  [
    { type: 'selector', value: 'body' },
    { type: 'punct', value: ' {' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'prop', value: 'background' },
    { type: 'punct', value: ': ' },
    { type: 'keyword', value: 'transparent' },
    { type: 'text', value: ' ' },
    { type: 'selector', value: '!important' },
    { type: 'punct', value: ';' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'prop', value: 'margin' },
    { type: 'punct', value: ': ' },
    { type: 'keyword', value: '0 auto' },
    { type: 'punct', value: ';' },
  ],
  [
    { type: 'text', value: '  ' },
    { type: 'prop', value: 'overflow' },
    { type: 'punct', value: ': ' },
    { type: 'keyword', value: 'hidden' },
    { type: 'punct', value: ';' },
  ],
  [{ type: 'punct', value: '}' }],
])

const customCssSnippet = computed(() =>
  cssLines.value.map((line) => line.map((token) => token.value).join('')).join('\n'),
)

const copyCustomCss = async () => {
  try {
    await navigator.clipboard.writeText(customCssSnippet.value)
    cssCopied.value = true
    toast.success(t('sidebar.generate.css.copied'))
    if (cssTimer) clearTimeout(cssTimer)
    cssTimer = setTimeout(() => {
      cssCopied.value = false
    }, 1800)
  } catch {
    // Ignore clipboard errors
  }
}

onBeforeUnmount(() => {
  if (codeTimer) clearTimeout(codeTimer)
  if (linkTimer) clearTimeout(linkTimer)
  if (cssTimer) clearTimeout(cssTimer)
})
</script>

<template>
  <div class="flex flex-col gap-6 pt-1 pb-2">
    <!-- Overlays list -->
    <section v-if="user" class="flex flex-col gap-2">
      <div class="flex items-baseline justify-between gap-2">
        <h3 class="text-sm font-medium tracking-[-0.01em] text-zinc-100">
          {{ t('sidebar.generate.overlays.title') }}
        </h3>
        <span class="font-mono text-[11px] text-zinc-500 tabular-nums">
          {{ overlayStore.overlaysList.length || 1 }} / 10
        </span>
      </div>

      <div
        v-if="overlayStore.overlaysList.length"
        class="flex flex-col gap-1 rounded-xl border border-white/[0.08] bg-white/[0.02] p-1"
      >
        <div
          v-for="item in overlayStore.overlaysList"
          :key="item.id"
          class="group flex h-9 items-center gap-1 rounded-lg px-2 transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
          :class="
            overlayStore.activeOverlayId === item.id
              ? 'bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]'
              : 'text-zinc-300 hover:bg-white/[0.05]'
          "
        >
          <template v-if="editingOverlayId === item.id">
            <Input
              v-model="editingOverlayName"
              class="h-7 flex-1 border-white/15 bg-black/40 px-2 text-xs"
              @keydown.enter="submitRename(item.id)"
              @keydown.esc="editingOverlayId = null"
            />
            <button
              type="button"
              class="row-action text-emerald-400 hover:bg-emerald-400/15"
              @click="submitRename(item.id)"
            >
              <Check class="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="row-action"
              @click="editingOverlayId = null"
            >
              <X class="size-3.5" aria-hidden="true" />
            </button>
          </template>
          <template v-else>
            <button
              type="button"
              class="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
              @click="overlayStore.switchOverlay(item.id)"
            >
              <span
                class="size-1.5 shrink-0 rounded-full transition-colors duration-150"
                :class="overlayStore.activeOverlayId === item.id ? 'bg-[var(--valory)]' : 'bg-zinc-600'"
                aria-hidden="true"
              />
              <span class="truncate text-xs font-medium">{{ item.name }}</span>
              <span class="ml-auto shrink-0 truncate text-[11px] text-zinc-500">
                {{ presetLabel(item.overlayStyle) }}
              </span>
            </button>
            <div
              class="flex shrink-0 items-center gap-0.5 transition-opacity duration-150"
              :class="
                overlayStore.activeOverlayId === item.id
                  ? 'opacity-100'
                  : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100'
              "
            >
              <button
                type="button"
                class="row-action"
                :aria-label="t('sidebar.generate.overlays.rename')"
                @click="startRename(item.id, item.name)"
              >
                <Pencil class="size-3" aria-hidden="true" />
              </button>
              <button
                v-if="overlayStore.overlaysList.length > 1"
                type="button"
                class="row-action hover:bg-rose-500/15 hover:text-rose-300"
                :aria-label="t('sidebar.generate.overlays.delete')"
                @click="handleDeleteOverlay(item.id)"
              >
                <Trash2 class="size-3" aria-hidden="true" />
              </button>
            </div>
          </template>
        </div>
      </div>

      <div v-if="overlayStore.overlaysList.length < 10" class="flex items-center gap-2">
        <Input
          v-model="newOverlayName"
          :placeholder="t('sidebar.generate.overlays.newPlaceholder')"
          class="h-8 flex-1 border-white/[0.08] bg-white/[0.02] text-xs placeholder:text-zinc-500"
          @keydown.enter="handleCreateOverlay"
        />
        <Button
          size="sm"
          variant="secondary"
          class="h-8 shrink-0 gap-1.5 px-3 text-xs font-medium"
          :disabled="creatingOverlay"
          @click="handleCreateOverlay"
        >
          <Plus class="size-3.5" aria-hidden="true" />
          <span>{{ t('sidebar.generate.overlays.add') }}</span>
        </Button>
      </div>
    </section>

    <div class="h-px bg-white/[0.07]" aria-hidden="true" />

    <!-- OBS URL -->
    <section class="flex flex-col gap-2">
      <div class="flex items-baseline justify-between gap-2">
        <h3 class="text-sm font-medium tracking-[-0.01em] text-zinc-100">
          {{ t('sidebar.generate.title') }}
        </h3>
        <span class="font-mono text-[11px] text-zinc-500 tabular-nums">
          {{ overlayDimensions }} px
        </span>
      </div>
      <p class="text-xs leading-relaxed text-zinc-400">
        {{ t('sidebar.generate.description') }}
      </p>
      <div class="flex items-center gap-2">
        <Input
          v-model="url"
          readonly
          class="h-9 flex-1 cursor-text border-white/[0.08] bg-white/[0.02] font-mono text-[11px] text-zinc-300"
          @focus="($event.target as HTMLInputElement).select()"
        />
        <TooltipProvider :delay-duration="300">
          <Tooltip>
            <TooltipTrigger as-child>
              <button
                type="button"
                class="copy-icon-btn"
                :class="copied && 'is-copied'"
                :aria-label="t('sidebar.generate.tooltip')"
                @click="copyUrl"
              >
                <span class="icon-morph">
                  <Copy class="icon-layer size-4" :class="copied ? 'is-out' : 'is-in'" />
                  <Check
                    class="icon-layer size-4 text-emerald-400"
                    :class="copied ? 'is-in' : 'is-out'"
                  />
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent>{{ t('sidebar.generate.tooltip') }}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </section>

    <div class="h-px bg-white/[0.07]" aria-hidden="true" />

    <!-- Share & import style -->
    <section class="flex flex-col gap-2">
      <h3 class="text-sm font-medium tracking-[-0.01em] text-zinc-100">
        {{ t('sidebar.generate.share.title') }}
      </h3>
      <p class="text-xs leading-relaxed text-zinc-400">
        {{ t('sidebar.generate.share.description') }}
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          class="share-btn"
          :class="codeCopied && 'is-copied'"
          @click="copyStyleCode"
        >
          <span class="icon-morph">
            <Copy class="icon-layer size-3.5" :class="codeCopied ? 'is-out' : 'is-in'" />
            <Check
              class="icon-layer size-3.5 text-emerald-400"
              :class="codeCopied ? 'is-in' : 'is-out'"
            />
          </span>
          <span class="label-morph">
            <span class="label-layer" :class="codeCopied ? 'is-out' : 'is-in'">
              {{ t('sidebar.generate.share.copyCode') }}
            </span>
            <span class="label-layer text-emerald-300" :class="codeCopied ? 'is-in' : 'is-out'">
              {{ t('sidebar.generate.share.copiedShort') }}
            </span>
          </span>
        </button>

        <button
          type="button"
          class="share-btn"
          :class="linkCopied && 'is-copied'"
          @click="copyShareLink"
        >
          <span class="icon-morph">
            <Link2 class="icon-layer size-3.5" :class="linkCopied ? 'is-out' : 'is-in'" />
            <Check
              class="icon-layer size-3.5 text-emerald-400"
              :class="linkCopied ? 'is-in' : 'is-out'"
            />
          </span>
          <span class="label-morph">
            <span class="label-layer" :class="linkCopied ? 'is-out' : 'is-in'">
              {{ t('sidebar.generate.share.copyLink') }}
            </span>
            <span class="label-layer text-emerald-300" :class="linkCopied ? 'is-in' : 'is-out'">
              {{ t('sidebar.generate.share.copiedShort') }}
            </span>
          </span>
        </button>
      </div>
      <div class="flex items-center gap-2">
        <Input
          v-model="importInput"
          :placeholder="t('sidebar.generate.share.importPlaceholder')"
          class="h-8 flex-1 border-white/[0.08] bg-white/[0.02] text-xs placeholder:text-zinc-500"
          @keydown.enter="importStyle"
        />
        <Button
          size="sm"
          class="h-8 shrink-0 px-3 text-xs font-medium"
          @click="importStyle"
        >
          {{ t('sidebar.generate.share.importButton') }}
        </Button>
      </div>
    </section>

    <div class="h-px bg-white/[0.07]" aria-hidden="true" />

    <!-- OBS Custom CSS with Valory syntax highlighting -->
    <section class="flex flex-col gap-2">
      <div class="flex flex-col gap-1">
        <h3 class="text-sm font-medium tracking-[-0.01em] text-zinc-100">
          {{ t('sidebar.generate.css.title') }}
        </h3>
        <p class="text-xs leading-relaxed text-zinc-400">
          {{ t('sidebar.generate.css.description') }}
        </p>
      </div>

      <div class="overflow-hidden rounded-xl border border-white/[0.08] bg-[#09090b]">
        <div
          class="flex h-9 items-center justify-between border-b border-white/[0.07] bg-white/[0.02] px-3"
        >
          <span class="font-mono text-[11px] text-zinc-400">custom.css</span>
          <button
            type="button"
            class="css-copy-btn"
            :class="cssCopied && 'is-copied'"
            @click="copyCustomCss"
          >
            <span class="icon-morph">
              <Copy class="icon-layer size-3" :class="cssCopied ? 'is-out' : 'is-in'" />
              <Check
                class="icon-layer size-3 text-emerald-400"
                :class="cssCopied ? 'is-in' : 'is-out'"
              />
            </span>
            <span class="label-morph">
              <span class="label-layer" :class="cssCopied ? 'is-out' : 'is-in'">
                {{ t('sidebar.generate.css.copy') }}
              </span>
              <span class="label-layer text-emerald-300" :class="cssCopied ? 'is-in' : 'is-out'">
                {{ t('sidebar.generate.share.copiedShort') }}
              </span>
            </span>
          </button>
        </div>

        <pre class="scrollbar-thin max-h-56 overflow-x-auto overflow-y-auto px-3 py-3 font-mono text-[11.5px] leading-[1.6]"><code class="block"><div v-for="(tokens, lineIdx) in cssLines" :key="lineIdx" class="min-h-[1.6em] whitespace-pre"><template v-for="(tok, tokIdx) in tokens" :key="tokIdx"><span v-if="tok.type === 'hex'" class="tok-hex-wrap"><span class="tok-swatch" :style="{ backgroundColor: tok.value }" aria-hidden="true" /><span class="tok-hex">{{ tok.value }}</span></span><span v-else :class="`tok-${tok.type}`">{{ tok.value }}</span></template></div></code></pre>
      </div>
    </section>
  </div>
</template>

<style scoped>
.row-action {
  display: grid;
  height: 1.75rem;
  width: 1.75rem;
  cursor: pointer;
  place-items: center;
  border-radius: 0.375rem;
  color: rgb(161 161 170);
  transition:
    background-color 140ms cubic-bezier(0.23, 1, 0.32, 1),
    color 140ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 120ms cubic-bezier(0.23, 1, 0.32, 1);
}

.row-action:hover {
  background-color: rgb(255 255 255 / 0.1);
  color: rgb(255 255 255);
}

.row-action:active {
  transform: scale(0.94);
}

.copy-icon-btn {
  display: inline-grid;
  height: 2.25rem;
  width: 2.25rem;
  flex-shrink: 0;
  cursor: pointer;
  place-items: center;
  border-radius: 0.5rem;
  background-color: rgb(244 244 245);
  color: rgb(24 24 27);
  transition:
    transform 150ms cubic-bezier(0.23, 1, 0.32, 1),
    background-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
    color 160ms cubic-bezier(0.23, 1, 0.32, 1);
}

.copy-icon-btn:hover {
  background-color: rgb(228 228 231);
}

.copy-icon-btn:active {
  transform: scale(0.95);
}

.copy-icon-btn.is-copied {
  background-color: rgb(52 211 153 / 0.16);
  box-shadow: inset 0 0 0 1px rgb(52 211 153 / 0.35);
  color: rgb(52 211 153);
}

.share-btn {
  position: relative;
  display: inline-flex;
  height: 2.125rem;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  overflow: hidden;
  border-radius: 0.5rem;
  border: 1px solid rgb(255 255 255 / 0.08);
  background-color: rgb(255 255 255 / 0.04);
  padding-inline: 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: rgb(244 244 245);
  white-space: nowrap;
  transition:
    transform 150ms cubic-bezier(0.23, 1, 0.32, 1),
    background-color 160ms cubic-bezier(0.23, 1, 0.32, 1),
    border-color 160ms cubic-bezier(0.23, 1, 0.32, 1);
}

@media (hover: hover) and (pointer: fine) {
  .share-btn:hover {
    background-color: rgb(255 255 255 / 0.09);
    border-color: rgb(255 255 255 / 0.16);
  }
}

.share-btn:active {
  transform: scale(0.96);
}

.share-btn.is-copied {
  border-color: rgb(52 211 153 / 0.4);
  background-color: rgb(52 211 153 / 0.12);
}

.css-copy-btn {
  display: inline-flex;
  height: 1.625rem;
  flex-shrink: 0;
  cursor: pointer;
  align-items: center;
  gap: 0.3rem;
  border-radius: 0.375rem;
  padding-inline: 0.5rem;
  font-size: 0.7rem;
  font-weight: 500;
  color: rgb(212 212 216);
  white-space: nowrap;
  transition:
    transform 140ms cubic-bezier(0.23, 1, 0.32, 1),
    background-color 150ms cubic-bezier(0.23, 1, 0.32, 1),
    color 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.css-copy-btn:hover {
  background-color: rgb(255 255 255 / 0.08);
  color: rgb(255 255 255);
}

.css-copy-btn:active {
  transform: scale(0.95);
}

.css-copy-btn.is-copied {
  background-color: rgb(52 211 153 / 0.14);
  color: rgb(110 231 183);
}

.icon-morph,
.label-morph {
  display: inline-grid;
  place-items: center;
}

.icon-layer,
.label-layer {
  grid-area: 1 / 1;
  white-space: nowrap;
  transition:
    opacity 180ms cubic-bezier(0.23, 1, 0.32, 1),
    transform 200ms cubic-bezier(0.23, 1, 0.32, 1),
    filter 180ms cubic-bezier(0.23, 1, 0.32, 1);
}

.icon-layer.is-in,
.label-layer.is-in {
  opacity: 1;
  transform: scale(1) translateY(0);
  filter: blur(0);
}

.icon-layer.is-out {
  opacity: 0;
  transform: scale(0.65);
  filter: blur(2px);
  transition-duration: 130ms;
}

.label-layer.is-out {
  opacity: 0;
  transform: scale(0.94) translateY(3px);
  filter: blur(2px);
  transition-duration: 130ms;
}

/* Valory-native CSS syntax theme */
.tok-comment {
  color: #6b7078;
}
.tok-selector {
  color: #ff5c6b;
}
.tok-var {
  color: #e4e4e7;
}
.tok-prop {
  color: #d4d4d8;
}
.tok-keyword {
  color: #f3c677;
}
.tok-punct {
  color: #71717a;
}
.tok-hex-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  vertical-align: baseline;
}
.tok-swatch {
  display: inline-block;
  height: 0.5rem;
  width: 0.5rem;
  border-radius: 2px;
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.22);
}
.tok-hex {
  color: #7ce8ff;
}

@media (prefers-reduced-motion: reduce) {
  .icon-layer,
  .label-layer,
  .share-btn,
  .copy-icon-btn,
  .css-copy-btn,
  .row-action {
    transition-property: opacity, background-color, border-color, color;
    transform: none !important;
    filter: none !important;
  }
}
</style>
