'use strict';

const profileStorageKey = 'ticketshow.profiles';
const ticketStorageKey = 'ticketshow.cart';
const orderStorageKey = 'ticketshow.orders';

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

function readPurchasedTickets() {
    const tickets = [];
    for (const order of readStoredList(orderStorageKey)) {
        tickets.push(...order.tickets);
    }
    return tickets;
}

function readCartTickets() {
    const purchased = readPurchasedTickets();
    return readStoredList(ticketStorageKey).filter((ticket) => {
        return !purchased.some((sold) => sold.eventId === ticket.eventId && sold.seat === ticket.seat);
    });
}
