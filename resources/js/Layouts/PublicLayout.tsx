import Avatar from '@/Components/Avatar';
import InstallPrompt from '@/Components/InstallPrompt';
import Logo from '@/Components/Logo';
import SitePopup from '@/Components/Site/SitePopup';
import VerseToast from '@/Components/Site/VerseToast';
import { PageProps } from '@/types';
import { Dialog, DialogBackdrop, DialogPanel } from '@headlessui/react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    LayoutDashboard,
    LogIn,
    Menu,
    X,
} from 'lucide-react';
import { useScrollFrame, useScrollReveal } from '@/lib/motion';
import { prefetchOnIntent } from '@/lib/prefetch';
import { PropsWithChildren, ReactNode, useRef, useState } from 'react';

const RAISED_HEADER_AFTER = 8;

const footerLinkClass =
    'flex items-center justify-center gap-1 whitespace-nowrap px-2 py-2.5 text-white/80 transition hover:text-gold-300 focus:outline-none focus-visible:underline md:px-5 md:py-1';

/** Whether a menu link points at the page being shown. */
function isCurrent(href: string, url: string) {
    const target = new URL(href, window.location.origin);
    const here = new URL(url, window.location.origin);

    if (target.pathname === '/') {
        return here.pathname === '/';
    }

    return (
        here.pathname.startsWith(target.pathname) &&
        (target.search === '' || target.search === here.search)
    );
}

export default function PublicLayout({
    children,
    topBar,
}: PropsWithChildren<{ topBar?: ReactNode }>) {
    const { props, url } = usePage<PageProps>();
    const { auth, branding, popup, singleDepartment, verseToast } = props;
    const { user } = auth;
    const [open, setOpen] = useState(false);
    const [raised, setRaised] = useState(false);
    const progress = useRef<HTMLDivElement>(null);

    useScrollReveal(url);

    useScrollFrame((scrollY) => {
        setRaised(scrollY > RAISED_HEADER_AFTER);

        const room = document.documentElement.scrollHeight - window.innerHeight;

        progress.current?.style.setProperty(
            'transform',
            `scaleX(${room > 0 ? scrollY / room : 0})`,
        );
    });

    const links = [
        { label: 'Home', href: route('home') },
        singleDepartment
            ? {
                  label: 'Our Department',
                  href: route('departments.show', singleDepartment.slug),
              }
            : { label: 'Departments', href: route('departments') },
        { label: 'News', href: route('news', { type: 'news' }) },
        { label: 'Events', href: route('news', { type: 'event' }) },
        {
            label: 'Announcements',
            href: route('news', { type: 'announcement' }),
        },
    ];

    const account = user
        ? { label: 'Dashboard', href: route('dashboard') }
        : { label: 'Login', href: route('login') };

    const footerLinks: { label: string; href: string; external?: boolean }[] = [
        ...links,
        {
            label: 'Church website',
            href: 'https://faithtabernacle.org.ng/',
            external: true,
        },
    ];

    const mobileLinks = [
        ...links,
        account,
        ...(user ? [] : [{ label: 'Register', href: route('register') }]),
    ];

    return (
        <div className="flex min-h-screen flex-col bg-cream font-body text-neutral-900">
            {topBar}

            <header
                className={`sticky top-0 z-30 border-b border-line transition duration-300 ${
                    raised ? 'bg-cream/90 backdrop-blur-xl' : 'bg-cream'
                }`}
            >
                <div
                    ref={progress}
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-primary-700 to-gold-500"
                />
                <nav
                    aria-label="Main"
                    className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 md:px-8"
                >
                    <Logo
                        variant="light"
                        wordmarkClassName="text-neutral-900"
                    />

                    <div className="hidden items-center gap-1 rounded-full border border-line bg-white p-1 lg:flex">
                        {links.map((link) => {
                            const current = isCurrent(link.href, url);

                            return (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    {...prefetchOnIntent(link.href)}
                                    aria-current={current ? 'page' : undefined}
                                    className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 ${
                                        current
                                            ? 'bg-obsidian-900 text-gold-50'
                                            : 'text-cocoa hover:text-neutral-900'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                    </div>

                    <div className="hidden items-center gap-2 lg:flex">
                        {user ? (
                            <Link
                                href={account.href}
                                className="group inline-flex items-center gap-2.5 rounded-full bg-primary-700 py-1.5 pl-1.5 pr-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-primary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                            >
                                <Avatar
                                    name={user.full_name}
                                    src={user.photo_url}
                                    className="h-8 w-8 text-xs"
                                />
                                Dashboard
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-300 text-obsidian-900 transition group-hover:rotate-[-8deg]">
                                    <LayoutDashboard
                                        size={14}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                </span>
                            </Link>
                        ) : (
                            <Link
                                href={account.href}
                                className="inline-flex items-center gap-2 rounded-full bg-obsidian-900 px-5 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-obsidian-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                            >
                                <LogIn
                                    size={16}
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                />
                                {account.label}
                            </Link>
                        )}
                        {!user && (
                            <Link
                                href={route('register')}
                                className="group inline-flex items-center gap-2 rounded-full bg-primary-700 py-1.5 pl-5 pr-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-primary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                            >
                                Register
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition group-hover:translate-x-0.5">
                                    <ArrowRight
                                        size={14}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                </span>
                            </Link>
                        )}
                    </div>

                    <button
                        type="button"
                        aria-label="Open menu"
                        onClick={() => setOpen(true)}
                        className="rounded-full border border-line bg-white p-2.5 text-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 lg:hidden"
                    >
                        <Menu size={20} strokeWidth={1.75} />
                    </button>
                </nav>
            </header>

            <Dialog
                open={open}
                onClose={setOpen}
                aria-label="Menu"
                className="relative z-40 lg:hidden"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-charcoal-900/60 backdrop-blur-sm transition duration-300 data-[closed]:opacity-0"
                />
                <DialogPanel
                    transition
                    className="fixed inset-x-3 top-3 overflow-hidden rounded-[1.75rem] bg-white p-5 shadow-2xl transition duration-300 ease-out data-[closed]:-translate-y-4 data-[closed]:opacity-0"
                >
                    <div className="flex items-center justify-between">
                        <Logo
                            variant="light"
                            wordmarkClassName="text-neutral-900"
                        />
                        <button
                            type="button"
                            aria-label="Close menu"
                            onClick={() => setOpen(false)}
                            className="rounded-full bg-neutral-50 p-2.5 ring-1 ring-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
                        >
                            <X size={20} strokeWidth={1.75} />
                        </button>
                    </div>

                    <div className="mt-5 flex flex-col">
                        {mobileLinks.map((link, index) => {
                            const current = isCurrent(link.href, url);

                            return (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    {...prefetchOnIntent(link.href)}
                                    aria-current={current ? 'page' : undefined}
                                    style={{
                                        animationDelay: `${index * 40}ms`,
                                    }}
                                    className={`flex animate-nav-in items-center justify-between font-serif text-xl focus:outline-none focus-visible:underline ${
                                        link === account ||
                                        link.label === 'Register'
                                            ? `mt-3 rounded-2xl px-4 py-3.5 text-white ${user || link.label === 'Register' ? 'bg-primary-700' : 'bg-obsidian-900'}`
                                            : `border-b border-line py-3.5 ${current ? 'text-primary-700' : ''}`
                                    }`}
                                >
                                    {link.label}
                                    <ArrowRight
                                        size={18}
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                        className={
                                            link === account ||
                                            link.label === 'Register'
                                                ? 'text-gold-300'
                                                : current
                                                  ? 'text-primary-700'
                                                  : 'text-neutral-600'
                                        }
                                    />
                                </Link>
                            );
                        })}
                    </div>
                </DialogPanel>
            </Dialog>

            {popup && <SitePopup popup={popup} />}
            {verseToast && <VerseToast toast={verseToast} />}
            <InstallPrompt />

            <main key={url} className="flex-1 animate-page-enter">
                {children}
            </main>

            <footer className="mx-auto w-full max-w-7xl px-4 pb-4 pt-16 md:px-8">
                <div className="rounded-3xl border border-obsidian-700 bg-obsidian-900 px-6 text-white md:px-10">
                    <div className="flex justify-center py-12">
                        <Logo variant="dark" wordmarkClassName="text-white" />
                    </div>

                    <nav
                        aria-label="Footer"
                        className="mx-auto max-w-4xl border-y border-obsidian-700"
                    >
                        <ul className="grid grid-cols-2 py-3 text-sm md:flex md:flex-wrap md:justify-center md:py-5">
                            {footerLinks.map((link) => (
                                <li
                                    key={link.label}
                                    className="odd:border-r odd:border-obsidian-700 md:border-l md:border-obsidian-700 md:odd:border-r-0 md:first:border-l-0"
                                >
                                    {link.external ? (
                                        <a
                                            href={link.href}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={footerLinkClass}
                                        >
                                            {link.label}
                                            <ArrowUpRight
                                                size={14}
                                                strokeWidth={1.75}
                                                aria-hidden="true"
                                            />
                                        </a>
                                    ) : (
                                        <Link
                                            href={link.href}
                                            className={footerLinkClass}
                                        >
                                            {link.label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <p className="py-10 text-center text-sm text-white/60">
                        © {new Date().getFullYear()} {branding.church_name}.{' '}
                        <span className="block sm:inline">
                            All rights reserved.
                        </span>
                    </p>
                </div>
            </footer>
        </div>
    );
}
