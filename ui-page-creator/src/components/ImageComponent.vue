<template>
  <img 
    :src="src" 
    :alt="alt"
    :style="computedStyles"
    @error="handleImageError"
  />
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  src: {
    type: String,
    default: 'https://via.placeholder.com/200x150'
  },
  alt: {
    type: String,
    default: 'Image'
  },
  styles: {
    type: Object,
    default: () => ({})
  }
})

const computedStyles = computed(() => ({
  width: '200px',
  height: '150px',
  margin: '10px',
  borderRadius: '4px',
  objectFit: 'cover',
  ...props.styles
}))

const handleImageError = (event) => {
  event.target.src = 'https://via.placeholder.com/200x150?text=Image+Not+Found'
}
</script>

<style scoped>
img {
  display: block;
}
</style>
