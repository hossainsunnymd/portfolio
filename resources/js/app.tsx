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
  key: 'f0a82b798155a77efaf4',
  cluster: 'ap2',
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
