<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import ItemList from '../components/ItemList.vue';
import FilterBar from '../components/FilterBar.vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { getEvents, getOrders } from '../js/api.js';
import { getPurchasedTickets, ticketStorageKey, orderStorageKey } from '../js/storage.js';

const props = defineProps({
    cart: { type: Array, required: true },
    ticketLimit: { type: Number, required: true },
    cartMessage: { type: String, default: '' }
});
const emit = defineEmits(['select-ticket', 'sync-purchased']);

const events = ref([]);
const purchased = ref([]);
const loading = ref(false);
const error = ref('');
const filterKey = ref(0);
const filters = ref({ search: '', genre: '', available: false, sort: 'date-asc' });

const genres = computed(() => [...new Set(events.value.map((item) => item.genre))]);
const limitReached = computed(() => props.cart.length >= props.ticketLimit);
const concerts = computed(() => events.value.map((item) => {
    const reserved = purchased.value.concat(props.cart).filter((ticket) => ticket.eventId === item.id);
    const remaining = Math.max(0, item.availableSeats - reserved.length);
    const isSoldOut = item.isSoldOut === true || remaining === 0;
    return { ...item, ticketsLeft: isSoldOut ? 0 : remaining, isSoldOut };
}));

const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
function getDateValue(date) {
    const [day, month, year] = date.split(' ');
    return new Date(Number(year), months.indexOf(month), Number(day)).getTime();
}

const filteredAndSortedItems = computed(() => {
    const search = filters.value.search.toLowerCase();
    const filtered = concerts.value.filter((item) =>
        (item.artist.toLowerCase().includes(search) || item.venue.toLowerCase().includes(search)) &&
        (!filters.value.genre || item.genre === filters.value.genre) &&
        (!filters.value.available || item.ticketsLeft > 0));

    return [...filtered].sort((first, second) => {
        if (filters.value.sort === 'price-asc') return first.basePrice - second.basePrice;
        if (filters.value.sort === 'price-desc') return second.basePrice - first.basePrice;
        const difference = getDateValue(first.date) - getDateValue(second.date);
        return filters.value.sort === 'date-desc' ? -difference : difference;
    });
});

function resetFilters() {
    filters.value = { search: '', genre: '', available: false, sort: 'date-asc' };
    filterKey.value += 1;
}

function selectTicket(eventId) {
    const concert = concerts.value.find((item) => item.id === eventId);
    if (!concert || concert.isSoldOut || limitReached.value) return;

    const unavailable = concert.unavailableSeats || [];
    const occupied = purchased.value.concat(props.cart);
    const seatCount = concert.availableSeats + unavailable.length;
    for (let seat = 1; seat <= seatCount; seat += 1) {
        if (unavailable.includes(seat) || occupied.some((ticket) =>
            ticket.eventId === eventId && ticket.seat === seat)) continue;

        emit('select-ticket', {
            eventId, artist: concert.artist, date: concert.date, venue: concert.venue,
            row: Math.ceil(seat / 5), seat, price: concert.basePrice
        });
        return;
    }
}

async function loadCatalog() {
    loading.value = true;
    error.value = '';
    try {
        events.value = await getEvents();
        purchased.value = getPurchasedTickets(await getOrders());
        emit('sync-purchased', purchased.value);
        const revenue = events.value.filter((item) => item.genre === 'Рок')
            .reduce((total, item) => total + item.basePrice * item.availableSeats, 0);
        console.log('Потенциальная выручка по жанру «Рок»: ' + revenue + ' руб.');
    } catch (problem) {
        error.value = 'Не удалось загрузить расписание концертов.';
        console.error(error.value, problem);
    } finally {
        loading.value = false;
    }
}

function updateFromStorage(event) {
    if (event.key === orderStorageKey || event.key === ticketStorageKey) loadCatalog();
}
onMounted(() => {
    loadCatalog();
    window.addEventListener('storage', updateFromStorage);
});
onUnmounted(() => window.removeEventListener('storage', updateFromStorage));
</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="loading" :error="error" @retry="loadCatalog" />
        <PageSection class="catalog">
            <template #header><h2 class="catalog__title">Концерты</h2></template>
            <FilterBar :key="filterKey" :genres="genres" @change="filters = $event" @reset="resetFilters" />
            <p v-if="limitReached" class="limit-message" role="status">Достигнут лимит: не более 6 билетов в одном заказе.</p>
            <p v-if="cartMessage" role="status">{{ cartMessage }}</p>
            <template v-if="!loading && !error">
                <p role="status">Найдено концертов: {{ filteredAndSortedItems.length }}</p>
                <ItemList :items="filteredAndSortedItems" :limit-reached="limitReached"
                          @select-ticket="selectTicket" @reset="resetFilters" />
            </template>
        </PageSection>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">Выбор билетов</h2>
        <p class="news__text">Выберите концерт и место на схеме зала или добавьте первое свободное место прямо из афиши.</p>
    </aside>
</template>
