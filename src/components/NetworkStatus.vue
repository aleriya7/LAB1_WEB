<script setup>
import BaseButton from './BaseButton.vue';

defineProps({
    loading: { type: Boolean, default: false },
    error: { type: String, default: '' },
    loadingText: { type: String, default: 'Загрузка данных…' },
    canRetry: { type: Boolean, default: true }
});
defineEmits(['retry']);
</script>

<template>
    <p v-if="loading" id="network-loading" role="status">{{ loadingText }}</p>
    <div v-if="error" id="network-error" role="alert">
        <p>{{ error }}</p>
        <BaseButton v-if="canRetry" @click="$emit('retry')">Повторить загрузку</BaseButton>
    </div>
</template>
