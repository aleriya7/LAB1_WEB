<script setup>
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute } from 'vue-router';
import BaseButton from '../components/BaseButton.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useTicketCartStore } from '../stores/collection.js';

const route = useRoute();
const catalogStore = useCatalogStore();
const cartStore = useTicketCartStore();

const { isLoading, error, purchased } = storeToRefs(catalogStore);
const { items: cart, limitReached, message: cartMessage } = storeToRefs(cartStore);
const concertId = computed(() => Number(route.params.id));
const concert = computed(() => catalogStore.getById(concertId.value));

const rows = computed(() => {
    if (!concert.value) return [];
    const event = concert.value;
    const unavailable = event.unavailableSeats || [];
    const count = event.availableSeats + unavailable.length;
    const result = [];

    for (let number = 1; number <= count; number += 1) {
        const row = Math.ceil(number / 5);
        if (!result[row - 1]) result.push([]);

        const sold = event.isSoldOut === true || purchased.value.some((ticket) =>
            ticket.eventId === event.id && ticket.seat === number);
        const reserved = cart.value.some((ticket) =>
            ticket.eventId === event.id && ticket.seat === number);
        const booked = sold || reserved || unavailable.includes(number);
        const status = sold ? 'Продано' : reserved ? 'В корзине' : 'Занято';
        result[row - 1].push({ number, row, sold, booked, status });
    }
    return result;
});

const free = computed(() => rows.value.reduce((total, row) =>
    total + row.filter((seat) => !seat.booked).length, 0));

function addTicket(seat) {
    if (seat.booked || limitReached.value) return;

    const event = concert.value;
    cartStore.addTicket({
        eventId: event.id, artist: event.artist, date: event.date, venue: event.venue,
        sector: 'Партер', row: seat.row, seat: seat.number, price: event.basePrice
    });
}
</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="isLoading" :error="error" @retry="catalogStore.loadCatalog" />
        <p v-if="!isLoading && !error && !concert">Мероприятие не найдено. <RouterLink to="/catalog">Вернуться в афишу</RouterLink></p>
        <article v-if="concert && !error" class="event-detail">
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
            <section class="event-detail__section" v-if="concert.venueDescription">
                <h3 class="event-detail__subtitle">О площадке</h3>
                <p class="event-detail__text">{{ concert.venueDescription }}</p>
            </section>
            <section class="event-detail__section">
                <h3 class="event-detail__subtitle">Билеты и схема зала — партер</h3>
                <p v-if="free">Свободных мест: {{ free }}. Цена билета: {{ concert.basePrice }} руб.</p>
                <p v-else>Все билеты на это мероприятие закончились.</p>
                <p v-if="limitReached" class="limit-message">В одном заказе можно оформить не более 6 билетов.</p>
                <div class="hall-map" role="group" aria-label="Схема мест">
                    <p class="hall-map__stage">Сцена</p>
                    <div class="hall-map__rows">
                        <div v-for="(row, index) in rows" :key="index" class="hall-map__row"
                             role="group" :aria-label="'Ряд ' + (index + 1)">
                            <button v-for="seat in row" :key="seat.number" type="button"
                                    class="hall-map__seat" :data-id="seat.number" :class="{ 'hall-map__seat--sold': seat.sold }"
                                    :disabled="seat.booked || isLoading || limitReached"
                                    :aria-label="'Ряд ' + seat.row + ', место ' + seat.number + (seat.booked ? ', ' + seat.status : ', свободно')"
                                    @click="addTicket(seat)">
                                <span>{{ seat.number }}</span>
                                <span v-if="seat.booked" class="hall-map__status">{{ seat.status }}</span>
                            </button>
                        </div>
                    </div>
                </div>
                <p role="status">{{ cartMessage }}</p>
                <BaseButton to="/collection">Перейти в корзину</BaseButton>
            </section>
        </article>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">О выборе места</h2>
        <p class="news__text">Нажмите на свободное место, чтобы добавить билет в корзину.</p>
    </aside>
</template>

<style scoped>
.hall-map__seat--sold:disabled {
    background-color: #f4cece;
    color: #782020;
}
</style>
