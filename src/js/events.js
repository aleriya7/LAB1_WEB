'use strict';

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
        unavailableSeats: [5],
        poster: orchestraPoster,
        description: 'Оркестр исполнит музыку из «Интерстеллара», «Гладиатора» и «Пиратов Карибского моря». Саундтреки прозвучат в симфонических аранжировках.'
    },
    {
        id: 2,
        artist: 'Группа «Нервы»',
        date: '22 ноября 2026',
        venue: 'Клуб «Пульс»',
        genre: 'Рок',
        basePrice: 1900,
        availableSeats: 20,
        poster: stagePoster,
        description: 'Сольный концерт группы «Нервы». В программе гитарные песни из разных альбомов группы.'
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
        description: 'Выступление рок-группы «Северный ветер». В программу вошли энергичные гитарные композиции и акустические песни.'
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
        description: 'Вечер джаза со свингом, джазовыми стандартами и импровизациями участников ансамбля.'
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
        description: 'Концерт группы «Горизонт» с авторскими песнями, плотными гитарными партиями и протяжными инструментальными фрагментами.'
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
        description: 'Струнный квартет исполнит камерные произведения для двух скрипок, альта и виолончели.'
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
        description: 'Клубный концерт группы «Второй этаж» с авторскими песнями и гитарными аранжировками.'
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
        description: 'Дуэт представит мелодичные поп-песни в живом исполнении с клавишными и двумя голосами.'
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
        description: 'Концерт группы «Громче» с быстрыми рок-композициями и тяжёлыми гитарными риффами.'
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
        description: 'Трио сыграет акустический джаз. В программе авторские пьесы, джазовые стандарты и импровизации.'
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
        description: 'Камерный оркестр исполнит произведения для струнных. В программе лирические и танцевальные пьесы.'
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
        description: 'Рок-концерт группы «Рубеж» в Большом концертном зале. Программа объединяет динамичные песни и баллады.'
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
        description: 'Инди-проект «Тихий город» исполнит камерные песни с гитарой и электронными аранжировками.'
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
        description: 'Сольный концерт группы «Магистраль». В сет войдут песни с выразительными басовыми партиями и гитарными соло.'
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
        description: 'Ансамбль представит камерную программу со струнными и фортепиано. В ней прозвучат лирические пьесы и танцевальные миниатюры.'
    }
];
