import Checkbox from '@/Components/Checkbox';
import ChurchBanner, { ChurchDetails } from '@/Components/ChurchBanner';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import TurnstileField from '@/Components/TurnstileField';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    CalendarCheck,
    CheckCircle2,
    IdCard,
    KeyRound,
    LucideIcon,
    Megaphone,
    UserPlus,
} from 'lucide-react';
import { FormEventHandler, useState } from 'react';

/**
 * What members can do once logged in, each in its own colour.
 */
const PERKS: { icon: LucideIcon; label: string; tone: string }[] = [
    {
        icon: CalendarCheck,
        label: 'Attendance',
        tone: 'bg-amber-50 text-amber-700',
    },
    { icon: IdCard, label: 'ID card', tone: 'bg-sky-50 text-sky-700' },
    {
        icon: Megaphone,
        label: 'Church news',
        tone: 'bg-emerald-50 text-emerald-700',
    },
];

export default function Login({
    church,
    status,
    canResetPassword,
}: {
    church: ChurchDetails;
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        login: '',
        password: '',
        remember: false as boolean,
        turnstile_token: '',
    });
    const [turnstileKey, setTurnstileKey] = useState(0);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('login'), {
            onError: () => setTurnstileKey((key) => key + 1),
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout withLogo={false}>
            <Head title="Log in" />

            <ChurchBanner church={church} title="Workers portal" />

            <section className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-soft sm:p-6">
                <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                        <KeyRound
                            size={20}
                            strokeWidth={2}
                            aria-hidden="true"
                        />
                    </span>
                    <div>
                        <h1 className="text-2xl leading-tight">Welcome back</h1>
                        <p className="text-sm text-neutral-600">
                            Log in with your phone number or email.
                        </p>
                    </div>
                </div>
                <div className="gold-rule mb-5" />

                {status && (
                    <p className="mb-4 flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-900">
                        <CheckCircle2
                            size={18}
                            strokeWidth={2}
                            aria-hidden="true"
                            className="mt-px shrink-0"
                        />
                        {status}
                    </p>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="login" value="Phone or email" />
                        <TextInput
                            id="login"
                            type="text"
                            name="login"
                            value={data.login}
                            className="mt-1 block w-full"
                            autoComplete="username"
                            placeholder="0801 234 5678 or you@example.com"
                            isFocused={true}
                            onChange={(e) => setData('login', e.target.value)}
                        />
                        <InputError message={errors.login} className="mt-2" />
                    </div>

                    <div>
                        <div className="flex items-baseline justify-between gap-3">
                            <InputLabel htmlFor="password" value="Password" />
                            {canResetPassword && (
                                <Link
                                    href={route('password.request')}
                                    className="rounded-lg text-sm font-medium text-primary-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
                                >
                                    Forgot password?
                                </Link>
                            )}
                        </div>
                        <PasswordInput
                            id="password"
                            name="password"
                            value={data.password}
                            className="mt-1 block w-full"
                            autoComplete="current-password"
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                        />
                        <InputError
                            message={errors.password}
                            className="mt-2"
                        />
                    </div>

                    <label className="flex w-fit items-center">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) =>
                                setData(
                                    'remember',
                                    (e.target.checked || false) as false,
                                )
                            }
                        />
                        <span className="ms-2 text-sm text-neutral-600">
                            Remember me on this device
                        </span>
                    </label>

                    <TurnstileField
                        onToken={(token) => setData('turnstile_token', token)}
                        resetKey={turnstileKey}
                        error={errors.turnstile_token}
                    />

                    <PrimaryButton
                        className="w-full justify-center py-3 text-base"
                        disabled={processing}
                    >
                        Log in
                    </PrimaryButton>
                </form>

                <ul className="mt-6 grid grid-cols-3 gap-2 border-t border-neutral-200 pt-5 text-center text-xs font-medium">
                    {PERKS.map(({ icon: Icon, label, tone }) => (
                        <li
                            key={label}
                            className={`flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 ${tone}`}
                        >
                            <Icon
                                size={20}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                            {label}
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mt-4 flex items-center gap-4 rounded-2xl border-2 border-gold-300 bg-gold-50 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-500 text-white">
                    <UserPlus size={20} strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="font-semibold">New to the team?</p>
                    <p className="text-sm text-neutral-600">
                        Fill the workers registration form online.
                    </p>
                </div>
                <Link
                    href={route('register')}
                    className="shrink-0 rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                >
                    Register
                </Link>
            </section>
        </GuestLayout>
    );
}
