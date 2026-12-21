<script setup>
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useTicketCartStore } from '../stores/collection.js';
import BaseButton from './BaseButton.vue';

defineProps({
    title: { type: String, required: true }
});

const cartStore = useTicketCartStore();
const { items: cart, totals, ticketLimit } = storeToRefs(cartStore);
const cartOpen = ref(false);

const links = [
    { to: '/', text: 'Главная' },
    { to: '/catalog', text: 'Афиша' },
    { to: '/collection', text: 'Мои билеты (Корзина)' },
    { to: '/checkout', text: 'Оформление заказа' },
    { to: '/registration', text: 'Регистрация' }
];
</script>

<template>
    <header class="header layout__header">
        <div class="header__top">
            <h1 class="header__title">{{ title }}</h1>
            <BaseButton variant="secondary" :aria-expanded="cartOpen" aria-controls="cart-preview"
                        @click="cartOpen = !cartOpen">Корзина: {{ totals.count }} · {{ totals.total }} руб.</BaseButton>
        </div>
        <nav class="nav" aria-label="Основное меню">
            <ul class="nav__list">
                <li v-for="link in links" :key="link.to" class="nav__item">
                    <RouterLink class="nav__link" :to="link.to">
                        {{ link.text }}
                    </RouterLink>
                </li>
            </ul>
        </nav>
        <section v-show="cartOpen" id="cart-preview" class="header__cart">
            <h2>Корзина</h2>
            <p>Билетов: {{ totals.count }} из {{ ticketLimit }}</p>
            <ul v-if="cart.length" class="header__cart-list">
                <li v-for="ticket in cart" :key="ticket.eventId + '-' + ticket.seat">
                    {{ ticket.artist }}, место {{ ticket.seat }} — {{ ticket.price }} руб.
                </li>
            </ul>
            <p v-else>Корзина пуста.</p>
            <p>Стоимость билетов: {{ totals.subtotal }} руб.</p>
            <p>Сервисный сбор (5%): {{ totals.serviceFee }} руб.</p>
            <p><strong>Итого: {{ totals.total }} руб.</strong></p>
            <p v-if="totals.count >= ticketLimit" class="limit-message">Достигнут лимит билетов.</p>
            <div class="header__cart-actions">
                <BaseButton to="/collection">Перейти в корзину</BaseButton>
                <BaseButton variant="secondary" @click="cartOpen = false">Закрыть</BaseButton>
            </div>
        </section>
    </header>
</template>

<style lang="scss" scoped>
@use '../assets/scss/variables' as *;

.header {
    padding: $spacing-md;
    background-color: $color-surface;
    border-radius: $radius;
    box-shadow: $shadow;

    &__top {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: $spacing-sm;
        margin-bottom: $spacing-sm;
    }
    &__cart {
        margin-top: $spacing-md;
        padding: $spacing-md;
        border-radius: $radius;
        background-color: $color-bg;
    }
    &__cart-list {
        margin: 0;
        padding-left: $spacing-lg;
    }
    &__cart-actions {
        display: flex;
        flex-wrap: wrap;
        gap: $spacing-sm;
    }
    &__title {
        margin: 0;
        font-size: 22px;
        color: $color-primary;
    }
}
.nav__list {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;
    margin: 0;
    padding: 0;
    list-style: none;
}
.nav__link {
    display: inline-block;
    padding: $spacing-xs $spacing-sm;
    color: $color-text;
    text-decoration: none;
    border-radius: $radius;
    transition: background-color $transition;

    &:hover, &.router-link-exact-active {
        background-color: #f0e4f7;
        color: $color-primary-dark;
    }
}
@media (min-width: 1200px) {
    .header { padding: $spacing-lg; }
}
</style>
