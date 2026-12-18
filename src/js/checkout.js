import { getOrders, createOrder } from './api.js';
import { readCartTickets, getPurchasedTickets, readStoredList, saveStoredList, ticketStorageKey, orderStorageKey } from './storage.js';
import { setLoading, showRequestError, clearRequestError } from './ui.js';

export function initCheckout() {
    const checkoutForm = document.querySelector('#checkout-form');
    const checkoutPurchase = document.querySelector('#checkout-purchase');
    const checkoutEmpty = document.querySelector('#checkout-empty');
    const checkoutStatus = document.querySelector('#checkout-status');
    const checkoutTickets = document.querySelector('#checkout-tickets');
    const checkoutTotal = document.querySelector('#checkout-total');
    const orderHistory = document.querySelector('#order-history');
    const orderList = document.querySelector('#order-list');
    const submit = checkoutForm.querySelector('button[type="submit"]');

    let displayedTickets = [];
    let myOrders = readStoredList(orderStorageKey);
    let submitting = false;

    function showTicket(list, ticket) {
        const item = document.createElement('li');
        item.textContent = `${ticket.artist}, ряд ${ticket.row}, место ${ticket.seat} — ${ticket.price} руб.`;
        if (ticket.date) {
            item.textContent += ` (${ticket.date}, ${ticket.venue})`;
        }
        list.append(item);
    }

    function renderCheckout(orders) {
        displayedTickets = readCartTickets(getPurchasedTickets(orders));
        checkoutPurchase.hidden = displayedTickets.length === 0;
        checkoutEmpty.hidden = displayedTickets.length > 0;
        checkoutTickets.replaceChildren();

        for (const ticket of displayedTickets) {
            showTicket(checkoutTickets, ticket);
        }
        const total = displayedTickets.reduce((sum, ticket) => sum + ticket.price, 0);
        checkoutTotal.textContent = `Итого: ${total} руб.`;

        const saved = orders.filter((order) => myOrders.some((known) => known.id === order.id));
        orderHistory.hidden = saved.length === 0;
        orderList.replaceChildren();

        for (const order of saved.slice().reverse()) {
            const title = document.createElement('h4');
            title.textContent = `Заказ №${order.id} — ${order.total} руб.`;
            const tickets = document.createElement('ul');
            for (const ticket of order.tickets) {
                showTicket(tickets, ticket);
            }
            orderList.append(title, tickets);
        }
    }

    async function loadCheckout() {
        submit.disabled = true;
        setLoading(true);
        clearRequestError();

        try {
            const orders = await getOrders();
            renderCheckout(orders);
        } catch (error) {
            showRequestError(error, 'Не удалось загрузить данные заказа.', loadCheckout);
        } finally {
            submit.disabled = false;
            setLoading(false);
        }
    }

    checkoutForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (submitting) return;
        const fields = new FormData(checkoutForm);
        const name = fields.get('fullName').trim();
        if (name.length < 5) {
            checkoutStatus.textContent = 'Введите ФИО зрителя.';
            checkoutForm.elements.fullName.focus();
            return;
        }

        submitting = true;
        submit.disabled = true;
        checkoutStatus.textContent = '';
        setLoading(true, 'Оформление электронных билетов…');
        clearRequestError();

        try {
            const orders = await getOrders();
            const tickets = readCartTickets(getPurchasedTickets(orders));
            if (tickets.length === 0 || JSON.stringify(tickets) !== JSON.stringify(displayedTickets)) {
                renderCheckout(orders);
                checkoutStatus.textContent = 'Состав корзины изменился. Проверьте билеты.';
                return;
            }

            const order = {
                buyer: {
                    name,
                    email: fields.get('emailAddr').trim(),
                    phone: fields.get('phone'),
                    comments: fields.get('comments').trim()
                },
                tickets,
                total: tickets.reduce((sum, ticket) => sum + ticket.price, 0)
            };

            const savedOrder = await createOrder(order);
            orders.push(savedOrder);
            myOrders.push({ id: savedOrder.id });
            saveStoredList(orderStorageKey, myOrders);
            saveStoredList(ticketStorageKey, readCartTickets(getPurchasedTickets(orders)));

            checkoutForm.reset();
            renderCheckout(orders);
            checkoutStatus.textContent = `Заказ №${savedOrder.id} оформлен. Билеты доступны в разделе «Мои заказы».`;
            console.log('Электронный билет оформлен. Заказ №' + savedOrder.id);
        } catch (error) {
            showRequestError(error, 'Не удалось оформить билет. Проверьте подключение к серверу и повторите отправку.');
        } finally {
            setLoading(false);
            submit.disabled = false;
            submitting = false;
        }
    });

    loadCheckout();
    window.addEventListener('storage', (event) => {
        if (!submitting && (event.key === ticketStorageKey || event.key === orderStorageKey)) {
            myOrders = readStoredList(orderStorageKey);
            loadCheckout();
        }
    });
}
