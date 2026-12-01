<script setup lang="ts">

type ButtonProps = {
  text: string
  link?: string
  externalLink?: string
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit'
}

const router = useRouter()
const localePath = useLocalePath()

const { text, link, externalLink, onClick, disabled, type = 'button' } = defineProps<ButtonProps>()

const handleClick = () => {
  if (link && !disabled) {
    router.push(localePath(link))
  }

  if (externalLink && !disabled) {
    window.open(externalLink, '_blank')
  }

  if (onClick && !disabled) {
    onClick()
  }
}
</script>

<template>
  <button
    class="fill-button"
    :class="{ 'btn-disabled': disabled }"
    :type="type"
    :disabled="disabled"
    @click="handleClick">
    <span>{{ text }}</span>
  </button>
</template>