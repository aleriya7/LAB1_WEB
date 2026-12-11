const tickets = document.querySelectorAll('.cart__item');
const summary = document.querySelector('.cart-summary__text');
const ticketPrice = 2500;

function updateTicket(ticket, change) {
    const count = ticket.querySelector('.cart__count');
    const quantity = Number(count.textContent) + change;

    if (quantity < 1) {
        return;
    }

    count.textContent = quantity;
    ticket.querySelector('.cart__price').textContent = quantity * ticketPrice + ' руб.';

    let total = 0;
    for (const item of tickets) {
        total += Number(item.querySelector('.cart__count').textContent) * ticketPrice;
    }
    summary.textContent = 'Итого: ' + total + ' руб.';
}

for (const ticket of tickets) {
    const buttons = ticket.querySelectorAll('.cart__btn');

    buttons[0].onclick = function () {
        updateTicket(ticket, -1);
    };

    buttons[1].onclick = function () {
        updateTicket(ticket, 1);
    };
}
