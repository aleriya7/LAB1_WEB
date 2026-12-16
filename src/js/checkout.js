'use strict';

const checkoutForm = document.querySelector('#checkout-form');
const checkoutPurchase = document.querySelector('#checkout-purchase');
const checkoutEmpty = document.querySelector('#checkout-empty');
const checkoutStatus = document.querySelector('#checkout-status');
const checkoutTickets = document.querySelector('#checkout-tickets');
const checkoutTotal = document.querySelector('#checkout-total');
const orderHistory = document.querySelector('#order-history');
const orderList = document.querySelector('#order-list');

let displayedTickets = [];

function showTicket(list, ticket) {
    const item = document.createElement('li');
    item.textContent = `${ticket.artist}, ряд ${ticket.row}, место ${ticket.seat} — ${ticket.price} руб.`;
    if (ticket.date) {
        item.textContent += ` (${ticket.date}, ${ticket.venue})`;
    }
    list.append(item);
}

function renderCheckout() {
    displayedTickets = readCartTickets();
    checkoutPurchase.hidden = displayedTickets.length === 0;
    checkoutEmpty.hidden = displayedTickets.length > 0;
    checkoutTickets.replaceChildren();

    for (const ticket of displayedTickets) {
        showTicket(checkoutTickets, ticket);
    }
    const total = displayedTickets.reduce((sum, ticket) => sum + ticket.price, 0);
    checkoutTotal.textContent = `Итого: ${total} руб.`;

    const orders = readStoredList(orderStorageKey);
    orderHistory.hidden = orders.length === 0;
    orderList.replaceChildren();

    for (const order of orders.slice().reverse()) {
        const title = document.createElement('h4');
        title.textContent = `Заказ №${order.id} — ${order.total} руб.`;
        const tickets = document.createElement('ul');
        for (const ticket of order.tickets) {
            showTicket(tickets, ticket);
        }
        orderList.append(title, tickets);
    }
}

checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const tickets = readCartTickets();
    if (tickets.length === 0 || JSON.stringify(tickets) !== JSON.stringify(displayedTickets)) {
        renderCheckout();
        checkoutStatus.textContent = 'Состав корзины изменился. Проверьте билеты.';
        return;
    }

    const fields = new FormData(checkoutForm);
    const name = fields.get('fullName').trim();
    if (name.length < 5) {
        checkoutStatus.textContent = 'Введите ФИО зрителя.';
        checkoutForm.elements.fullName.focus();
        return;
    }

    const orders = readStoredList(orderStorageKey);
    const order = {
        id: orders.length + 1,
        buyer: {
            name,
            email: fields.get('emailAddr').trim(),
            phone: fields.get('phone'),
            comments: fields.get('comments').trim()
        },
        tickets,
        total: tickets.reduce((sum, ticket) => sum + ticket.price, 0)
    };
    orders.push(order);

    if (!saveStoredList(orderStorageKey, orders)) {
        checkoutStatus.textContent = 'Не удалось сохранить заказ. Билеты остались в корзине.';
        return;
    }

    // Сохранённый заказ блокирует его места даже при ошибке очистки корзины.
    saveStoredList(ticketStorageKey, readCartTickets());
    checkoutForm.reset();
    renderCheckout();
    checkoutStatus.textContent = `Заказ №${order.id} оформлен. Билеты доступны в разделе «Мои заказы».`;
});

renderCheckout();

window.addEventListener('storage', (event) => {
    if (event.key === ticketStorageKey || event.key === orderStorageKey) {
        checkoutStatus.textContent = '';
        renderCheckout();
    }
});
