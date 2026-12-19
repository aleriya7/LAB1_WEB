<script setup>
import ConcertCard from './ConcertCard.vue';

defineProps({
    items: { type: Array, required: true }
});
</script>

<template>
    <div class="catalog__grid">
        <ConcertCard v-for="item in items" :key="item.id"
                     :id="item.id" :artist="item.artist" :date="item.date"
                     :venue="item.venue" :genre="item.genre"
                     :base-price="item.basePrice" :tickets-left="item.ticketsLeft"
                     :is-sold-out="item.isSoldOut"
                     :image-url="item.poster.src" :image-alt="item.poster.alt" />
    </div>
</template>
