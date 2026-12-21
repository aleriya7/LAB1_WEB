<script setup>
import BaseButton from '../components/BaseButton.vue';
import PageSection from '../components/PageSection.vue';
</script>

<template>
    <main class="main layout__main">
        <PageSection class="hero">
            <template #header><h2 class="hero__title">404 — Страница не найдена</h2></template>
            <p>Проверьте адрес или вернитесь на главную страницу TicketShow.</p>
            <template #footer><BaseButton to="/">На главную</BaseButton></template>
        </PageSection>
    </main>
</template>
