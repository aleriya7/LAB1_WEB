<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import CheckoutForm from '../components/CheckoutForm.vue';
import { getOrders, createOrder } from '../js/api.js';
import { getPurchasedTickets, readStoredList, saveStoredList, orderStorageKey } from '../js/storage.js';

const props = defineProps({
    cart: { type: Array, required: true },
    totals: { type: Object, required: true },
    ticketLimit: { type: Number, required: true }
});
const emit = defineEmits(['sync-purchased']);

const orders = ref([]);
const myOrders = ref(readStoredList(orderStorageKey));
const loading = ref(false);
const submitting = ref(false);
const error = ref('');
const status = ref('');
const canRetry = ref(true);
const history = computed(() => orders.value.filter((order) =>
    myOrders.value.some((known) => known.id === order.id)).reverse());

function updateOrders(data) {
    orders.value = data;
    emit('sync-purchased', getPurchasedTickets(data));
}

async function loadCheckout() {
    loading.value = true;
    error.value = '';
    canRetry.value = true;
    try {
        updateOrders(await getOrders());
    } catch (problem) {
        error.value = 'Не удалось загрузить данные заказа.';
        console.error(error.value, problem);
    } finally {
        loading.value = false;
    }
}

async function submitOrder(buyer) {
    if (submitting.value || !props.cart.length || props.cart.length > props.ticketLimit) return;

    submitting.value = true;
    error.value = '';
    status.value = '';
    canRetry.value = false;
    try {
        const tickets = [...props.cart];
        const data = await getOrders();
        const purchased = getPurchasedTickets(data);
        const current = tickets.filter((ticket) => !purchased.some((item) =>
            item.eventId === ticket.eventId && item.seat === ticket.seat));
        if (current.length !== tickets.length || JSON.stringify(tickets) !== JSON.stringify(props.cart)) {
            updateOrders(data);
            status.value = 'Состав корзины изменился. Проверьте билеты.';
            return;
        }

        const order = {
            buyer,
            tickets: current,
            subtotal: props.totals.subtotal,
            serviceFee: props.totals.serviceFee,
            total: props.totals.total
        };
        const saved = await createOrder(order);
        data.push(saved);
        myOrders.value.push({ id: saved.id });
        saveStoredList(orderStorageKey, myOrders.value);
        updateOrders(data);
        status.value = 'Заказ №' + saved.id + ' оформлен. Билеты доступны в разделе «Мои заказы».';
    } catch (problem) {
        error.value = 'Не удалось оформить билет. Проверьте подключение к серверу и повторите отправку.';
        console.error(error.value, problem);
    } finally {
        submitting.value = false;
    }
}

function updateFromStorage(event) {
    if (!submitting.value && event.key === orderStorageKey) {
        myOrders.value = readStoredList(orderStorageKey);
        loadCheckout();
    }
}
onMounted(() => {
    loadCheckout();
    window.addEventListener('storage', updateFromStorage);
});
onUnmounted(() => window.removeEventListener('storage', updateFromStorage));
</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="loading || submitting" :error="error" :can-retry="canRetry"
                       :loading-text="submitting ? 'Оформление электронных билетов…' : 'Загрузка данных…'"
                       @retry="loadCheckout" />
        <PageSection class="checkout">
            <template #header><h2 class="checkout__title">Оформление заказа</h2></template>
            <p v-if="!cart.length && !loading && !error">Корзина пуста. <a href="catalog.html">Выбрать концерт</a></p>
            <p v-if="status" id="checkout-status" role="status">{{ status }}</p>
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
                    В одном заказе можно оформить не более 6 билетов. <a href="collection.html">Изменить корзину</a>
                </p>
                <CheckoutForm v-else :disabled="loading || submitting" @submit-order="submitOrder" />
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
