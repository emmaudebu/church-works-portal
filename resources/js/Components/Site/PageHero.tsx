import HeroBackdrop from '@/Components/Site/HeroBackdrop';
import RiseText from '@/Components/Site/RiseText';
import { Link } from '@inertiajs/react';
import { ChevronRight, Cross } from 'lucide-react';
import { PropsWithChildren } from 'react';

/** The opening banner of every inner public page. */
export default function PageHero({
    image,
    eyebrow,
    title,
    compact = false,
    children,
}: PropsWithChildren<{
    image: string;
    eyebrow?: string;
    title: string;
    /** A shorter banner without the trail home, for inside the member area. */
    compact?: boolean;
}>) {
    return (
        <section className={compact ? '' : 'px-3 md:px-4'}>
            <div
                className={`relative isolate mx-auto flex max-w-[90rem] flex-col overflow-hidden rounded-[2rem] bg-charcoal-900 text-white ${
                    compact ? 'min-h-[14rem] md:min-h-[18rem]' : 'min-h-[19rem] md:min-h-[30rem]'
                }`}
            >
                <HeroBackdrop images={[image]} />

                <div
                    className={`mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end ${
                        compact ? 'px-5 pb-7 pt-14 md:px-10 md:pb-8' : 'px-5 pb-8 pt-16 md:px-12 md:pb-14 md:pt-20'
                    }`}
                >
                    {compact ? (
                        eyebrow && (
                            <p className="w-fit animate-fade-up rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300 backdrop-blur-md">
                                {eyebrow}
                            </p>
                        )
                    ) : (
                        <nav
                            aria-label="Breadcrumb"
                            className="flex w-fit animate-fade-up items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm text-white/70 backdrop-blur-md"
                        >
                            <Link
                                href={route('home')}
                                className="transition hover:text-gold-300 focus:outline-none focus-visible:underline"
                            >
                                Home
                            </Link>
                            <ChevronRight
                                size={14}
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                            <span className="text-gold-300">
                                {eyebrow ?? title}
                            </span>
                        </nav>
                    )}
                    <h1
                        className={`max-w-4xl font-medium leading-[1.05] ${
                            compact
                                ? 'mt-3 text-3xl md:mt-4 md:text-5xl'
                                : 'mt-4 text-[2rem] md:mt-6 md:text-6xl lg:text-7xl'
                        }`}
                    >
                        <RiseText text={title} delay={120} />
                    </h1>
                    <div
                        className="max-w-2xl animate-fade-up text-[0.9375rem] text-white/80 md:text-base"
                        style={{ animationDelay: '450ms' }}
                    >
                        {children}
                    </div>
                </div>

                <span
                    aria-hidden="true"
                    className="absolute right-5 top-5 flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-gold-300 backdrop-blur-md md:right-10 md:top-10"
                >
                    <Cross size={20} strokeWidth={1.5} />
                </span>
            </div>
        </section>
    );
}
