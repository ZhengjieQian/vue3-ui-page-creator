<template>
  <button 
    :class="buttonClass"
    :style="computedStyles"
    @click="handleClick"
  >
    {{ text }}
  </button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: {
    type: String,
    default: 'Button'
  },
  variant: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'success', 'danger'].includes(value)
  },
  styles: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['click'])

const buttonClass = computed(() => ({
  'btn': true,
  [`btn-${props.variant}`]: true
}))

const computedStyles = computed(() => ({
  padding: '10px 20px',
  margin: '10px',
  borderRadius: '4px',
  border: 'none',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '500',
  ...props.styles
}))

const handleClick = () => {
  emit('click')
}
</script>

<style scoped>
.btn {
  transition: all 0.2s ease;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-success {
  background: #27ae60;
  color: white;
}

.btn-danger {
  background: #e74c3c;
  color: white;
}
</style>
