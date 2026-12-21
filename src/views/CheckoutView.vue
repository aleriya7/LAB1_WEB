<script setup>
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import CheckoutForm from '../components/CheckoutForm.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useTicketCartStore } from '../stores/collection.js';

const router = useRouter();
const catalogStore = useCatalogStore();
const cartStore = useTicketCartStore();
const { orders, isLoading, error } = storeToRefs(catalogStore);
const { items: cart, totals, ticketLimit, isSubmitting, myOrders } = storeToRefs(cartStore);
const formError = ref('');
const history = computed(() => orders.value.filter((order) =>
    myOrders.value.some((known) => known.id === order.id)).reverse());

async function submitOrder(buyer) {
    if (isSubmitting.value) return;
    formError.value = '';
    try {
        const saved = await cartStore.completeOrder(buyer);
        router.push({ name: 'confirmation', params: { id: saved.id } });
    } catch (problem) {
        formError.value = 'Не удалось оформить заказ. ' + problem.message;
        console.error(formError.value);
    }
}
</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="isLoading || isSubmitting" :error="formError || error" :can-retry="!formError"
                       :loading-text="isSubmitting ? 'Оформление электронных билетов…' : 'Загрузка данных…'"
                       @retry="catalogStore.loadCatalog" />
        <PageSection class="checkout">
            <template #header><h2 class="checkout__title">Оформление заказа</h2></template>
            <p v-if="!cart.length && !isLoading && !error">Корзина пуста. <RouterLink to="/catalog">Выбрать концерт</RouterLink></p>

            <div v-if="cart.length">
                <h3>Билеты в заказе</h3>
                <ul>
                    <li v-for="ticket in cart" :key="ticket.eventId + '-' + ticket.seat">
                        {{ ticket.artist }}, ряд {{ ticket.row }}, место {{ ticket.seat }} — {{ ticket.price }} руб.
                        <span v-if="ticket.date"> ({{ ticket.date }}, {{ ticket.venue }})</span>
                    </li>
                </ul>
                <p>Билетов: {{ totals.count }} из {{ ticketLimit }}</p>
                <p>Стоимость билетов: {{ totals.subtotal }} руб.</p>
                <p>Сервисный сбор (5%): {{ totals.serviceFee }} руб.</p>
                <p id="checkout-total"><strong>Итого: {{ totals.total }} руб.</strong></p>
                <p v-if="cart.length > ticketLimit" class="limit-message">
                    В одном заказе можно оформить не более 6 билетов. <RouterLink to="/collection">Изменить корзину</RouterLink>
                </p>
                <CheckoutForm v-else :disabled="isLoading || isSubmitting" @submit-order="submitOrder" />
            </div>

            <template #footer>
                <section v-if="history.length" id="order-history">
                    <h3>Мои заказы</h3>
                    <div v-for="order in history" :key="order.id">
                        <h4>Заказ №{{ order.id }} — {{ order.total }} руб.</h4>
                        <p v-if="order.serviceFee !== undefined">Сервисный сбор: {{ order.serviceFee }} руб.</p>
                        <ul>
                            <li v-for="ticket in order.tickets" :key="ticket.eventId + '-' + ticket.seat">
                                {{ ticket.artist }}, ряд {{ ticket.row }}, место {{ ticket.seat }} — {{ ticket.price }} руб.
                                <span v-if="ticket.date"> ({{ ticket.date }}, {{ ticket.venue }})</span>
                            </li>
                        </ul>
                    </div>
                </section>
            </template>
        </PageSection>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">Учебная покупка</h2>
        <p class="news__text">После оформления электронные билеты сохраняются на учебном сервере. Деньги не списываются.</p>
    </aside>
</template>
