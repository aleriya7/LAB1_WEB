<script setup>
import PageSection from '../components/PageSection.vue';
</script>

<template>
    <main class="main layout__main">
        <PageSection class="hero">
            <template #header>
                <h2 class="hero__title">Добро пожаловать!</h2>
            </template>
            <p class="hero__text">Наш сервис предлагает самый быстрый и удобный способ приобрести билеты на мероприятия вашего города.</p>
        </PageSection>
        <PageSection class="features">
            <template #header>
                <h2 class="features__title">Почему выбирают нас?</h2>
            </template>
            <div class="features__grid">
                <article class="feature-card">
                    <h3 class="feature-card__title">Официальные билеты</h3>
                    <p class="feature-card__text">Мы работаем напрямую с организаторами. Никаких наценок и перекупщиков.</p>
                </article>
                <article class="feature-card">
                    <h3 class="feature-card__title">Мгновенная доставка</h3>
                    <p class="feature-card__text">Оформленные электронные билеты доступны в разделе «Мои заказы».</p>
                </article>
            </div>
        </PageSection>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">Новости сервиса</h2>
        <p class="news__text">Скидка 10% на все рок-концерты до конца месяца!</p>
    </aside>
</template>
