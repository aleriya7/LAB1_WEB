<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import BaseButton from '../components/BaseButton.vue';
import CartTicket from '../components/CartTicket.vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { getOrders } from '../js/api.js';
import { getPurchasedTickets, orderStorageKey } from '../js/storage.js';

defineProps({
    cart: { type: Array, required: true },
    totals: { type: Object, required: true },
    ticketLimit: { type: Number, required: true },
    cartMessage: { type: String, default: '' }
});
const emit = defineEmits(['remove-ticket', 'sync-purchased']);
const loading = ref(false);
const error = ref('');

async function loadCart() {
    loading.value = true;
    error.value = '';
    try {
        emit('sync-purchased', getPurchasedTickets(await getOrders()));
    } catch (problem) {
        error.value = 'Не удалось обновить сведения о доступных билетах.';
        console.error(error.value, problem);
    } finally {
        loading.value = false;
    }
}

function updateFromStorage(event) {
    if (event.key === orderStorageKey) loadCart();
}
onMounted(() => {
    loadCart();
    window.addEventListener('storage', updateFromStorage);
});
onUnmounted(() => window.removeEventListener('storage', updateFromStorage));
</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="loading" :error="error" @retry="loadCart" />
        <PageSection class="cart">
            <template #header><h2 class="cart__title">Ваша корзина билетов</h2></template>
            <p v-if="!cart.length">Корзина пуста. <a href="catalog.html">Выбрать концерт</a></p>
            <p v-if="totals.count >= ticketLimit" class="limit-message" role="status">
                В одном заказе можно оформить не более {{ ticketLimit }} билетов.
            </p>
            <ul class="cart__list">
                <CartTicket v-for="ticket in cart" :key="ticket.eventId + '-' + ticket.seat" :ticket="ticket"
                            @remove-ticket="emit('remove-ticket', $event)" />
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
            <BaseButton v-if="cart.length" href="checkout.html" :disabled="cart.length > ticketLimit || loading">
                Оформить заказ
            </BaseButton>
        </div>
    </div>
</template>
