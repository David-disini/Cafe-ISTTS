import { createInertiaApp } from '@inertiajs/react';
import { initSmoothScroll } from './lib/smoothScroll';

const appName = import.meta.env.VITE_APP_NAME || 'Maison Neige';

const disposeSmoothScroll = initSmoothScroll();
import.meta.hot?.dispose(disposeSmoothScroll);

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    progress: {
        color: '#4B5563',
    },
});
