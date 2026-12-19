<script setup>
defineProps({
    title: { type: String, required: true },
    currentPage: { type: String, required: true }
});

const links = [
    { href: 'index.html', text: 'Главная' },
    { href: 'catalog.html', text: 'Афиша' },
    { href: 'collection.html', text: 'Мои билеты (Корзина)' },
    { href: 'checkout.html', text: 'Оформление заказа' },
    { href: 'registration.html', text: 'Регистрация' }
];
</script>

<template>
    <header class="header layout__header">
        <h1 class="header__title">{{ title }}</h1>
        <nav class="nav" aria-label="Основное меню">
            <ul class="nav__list">
                <li v-for="link in links" :key="link.href" class="nav__item">
                    <a class="nav__link" :href="link.href"
                       :aria-current="currentPage === link.href ? 'page' : null">
                        {{ link.text }}
                    </a>
                </li>
            </ul>
        </nav>
    </header>
</template>

<style lang="scss" scoped>
@use '../assets/scss/variables' as *;

.header {
    padding: $spacing-md;
    background-color: $color-surface;
    border-radius: $radius;
    box-shadow: $shadow;

    &__title {
        margin: 0 0 $spacing-md;
        font-size: 22px;
        color: $color-primary;
    }
}
.nav__list {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-sm;
    margin: 0;
    padding: 0;
    list-style: none;
}
.nav__link {
    display: inline-block;
    padding: $spacing-xs $spacing-sm;
    color: $color-text;
    text-decoration: none;
    border-radius: $radius;
    transition: background-color $transition;

    &:hover, &[aria-current="page"] {
        background-color: #f0e4f7;
        color: $color-primary-dark;
    }
}
@media (min-width: 1200px) {
    .header { padding: $spacing-lg; }
}
</style>
