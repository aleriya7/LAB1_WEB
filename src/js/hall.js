import { getEvents, getOrders } from './api.js';
import { readCartTickets, getPurchasedTickets, saveStoredList, ticketStorageKey, orderStorageKey } from './storage.js';
import { setLoading, showRequestError, clearRequestError } from './ui.js';

export async function initHall() {
    setLoading(true);
    clearRequestError();

    try {
        const events = await getEvents();
        const orders = await getOrders();
        const eventId = new URLSearchParams(window.location.search).get('id');
        const concert = events.find((item) => item.id === Number(eventId === null ? 1 : eventId));

        if (concert) {
            showConcert(concert, getPurchasedTickets(orders));
        } else {
            document.querySelector('#event-missing').hidden = false;
        }
    } catch (error) {
        showRequestError(error, 'Не удалось загрузить данные концерта.', initHall);
    } finally {
        setLoading(false);
    }
}

function showConcert(concert, purchased) {
    document.title = concert.artist + ' — TicketShow';
    document.querySelector('#event-title').textContent = concert.artist;
    document.querySelector('#event-description').textContent = concert.description;

    const image = document.querySelector('#event-image');
    image.src = concert.poster.src;
    image.alt = concert.poster.alt;

    const facts = document.querySelector('#event-facts');
    for (const text of [`Дата: ${concert.date}`, `Площадка: ${concert.venue}`, `Жанр: ${concert.genre}`]) {
        const item = document.createElement('li');
        item.className = 'event-detail__list-item';
        item.textContent = text;
        facts.append(item);
    }

    document.querySelector('#event-content').hidden = false;

    const hall = document.querySelector('.hall-map');
    const hallRows = hall.querySelector('.hall-map__rows');
    const hallStatus = document.querySelector('#hall-status');
    const availability = document.querySelector('#event-availability');
    const unavailableSeats = concert.unavailableSeats || [];
    const seatCount = concert.availableSeats + unavailableSeats.length;

    function createHallSeats() {
        const seatsPerRow = 5;

        for (let rowNumber = 1; (rowNumber - 1) * seatsPerRow < seatCount; rowNumber += 1) {
            const row = document.createElement('div');
            row.className = 'hall-map__row';
            row.dataset.row = rowNumber;
            row.setAttribute('role', 'group');
            row.setAttribute('aria-label', `Ряд ${rowNumber}`);

            for (let place = 1; place <= seatsPerRow; place += 1) {
                const seatNumber = (rowNumber - 1) * seatsPerRow + place;
                if (seatNumber > seatCount) break;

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
        let free = 0;
        for (const seat of hall.querySelectorAll('.hall-map__seat')) {
            const row = seat.closest('.hall-map__row').dataset.row;
            const seatNumber = Number(seat.dataset.id);
            const booked = tickets.some((ticket) => ticket.eventId === concert.id && ticket.seat === seatNumber);
            const occupied = unavailableSeats.includes(seatNumber) || booked;

            if (!occupied) free += 1;
            seat.disabled = occupied;
            seat.querySelector('.hall-map__status').textContent = occupied ? 'Занято' : '';

            const state = occupied ? 'занято' : 'свободно';
            seat.setAttribute('aria-label', `Ряд ${row}, место ${seatNumber}, ${state}`);
        }

        availability.textContent = free > 0
            ? `Свободных мест: ${free}. Цена билета: ${concert.basePrice} руб.`
            : 'Все билеты на это мероприятие закончились.';
    }

    hall.addEventListener('click', (event) => {
        const seat = event.target.closest('.hall-map__seat');
        if (!seat || seat.disabled) {
            return;
        }

        const tickets = readCartTickets(purchased);
        const occupiedTickets = tickets.concat(purchased);
        const seatNumber = Number(seat.dataset.id);
        const existing = occupiedTickets.find((ticket) => {
            return ticket.eventId === concert.id && ticket.seat === seatNumber;
        });

        if (existing) {
            renderHall(occupiedTickets);
            return;
        }

        const row = Number(seat.closest('.hall-map__row').dataset.row);
        const ticket = {
            eventId: concert.id,
            artist: concert.artist,
            date: concert.date,
            venue: concert.venue,
            row,
            seat: seatNumber,
            price: concert.basePrice
        };
        tickets.push(ticket);

        if (!saveStoredList(ticketStorageKey, tickets)) {
            hallStatus.textContent = 'Не удалось добавить билет в корзину.';
            return;
        }

        renderHall(occupiedTickets.concat(ticket));
        hallStatus.textContent = `Ряд ${row}, место ${seatNumber} добавлено в корзину.`;
    });

    createHallSeats();
    renderHall(readCartTickets(purchased).concat(purchased));

    window.addEventListener('storage', async (event) => {
        if (event.key === ticketStorageKey || event.key === orderStorageKey) {
            try {
                purchased = getPurchasedTickets(await getOrders());
                renderHall(readCartTickets(purchased).concat(purchased));
            } catch (error) {
                showRequestError(error, 'Не удалось обновить занятые места.');
            }
            hallStatus.textContent = '';
        }
    });
}
