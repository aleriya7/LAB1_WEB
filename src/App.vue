<script setup>
import { computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppHeader from './components/AppHeader.vue';
import AppFooter from './components/AppFooter.vue';
import { useCatalogStore } from './stores/catalog.js';
import { useTicketCartStore } from './stores/collection.js';
import { ticketStorageKey, orderStorageKey } from './js/storage.js';

const route = useRoute();
const catalog = useCatalogStore();
const cart = useTicketCartStore();
const titles = {
    home: 'TicketShow — Билеты на лучшие концерты',
    catalog: 'TicketShow — Афиша мероприятий'
};
const title = computed(() => titles[route.name] || 'TicketShow');

watch(() => catalog.purchased, (tickets) => cart.syncPurchased(tickets));

function updateFromStorage(event) {
    if (event.key === ticketStorageKey || event.key === orderStorageKey) {
        cart.restore();
        cart.syncPurchased(catalog.purchased);
        if (event.key === orderStorageKey) catalog.loadCatalog();
    }
}

onMounted(() => {
    catalog.loadCatalog();
    window.addEventListener('storage', updateFromStorage);
});
onUnmounted(() => window.removeEventListener('storage', updateFromStorage));
</script>

<template>
    <div class="layout" :class="{ 'layout--with-cart-summary': route.name === 'collection' }">
        <AppHeader :title="title" />
        <RouterView />
        <AppFooter :show-contact="route.name === 'home'" />
    </div>
</template>
