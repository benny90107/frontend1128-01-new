<template>
  <div class="flex items-center justify-center" :class="containerClass">
    <div class="relative">
      <div
        class="animate-spin rounded-full border-b-2"
        :class="[sizeClass, colorClass]"
      ></div>
      <p v-if="text" class="mt-4 text-center" :class="textColorClass">
        {{ text }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  size: {
    type: String,
    default: 'md', // sm, md, lg
    validator: (value) => ['sm', 'md', 'lg'].includes(value)
  },
  color: {
    type: String,
    default: 'purple' // purple, blue, green, red
  },
  text: {
    type: String,
    default: ''
  },
  fullScreen: {
    type: Boolean,
    default: false
  }
});

const sizeClass = computed(() => {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16'
  };
  return sizes[props.size];
});

const colorClass = computed(() => {
  const colors = {
    purple: 'border-purple-600',
    blue: 'border-blue-600',
    green: 'border-green-600',
    red: 'border-red-600'
  };
  return colors[props.color];
});

const textColorClass = computed(() => {
  const colors = {
    purple: 'text-purple-600',
    blue: 'text-blue-600',
    green: 'text-green-600',
    red: 'text-red-600'
  };
  return colors[props.color];
});

const containerClass = computed(() => {
  return props.fullScreen ? 'min-h-screen' : 'py-12';
});
</script>
