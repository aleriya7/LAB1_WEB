import { profileStorageKey, readStoredList, saveStoredList } from './storage.js';

export function initRegistration() {
    const registrationForm = document.querySelector('#registration-form');
    const registrationStatus = document.querySelector('#registration-status');
    const profileList = document.querySelector('#profile-list');
    const profileEmpty = document.querySelector('#profile-empty');

    function renderProfiles(profiles) {
        profileList.replaceChildren();
        profileEmpty.hidden = profiles.length > 0;

        for (const profile of profiles) {
            const item = document.createElement('li');
            item.textContent = `${profile.name} (${profile.email})`;
            profileList.append(item);
        }
    }

    registrationForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const fields = new FormData(registrationForm);
        const name = fields.get('name').trim();
        const email = fields.get('email').trim().toLowerCase();
        const profiles = readStoredList(profileStorageKey);

        if (name === '') {
            registrationStatus.textContent = 'Введите имя.';
            registrationForm.elements.name.focus();
            return;
        }

        const existing = profiles.find((profile) => profile.email === email);
        if (existing) {
            registrationStatus.textContent = 'Профиль с этой почтой уже зарегистрирован.';
            return;
        }

        profiles.push({ name, email });
        if (!saveStoredList(profileStorageKey, profiles)) {
            registrationStatus.textContent = 'Не удалось сохранить профиль в браузере.';
            return;
        }

        renderProfiles(profiles);
        registrationForm.reset();
        registrationStatus.textContent = 'Профиль сохранён.';
    });

    renderProfiles(readStoredList(profileStorageKey));

    window.addEventListener('storage', (event) => {
        if (event.key === profileStorageKey) {
            renderProfiles(readStoredList(profileStorageKey));
        }
    });
}
