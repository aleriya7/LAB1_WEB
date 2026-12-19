<script setup>
defineProps({
    showContact: { type: Boolean, default: false }
});
</script>

<template>
    <footer class="footer layout__footer">
        <p class="footer__text">
            © 2026 TicketShow. Все права защищены.
            <span v-if="showContact"> Служба поддержки: support@ticketshow.ru</span>
        </p>
    </footer>
</template>

<style lang="scss" scoped>
@use '../assets/scss/variables' as *;
.footer {
    padding: $spacing-md;
    background-color: $color-primary;
    color: #fff;
    text-align: center;
    border-radius: $radius;

    &__text { margin: 0; font-size: 14px; }
}
</style>
