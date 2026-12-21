<script setup>
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import PageSection from '../components/PageSection.vue';
import BaseButton from '../components/BaseButton.vue';
import ItemList from '../components/ItemList.vue';
import NetworkStatus from '../components/NetworkStatus.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useTicketCartStore } from '../stores/collection.js';

const catalogStore = useCatalogStore();
const cartStore = useTicketCartStore();
const { isLoading, error } = storeToRefs(catalogStore);
const { items: cart, limitReached, message } = storeToRefs(cartStore);

const featured = computed(() => catalogStore.concertsWithAvailability(cart.value)
    .filter((concert) => !concert.isSoldOut).slice(0, 3));
</script>

<template>
    <main class="main layout__main">
        <PageSection class="hero">
            <template #header><h2 class="hero__title">Добро пожаловать!</h2></template>
            <p class="hero__text">Выбирайте концерты, занимайте места в зале и оформляйте электронные билеты.</p>
            <template #footer><BaseButton to="/catalog" class="home__catalog-link">Перейти в афишу</BaseButton></template>
        </PageSection>

        <PageSection class="features">
            <template #header><h2 class="features__title">Почему выбирают нас?</h2></template>
            <div class="features__grid">
                <article class="feature-card">
                    <h3 class="feature-card__title">Удобный выбор мест</h3>
                    <p class="feature-card__text">Интерактивная схема позволяет выбрать свободные места.</p>
                </article>
                <article class="feature-card">
                    <h3 class="feature-card__title">Электронные билеты</h3>
                    <p class="feature-card__text">Оформленные билеты доступны в разделе «Мои заказы».</p>
                </article>
            </div>
        </PageSection>

        <PageSection class="catalog">
            <template #header><h2 class="catalog__title">Популярные концерты</h2></template>
            <NetworkStatus :loading="isLoading" :error="error" @retry="catalogStore.loadCatalog" />
            <p v-if="limitReached" class="limit-message">Достигнут лимит: не более 6 билетов в одном заказе.</p>
            <p v-if="message" role="status">{{ message }}</p>
            <ItemList v-if="!isLoading && !error && featured.length" :items="featured"
                      :limit-reached="limitReached" @select-ticket="cartStore.addFirstTicket" />
            <p v-else-if="!isLoading && !error">Свободных билетов пока нет.</p>
        </PageSection>
    </main>
    <aside class="news layout__aside">
        <h2 class="news__title">Билеты на концерты</h2>
        <p class="news__text">Расписание и наличие мест обновляются из базы данных.</p>
    </aside>
</template>

<style scoped>
.home__catalog-link { margin-top: 16px; }
</style>
