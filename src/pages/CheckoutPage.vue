<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import BaseButton from '../components/BaseButton.vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { getOrders, createOrder } from '../js/api.js';
import { readCartTickets, getPurchasedTickets, readStoredList, saveStoredList, ticketStorageKey, orderStorageKey } from '../js/storage.js';

const tickets = ref([]);
const orders = ref([]);
const myOrders = ref(readStoredList(orderStorageKey));
const loading = ref(false);
const submitting = ref(false);
const error = ref('');
const status = ref('');
const canRetry = ref(true);
const name = ref('');
const email = ref('');
const phone = ref('');
const comments = ref('');
const accepted = ref(false);

const total = computed(() => tickets.value.reduce((sum, ticket) => sum + ticket.price, 0));
const history = computed(() => orders.value.filter((order) =>
    myOrders.value.some((known) => known.id === order.id)).reverse());

function renderOrders(data) {
    orders.value = data;
    tickets.value = readCartTickets(getPurchasedTickets(data));
}

async function loadCheckout() {
    loading.value = true;
    error.value = '';
    canRetry.value = true;
    try {
        renderOrders(await getOrders());
    } catch (problem) {
        error.value = 'Не удалось загрузить данные заказа.';
        console.error(error.value, problem);
    } finally {
        loading.value = false;
    }
}

async function submitOrder() {
    if (submitting.value) return;
    if (name.value.trim().length < 5) {
        status.value = 'Введите ФИО зрителя.';
        return;
    }

    submitting.value = true;
    error.value = '';
    status.value = '';
    canRetry.value = false;
    try {
        const data = await getOrders();
        const current = readCartTickets(getPurchasedTickets(data));
        if (!current.length || JSON.stringify(current) !== JSON.stringify(tickets.value)) {
            renderOrders(data);
            status.value = 'Состав корзины изменился. Проверьте билеты.';
            return;
        }

        const order = {
            buyer: {
                name: name.value.trim(), email: email.value.trim(),
                phone: phone.value, comments: comments.value.trim()
            },
            tickets: current,
            total: current.reduce((sum, ticket) => sum + ticket.price, 0)
        };
        const saved = await createOrder(order);
        data.push(saved);
        myOrders.value.push({ id: saved.id });
        saveStoredList(orderStorageKey, myOrders.value);
        saveStoredList(ticketStorageKey, readCartTickets(getPurchasedTickets(data)));
        renderOrders(data);

        name.value = '';
        email.value = '';
        phone.value = '';
        comments.value = '';
        accepted.value = false;
        status.value = 'Заказ №' + saved.id + ' оформлен. Билеты доступны в разделе «Мои заказы».';
        console.log('Электронный билет оформлен. Заказ №' + saved.id);
    } catch (problem) {
        error.value = 'Не удалось оформить билет. Проверьте подключение к серверу и повторите отправку.';
        console.error(error.value, problem);
    } finally {
        submitting.value = false;
    }
}

function updateFromStorage(event) {
    if (!submitting.value && (event.key === ticketStorageKey || event.key === orderStorageKey)) {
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
            <p v-if="!tickets.length && !loading && !error">Корзина пуста. <a href="catalog.html">Выбрать концерт</a></p>
            <p id="checkout-status" role="status">{{ status }}</p>
            <div v-if="tickets.length">
                <h3>Билеты в заказе</h3>
                <ul>
                    <li v-for="ticket in tickets" :key="ticket.eventId + '-' + ticket.seat">
                        {{ ticket.artist }}, ряд {{ ticket.row }}, место {{ ticket.seat }} — {{ ticket.price }} руб.
                        <span v-if="ticket.date"> ({{ ticket.date }}, {{ ticket.venue }})</span>
                    </li>
                </ul>
                <p id="checkout-total">Итого: {{ total }} руб.</p>

                <form id="checkout-form" class="form" @submit.prevent="submitOrder">
                    <div class="form__field">
                        <label class="form__label" for="fullName">ФИО зрителя:</label>
                        <input v-model="name" class="form__input" id="fullName" type="text" required minlength="5" placeholder="Иванов Иван Иванович">
                    </div>
                    <div class="form__field">
                        <label class="form__label" for="emailAddr">Электронная почта:</label>
                        <input v-model="email" class="form__input" id="emailAddr" type="email" required placeholder="example@mail.ru">
                    </div>
                    <div class="form__field">
                        <label class="form__label" for="phone">Контактный телефон (11 цифр):</label>
                        <input v-model="phone" class="form__input" id="phone" type="tel" required pattern="[0-9]{11}" placeholder="89001234567">
                    </div>
                    <div class="form__field">
                        <label class="form__label" for="comments">Комментарий к заказу:</label>
                        <textarea v-model="comments" class="form__textarea" id="comments" rows="4" maxlength="300" placeholder="Напишите ваши пожелания..."></textarea>
                    </div>
                    <label class="form__checkbox-item">
                        <input v-model="accepted" type="checkbox" id="rulesAccept" required>
                        Я проверил данные заказа
                    </label>
                    <BaseButton type="submit" :disabled="loading || submitting" class="form__submit">Оформить заказ</BaseButton>
                </form>
            </div>

            <template #footer>
                <section v-if="history.length" id="order-history">
                    <h3>Мои заказы</h3>
                    <div v-for="order in history" :key="order.id">
                        <h4>Заказ №{{ order.id }} — {{ order.total }} руб.</h4>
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
