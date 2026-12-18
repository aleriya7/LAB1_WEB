'use strict';

export const profileStorageKey = 'ticketshow.profiles';
export const ticketStorageKey = 'ticketshow.cart';
export const orderStorageKey = 'ticketshow.orders';

export function readStoredList(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

export function saveStoredList(key, list) {
    try {
        localStorage.setItem(key, JSON.stringify(list));
        return true;
    } catch (error) {
        return false;
    }
}

export function getPurchasedTickets(orders) {
    const tickets = [];
    for (const order of orders) {
        tickets.push(...order.tickets);
    }
    return tickets;
}

export function readCartTickets(purchased = []) {
    return readStoredList(ticketStorageKey).filter((ticket) => {
        return !purchased.some((sold) => sold.eventId === ticket.eventId && sold.seat === ticket.seat);
    });
}
