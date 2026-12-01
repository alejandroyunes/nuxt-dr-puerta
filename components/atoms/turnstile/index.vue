<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

type TurnstileOptions = {
  sitekey: string
  action: string
  theme: 'auto'
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileOptions) => string
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const props = defineProps<{
  siteKey: string
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [token: string]
}>()

const container = ref<HTMLDivElement | null>(null)
const hasError = ref(false)
let widgetId: string | null = null
let isUnmounted = false
let scriptPromise: Promise<void> | undefined

const loadTurnstileScript = () => {
  if (window.turnstile) {
    return Promise.resolve()
  }

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.onload = () => resolve()
      script.onerror = () => {
        scriptPromise = undefined
        script.remove()
        reject(new Error('Failed to load Turnstile'))
      }
      document.head.appendChild(script)
    })
  }

  return scriptPromise
}

onMounted(async () => {
  if (!props.siteKey) {
    hasError.value = true
    return
  }

  try {
    await loadTurnstileScript()

    if (isUnmounted || !container.value || !window.turnstile) {
      return
    }

    widgetId = window.turnstile.render(container.value, {
      sitekey: props.siteKey,
      action: 'contact',
      theme: 'auto',
      callback: (token) => {
        hasError.value = false
        emit('update:modelValue', token)
      },
      'expired-callback': () => emit('update:modelValue', ''),
      'error-callback': () => {
        hasError.value = true
        emit('update:modelValue', '')
      }
    })
  } catch (error) {
    if (!isUnmounted) {
      hasError.value = true
      console.error('Failed to initialize Turnstile', error)
    }
  }
})

onBeforeUnmount(() => {
  isUnmounted = true
  emit('update:modelValue', '')

  if (widgetId && window.turnstile) {
    window.turnstile.remove(widgetId)
  }
})
</script>

<template>
  <div class="turnstile-widget">
    <div ref="container" />
    <p v-if="hasError" role="alert">{{ $t('turnstileUnavailable') }}</p>
  </div>
</template>
