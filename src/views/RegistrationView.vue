<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import BaseButton from '../components/BaseButton.vue';
import PageSection from '../components/PageSection.vue';
import { profileStorageKey, readStoredList, saveStoredList } from '../js/storage.js';

const name = ref('');
const email = ref('');
const profiles = ref(readStoredList(profileStorageKey));
const status = ref('');

function register() {
    const profile = { name: name.value.trim(), email: email.value.trim().toLowerCase() };
    const stored = readStoredList(profileStorageKey);
    if (!profile.name) {
        status.value = 'Введите имя.';
        return;
    }
    if (stored.some((item) => item.email === profile.email)) {
        status.value = 'Профиль с этой почтой уже зарегистрирован.';
        return;
    }

    stored.push(profile);
    if (!saveStoredList(profileStorageKey, stored)) {
        status.value = 'Не удалось сохранить профиль в браузере.';
        return;
    }

    profiles.value = stored;
    name.value = '';
    email.value = '';
    status.value = 'Профиль сохранён.';
}

function updateFromStorage(event) {
    if (event.key === profileStorageKey) profiles.value = readStoredList(profileStorageKey);
}

onMounted(() => window.addEventListener('storage', updateFromStorage));
onUnmounted(() => window.removeEventListener('storage', updateFromStorage));
</script>

<template>
    <main class="main layout__main">
        <PageSection class="checkout">
            <template #header><h2 class="checkout__title">Регистрация</h2></template>
            <form class="form" id="registration-form" @submit.prevent="register">
                <div class="form__field">
                    <label class="form__label" for="profile-name">Имя</label>
                    <input v-model="name" class="form__input" id="profile-name" required maxlength="80" autocomplete="name">
                </div>
                <div class="form__field">
                    <label class="form__label" for="profile-email">Электронная почта</label>
                    <input v-model="email" class="form__input" id="profile-email" type="email" required maxlength="120" autocomplete="email">
                </div>
                <BaseButton type="submit" class="form__submit">Зарегистрироваться</BaseButton>
            </form>
            <template #footer><p role="status">{{ status }}</p></template>
        </PageSection>
    </main>

    <aside class="news layout__aside">
        <h2 class="news__title">Сохранённые профили</h2>
        <p v-if="!profiles.length">Профилей пока нет.</p>
        <ul id="profile-list">
            <li v-for="profile in profiles" :key="profile.email">{{ profile.name }} ({{ profile.email }})</li>
        </ul>
    </aside>
</template>
