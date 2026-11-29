import { Link, usePage } from '@inertiajs/react';
import type { SiteSocialPlatform } from '@/types';
import BrandIcon from './BrandIcon';

const workLinks = [
    { label: 'Projects', href: '/projects' },
    { label: 'Services', href: '/services' },
];

const moreLinks = [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
];

const socialLabels: Record<SiteSocialPlatform, string> = {
    github: 'GitHub',
    facebook: 'Facebook',
    linkedin: 'LinkedIn',
    whatsapp: 'WhatsApp',
    x: 'X',
    twitter: 'Twitter',
    messenger: 'Messenger',
    instagram: 'Instagram',
    dribbble: 'Dribbble',
    youtube: 'YouTube',
    website: 'Website',
};

function ContactIcon({ name }: { name: 'mail' | 'phone' | 'location' }) {
    const paths = {
        mail: (
            <>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
            </>
        ),
        phone: (
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7a2 2 0 0 1 1.73 2.03z" />
        ),
        location: (
            <>
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
            </>
        ),
    };

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0"
        >
            {paths[name]}
        </svg>
    );
}

export default function SiteFooter() {
    const { name, siteSettings } = usePage().props;

    const footerName = siteSettings.footer_name || name;

    const footerSocialLinks = siteSettings.social_links.filter(
        (link) => link.in_footer,
    );

    return (
        <footer className="mt-auto border-t border-line bg-surface">
            <div className="container-page py-12">
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-12">
                    {/* Brand */}
                    <div>
                        <Link
                            href="/"
                            className="text-[15px] font-semibold tracking-tight text-ink"
                        >
                            {footerName}
                        </Link>

                        {siteSettings.footer_profession && (
                            <p className="mt-2 text-sm text-muted">
                                {siteSettings.footer_profession}
                            </p>
                        )}

                        {footerSocialLinks.length > 0 && (
                            <nav
                                aria-label="Social links"
                                className="mt-6 flex items-center gap-2"
                            >
                                {footerSocialLinks.map((link) => (
                                    <a
                                        key={`${link.platform}-${link.url}`}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={socialLabels[link.platform]}
                                        title={socialLabels[link.platform]}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-elevated hover:text-accent"
                                    >
                                        <BrandIcon
                                            name={link.platform}
                                            size={18}
                                        />
                                    </a>
                                ))}
                            </nav>
                        )}
                    </div>

                    {/* Work */}
                    <div>
                        <h2 className="text-xs font-medium tracking-[0.12em] text-subtle uppercase">
                            Work
                        </h2>

                        <nav aria-label="Work navigation" className="mt-5">
                            <ul className="space-y-3">
                                {workLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-muted transition-colors hover:text-accent"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </div>

                    {/* More */}
                    <div>
                        <h2 className="text-xs font-medium tracking-[0.12em] text-subtle uppercase">
                            More
                        </h2>

                        <nav aria-label="More navigation" className="mt-5">
                            <ul className="space-y-3">
                                {moreLinks.map((link) => (
                                    <li key={link.href}>
                                        {link.href.endsWith('.xml') ? (
                                            <a
                                                href={link.href}
                                                className="text-sm text-muted transition-colors hover:text-accent"
                                            >
                                                {link.label}
                                            </a>
                                        ) : (
                                            <Link
                                                href={link.href}
                                                className="text-sm text-muted transition-colors hover:text-accent"
                                            >
                                                {link.label}
                                            </Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </div>

                    {/* Get in touch */}
                    <div>
                        <h2 className="text-xs font-medium tracking-[0.12em] text-subtle uppercase">
                            Get in touch
                        </h2>

                        <ul className="mt-5 space-y-3">
                            {siteSettings.email && (
                                <li>
                                    <a
                                        href={`mailto:${siteSettings.email}`}
                                        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
                                    >
                                        <ContactIcon name="mail" />
                                        {siteSettings.email}
                                    </a>
                                </li>
                            )}

                            {siteSettings.phone && (
                                <li>
                                    <a
                                        href={`tel:${siteSettings.phone}`}
                                        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
                                    >
                                        <ContactIcon name="phone" />
                                        {siteSettings.phone}
                                    </a>
                                </li>
                            )}

                            {siteSettings.location && (
                                <li>
                                    <span className="inline-flex items-center gap-2 text-sm text-muted">
                                        <ContactIcon name="location" />
                                        {siteSettings.location}
                                    </span>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
                    <p className="text-xs text-subtle">
                        © {new Date().getFullYear()} {footerName}. All rights
                        reserved.
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">

                        <p className="text-xs text-subtle">
                            Built with Laravel, Inertia and Vue.
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
