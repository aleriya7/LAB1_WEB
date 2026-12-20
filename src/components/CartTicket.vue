<script setup>
defineProps({
    ticket: { type: Object, required: true }
});
const emit = defineEmits(['remove-ticket']);
</script>

<template>
    <li class="cart__item">
        <div class="cart__info">
            <span class="cart__name">{{ ticket.artist }}</span>
            <span class="cart__seat">Партер, ряд {{ ticket.row }}, место {{ ticket.seat }}</span>
            <span v-if="ticket.date" class="cart__seat">{{ ticket.date }}</span>
        </div>
        <button class="cart__btn" type="button"
                :aria-label="'Удалить билет, ряд ' + ticket.row + ', место ' + ticket.seat"
                @click="emit('remove-ticket', ticket)">Удалить</button>
        <span class="cart__price">{{ ticket.price }} руб.</span>
    </li>
</template>
