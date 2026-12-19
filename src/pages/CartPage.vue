<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import BaseButton from '../components/BaseButton.vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { getOrders } from '../js/api.js';
import { getPurchasedTickets, readCartTickets, saveStoredList, ticketStorageKey, orderStorageKey } from '../js/storage.js';

const tickets = ref(readCartTickets());
const purchased = ref([]);
const loading = ref(false);
const error = ref('');
const status = ref('');
const total = computed(() => tickets.value.reduce((sum, ticket) => sum + ticket.price, 0));

async function loadCart() {
    loading.value = true;
    error.value = '';
    try {
        purchased.value = getPurchasedTickets(await getOrders());
        tickets.value = readCartTickets(purchased.value);
    } catch (problem) {
        error.value = 'Не удалось обновить сведения о доступных билетах.';
        console.error(error.value, problem);
    } finally {
        loading.value = false;
    }
}

function removeTicket(ticket) {
    const remaining = readCartTickets(purchased.value).filter((item) =>
        item.eventId !== ticket.eventId || item.seat !== ticket.seat);
    if (!saveStoredList(ticketStorageKey, remaining)) {
        status.value = 'Не удалось удалить билет из корзины.';
        return;
    }
    tickets.value = remaining;
    status.value = 'Билет на место ' + ticket.seat + ' удалён.';
}

function updateFromStorage(event) {
    if (event.key === ticketStorageKey || event.key === orderStorageKey) {
        status.value = '';
        loadCart();
    }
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
            <template #header>
                <h2 class="cart__title">Ваша корзина билетов</h2>
            </template>
            <p v-if="!tickets.length">Корзина пуста. <a href="catalog.html">Выбрать концерт</a></p>
            <ul class="cart__list">
                <li v-for="ticket in tickets" :key="ticket.eventId + '-' + ticket.seat" class="cart__item">
                    <div class="cart__info">
                        <span class="cart__name">{{ ticket.artist }}</span>
                        <span class="cart__seat">Партер, ряд {{ ticket.row }}, место {{ ticket.seat }}</span>
                        <span v-if="ticket.date" class="cart__seat">{{ ticket.date }}</span>
                    </div>
                    <button class="cart__btn" type="button" :disabled="loading"
                            :aria-label="'Удалить билет, ряд ' + ticket.row + ', место ' + ticket.seat"
                            @click="removeTicket(ticket)">Удалить</button>
                    <span class="cart__price">{{ ticket.price }} руб.</span>
                </li>
            </ul>
            <template #footer><p role="status">{{ status }}</p></template>
        </PageSection>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">Электронные билеты</h2>
        <p class="news__text">Оформленные билеты появятся в разделе «Мои заказы».</p>
    </aside>

    <div class="cart-summary">
        <div class="cart-summary__inner">
            <p class="cart-summary__text" aria-live="polite">Итого: {{ total }} руб.</p>
            <BaseButton v-if="tickets.length" href="checkout.html">Оформить заказ</BaseButton>
        </div>
    </div>
</template>
