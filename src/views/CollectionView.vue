<script setup>
import { storeToRefs } from 'pinia';
import BaseButton from '../components/BaseButton.vue';
import CartTicket from '../components/CartTicket.vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useTicketCartStore } from '../stores/collection.js';

const catalogStore = useCatalogStore();
const cartStore = useTicketCartStore();
const { isLoading, error } = storeToRefs(catalogStore);
const { items: cart, totals, ticketLimit, message: cartMessage } = storeToRefs(cartStore);
</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="isLoading" :error="error" @retry="catalogStore.loadCatalog" />
        <PageSection class="cart">
            <template #header><h2 class="cart__title">Ваша корзина билетов</h2></template>
            <p v-if="!cart.length">Корзина пуста. <RouterLink to="/catalog">Выбрать концерт</RouterLink></p>
            <p v-if="totals.count >= ticketLimit" class="limit-message" role="status">
                В одном заказе можно оформить не более {{ ticketLimit }} билетов.
            </p>
            <ul class="cart__list">
                <CartTicket v-for="ticket in cart" :key="ticket.eventId + '-' + ticket.seat" :ticket="ticket"
                            @remove-ticket="cartStore.removeTicket" />
            </ul>
            <template #footer><p v-if="cartMessage" role="status">{{ cartMessage }}</p></template>
        </PageSection>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">Сумма заказа</h2>
        <p>Билетов: {{ totals.count }}</p>
        <p>Стоимость билетов: {{ totals.subtotal }} руб.</p>
        <p>Сервисный сбор (5%): {{ totals.serviceFee }} руб.</p>
        <p><strong>Итого: {{ totals.total }} руб.</strong></p>
    </aside>

    <div class="cart-summary">
        <div class="cart-summary__inner">
            <p class="cart-summary__text" aria-live="polite">Итого: {{ totals.total }} руб.</p>
            <BaseButton v-if="cart.length" to="/checkout" :disabled="cart.length > ticketLimit || isLoading">
                Оформить заказ
            </BaseButton>
        </div>
    </div>
</template>
