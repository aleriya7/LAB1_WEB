'use strict';

const hall = document.querySelector('.hall-map');
const hallRows = hall.querySelector('.hall-map__rows');
const hallStatus = document.querySelector('#hall-status');
const hallEventId = Number(hall.dataset.eventId);

function createHallSeats() {
    const seatsPerRow = 5;

    for (let rowNumber = 1; rowNumber <= 3; rowNumber += 1) {
        const row = document.createElement('div');
        row.className = 'hall-map__row';
        row.dataset.row = rowNumber;
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', `Ряд ${rowNumber}`);

        for (let place = 1; place <= seatsPerRow; place += 1) {
            const seatNumber = (rowNumber - 1) * seatsPerRow + place;
            const seat = document.createElement('button');
            seat.type = 'button';
            seat.className = 'hall-map__seat';
            seat.dataset.id = seatNumber;

            const number = document.createElement('span');
            number.textContent = seatNumber;
            const status = document.createElement('span');
            status.className = 'hall-map__status';
            seat.append(number, status);
            row.append(seat);
        }

        hallRows.append(row);
    }
}

function renderHall(tickets) {
    for (const seat of hall.querySelectorAll('.hall-map__seat')) {
        const row = seat.closest('.hall-map__row').dataset.row;
        const booked = tickets.find((ticket) => {
            return ticket.eventId === hallEventId && ticket.seat === Number(seat.dataset.id);
        });

        const occupied = seat.dataset.id === hall.dataset.unavailable || Boolean(booked);
        seat.disabled = occupied;
        seat.querySelector('.hall-map__status').textContent = occupied ? 'Занято' : '';

        const state = occupied ? 'занято' : 'свободно';
        seat.setAttribute('aria-label', `Ряд ${row}, место ${seat.dataset.id}, ${state}`);
    }
}

hall.addEventListener('click', (event) => {
    const seat = event.target.closest('.hall-map__seat');
    if (!seat || seat.disabled) {
        return;
    }

    const tickets = readStoredList(ticketStorageKey);
    const seatNumber = Number(seat.dataset.id);
    const existing = tickets.find((ticket) => {
        return ticket.eventId === hallEventId && ticket.seat === seatNumber;
    });

    if (existing) {
        renderHall(tickets);
        return;
    }

    const row = Number(seat.closest('.hall-map__row').dataset.row);
    const ticket = {
        eventId: hallEventId,
        artist: hall.dataset.artist,
        row,
        seat: seatNumber,
        price: Number(hall.dataset.price)
    };
    tickets.push(ticket);

    if (!saveStoredList(ticketStorageKey, tickets)) {
        hallStatus.textContent = 'Не удалось добавить билет в корзину.';
        return;
    }

    renderHall(tickets);
    hallStatus.textContent = `Ряд ${row}, место ${seatNumber} добавлено в корзину.`;
});

createHallSeats();
renderHall(readStoredList(ticketStorageKey));

window.addEventListener('storage', (event) => {
    if (event.key === ticketStorageKey) {
        renderHall(readStoredList(ticketStorageKey));
        hallStatus.textContent = '';
    }
});
