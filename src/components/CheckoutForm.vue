<script setup>
import { reactive, ref, computed } from 'vue';
import BaseButton from './BaseButton.vue';

defineProps({
    disabled: { type: Boolean, default: false }
});
const emit = defineEmits(['submit-order']);

const form = reactive({
    name: '',
    email: '',
    phone: '',
    comments: '',
    accepted: false
});
const submitted = ref(false);

const errors = computed(() => ({
    name: form.name.length < 5 ? 'Введите ФИО зрителя (не менее 5 символов).' : '',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'Введите корректную электронную почту.' : '',
    phone: !/^\d{11}$/.test(form.phone) ? 'Телефон должен содержать 11 цифр.' : '',
    accepted: !form.accepted ? 'Подтвердите данные заказа.' : ''
}));

function submit() {
    submitted.value = true;
    if (Object.values(errors.value).some((message) => message)) return;
    emit('submit-order', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        comments: form.comments
    });
}
</script>

<template>
    <form id="checkout-form" class="form" novalidate @submit.prevent="submit">
        <div class="form__field">
            <label class="form__label" for="fullName">ФИО зрителя</label>
            <input v-model.trim="form.name" class="form__input" id="fullName" type="text"
                   required minlength="5" placeholder="Иванов Иван Иванович" :aria-invalid="submitted && !!errors.name">
            <p v-if="submitted && errors.name" class="form__error">{{ errors.name }}</p>
        </div>
        <div class="form__field">
            <label class="form__label" for="emailAddr">Электронная почта</label>
            <input v-model.trim="form.email" class="form__input" id="emailAddr" type="email"
                   required placeholder="example@mail.ru" :aria-invalid="submitted && !!errors.email">
            <p v-if="submitted && errors.email" class="form__error">{{ errors.email }}</p>
        </div>
        <div class="form__field">
            <label class="form__label" for="phone">Контактный телефон (11 цифр)</label>
            <input v-model.trim="form.phone" class="form__input" id="phone" type="tel"
                   required placeholder="89001234567" :aria-invalid="submitted && !!errors.phone">
            <p v-if="submitted && errors.phone" class="form__error">{{ errors.phone }}</p>
        </div>
        <div class="form__field">
            <label class="form__label" for="comments">Комментарий к заказу</label>
            <textarea v-model.trim="form.comments" class="form__textarea" id="comments"
                      rows="4" maxlength="300" placeholder="Напишите ваши пожелания..."></textarea>
        </div>
        <label class="form__checkbox-item">
            <input v-model="form.accepted" type="checkbox" id="rulesAccept" required>
            Я проверил данные заказа
        </label>
        <p v-if="submitted && errors.accepted" class="form__error">{{ errors.accepted }}</p>
        <BaseButton type="submit" :disabled="disabled" class="form__submit">Оформить заказ</BaseButton>
    </form>
</template>
