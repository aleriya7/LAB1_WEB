<script setup>
import AppHeader from './components/AppHeader.vue';
import AppFooter from './components/AppFooter.vue';
import HomePage from './pages/HomePage.vue';
import CatalogPage from './pages/CatalogPage.vue';
import DetailPage from './pages/DetailPage.vue';
import CartPage from './pages/CartPage.vue';
import CheckoutPage from './pages/CheckoutPage.vue';
import RegistrationPage from './pages/RegistrationPage.vue';

const page = window.location.pathname.split('/').pop() || 'index.html';
const titles = {
    'index.html': 'TicketShow — Билеты на лучшие концерты',
    'catalog.html': 'TicketShow — Афиша мероприятий'
};
</script>

<template>
    <div class="layout">
        <AppHeader :title="titles[page] || 'TicketShow'" :current-page="page" />

        <CatalogPage v-if="page === 'catalog.html'" />
        <DetailPage v-else-if="page === 'detail.html'" />
        <CartPage v-else-if="page === 'collection.html'" />
        <CheckoutPage v-else-if="page === 'checkout.html'" />
        <RegistrationPage v-else-if="page === 'registration.html'" />
        <HomePage v-else />

        <AppFooter :show-contact="page === 'index.html'" />
    </div>
</template>
