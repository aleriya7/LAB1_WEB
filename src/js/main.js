import { getEvents, getOrders } from './api.js';
import { readCartTickets, getPurchasedTickets, ticketStorageKey, orderStorageKey } from './storage.js';
import { setLoading, showRequestError, clearRequestError } from './ui.js';

function createCardElement(tagName, className) {
    const element = document.createElement(tagName);
    element.setAttribute('class', className);
    return element;
}

function createCardInfo(text) {
    const paragraph = createCardElement('p', 'event-card__info');
    paragraph.textContent = text;
    return paragraph;
}

class Event {
    constructor(data) {
        this.id = data.id;
        this.artist = data.artist;
        this.date = data.date;
        this.venue = data.venue;
        this.genre = data.genre;
        this.basePrice = data.basePrice;
        this.availableSeats = data.availableSeats;
        this.poster = data.poster;
    }

    render() {
        const card = createCardElement('article', 'event-card');
        card.dataset.id = this.id;

        const imageWrapper = createCardElement('div', 'event-card__image-wrapper');
        const image = createCardElement('img', 'event-card__image');
        image.setAttribute('src', this.poster.src);
        image.setAttribute('alt', this.poster.alt);
        imageWrapper.append(image);

        if (this.availableSeats === 0) {
            card.setAttribute('class', 'event-card event-card--sold-out');
            const overlay = createCardElement('div', 'event-card__overlay');
            const status = createCardElement('span', 'event-card__overlay-text');
            status.textContent = 'Билетов нет';
            overlay.append(status);
            imageWrapper.append(overlay);
        }

        const title = createCardElement('h3', 'event-card__title');
        title.textContent = this.artist;
        card.append(imageWrapper, title);
        card.append(createCardInfo(`Дата: ${this.date}`));
        card.append(createCardInfo(`Площадка: ${this.venue}`));
        card.append(createCardInfo(`Жанр: ${this.genre}`));
        card.append(createCardInfo(`Базовая цена: ${this.basePrice} руб.`));
        card.append(createCardInfo(`Свободных мест: ${this.availableSeats}`));

        const link = createCardElement('a', 'button button--primary event-card__link');
        link.setAttribute('href', `detail.html?id=${this.id}`);
        link.textContent = 'Подробнее и купить билет';
        link.setAttribute('aria-label', 'Подробнее и купить билет: ' + this.artist);
        card.append(link);

        return card;
    }
}

function renderCatalog(container, data, purchased) {
    const tickets = readCartTickets(purchased).concat(purchased);
    container.replaceChildren();

    for (const item of data) {
        const event = new Event(item);
        const reserved = tickets.filter((ticket) => ticket.eventId === event.id);
        event.availableSeats = Math.max(0, event.availableSeats - reserved.length);
        container.append(event.render());
    }
}

function getRockRevenue(data) {
    const rockEvents = data.filter((event) => event.genre === 'Рок');
    return rockEvents.reduce((total, event) => {
        return total + event.basePrice * event.availableSeats;
    }, 0);
}

export async function initCatalog() {
    const catalog = document.querySelector('#catalog-container');

    async function loadCatalog() {
        setLoading(true);
        clearRequestError();
        try {
            const events = await getEvents();
            const orders = await getOrders();
            renderCatalog(catalog, events, getPurchasedTickets(orders));
            console.log(`Потенциальная выручка по жанру «Рок»: ${getRockRevenue(events)} руб.`);
        } catch (error) {
            showRequestError(error, 'Не удалось загрузить расписание концертов.', loadCatalog);
        } finally {
            setLoading(false);
        }
    }

    await loadCatalog();
    window.addEventListener('storage', (event) => {
        if (event.key === ticketStorageKey || event.key === orderStorageKey) loadCatalog();
    });
}
