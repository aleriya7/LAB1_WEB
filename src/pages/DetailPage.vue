<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import BaseButton from '../components/BaseButton.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { getEvents, getOrders } from '../js/api.js';
import { getPurchasedTickets, ticketStorageKey, orderStorageKey } from '../js/storage.js';

const props = defineProps({
    cart: { type: Array, required: true },
    ticketLimit: { type: Number, required: true },
    cartMessage: { type: String, default: '' }
});
const emit = defineEmits(['select-ticket', 'sync-purchased']);

const concert = ref(null);
const purchased = ref([]);
const loading = ref(false);
const error = ref('');
const missing = ref(false);

const rows = computed(() => {
    if (!concert.value) return [];
    const event = concert.value;
    const unavailable = event.unavailableSeats || [];
    const occupied = purchased.value.concat(props.cart);
    const count = event.availableSeats + unavailable.length;
    const result = [];

    for (let number = 1; number <= count; number += 1) {
        const row = Math.ceil(number / 5);
        if (!result[row - 1]) result.push([]);
        const booked = event.isSoldOut === true || unavailable.includes(number) || occupied.some((ticket) =>
            ticket.eventId === event.id && ticket.seat === number);
        result[row - 1].push({ number, row, booked });
    }
    return result;
});

const free = computed(() => rows.value.reduce((total, row) =>
    total + row.filter((seat) => !seat.booked).length, 0));

async function loadDetail() {
    loading.value = true;
    error.value = '';
    try {
        const events = await getEvents();
        purchased.value = getPurchasedTickets(await getOrders());
        emit('sync-purchased', purchased.value);
        const eventId = new URLSearchParams(window.location.search).get('id');
        concert.value = events.find((item) => item.id === Number(eventId === null ? 1 : eventId)) || null;
        missing.value = !concert.value;
    } catch (problem) {
        error.value = 'Не удалось загрузить данные концерта.';
        console.error(error.value, problem);
    } finally {
        loading.value = false;
    }
}

const limitReached = computed(() => props.cart.length >= props.ticketLimit);

function addTicket(seat) {
    if (seat.booked || limitReached.value) return;

    const event = concert.value;
    emit('select-ticket', {
        eventId: event.id, artist: event.artist, date: event.date, venue: event.venue,
        row: seat.row, seat: seat.number, price: event.basePrice
    });
}

function updateFromStorage(event) {
    if (event.key === ticketStorageKey || event.key === orderStorageKey) {
        loadDetail();
    }
}

onMounted(() => {
    loadDetail();
    window.addEventListener('storage', updateFromStorage);
});
onUnmounted(() => window.removeEventListener('storage', updateFromStorage));
</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="loading" :error="error" @retry="loadDetail" />
        <p v-if="missing">Мероприятие не найдено. <a href="catalog.html">Вернуться в афишу</a></p>
        <article v-if="concert" class="event-detail">
            <h2 class="event-detail__title">{{ concert.artist }}</h2>
            <img class="event-detail__image" :src="concert.poster.src" :alt="concert.poster.alt">
            <section class="event-detail__section">
                <h3 class="event-detail__subtitle">О мероприятии</h3>
                <p class="event-detail__text">{{ concert.description }}</p>
                <ul class="event-detail__list">
                    <li>Дата: {{ concert.date }}</li>
                    <li>Площадка: {{ concert.venue }}</li>
                    <li>Жанр: {{ concert.genre }}</li>
                </ul>
            </section>
            <section class="event-detail__section">
                <h3 class="event-detail__subtitle">Билеты и схема зала</h3>
                <p v-if="free">Свободных мест: {{ free }}. Цена билета: {{ concert.basePrice }} руб.</p>
                <p v-else>Все билеты на это мероприятие закончились.</p>
                <p v-if="limitReached" class="limit-message">В одном заказе можно оформить не более 6 билетов.</p>
                <div class="hall-map" role="group" aria-label="Схема мест">
                    <p class="hall-map__stage">Сцена</p>
                    <div class="hall-map__rows">
                        <div v-for="(row, index) in rows" :key="index" class="hall-map__row"
                             role="group" :aria-label="'Ряд ' + (index + 1)">
                            <button v-for="seat in row" :key="seat.number" type="button"
                                    class="hall-map__seat" :data-id="seat.number"
                                    :disabled="seat.booked || loading || limitReached"
                                    :aria-label="'Ряд ' + seat.row + ', место ' + seat.number + (seat.booked ? ', занято' : ', свободно')"
                                    @click="addTicket(seat)">
                                <span>{{ seat.number }}</span>
                                <span v-if="seat.booked" class="hall-map__status">Занято</span>
                            </button>
                        </div>
                    </div>
                </div>
                <p role="status">{{ cartMessage }}</p>
                <BaseButton href="collection.html">Перейти в корзину</BaseButton>
            </section>
        </article>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">О выборе места</h2>
        <p class="news__text">Нажмите на свободное место, чтобы добавить билет в корзину.</p>
    </aside>
</template>
