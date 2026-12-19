<script setup>
defineProps({
    variant: { type: String, default: 'primary' },
    href: { type: String, default: '' },
    type: { type: String, default: 'button' },
    disabled: { type: Boolean, default: false }
});
</script>

<template>
    <a v-if="href && !disabled" :href="href" class="button" :class="'button--' + variant">
        <slot />
    </a>
    <button v-else :type="type" :disabled="disabled" class="button" :class="'button--' + variant">
        <slot />
    </button>
</template>

<style lang="scss" scoped>
@use '../assets/scss/variables' as *;

.button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: $spacing-sm $spacing-lg;
    font: inherit;
    font-weight: bold;
    text-align: center;
    text-decoration: none;
    border: 2px solid transparent;
    border-radius: $radius;
    cursor: pointer;
    transition: background-color $transition;

    &--primary {
        background-color: $color-primary;
        color: #fff;
        &:hover:not(:disabled) { background-color: $color-primary-dark; }
    }
    &--secondary {
        background: $color-surface;
        color: $color-primary-dark;
        border-color: $color-primary;
    }
    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }
}
</style>
