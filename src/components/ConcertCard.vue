<script setup>
import { computed } from 'vue';
import BaseButton from './BaseButton.vue';

const props = defineProps({
    id: { type: Number, required: true },
    artist: { type: String, required: true },
    date: { type: String, required: true },
    venue: { type: String, required: true },
    genre: { type: String, required: true },
    basePrice: { type: Number, required: true },
    ticketsLeft: { type: Number, required: true },
    isSoldOut: { type: Boolean, required: true },
    limitReached: { type: Boolean, default: false },
    imageUrl: { type: String, required: true },
    imageAlt: { type: String, required: true }
});

const emit = defineEmits(['select-ticket']);

const soldOut = computed(() => props.isSoldOut || props.ticketsLeft === 0);
const detailLink = computed(() => ({ name: 'detail', params: { id: props.id } }));
</script>

<template>
    <article class="event-card concert-card" :data-id="id"
             :class="{ 'concert-card_sold-out': soldOut }">
        <div class="event-card__image-wrapper">
            <img class="event-card__image" :src="imageUrl" :alt="imageAlt">
            <div v-if="soldOut" class="event-card__overlay">
                <span class="event-card__overlay-text">Билетов нет</span>
            </div>
        </div>
        <h3 class="event-card__title">{{ artist }}</h3>
        <p class="event-card__info">Дата: {{ date }}</p>
        <p class="event-card__info">Площадка: {{ venue }}</p>
        <p class="event-card__info">Жанр: {{ genre }}</p>
        <p class="event-card__info">Базовая цена: {{ basePrice }} руб.</p>
        <p class="event-card__info">Свободных мест: {{ ticketsLeft }}</p>
        <BaseButton :to="detailLink" :disabled="soldOut"
                    :aria-label="'Подробнее и купить билет: ' + artist"
                    class="event-card__link">
            Подробнее и купить билет
        </BaseButton>
        <BaseButton variant="secondary" :disabled="soldOut || limitReached"
                    @click="emit('select-ticket', id)">В корзину</BaseButton>
        <RouterLink v-if="soldOut" :to="detailLink">Подробнее о концерте</RouterLink>
    </article>
</template>

<style lang="scss" scoped>
.concert-card_sold-out {
    border: 1px solid #84728c;
}
</style>
