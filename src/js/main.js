'use strict';

{
    // Блочная область видимости сохраняет доступ к встроенному Event браузера.
    const orchestraPoster = {
        src: 'src/images/orchestra.jpg',
        alt: 'Оркестр и дирижёр на сцене'
    };

    const stagePoster = {
        src: 'src/images/rock.jpg',
        alt: 'Музыканты на сцене с концертным освещением'
    };

    const eventData = [
        {
            id: 1,
            artist: 'Симфонический оркестр',
            date: '15 ноября 2026',
            venue: 'Большой концертный зал',
            genre: 'Классика',
            basePrice: 1200,
            availableSeats: 14,
            poster: orchestraPoster,
            hasDetails: true
        },
        {
            id: 2,
            artist: 'Группа «Нервы»',
            date: '22 ноября 2026',
            venue: 'Клуб «Пульс»',
            genre: 'Рок',
            basePrice: 1900,
            availableSeats: 0,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 3,
            artist: 'Группа «Северный ветер»',
            date: '28 ноября 2026',
            venue: 'Клуб «Пульс»',
            genre: 'Рок',
            basePrice: 1800,
            availableSeats: 120,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 4,
            artist: 'Ансамбль «Синкопа»',
            date: '29 ноября 2026',
            venue: 'Джаз-клуб «Нота»',
            genre: 'Джаз',
            basePrice: 1500,
            availableSeats: 45,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 5,
            artist: 'Группа «Горизонт»',
            date: '3 декабря 2026',
            venue: 'Культурный центр «Маяк»',
            genre: 'Рок',
            basePrice: 2400,
            availableSeats: 75,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 6,
            artist: 'Струнный квартет «Камертон»',
            date: '4 декабря 2026',
            venue: 'Камерный зал',
            genre: 'Классика',
            basePrice: 1000,
            availableSeats: 50,
            poster: orchestraPoster,
            hasDetails: false
        },
        {
            id: 7,
            artist: 'Группа «Второй этаж»',
            date: '5 декабря 2026',
            venue: 'Клуб «Пульс»',
            genre: 'Рок',
            basePrice: 2000,
            availableSeats: 90,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 8,
            artist: 'Дуэт «Городские огни»',
            date: '6 декабря 2026',
            venue: 'Культурный центр «Маяк»',
            genre: 'Поп',
            basePrice: 1800,
            availableSeats: 110,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 9,
            artist: 'Группа «Громче»',
            date: '9 декабря 2026',
            venue: 'Клуб «Пульс»',
            genre: 'Рок',
            basePrice: 1600,
            availableSeats: 60,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 10,
            artist: 'Трио «Седьмая нота»',
            date: '10 декабря 2026',
            venue: 'Джаз-клуб «Нота»',
            genre: 'Джаз',
            basePrice: 1400,
            availableSeats: 35,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 11,
            artist: 'Камерный оркестр «Созвучие»',
            date: '12 декабря 2026',
            venue: 'Камерный зал',
            genre: 'Классика',
            basePrice: 1300,
            availableSeats: 70,
            poster: orchestraPoster,
            hasDetails: false
        },
        {
            id: 12,
            artist: 'Группа «Рубеж»',
            date: '13 декабря 2026',
            venue: 'Большой концертный зал',
            genre: 'Рок',
            basePrice: 2800,
            availableSeats: 140,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 13,
            artist: 'Проект «Тихий город»',
            date: '15 декабря 2026',
            venue: 'Культурный центр «Маяк»',
            genre: 'Инди',
            basePrice: 1600,
            availableSeats: 55,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 14,
            artist: 'Группа «Магистраль»',
            date: '16 декабря 2026',
            venue: 'Клуб «Пульс»',
            genre: 'Рок',
            basePrice: 2100,
            availableSeats: 80,
            poster: stagePoster,
            hasDetails: false
        },
        {
            id: 15,
            artist: 'Ансамбль «Вечерний сад»',
            date: '19 декабря 2026',
            venue: 'Камерный зал',
            genre: 'Классика',
            basePrice: 1250,
            availableSeats: 40,
            poster: orchestraPoster,
            hasDetails: false
        }
    ];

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
            this.hasDetails = data.hasDetails;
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

            if (this.hasDetails) {
                const link = createCardElement('a', 'button button--primary event-card__link');
                link.setAttribute('href', 'detail.html');
                link.textContent = 'Подробнее и купить билет';
                card.append(link);
            }

            return card;
        }
    }

    function renderCatalog(container, data) {
        const tickets = readStoredList(ticketStorageKey);
        container.replaceChildren();

        for (const item of data) {
            const event = new Event(item);
            const reserved = tickets.filter((ticket) => ticket.eventId === event.id);
            event.availableSeats -= reserved.length;
            container.append(event.render());
        }
    }

    function getRockRevenue(data) {
        const rockEvents = data.filter((event) => event.genre === 'Рок');
        return rockEvents.reduce((total, event) => {
            return total + event.basePrice * event.availableSeats;
        }, 0);
    }

    const catalog = document.querySelector('#catalog-container');

    if (catalog) {
        renderCatalog(catalog, eventData);

        window.addEventListener('storage', (event) => {
            if (event.key === ticketStorageKey) {
                renderCatalog(catalog, eventData);
            }
        });

        const rockRevenue = getRockRevenue(eventData);
        console.log(`Потенциальная выручка по жанру «Рок»: ${rockRevenue} руб.`);
    }
}
