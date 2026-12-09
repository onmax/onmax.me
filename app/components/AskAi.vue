<script setup lang="ts">
// The guide's "Ask AI" menu, after the one on joyandmaxi.com: it builds a prompt that sends a chat app to the
// guide's Markdown at <path>.md, then copies it or opens ChatGPT, Claude or Gemini with it.
const { path, lang } = defineProps<{ path: string, lang: 'en' | 'es' }>()

const text = {
  en: {
    button: 'Ask AI',
    lead: 'Chat with an AI that has read this guide.',
    copy: 'Copy prompt',
    copied: 'Copied',
    open: 'Open in',
    paste: 'Paste the copied prompt there',
    prompt: (url: string) => `I'm going to Thailand. Maxi García wrote a guide for first-timers at ${url}. Read it and answer my questions from it. Link the section or official source you used, and tell me when the guide doesn't say.`
  },
  es: {
    button: 'Pregunta a una IA',
    lead: 'Habla con una IA que ha leído esta guía.',
    copy: 'Copiar prompt',
    copied: 'Copiado',
    open: 'Abrir en',
    paste: 'Pega allí el prompt copiado',
    prompt: (url: string) => `Me voy a Tailandia. Maxi García escribió una guía para primerizos en ${url}. Léela y responde mis preguntas a partir de ella. Enlaza la sección o la fuente oficial que usaste, y dime cuándo la guía no lo dice.`
  }
}

const t = computed(() => text[lang])
const prompt = computed(() => t.value.prompt(`https://onmax.me${path}.md`))
const q = computed(() => encodeURIComponent(prompt.value))
// Gemini has no documented way to prefill a prompt from a link, so its item copies the prompt and opens a new chat
const apps = computed(() => [
  { name: 'ChatGPT', icon: 'simple-icons:openai', href: `https://chatgpt.com/?hints=search&q=${q.value}` },
  { name: 'Claude', icon: 'simple-icons:claude', href: `https://claude.ai/new?q=${q.value}` },
  { name: 'Gemini', icon: 'simple-icons:googlegemini', href: 'https://gemini.google.com/app', paste: true }
])

const copied = ref<'copy' | 'gemini'>()
let reset: ReturnType<typeof setTimeout> | undefined

async function copy(kind: 'copy' | 'gemini') {
  await navigator.clipboard.writeText(prompt.value)
  copied.value = kind
  clearTimeout(reset)
  reset = setTimeout(() => (copied.value = undefined), 1800)
}
onBeforeUnmount(() => clearTimeout(reset))

const item = 'flex w-full items-center gap-2.5 rounded-sm px-2 py-1.5 text-left text-sm text-default transition-colors hover:bg-elevated focus-visible:bg-elevated focus-visible:outline-none'
</script>

<template>
  <UPopover :content="{ align: 'start', sideOffset: 6 }">
    <UButton
      :label="t.button"
      icon="lucide:sparkles"
      color="neutral"
      variant="outline"
      size="sm"
    />
    <template #content>
      <div class="w-64 p-1">
        <p class="px-2 pb-1.5 pt-1 text-xs text-muted">
          {{ t.lead }}
        </p>
        <button
          type="button"
          :class="item"
          @click="copy('copy')"
        >
          <UIcon
            :name="copied === 'copy' ? 'lucide:check' : 'lucide:copy'"
            class="size-4 shrink-0 text-muted"
          />
          {{ copied === 'copy' ? t.copied : t.copy }}
        </button>
        <a
          v-for="app in apps"
          :key="app.name"
          :href="app.href"
          target="_blank"
          rel="noopener"
          :class="item"
          @click="app.paste && copy('gemini')"
        >
          <UIcon
            :name="app.icon"
            class="size-4 shrink-0 text-muted"
          />
          <span>
            {{ t.open }} {{ app.name }}
            <span
              v-if="app.paste"
              class="block text-xs text-dimmed"
            >{{ copied === 'gemini' ? t.copied : t.paste }}</span>
          </span>
        </a>
        <p
          class="sr-only"
          aria-live="polite"
        >
          {{ copied ? t.copied : '' }}
        </p>
      </div>
    </template>
  </UPopover>
</template>
