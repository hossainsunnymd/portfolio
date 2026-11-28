import { Link, usePage } from "@inertiajs/react";
import type { SiteSocialPlatform } from "@/types";
import BrandIcon from "./BrandIcon";

const links = [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "Services", href: "/services" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
];

const socialLabels: Record<SiteSocialPlatform, string> = {
    github: "GitHub",
    facebook: "Facebook",
    linkedin: "LinkedIn",
    whatsapp: "WhatsApp",
    x: "X",
    twitter: "Twitter",
    messenger: "Messenger",
    instagram: "Instagram",
    dribbble: "Dribbble",
    youtube: "YouTube",
    website: "Website",
};

export default function SiteFooter() {
    const { name, siteSettings } = usePage().props;
    const footerName = siteSettings.footer_name || name;
    const footerSocialLinks = siteSettings.social_links.filter((link) => link.in_footer);

    return (
        <footer className="mt-auto border-t border-line bg-surface">
            <div className="container-page py-10">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            href="/"
                            className="text-[15px] font-semibold tracking-tight text-ink"
                        >
                            {footerName}
                        </Link>
                        {siteSettings.footer_profession && (
                            <p className="mt-1 text-sm text-muted">
                                {siteSettings.footer_profession}
                            </p>
                        )}
                    </div>

                    <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="text-sm text-muted transition-colors hover:text-accent"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                {footerSocialLinks.length > 0 && (
                    <nav aria-label="Social links" className="mt-6 flex flex-wrap gap-y-2">
                        {footerSocialLinks.map((link) => (
                            <a
                                key={`${link.platform}-${link.url}`}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${socialLabels[link.platform]} (opens in a new tab)`}
                                title={socialLabels[link.platform]}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-accent"
                            >
                                <BrandIcon name={link.platform} size={20} />
                            </a>
                        ))}
                    </nav>
                )}

                <p className="mt-6 border-t border-line pt-5 text-xs text-subtle">
                    © {new Date().getFullYear()} {footerName}
                </p>
            </div>
        </footer>
    );
}
