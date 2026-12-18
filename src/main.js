import './scss/style.scss';
import { initCatalog } from './js/main.js';
import { initHall } from './js/hall.js';
import { initCart } from './js/cart.js';
import { initCheckout } from './js/checkout.js';
import { initRegistration } from './js/registration.js';

if (document.querySelector('#catalog-container')) initCatalog();
if (document.querySelector('#event-detail')) initHall();
if (document.querySelector('.cart__list')) initCart();
if (document.querySelector('#checkout-form')) initCheckout();
if (document.querySelector('#registration-form')) initRegistration();
