import ChurchBanner, { ChurchDetails } from '@/Components/ChurchBanner';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link } from '@inertiajs/react';
import {
    Check,
    Hourglass,
    IdCard,
    LogIn,
    Mail,
    Sparkle,
    UserCheck,
} from 'lucide-react';
import { CSSProperties } from 'react';

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/** Sparkles twinkling around the hourglass, each at its own place and pace. */
const SPARKLES = [
    { place: 'left-[18%] top-3', size: 18, wait: 0 },
    { place: 'right-[20%] top-6', size: 14, wait: 700 },
    { place: 'left-[24%] bottom-4', size: 12, wait: 1400 },
    { place: 'right-[16%] bottom-8', size: 20, wait: 2100 },
];

export default function AwaitingApproval({
    church,
    emailsApproval,
}: {
    church: ChurchDetails;
    emailsApproval: boolean;
}) {
    const steps = [
        {
            icon: Check,
            title: 'Form received',
            text: 'Your details and photo are safely with us.',
            state: 'done',
        },
        {
            icon: UserCheck,
            title: 'Admin is checking your details',
            text: 'An admin in your department will review and approve you.',
            state: 'current',
        },
        {
            icon: IdCard,
            title: 'Log in and get your ID card',
            text: 'Mark attendance, follow church news and vote in elections.',
            state: 'next',
        },
    ] as const;

    return (
        <GuestLayout withLogo={false}>
            <Head title="Awaiting approval" />

            <ChurchBanner church={church} title="Workers portal" />

            <section className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-soft">
                <div className="relative bg-gradient-to-b from-gold-50 to-white px-5 pb-2 pt-8 text-center">
                    <div
                        aria-hidden="true"
                        className="relative mx-auto flex h-40 items-center justify-center"
                    >
                        <span className="absolute h-28 w-28 animate-ping rounded-full border-2 border-gold-300 [animation-duration:2.4s]" />
                        <span
                            className="absolute h-28 w-28 animate-ping rounded-full border-2 border-primary-500/40 [animation-duration:2.4s]"
                            style={delay(1200)}
                        />
                        <span className="absolute h-36 w-36 animate-glow rounded-full bg-gold-300/30 blur-xl" />

                        {SPARKLES.map(({ place, size, wait }) => (
                            <Sparkle
                                key={place}
                                size={size}
                                fill="currentColor"
                                className={`absolute animate-twinkle text-gold-500 ${place}`}
                                style={delay(wait)}
                            />
                        ))}

                        <span className="relative flex h-24 w-24 animate-popup-zoom items-center justify-center rounded-full bg-gradient-to-br from-gold-300 via-amber-500 to-primary-700 text-white shadow-lg ring-4 ring-white">
                            <Hourglass
                                size={40}
                                strokeWidth={1.75}
                                className="animate-hourglass"
                            />
                            <span
                                className="absolute -bottom-1 -right-1 flex h-9 w-9 animate-popup-zoom items-center justify-center rounded-full bg-emerald-600 text-white ring-4 ring-white"
                                style={delay(600)}
                            >
                                <Check size={18} strokeWidth={3} />
                            </span>
                        </span>
                    </div>

                    <p
                        className="mx-auto inline-flex animate-fade-up items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700"
                        style={delay(200)}
                    >
                        <Check size={14} strokeWidth={3} aria-hidden="true" />
                        Registration received
                    </p>
                    <h1
                        className="mt-3 animate-fade-up text-3xl"
                        style={delay(300)}
                    >
                        Awaiting approval
                    </h1>
                    <p
                        className="mx-auto mt-2 max-w-sm animate-fade-up text-neutral-600"
                        style={delay(400)}
                    >
                        Thank you for registering. You can log in as soon as an
                        admin approves your details.
                    </p>
                </div>

                <ol className="space-y-1 px-5 py-5 sm:px-6">
                    {steps.map(({ icon: Icon, title, text, state }, index) => (
                        <li
                            key={title}
                            className="relative flex animate-fade-up gap-4 pb-4 last:pb-0"
                            style={delay(550 + index * 150)}
                        >
                            {index < steps.length - 1 && (
                                <span
                                    aria-hidden="true"
                                    className={`absolute left-5 top-11 h-[calc(100%-2.75rem)] w-0.5 -translate-x-1/2 ${
                                        state === 'done'
                                            ? 'bg-emerald-500'
                                            : 'bg-neutral-200'
                                    }`}
                                />
                            )}
                            <span
                                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                                    state === 'done'
                                        ? 'bg-emerald-600 text-white'
                                        : state === 'current'
                                          ? 'bg-amber-500 text-white'
                                          : 'border-2 border-neutral-200 bg-white text-neutral-600'
                                }`}
                            >
                                {state === 'current' && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-0 animate-ping rounded-full bg-amber-500/40"
                                    />
                                )}
                                <Icon
                                    size={18}
                                    strokeWidth={2.25}
                                    aria-hidden="true"
                                    className="relative"
                                />
                            </span>
                            <div className="min-w-0 flex-1 pt-1">
                                <p className="font-semibold">
                                    {title}
                                    <span className="sr-only">
                                        {state === 'done'
                                            ? ' (done)'
                                            : state === 'current'
                                              ? ' (in progress)'
                                              : ' (next)'}
                                    </span>
                                </p>
                                <p className="text-sm text-neutral-600">
                                    {text}
                                </p>
                                {state === 'current' && (
                                    <span
                                        aria-hidden="true"
                                        className="mt-2 block h-1.5 overflow-hidden rounded-full bg-amber-100"
                                    >
                                        <span className="block h-full w-2/5 animate-sweep rounded-full bg-gradient-to-r from-amber-500 to-primary-700" />
                                    </span>
                                )}
                            </div>
                        </li>
                    ))}
                </ol>

                <div
                    className="mx-5 mb-5 flex animate-fade-up items-start gap-3 rounded-xl bg-sky-50 p-4 text-sm text-sky-900 sm:mx-6"
                    style={delay(1000)}
                >
                    <Mail
                        size={18}
                        strokeWidth={2}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0"
                    />
                    <p>
                        {emailsApproval
                            ? "We'll email you as soon as you're approved. Then log in with your phone number or email and the password you just created."
                            : 'Check back later, then log in with your phone number or email and the password you just created.'}
                    </p>
                </div>
            </section>

            <div
                className="mt-5 grid animate-fade-up gap-3 sm:grid-cols-2"
                style={delay(1100)}
            >
                <Link
                    href={route('home')}
                    className="inline-flex items-center justify-center rounded-lg bg-primary-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                >
                    Back to home
                </Link>
                <Link
                    href={route('login')}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary-700 px-4 py-3 text-sm font-semibold text-primary-700 transition hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                >
                    <LogIn size={16} strokeWidth={2} aria-hidden="true" />
                    Go to log in
                </Link>
            </div>
        </GuestLayout>
    );
}
