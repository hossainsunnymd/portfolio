import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AdminPanel from '@/pages/layout/AdminPanel';
import type { SiteSettings, SiteSocialLink, SiteSocialPlatform } from '@/types';

const socialPlatforms: { value: SiteSocialPlatform; label: string }[] = [
    { value: 'github', label: 'GitHub' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'x', label: 'X' },
    { value: 'twitter', label: 'Twitter' },
    { value: 'messenger', label: 'Messenger' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'dribbble', label: 'Dribbble' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'website', label: 'Website' },
];

function isSocialPlatform(value: string): value is SiteSocialPlatform {
    return socialPlatforms.some((platform) => platform.value === value);
}

type SettingsForm = {
    logo: File | null;
    favicon: File | null;
    cv: File | null;
    footer_name: string;
    footer_profession: string;
    email: string;
    phone: string;
    location: string;
    social_links: SiteSocialLink[];
};

export default function SiteSettingsPage({
    settings,
}: {
    settings: SiteSettings;
}) {
    const form = useForm<SettingsForm>({
        logo: null,
        favicon: null,
        cv: null,
        footer_name: settings.footer_name ?? '',
        footer_profession: settings.footer_profession ?? '',
        email: settings.email ?? '',
        phone: settings.phone ?? '',
        location: settings.location ?? '',
        social_links: settings.social_links,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.transform((data) => ({ ...data, _method: 'put' }));
        form.post('/admin/settings', {
            forceFormData: true,
            onSuccess: () => form.reset('logo', 'favicon', 'cv'),
        });
    }

    function updateSocialLink(
        index: number,
        field: keyof SiteSocialLink,
        value: string | boolean,
    ) {
        form.setData(
            'social_links',
            form.data.social_links.map((link, linkIndex) =>
                linkIndex === index ? { ...link, [field]: value } : link,
            ),
        );
    }

    return (
        <AdminPanel
            title="Site settings"
            description="Manage your site branding and social links."
        >
            <Head title="Site settings" />

            <form
                onSubmit={submit}
                className="max-w-4xl space-y-6 rounded-xl border border-line bg-surface p-6"
            >
                <section className="space-y-4">
                    <div>
                        <h2 className="text-sm font-semibold text-ink">
                            Footer identity
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Set the name and profession shown in the footer. The
                            site logo is only used in the header.
                        </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="footer_name"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Your name
                            </label>
                            <input
                                id="footer_name"
                                type="text"
                                maxLength={255}
                                value={form.data.footer_name}
                                onChange={(event) =>
                                    form.setData(
                                        'footer_name',
                                        event.target.value,
                                    )
                                }
                                placeholder="Defaults to the site name"
                                className="w-full rounded-lg border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none focus:border-accent"
                            />
                            {form.errors.footer_name && (
                                <p className="mt-2 text-sm text-red-600">
                                    {form.errors.footer_name}
                                </p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="footer_profession"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Profession
                            </label>
                            <input
                                id="footer_profession"
                                type="text"
                                maxLength={255}
                                value={form.data.footer_profession}
                                onChange={(event) =>
                                    form.setData(
                                        'footer_profession',
                                        event.target.value,
                                    )
                                }
                                placeholder="e.g. Full-stack Developer"
                                className="w-full rounded-lg border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none focus:border-accent"
                            />
                            {form.errors.footer_profession && (
                                <p className="mt-2 text-sm text-red-600">
                                    {form.errors.footer_profession}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <section className="space-y-4 border-t border-line pt-6">
                    <div>
                        <h2 className="text-sm font-semibold text-ink">
                            Footer contact details
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Set the email, phone number, and location shown in
                            the footer.
                        </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                maxLength={255}
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                placeholder="hello@example.com"
                                className="w-full rounded-lg border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none focus:border-accent"
                            />
                            {form.errors.email && (
                                <p className="mt-2 text-sm text-red-600">
                                    {form.errors.email}
                                </p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="phone"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Phone
                            </label>
                            <input
                                id="phone"
                                type="text"
                                maxLength={255}
                                value={form.data.phone}
                                onChange={(event) =>
                                    form.setData('phone', event.target.value)
                                }
                                placeholder="+880 1700 000000"
                                className="w-full rounded-lg border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none focus:border-accent"
                            />
                            {form.errors.phone && (
                                <p className="mt-2 text-sm text-red-600">
                                    {form.errors.phone}
                                </p>
                            )}
                        </div>
                        <div className="sm:col-span-2">
                            <label
                                htmlFor="location"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Location
                            </label>
                            <input
                                id="location"
                                type="text"
                                maxLength={255}
                                value={form.data.location}
                                onChange={(event) =>
                                    form.setData('location', event.target.value)
                                }
                                placeholder="Dhaka, Bangladesh"
                                className="w-full rounded-lg border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none focus:border-accent"
                            />
                            {form.errors.location && (
                                <p className="mt-2 text-sm text-red-600">
                                    {form.errors.location}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <section className="grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
                    <div>
                        <h2 className="text-sm font-semibold text-ink">
                            Site logo
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Shown in the public header. JPG, PNG, or WebP up to
                            5 MB.
                        </p>
                        {settings.logo_url && (
                            <img
                                src={settings.logo_url}
                                alt="Current site logo"
                                className="mt-4 max-h-16 max-w-48 object-contain"
                            />
                        )}
                        <input
                            aria-label="Upload site logo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                form.setData(
                                    'logo',
                                    event.currentTarget.files?.[0] ?? null,
                                )
                            }
                            className="mt-4 block w-full text-sm text-muted file:mr-4 file:rounded-md file:border-0 file:bg-elevated file:px-4 file:py-2 file:text-sm file:font-medium file:text-ink"
                        />
                        {form.errors.logo && (
                            <p className="mt-2 text-sm text-red-600">
                                {form.errors.logo}
                            </p>
                        )}
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-ink">
                            Site favicon
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            JPG, PNG, or WebP up to 2 MB.
                        </p>
                        {settings.favicon_url && (
                            <img
                                src={settings.favicon_url}
                                alt="Current site favicon"
                                className="mt-4 h-10 w-10 object-contain"
                            />
                        )}
                        <input
                            aria-label="Upload site favicon"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                form.setData(
                                    'favicon',
                                    event.currentTarget.files?.[0] ?? null,
                                )
                            }
                            className="mt-4 block w-full text-sm text-muted file:mr-4 file:rounded-md file:border-0 file:bg-elevated file:px-4 file:py-2 file:text-sm file:font-medium file:text-ink"
                        />
                        {form.errors.favicon && (
                            <p className="mt-2 text-sm text-red-600">
                                {form.errors.favicon}
                            </p>
                        )}
                    </div>
                </section>

                <section className="border-t border-line pt-6">
                    <h2 className="text-sm font-semibold text-ink">
                        Curriculum vitae
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                        Upload a PDF up to 10 MB. Visitors can download it from
                        the homepage.
                    </p>
                    {settings.cv_url && (
                        <a
                            href={settings.cv_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 inline-block text-sm font-medium text-accent hover:underline"
                        >
                            View current CV
                        </a>
                    )}
                    <input
                        aria-label="Upload CV"
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={(event) =>
                            form.setData(
                                'cv',
                                event.currentTarget.files?.[0] ?? null,
                            )
                        }
                        className="mt-4 block w-full text-sm text-muted file:mr-4 file:rounded-md file:border-0 file:bg-elevated file:px-4 file:py-2 file:text-sm file:font-medium file:text-ink"
                    />
                    {form.errors.cv && (
                        <p className="mt-2 text-sm text-red-600">
                            {form.errors.cv}
                        </p>
                    )}
                </section>

                <section className="space-y-4 border-t border-line pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-semibold text-ink">
                                Social links
                            </h2>
                            <p className="mt-1 text-sm text-muted">
                                Choose which links appear in the site footer.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                form.setData('social_links', [
                                    ...form.data.social_links,
                                    {
                                        platform: 'github',
                                        url: '',
                                        in_footer: true,
                                    },
                                ])
                            }
                            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-elevated"
                        >
                            Add social link
                        </button>
                    </div>

                    {form.data.social_links.map((link, index) => (
                        <div
                            key={index}
                            className="grid gap-4 rounded-lg border border-line p-4 sm:grid-cols-[1fr_2fr_auto]"
                        >
                            <div>
                                <label
                                    htmlFor={`social-platform-${index}`}
                                    className="mb-2 block text-sm font-medium text-ink"
                                >
                                    Platform
                                </label>
                                <select
                                    id={`social-platform-${index}`}
                                    value={link.platform}
                                    onChange={(event) => {
                                        const platform = event.target.value;
                                        if (isSocialPlatform(platform)) {
                                            updateSocialLink(
                                                index,
                                                'platform',
                                                platform,
                                            );
                                        }
                                    }}
                                    className="w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
                                >
                                    {socialPlatforms.map((platform) => (
                                        <option
                                            key={platform.value}
                                            value={platform.value}
                                        >
                                            {platform.label}
                                        </option>
                                    ))}
                                </select>
                                {form.errors[
                                    `social_links.${index}.platform`
                                ] && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {
                                            form.errors[
                                                `social_links.${index}.platform`
                                            ]
                                        }
                                    </p>
                                )}
                            </div>
                            <div>
                                <label
                                    htmlFor={`social-url-${index}`}
                                    className="mb-2 block text-sm font-medium text-ink"
                                >
                                    URL
                                </label>
                                <input
                                    id={`social-url-${index}`}
                                    type="url"
                                    value={link.url}
                                    onChange={(event) =>
                                        updateSocialLink(
                                            index,
                                            'url',
                                            event.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-line bg-transparent px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
                                />
                                {form.errors[`social_links.${index}.url`] && (
                                    <p className="mt-2 text-sm text-red-600">
                                        {
                                            form.errors[
                                                `social_links.${index}.url`
                                            ]
                                        }
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-start">
                                <label className="flex items-center gap-2 text-sm text-ink">
                                    <input
                                        type="checkbox"
                                        checked={link.in_footer}
                                        onChange={(event) =>
                                            updateSocialLink(
                                                index,
                                                'in_footer',
                                                event.target.checked,
                                            )
                                        }
                                    />
                                    Show in footer
                                </label>
                                <button
                                    type="button"
                                    onClick={() =>
                                        form.setData(
                                            'social_links',
                                            form.data.social_links.filter(
                                                (_, linkIndex) =>
                                                    linkIndex !== index,
                                            ),
                                        )
                                    }
                                    className="text-sm font-medium text-red-600 hover:underline"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}

                    {form.errors.social_links && (
                        <p className="text-sm text-red-600">
                            {form.errors.social_links}
                        </p>
                    )}
                </section>

                <div className="flex items-center gap-4 border-t border-line pt-5">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
                    >
                        {form.processing ? 'Saving...' : 'Save settings'}
                    </button>
                </div>
            </form>
        </AdminPanel>
    );
}
