<template>
  <p :style="computedStyles">
    {{ text }}
  </p>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: {
    type: String,
    default: 'Sample text content'
  },
  styles: {
    type: Object,
    default: () => ({})
  }
})

const computedStyles = computed(() => ({
  fontSize: '16px',
  margin: '10px',
  lineHeight: '1.5',
  ...props.styles
}))
</script>

<style scoped>
p {
  margin: 0;
}
</style>
