import { defineConfig } from 'vite';

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                index: 'index.html',
                catalog: 'catalog.html',
                detail: 'detail.html',
                collection: 'collection.html',
                checkout: 'checkout.html',
                registration: 'registration.html'
            }
        }
    }
});
