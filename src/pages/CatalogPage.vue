<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import ItemList from '../components/ItemList.vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { getEvents, getOrders } from '../js/api.js';
import { readCartTickets, getPurchasedTickets, ticketStorageKey, orderStorageKey } from '../js/storage.js';

const concerts = ref([]);
const loading = ref(false);
const error = ref('');

async function loadCatalog() {
    loading.value = true;
    error.value = '';
    try {
        const events = await getEvents();
        const purchased = getPurchasedTickets(await getOrders());
        const tickets = readCartTickets(purchased).concat(purchased);
        concerts.value = events.map((item) => {
            const reserved = tickets.filter((ticket) => ticket.eventId === item.id);
            const ticketsLeft = Math.max(0, item.availableSeats - reserved.length);
            return { ...item, ticketsLeft, isSoldOut: item.isSoldOut === true || ticketsLeft === 0 };
        });

        const revenue = events.filter((item) => item.genre === 'Рок')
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
    if (event.key === ticketStorageKey || event.key === orderStorageKey) loadCatalog();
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
            <template #header>
                <h2 class="catalog__title">Концерты</h2>
            </template>
            <ItemList :items="concerts" />
        </PageSection>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">Наличие билетов</h2>
        <p class="news__text">Надпись «Билетов нет» означает, что свободных мест на мероприятие сейчас нет.</p>
    </aside>
</template>
