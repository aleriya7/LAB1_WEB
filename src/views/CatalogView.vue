<script setup>
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import ItemList from '../components/ItemList.vue';
import FilterBar from '../components/FilterBar.vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useTicketCartStore } from '../stores/collection.js';

const catalogStore = useCatalogStore();
const cartStore = useTicketCartStore();
const { isLoading, error, genres } = storeToRefs(catalogStore);
const { items: cart, limitReached, message: cartMessage } = storeToRefs(cartStore);
const concerts = computed(() => catalogStore.concertsWithAvailability(cart.value));
const filterKey = ref(0);
const filters = ref({ search: '', genre: '', available: false, sort: 'date-asc' });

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

</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="isLoading" :error="error" @retry="catalogStore.loadCatalog" />
        <PageSection class="catalog">
            <template #header><h2 class="catalog__title">Концерты</h2></template>
            <FilterBar :key="filterKey" :genres="genres" @change="filters = $event" @reset="resetFilters" />
            <p v-if="limitReached" class="limit-message" role="status">Достигнут лимит: не более 6 билетов в одном заказе.</p>
            <p v-if="cartMessage" role="status">{{ cartMessage }}</p>
            <template v-if="!isLoading && !error">
                <p role="status">Найдено концертов: {{ filteredAndSortedItems.length }}</p>
                <ItemList :items="filteredAndSortedItems" :limit-reached="limitReached"
                          @select-ticket="cartStore.addFirstTicket" @reset="resetFilters" />
            </template>
        </PageSection>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">Выбор билетов</h2>
        <p class="news__text">Выберите концерт и место на схеме зала или добавьте первое свободное место прямо из афиши.</p>
    </aside>
</template>
