<script setup>
import { reactive, watch } from 'vue';
import BaseButton from './BaseButton.vue';

defineProps({
    genres: { type: Array, required: true }
});
const emit = defineEmits(['change', 'reset']);

const filters = reactive({
    search: '',
    genre: '',
    available: false,
    sort: 'date-asc'
});

watch(filters, () => emit('change', { ...filters }), { deep: true });
</script>

<template>
    <form class="filter-bar" @submit.prevent>
        <label class="form__field">
            <span class="form__label">Поиск по артисту или площадке</span>
            <input v-model.trim="filters.search" class="form__input" type="search" placeholder="Введите название">
        </label>
        <label class="form__field">
            <span class="form__label">Жанр</span>
            <select v-model="filters.genre" class="form__select">
                <option value="">Все жанры</option>
                <option v-for="genre in genres" :key="genre" :value="genre">{{ genre }}</option>
            </select>
        </label>
        <label class="form__field">
            <span class="form__label">Сортировка</span>
            <select v-model="filters.sort" class="form__select">
                <option value="date-asc">Сначала ближайшие</option>
                <option value="date-desc">Сначала поздние</option>
                <option value="price-asc">Сначала дешевле</option>
                <option value="price-desc">Сначала дороже</option>
            </select>
        </label>
        <label class="form__checkbox-item filter-bar__available">
            <input v-model="filters.available" type="checkbox">
            Билеты в наличии
        </label>
        <BaseButton variant="secondary" @click="emit('reset')">Сбросить фильтры</BaseButton>
    </form>
</template>

<style lang="scss" scoped>
@use '../assets/scss/variables' as *;
.filter-bar {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: $spacing-md;
    padding: $spacing-md;
    margin-bottom: $spacing-lg;
    background: $color-bg;
    border-radius: $radius;

    &__available { align-self: center; }
}
@media (min-width: 768px) {
    .filter-bar {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .form__field:first-child { grid-column: 1 / -1; }
}
</style>
