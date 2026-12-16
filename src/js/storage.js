'use strict';

const profileStorageKey = 'ticketshow.profiles';
const ticketStorageKey = 'ticketshow.cart';

function readStoredList(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function saveStoredList(key, list) {
    try {
        localStorage.setItem(key, JSON.stringify(list));
        return true;
    } catch (error) {
        return false;
    }
}
