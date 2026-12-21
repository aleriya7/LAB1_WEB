<script setup>
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute } from 'vue-router';
import BaseButton from '../components/BaseButton.vue';
import PageSection from '../components/PageSection.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useTicketCartStore } from '../stores/collection.js';

const route = useRoute();
const catalogStore = useCatalogStore();
const cartStore = useTicketCartStore();
const { orders, isLoading, error } = storeToRefs(catalogStore);
const { myOrders } = storeToRefs(cartStore);

const order = computed(() => orders.value.find((item) =>
    item.id === Number(route.params.id) && myOrders.value.some((known) => known.id === item.id)));
</script>

<template>
    <main class="main layout__main">
        <NetworkStatus :loading="isLoading" :error="error" @retry="catalogStore.loadCatalog" />
        <PageSection v-if="order" class="checkout">
            <template #header><h2 class="checkout__title">Заказ №{{ order.id }} оформлен</h2></template>
            <p role="status">Электронные билеты сохранены. Выбранные места отмечены как проданные.</p>
            <ul>
                <li v-for="ticket in order.tickets" :key="ticket.eventId + '-' + ticket.seat">
                    <RouterLink :to="{ name: 'detail', params: { id: ticket.eventId } }">{{ ticket.artist }}</RouterLink>,
                    {{ ticket.sector || 'Партер' }}, ряд {{ ticket.row }}, место {{ ticket.seat }} — {{ ticket.price }} руб.
                </li>
            </ul>
            <p v-if="order.serviceFee !== undefined">Сервисный сбор (5%): {{ order.serviceFee }} руб.</p>
            <p><strong>Итого: {{ order.total }} руб.</strong></p>
            <template #footer><BaseButton to="/">На главную</BaseButton></template>
        </PageSection>
        <PageSection v-else-if="!isLoading && !error" class="hero">
            <template #header><h2 class="hero__title">Заказ не найден</h2></template>
            <BaseButton to="/checkout">Мои заказы</BaseButton>
        </PageSection>
    </main>
    <aside class="news layout__aside">
        <h2 class="news__title">Мои заказы</h2>
        <p class="news__text">Сохранённые билеты можно просмотреть на странице оформления заказа.</p>
    </aside>
</template>
