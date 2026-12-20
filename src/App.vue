<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import AppHeader from './components/AppHeader.vue';
import AppFooter from './components/AppFooter.vue';
import HomePage from './pages/HomePage.vue';
import CatalogPage from './pages/CatalogPage.vue';
import DetailPage from './pages/DetailPage.vue';
import CartPage from './pages/CartPage.vue';
import CheckoutPage from './pages/CheckoutPage.vue';
import RegistrationPage from './pages/RegistrationPage.vue';
import { readStoredList, saveStoredList, ticketStorageKey } from './js/storage.js';

const page = window.location.pathname.split('/').pop() || 'index.html';
const titles = {
    'index.html': 'TicketShow — Билеты на лучшие концерты',
    'catalog.html': 'TicketShow — Афиша мероприятий'
};

const cart = ref([]);
const cartMessage = ref('');
const ticketLimit = 6;
const count = computed(() => cart.value.length);
const subtotal = computed(() => cart.value.reduce((sum, ticket) => sum + ticket.price, 0));
const serviceFee = computed(() => Math.round(subtotal.value * 0.05 * 100) / 100);
const total = computed(() => Math.round((subtotal.value + serviceFee.value) * 100) / 100);
const totals = computed(() => ({
    count: count.value, subtotal: subtotal.value, serviceFee: serviceFee.value, total: total.value
}));

function selectTicket(ticket) {
    if (count.value >= ticketLimit) {
        cartMessage.value = 'В одном заказе можно оформить не более 6 билетов.';
        return;
    }

    if (cart.value.some((item) => item.eventId === ticket.eventId && item.seat === ticket.seat)) {
        cartMessage.value = 'Это место уже в корзине.';
        return;
    }

    cartMessage.value = ticket.artist + ': ряд ' + ticket.row + ', место ' + ticket.seat + ' добавлено в корзину.';
    cart.value = [...cart.value, ticket];
}

function removeTicket(ticket) {
    cartMessage.value = 'Билет на место ' + ticket.seat + ' удалён.';
    cart.value = cart.value.filter((item) => item.eventId !== ticket.eventId || item.seat !== ticket.seat);
}

function syncPurchased(purchased) {
    cart.value = cart.value.filter((item) => !purchased.some((ticket) =>
        ticket.eventId === item.eventId && ticket.seat === item.seat));
}

function restoreCart() {
    cart.value = readStoredList(ticketStorageKey);
}

watch(cart, (tickets) => {
    const stored = readStoredList(ticketStorageKey);
    if (JSON.stringify(tickets) === JSON.stringify(stored)) return;
    if (!saveStoredList(ticketStorageKey, tickets)) {
        cartMessage.value = 'Не удалось сохранить изменения корзины.';
        cart.value = stored;
    }
}, { deep: true, flush: 'sync' });

function updateFromStorage(event) {
    if (event.key === ticketStorageKey) {
        cartMessage.value = '';
        restoreCart();
    }
}
onMounted(() => {
    restoreCart();
    window.addEventListener('storage', updateFromStorage);
});
onUnmounted(() => window.removeEventListener('storage', updateFromStorage));
</script>

<template>
    <div class="layout">
        <AppHeader :title="titles[page] || 'TicketShow'" :current-page="page" :cart="cart" :totals="totals" :ticket-limit="ticketLimit" />

        <CatalogPage v-if="page === 'catalog.html'" :cart="cart" :ticket-limit="ticketLimit"
                     :cart-message="cartMessage" @select-ticket="selectTicket" @sync-purchased="syncPurchased" />
        <DetailPage v-else-if="page === 'detail.html'" :cart="cart" :ticket-limit="ticketLimit"
                    :cart-message="cartMessage" @select-ticket="selectTicket" @sync-purchased="syncPurchased" />
        <CartPage v-else-if="page === 'collection.html'" :cart="cart" :totals="totals"
                  :ticket-limit="ticketLimit" :cart-message="cartMessage"
                  @remove-ticket="removeTicket" @sync-purchased="syncPurchased" />
        <CheckoutPage v-else-if="page === 'checkout.html'" :cart="cart" :totals="totals"
                      :ticket-limit="ticketLimit" @sync-purchased="syncPurchased" />
        <RegistrationPage v-else-if="page === 'registration.html'" />
        <HomePage v-else />

        <AppFooter :show-contact="page === 'index.html'" />
    </div>
</template>
