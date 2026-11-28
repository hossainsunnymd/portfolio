import type { Auth } from '@/types/auth';
import type { SiteSettings } from '@/types/portfolio';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            siteSettings: SiteSettings;
            auth: Auth;
            flash: {
                success: string | null;
            };
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
