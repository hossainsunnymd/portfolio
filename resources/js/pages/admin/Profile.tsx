import { Head, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AdminPanel from '@/pages/layout/AdminPanel';

type ProfileForm = {
    name: string;
    email: string;
};

type PasswordForm = {
    current_password: string;
    password: string;
    password_confirmation: string;
};

const inputClassName =
    'w-full rounded-lg border border-line bg-transparent px-4 py-3 text-sm text-ink outline-none focus:border-accent';

export default function ProfilePage() {
    const user = usePage().props.auth.user;
    const profileForm = useForm<ProfileForm>({
        name: user?.name ?? '',
        email: user?.email ?? '',
    });
    const passwordForm = useForm<PasswordForm>({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function updateProfile(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        profileForm.put('/admin/profile');
    }

    function updatePassword(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        passwordForm.put('/admin/profile/password', {
            onSuccess: () => passwordForm.reset(),
        });
    }

    return (
        <AdminPanel
            title="My profile"
            description="Manage your account details and sign-in password."
        >
            <Head title="My profile" />

            <div className="max-w-3xl space-y-6">
                <form
                    onSubmit={updateProfile}
                    className="space-y-5 rounded-xl border border-line bg-surface p-6"
                >
                    <div>
                        <h2 className="text-sm font-semibold text-ink">
                            Personal information
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Update the name and email address associated with
                            your account.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                autoComplete="name"
                                maxLength={255}
                                required
                                value={profileForm.data.name}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'name',
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                            />
                            {profileForm.errors.name && (
                                <p className="mt-2 text-sm text-red-600">
                                    {profileForm.errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Email address
                            </label>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                maxLength={255}
                                required
                                value={profileForm.data.email}
                                onChange={(event) =>
                                    profileForm.setData(
                                        'email',
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                            />
                            {profileForm.errors.email && (
                                <p className="mt-2 text-sm text-red-600">
                                    {profileForm.errors.email}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end border-t border-line pt-5">
                        <button
                            type="submit"
                            disabled={profileForm.processing}
                            className="rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
                        >
                            {profileForm.processing
                                ? 'Saving...'
                                : 'Save profile'}
                        </button>
                    </div>
                </form>

                <form
                    onSubmit={updatePassword}
                    className="space-y-5 rounded-xl border border-line bg-surface p-6"
                >
                    <div>
                        <h2 className="text-sm font-semibold text-ink">
                            Change password
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Confirm your current password before choosing a new
                            one.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label
                                htmlFor="current_password"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Current password
                            </label>
                            <input
                                id="current_password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={passwordForm.data.current_password}
                                onChange={(event) =>
                                    passwordForm.setData(
                                        'current_password',
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                            />
                            {passwordForm.errors.current_password && (
                                <p className="mt-2 text-sm text-red-600">
                                    {passwordForm.errors.current_password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                New password
                            </label>
                            <input
                                id="password"
                                type="password"
                                autoComplete="new-password"
                                minLength={8}
                                required
                                value={passwordForm.data.password}
                                onChange={(event) =>
                                    passwordForm.setData(
                                        'password',
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                            />
                            {passwordForm.errors.password && (
                                <p className="mt-2 text-sm text-red-600">
                                    {passwordForm.errors.password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="password_confirmation"
                                className="mb-2 block text-sm font-medium text-ink"
                            >
                                Confirm new password
                            </label>
                            <input
                                id="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                minLength={8}
                                required
                                value={passwordForm.data.password_confirmation}
                                onChange={(event) =>
                                    passwordForm.setData(
                                        'password_confirmation',
                                        event.target.value,
                                    )
                                }
                                className={inputClassName}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end border-t border-line pt-5">
                        <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="rounded-lg bg-accent px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
                        >
                            {passwordForm.processing
                                ? 'Updating...'
                                : 'Update password'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminPanel>
    );
}
