import { getOrders } from './api.js';
import { readCartTickets, getPurchasedTickets, saveStoredList, ticketStorageKey, orderStorageKey } from './storage.js';
import { setLoading, showRequestError, clearRequestError } from './ui.js';

export function initCart() {
    const cartList = document.querySelector('.cart__list');
    const cartEmpty = document.querySelector('#cart-empty');
    const cartStatus = document.querySelector('#cart-status');
    const cartCheckout = document.querySelector('#cart-checkout');
    const cartSummary = document.querySelector('.cart-summary__text');
    let purchased = [];

    function renderCart(tickets) {
        cartList.replaceChildren();
        cartEmpty.hidden = tickets.length > 0;
        cartCheckout.hidden = tickets.length === 0;

        for (const ticket of tickets) {
            const item = document.createElement('li');
            item.className = 'cart__item';

            const info = document.createElement('div');
            info.className = 'cart__info';
            const artist = document.createElement('span');
            artist.className = 'cart__name';
            artist.textContent = ticket.artist;
            const seat = document.createElement('span');
            seat.className = 'cart__seat';
            seat.textContent = `Партер, ряд ${ticket.row}, место ${ticket.seat}`;
            info.append(artist, seat);
            if (ticket.date) {
                const date = document.createElement('span');
                date.className = 'cart__seat';
                date.textContent = ticket.date;
                info.append(date);
            }

            const remove = document.createElement('button');
            remove.className = 'cart__btn';
            remove.type = 'button';
            remove.textContent = 'Удалить';
            remove.dataset.eventId = ticket.eventId;
            remove.dataset.id = ticket.seat;
            remove.setAttribute('aria-label', `Удалить билет, ряд ${ticket.row}, место ${ticket.seat}`);

            const price = document.createElement('span');
            price.className = 'cart__price';
            price.textContent = `${ticket.price} руб.`;

            item.append(info, remove, price);
            cartList.append(item);
        }

        const total = tickets.reduce((sum, ticket) => sum + ticket.price, 0);
        cartSummary.textContent = `Итого: ${total} руб.`;
    }

    cartList.addEventListener('click', (event) => {
        const remove = event.target.closest('.cart__btn');
        if (!remove) {
            return;
        }

        const tickets = readCartTickets(purchased).filter((ticket) => {
            return ticket.eventId !== Number(remove.dataset.eventId) || ticket.seat !== Number(remove.dataset.id);
        });

        if (!saveStoredList(ticketStorageKey, tickets)) {
            cartStatus.textContent = 'Не удалось удалить билет из корзины.';
            return;
        }

        renderCart(tickets);
        cartStatus.textContent = `Билет на место ${remove.dataset.id} удалён.`;

        const nextButton = cartList.querySelector('.cart__btn') || cartEmpty.querySelector('a');
        nextButton.focus();
    });

    async function loadCart() {
        setLoading(true);
        clearRequestError();
        try {
            purchased = getPurchasedTickets(await getOrders());
            renderCart(readCartTickets(purchased));
        } catch (error) {
            showRequestError(error, 'Не удалось обновить сведения о доступных билетах.', loadCart);
        } finally {
            setLoading(false);
        }
    }

    renderCart(readCartTickets(purchased));
    loadCart();

    window.addEventListener('storage', (event) => {
        if (event.key === ticketStorageKey || event.key === orderStorageKey) {
            cartStatus.textContent = '';
            loadCart();
        }
    });
}
