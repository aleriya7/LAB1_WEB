import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import CatalogView from '../views/CatalogView.vue';
import DetailView from '../views/DetailView.vue';
import CollectionView from '../views/CollectionView.vue';
import CheckoutView from '../views/CheckoutView.vue';
import RegistrationView from '../views/RegistrationView.vue';
import ConfirmationView from '../views/ConfirmationView.vue';
import NotFoundView from '../views/NotFoundView.vue';

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: '/', name: 'home', component: HomeView },
        { path: '/catalog', name: 'catalog', component: CatalogView },
        { path: '/concert/:id', alias: '/item/:id', name: 'detail', component: DetailView },
        { path: '/collection', name: 'collection', component: CollectionView },
        { path: '/checkout', name: 'checkout', component: CheckoutView },
        { path: '/registration', name: 'registration', component: RegistrationView },
        { path: '/confirmation/:id', name: 'confirmation', component: ConfirmationView },
        { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView }
    ],
    scrollBehavior(to, from, savedPosition) {
        return savedPosition || { top: 0 };
    }
});

export default router;
