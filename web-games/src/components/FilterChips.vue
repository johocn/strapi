<script setup lang="ts">
defineProps<{ options: { value: string; label: string }[]; modelValue: string }>();
const emit = defineEmits<{ (e: "update:modelValue", value: string): void }>();
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="opt in options"
      :key="opt.value"
      :class="opt.value === modelValue ? 'chip-active' : ''"
      class="chip"
      @click="emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
