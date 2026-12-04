import { createInertiaApp } from '@inertiajs/react';
import 'react-toastify/dist/ReactToastify.css';
import { configureEcho } from '@laravel/echo-react';
import Echo from 'laravel-echo'
import { toast } from 'react-toastify';


configureEcho({
    broadcaster: 'pusher',
});



window.Echo = new Echo({
  broadcaster: 'pusher',
  key: import.meta.env.VITE_PUSHER_APP_KEY,
  cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
  forceTLS: true
});

window.Echo.private('notification')
    .listen('.notification.sent', (data: { message: string }) => {
        toast.info(data.message, {
            position: "bottom-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
    });

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    progress: {
        color: '#4B5563',
    },
});
