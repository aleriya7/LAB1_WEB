import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [vue()],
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
