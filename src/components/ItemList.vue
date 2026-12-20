<script setup>
import ConcertCard from './ConcertCard.vue';
import BaseButton from './BaseButton.vue';

defineProps({
    items: { type: Array, required: true },
    limitReached: { type: Boolean, default: false }
});
const emit = defineEmits(['select-ticket', 'reset']);
</script>

<template>
    <div v-if="items.length > 0" class="catalog__grid">
        <ConcertCard v-for="item in items" :key="item.id"
                     :id="item.id" :artist="item.artist" :date="item.date"
                     :venue="item.venue" :genre="item.genre"
                     :base-price="item.basePrice" :tickets-left="item.ticketsLeft"
                     :is-sold-out="item.isSoldOut" :limit-reached="limitReached"
                     :image-url="item.poster.src" :image-alt="item.poster.alt"
                     @select-ticket="emit('select-ticket', $event)" />
    </div>
    <div v-else class="catalog-empty">
        <p>По вашему запросу ничего не найдено</p>
        <BaseButton variant="secondary" @click="emit('reset')">Сбросить фильтры</BaseButton>
    </div>
</template>
