import { defineStore } from 'pinia';
import { getEvents, getOrders } from '../js/api.js';
import { getPurchasedTickets } from '../js/storage.js';

export const useCatalogStore = defineStore('catalog', {
    state: () => ({
        items: [],
        orders: [],
        isLoading: true,
        error: ''
    }),
    getters: {
        getById: (state) => (id) => state.items.find((item) => item.id === Number(id)),
        purchased: (state) => getPurchasedTickets(state.orders),
        genres: (state) => [...new Set(state.items.map((item) => item.genre))],
        concertsWithAvailability() {
            return (cart) => this.items.map((item) => {
                const reserved = this.purchased.concat(cart).filter((ticket) => ticket.eventId === item.id);
                const ticketsLeft = Math.max(0, item.availableSeats - reserved.length);
                const isSoldOut = item.isSoldOut === true || ticketsLeft === 0;
                return { ...item, ticketsLeft: isSoldOut ? 0 : ticketsLeft, isSoldOut };
            });
        }
    },
    actions: {
        async loadCatalog() {
            this.isLoading = true;
            this.error = '';
            try {
                const items = await getEvents();
                const orders = await getOrders();
                this.items = items;
                this.orders = orders;
                const revenue = items.filter((item) => item.genre === 'Рок')
                    .reduce((total, item) => total + item.basePrice * item.availableSeats, 0);
                console.log('Потенциальная выручка по жанру «Рок»: ' + revenue + ' руб.');
            } catch (problem) {
                this.error = 'Не удалось загрузить расписание концертов.';
                console.error(this.error, problem);
            } finally {
                this.isLoading = false;
            }
        },
        setOrders(orders) {
            this.orders = orders;
        }
    }
});
