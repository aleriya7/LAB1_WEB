import { defineStore } from 'pinia';
import { useCatalogStore } from './catalog.js';
import { getOrders, createOrder } from '../js/api.js';
import { readStoredList, saveStoredList, ticketStorageKey, orderStorageKey } from '../js/storage.js';

export const useTicketCartStore = defineStore('ticketCart', {
    state: () => ({
        items: readStoredList(ticketStorageKey),
        myOrders: readStoredList(orderStorageKey),
        message: '',
        ticketLimit: 6,
        isSubmitting: false
    }),
    getters: {
        count: (state) => state.items.length,
        subtotal: (state) => state.items.reduce((sum, ticket) => sum + ticket.price, 0),
        serviceFee() {
            return Math.round(this.subtotal * 0.05 * 100) / 100;
        },
        total() {
            return Math.round((this.subtotal + this.serviceFee) * 100) / 100;
        },
        totals() {
            return { count: this.count, subtotal: this.subtotal, serviceFee: this.serviceFee, total: this.total };
        },
        limitReached() {
            return this.count >= this.ticketLimit;
        }
    },
    actions: {
        addTicket(ticket) {
            if (this.limitReached) {
                this.message = 'В одном заказе можно оформить не более 6 билетов.';
                return;
            }

            const catalog = useCatalogStore();
            const concert = catalog.getById(ticket.eventId);
            if (!concert || concert.isSoldOut ||
                (concert.unavailableSeats || []).includes(ticket.seat) ||
                ticket.seat < 1 || ticket.seat > concert.availableSeats + (concert.unavailableSeats || []).length ||
                catalog.purchased.concat(this.items).some((item) =>
                    item.eventId === ticket.eventId && item.seat === ticket.seat)) {
                this.message = 'Это место недоступно.';
                return;
            }

            this.items.push(ticket);
            this.message = ticket.artist + ': ряд ' + ticket.row + ', место ' + ticket.seat + ' добавлено в корзину.';
        },
        addFirstTicket(eventId) {
            const catalog = useCatalogStore();
            const concert = catalog.getById(eventId);
            if (!concert || concert.isSoldOut || this.limitReached) return;
            const unavailable = concert.unavailableSeats || [];
            const occupied = catalog.purchased.concat(this.items);
            const seatCount = concert.availableSeats + unavailable.length;

            for (let seat = 1; seat <= seatCount; seat += 1) {
                if (unavailable.includes(seat) || occupied.some((ticket) =>
                    ticket.eventId === eventId && ticket.seat === seat)) continue;
                this.addTicket({
                    eventId, artist: concert.artist, date: concert.date, venue: concert.venue,
                    sector: 'Партер', row: Math.ceil(seat / 5), seat, price: concert.basePrice
                });
                return;
            }
        },
        removeTicket(ticket) {
            this.items = this.items.filter((item) =>
                item.eventId !== ticket.eventId || item.seat !== ticket.seat);
            this.message = 'Билет на место ' + ticket.seat + ' удалён.';
        },
        clearCart() {
            this.items = [];
            this.message = '';
        },
        syncPurchased(purchased) {
            this.items = this.items.filter((item) => !purchased.some((ticket) =>
                ticket.eventId === item.eventId && ticket.seat === item.seat));
        },
        restore() {
            this.items = readStoredList(ticketStorageKey);
            this.myOrders = readStoredList(orderStorageKey);
        },
        async completeOrder(buyer) {
            if (this.isSubmitting || !this.count || this.count > this.ticketLimit) {
                throw new Error('Проверьте количество билетов.');
            }

            this.isSubmitting = true;
            try {
                const catalog = useCatalogStore();
                const tickets = [...this.items];
                const orders = await getOrders();
                catalog.setOrders(orders);
                this.syncPurchased(catalog.purchased);

                if (JSON.stringify(tickets) !== JSON.stringify(this.items)) {
                    throw new Error('Состав корзины изменился. Проверьте билеты.');
                }

                const order = {
                    buyer, tickets,
                    subtotal: this.subtotal,
                    serviceFee: this.serviceFee,
                    total: this.total
                };
                const saved = await createOrder(order);
                catalog.setOrders([...orders, saved]);
                this.myOrders.push({ id: saved.id });
                saveStoredList(orderStorageKey, this.myOrders);
                if (JSON.stringify(this.items) === JSON.stringify(tickets)) {
                    this.clearCart();
                } else {
                    this.syncPurchased(catalog.purchased);
                }
                return saved;
            } finally {
                this.isSubmitting = false;
            }
        }
    }
});

export function subscribeCart(store) {
    store.$subscribe((mutation, state) => {
        if (JSON.stringify(state.items) !== JSON.stringify(readStoredList(ticketStorageKey))) {
            if (!saveStoredList(ticketStorageKey, state.items)) {
                store.items = readStoredList(ticketStorageKey);
                store.message = 'Не удалось сохранить корзину в браузере.';
            }
        }
    }, { flush: 'sync' });
}
