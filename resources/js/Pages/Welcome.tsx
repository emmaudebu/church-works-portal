import DepartmentCard from '@/Components/DepartmentCard';
import EmptyState from '@/Components/EmptyState';
import ArrowLink from '@/Components/Site/ArrowLink';
import BestMemberSpotlight, {
    Spotlight,
} from '@/Components/Site/BestMemberSpotlight';
import Countdown from '@/Components/Site/Countdown';
import HeroSlider from '@/Components/Site/HeroSlider';
import PictureSlider from '@/Components/Site/PictureSlider';
import PostShowcase from '@/Components/Site/PostShowcase';
import SectionHeading from '@/Components/Site/SectionHeading';
import UnitGrid from '@/Components/Site/UnitGrid';
import PublicLayout from '@/Layouts/PublicLayout';
import {
    Department,
    HomeContent,
    PageProps,
    PostCard as PostCardData,
} from '@/types';
import { photoSrcSet } from '@/lib/photos';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    CalendarClock,
    Church,
    Clock,
    MapPin,
    Newspaper,
} from 'lucide-react';

type NextService = {
    title: string;
    date_label: string;
    time: string;
    opens_at: string;
};

const CONTAINER = 'mx-auto w-full max-w-7xl px-4 md:px-8';

/** How far across the page the hero reaches, from the homepage settings. */
const HERO_WIDTHS = {
    full: 'w-full',
    wide: 'mx-auto w-full max-w-[96rem] px-2 md:px-4',
    standard: CONTAINER,
};

const SHORT_VERSE_LENGTH = 90;

const FALLBACK_VERSES = [
    {
        text: 'The LORD is my shepherd; I shall not want.',
        reference: 'Psalm 23:1',
    },
    {
        text: 'I can do all things through Christ which strengtheneth me.',
        reference: 'Philippians 4:13',
    },
];

function LatestNews({ post }: { post: PostCardData }) {
    return (
        <Link
            href={route('posts.show', post.id)}
            className="reveal group mt-4 flex items-center justify-between gap-4 rounded-[1.25rem] border border-line bg-white p-4 transition-colors duration-150 hover:border-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
        >
            <span className="flex min-w-0 items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-primary-700 text-white">
                    <span className="font-mono text-sm font-bold leading-none tabular-nums">
                        {post.day}
                    </span>
                    <span className="mt-0.5 text-xs font-medium uppercase leading-none">
                        {post.month}
                    </span>
                </span>
                <span className="min-w-0">
                    <span className="block text-xs font-medium uppercase tracking-wider text-primary-700">
                        Latest news
                    </span>
                    <span className="block truncate text-base font-semibold text-neutral-900">
                        {post.title}
                    </span>
                </span>
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-neutral-900 transition-colors duration-150 group-hover:border-primary-700 group-hover:bg-primary-700 group-hover:text-white">
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
        </Link>
    );
}

type ServiceTime = { key: string; title: string; day: string; time: string };

/** The weekly gatherings as tiles, with the next one picked out in red. */
function ServiceTimes({
    services,
    nextTitle,
}: {
    services: ServiceTime[];
    nextTitle: string | null;
}) {
    return (
        <div className="reveal relative mt-6 grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-line bg-white p-6 md:p-8 lg:grid-cols-12">
            <Church
                aria-hidden="true"
                strokeWidth={0.75}
                className="pointer-events-none absolute -bottom-10 -left-8 h-48 w-48 text-sand"
            />
            <div className="relative flex flex-col gap-2 lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">
                    Service times
                </p>
                <h3 className="text-[1.75rem] font-bold leading-tight text-neutral-900">
                    Worship <em className="text-primary-700">with us</em>
                </h3>
                <p className="max-w-sm text-sm leading-relaxed text-cocoa">
                    The team is in place at every gathering, so every word is
                    heard and every moment is seen.
                </p>
            </div>

            <ul
                className={`relative grid grid-cols-1 gap-4 lg:col-span-7 ${services.length > 1 ? 'sm:grid-cols-2' : ''}`}
            >
                {services.map((service) => {
                    const isNext = service.title === nextTitle;

                    return (
                        <li
                            key={service.key}
                            className={`relative flex items-center gap-4 rounded-[1.25rem] border p-4 transition-colors duration-150 ${
                                isNext
                                    ? 'border-primary-700 bg-primary-700 text-white'
                                    : 'border-line bg-cream hover:border-primary-700'
                            }`}
                        >
                            <span
                                className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl ${
                                    isNext
                                        ? 'bg-white text-primary-700'
                                        : 'bg-obsidian-900 text-gold-300'
                                }`}
                            >
                                <span className="font-mono text-base font-bold leading-none">
                                    {service.day.slice(0, 3).toUpperCase()}
                                </span>
                                <span
                                    className={`mt-1 text-[0.625rem] font-medium uppercase tracking-wider ${isNext ? 'text-cocoa' : 'text-white/60'}`}
                                >
                                    Weekly
                                </span>
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block">
                                    <span
                                        className={`block truncate text-sm font-semibold ${isNext ? 'text-white' : 'text-neutral-900'}`}
                                    >
                                        {service.title}
                                    </span>
                                    {isNext && (
                                        <span className="absolute -top-2.5 right-4 inline-flex items-center gap-1.5 rounded-full bg-gold-300 px-2 py-0.5 shadow-sm text-[0.625rem] font-semibold uppercase tracking-wider text-obsidian-900">
                                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-700" />
                                            Next
                                        </span>
                                    )}
                                </span>
                                <span
                                    className={`mt-1 flex items-center gap-1.5 font-mono text-xl font-bold tabular-nums ${isNext ? 'text-white' : 'text-neutral-900'}`}
                                >
                                    <Clock
                                        size={16}
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                        className={
                                            isNext
                                                ? 'text-gold-300'
                                                : 'text-primary-700'
                                        }
                                    />
                                    {service.time}
                                </span>
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export default function Welcome({
    home,
    units,
    bestMember,
    departments,
    posts,
    nextService,
    nextEvent,
    latestNews,
    serviceTimes,
}: {
    home: HomeContent;
    units: string[];
    bestMember: Spotlight | null;
    departments: Department[];
    posts: PostCardData[];
    nextService: NextService | null;
    nextEvent: PostCardData | null;
    latestNews: PostCardData | null;
    serviceTimes: ServiceTime[];
}) {
    const { auth, singleDepartment, verseToast } = usePage<PageProps>().props;
    const { user } = auth;

    const shortVerses = (verseToast?.verses ?? []).filter(
        (verse) => verse.text.length <= SHORT_VERSE_LENGTH,
    );
    const verses = (
        shortVerses.length >= 2 ? shortVerses : FALLBACK_VERSES
    ).slice(0, 2);

    const accountActions = (tone: 'red' | 'white') =>
        user ? (
            <ArrowLink
                href={route('dashboard')}
                label="Go to my dashboard"
                tone={tone}
            />
        ) : (
            <>
                <ArrowLink
                    href={route('register')}
                    label="Join the team"
                    tone={tone}
                />
                <Link
                    href={route('login')}
                    className="inline-flex items-center rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    Login
                </Link>
            </>
        );

    const firstSlideSrcSet = photoSrcSet(home.slides[0].image);

    return (
        <PublicLayout>
            <Head title="Serving with Excellence">
                <link
                    rel="preload"
                    as="image"
                    href={home.slides[0].image}
                    {...(firstSlideSrcSet && {
                        imageSrcSet: firstSlideSrcSet,
                        imageSizes: '100vw',
                    })}
                />
            </Head>

            <div className="flex flex-col gap-16 pt-6">
                <section className={HERO_WIDTHS[home.hero.width]}>
                    <HeroSlider
                        settings={home.hero}
                        slides={home.slides}
                        actions={accountActions('red')}
                        aside={
                            (nextService || nextEvent) && (
                                <aside
                                    aria-label="Upcoming"
                                    className="animate-fade-up rounded-[1.25rem] bg-gradient-to-br from-gold-300/80 via-white/15 to-primary-500/70 p-px shadow-[0_12px_40px_rgb(0_0_0/0.35)]"
                                    style={{ animationDelay: '500ms' }}
                                >
                                    <div className="overflow-hidden rounded-[calc(1.25rem-1px)] bg-obsidian-900/55 backdrop-blur-xl">
                                        {nextService && (
                                            <div className="p-4">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-700 px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-wider text-white">
                                                        <span className="relative flex h-1.5 w-1.5">
                                                            <span className="absolute inset-0 animate-ping rounded-full bg-gold-300" />
                                                            <span className="relative h-1.5 w-1.5 rounded-full bg-gold-300" />
                                                        </span>
                                                        Next gathering
                                                    </p>
                                                    <CalendarClock
                                                        size={18}
                                                        strokeWidth={1.75}
                                                        aria-hidden="true"
                                                        className="text-gold-300"
                                                    />
                                                </div>
                                                <h2 className="mt-3 text-xl font-semibold leading-tight text-white">
                                                    {nextService.title}
                                                </h2>
                                                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-white/85">
                                                    <Clock
                                                        size={14}
                                                        strokeWidth={2}
                                                        aria-hidden="true"
                                                        className="shrink-0 text-gold-300"
                                                    />
                                                    {nextService.date_label} ·{' '}
                                                    {nextService.time}
                                                </p>
                                                <div className="mt-3">
                                                    <Countdown
                                                        to={
                                                            nextService.opens_at
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {nextEvent && (
                                            <Link
                                                href={route(
                                                    'posts.show',
                                                    nextEvent.id,
                                                )}
                                                className="group flex items-center gap-2.5 border-t border-white/15 px-3.5 py-2.5 transition-colors duration-150 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-300"
                                            >
                                                <span className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-white text-neutral-900">
                                                    <span className="font-mono text-sm font-bold leading-none tabular-nums">
                                                        {nextEvent.day}
                                                    </span>
                                                    <span className="mt-0.5 text-xs font-medium uppercase leading-none text-primary-700">
                                                        {nextEvent.month}
                                                    </span>
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-xs font-medium uppercase tracking-wider text-gold-300">
                                                        Next event
                                                    </span>
                                                    <span className="block truncate text-sm font-semibold text-white">
                                                        {nextEvent.title}
                                                    </span>
                                                    {nextEvent.venue && (
                                                        <span className="flex items-center gap-1 truncate text-xs text-white/70">
                                                            <MapPin
                                                                size={12}
                                                                strokeWidth={
                                                                    1.75
                                                                }
                                                                aria-hidden="true"
                                                                className="shrink-0"
                                                            />
                                                            {nextEvent.venue}
                                                        </span>
                                                    )}
                                                </span>
                                                <ArrowUpRight
                                                    size={18}
                                                    strokeWidth={1.75}
                                                    aria-hidden="true"
                                                    className="shrink-0 text-white/60 transition group-hover:text-gold-300"
                                                />
                                            </Link>
                                        )}
                                    </div>
                                </aside>
                            )
                        }
                    />

                    {latestNews && (
                        <div
                            className={
                                home.hero.width === 'full' ? 'px-2 md:px-4' : ''
                            }
                        >
                            <LatestNews post={latestNews} />
                        </div>
                    )}
                </section>

                <section className={CONTAINER}>
                    <div className="grid items-stretch gap-6 lg:grid-cols-12">
                        <div className="reveal flex flex-col justify-between gap-6 rounded-3xl border border-line bg-white p-8 md:p-10 lg:col-span-6">
                            <div className="flex flex-col gap-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">
                                    {home.welcome.eyebrow}
                                </p>
                                <h2 className="text-balance text-[1.75rem] font-bold leading-tight text-neutral-900 md:text-[2.75rem] md:leading-[1.15]">
                                    {home.welcome.title}{' '}
                                    <em className="text-primary-700">
                                        {home.welcome.accent}
                                    </em>
                                </h2>
                                <p className="max-w-prose whitespace-pre-line text-pretty text-base leading-relaxed text-cocoa">
                                    {home.welcome.text}
                                </p>
                            </div>
                            <div>
                                <ArrowLink
                                    href={home.welcome.button_link}
                                    label={home.welcome.button_label}
                                />
                            </div>
                        </div>

                        <div className="reveal group relative min-h-[22.5rem] overflow-hidden rounded-3xl border border-line bg-obsidian-900 lg:col-span-6">
                            <PictureSlider
                                pictures={home.welcome.pictures}
                                label="Pictures of the team"
                                sizes="(min-width: 1024px) 50vw, 100vw"
                                className="object-[50%_28%] group-hover:scale-105"
                            >
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0"
                                    style={{
                                        backgroundColor:
                                            home.welcome.overlay_color,
                                        opacity:
                                            home.welcome.overlay_opacity / 100,
                                    }}
                                />
                                <p className="absolute bottom-5 left-5 rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-neutral-900">
                                    Behind every service
                                </p>
                            </PictureSlider>
                        </div>
                    </div>
                </section>

                <section
                    aria-label="Scripture"
                    className="border-y border-line bg-sand py-5"
                >
                    <div
                        className={`${CONTAINER} flex flex-wrap items-center justify-center gap-4 text-center md:gap-8`}
                    >
                        {verses.map((verse, index) => (
                            <div
                                key={verse.reference}
                                className="flex items-center gap-4 md:gap-8"
                            >
                                {index > 0 && (
                                    <span
                                        aria-hidden="true"
                                        className="hidden h-2 w-2 rotate-45 bg-gold-500 md:inline-block"
                                    />
                                )}
                                <p className="font-serif text-lg font-semibold italic text-neutral-900">
                                    “{verse.text}”{' '}
                                    <span className="ml-2 whitespace-nowrap font-mono text-xs font-normal not-italic uppercase text-primary-700">
                                        {verse.reference}
                                    </span>
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {singleDepartment && units.length > 0 && (
                    <section className={CONTAINER}>
                        <div
                            className="relative isolate flex flex-col gap-8 overflow-hidden rounded-3xl border border-obsidian-700 bg-obsidian-900 p-8 text-white md:p-12"
                            style={
                                home.units.image
                                    ? undefined
                                    : {
                                          backgroundColor:
                                              home.units.overlay_color,
                                      }
                            }
                        >
                            {home.units.image && (
                                <>
                                    <img
                                        src={home.units.image}
                                        srcSet={photoSrcSet(home.units.image)}
                                        sizes="100vw"
                                        alt=""
                                        loading="lazy"
                                        className="absolute inset-0 -z-10 h-full w-full object-cover"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="absolute inset-0 -z-10"
                                        style={{
                                            backgroundColor:
                                                home.units.overlay_color,
                                            opacity:
                                                home.units.overlay_opacity /
                                                100,
                                        }}
                                    />
                                </>
                            )}
                            <div className="flex flex-wrap items-end justify-between gap-6">
                                <div className="reveal flex max-w-2xl flex-col gap-3">
                                    {home.units.eyebrow && (
                                        <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                                            {home.units.eyebrow}
                                        </p>
                                    )}
                                    <h2 className="text-[1.75rem] font-bold leading-tight md:text-[2.75rem] md:leading-[1.15]">
                                        {home.units.title}{' '}
                                        <em className="text-gold-300">
                                            {home.units.accent}
                                        </em>
                                    </h2>
                                    {home.units.text && (
                                        <p className="text-sm leading-relaxed text-white/75">
                                            {home.units.text}
                                        </p>
                                    )}
                                </div>
                                <p className="reveal flex items-baseline gap-2 rounded-[1.25rem] border border-obsidian-700 bg-obsidian-800 px-5 py-3">
                                    <span className="font-serif text-[1.75rem] font-semibold tabular-nums text-gold-300">
                                        {units.length}
                                    </span>
                                    <span className="text-xs text-white/75">
                                        units, one team
                                    </span>
                                </p>
                            </div>
                            <UnitGrid units={units} />
                        </div>
                    </section>
                )}

                <section className={CONTAINER}>
                    <SectionHeading
                        eyebrow={home.join.eyebrow}
                        title={home.join.title}
                        accent={home.join.accent}
                        text={home.join.text}
                    />

                    <ol className="grid items-stretch gap-6 md:grid-cols-3">
                        {home.join.steps.map((step, index) => (
                            <li
                                key={index}
                                className="reveal group relative flex flex-col rounded-3xl border border-line bg-white p-3 transition duration-300 hover:-translate-y-1 hover:border-primary-700/40 hover:shadow-[0_20px_40px_rgb(var(--primary-900)/0.1)]"
                            >
                                <div className="relative aspect-[3/2] overflow-hidden rounded-[1.25rem] bg-obsidian-900">
                                    <img
                                        src={step.image}
                                        srcSet={photoSrcSet(step.image)}
                                        sizes="(min-width: 1024px) 33vw, 100vw"
                                        alt=""
                                        loading="lazy"
                                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                    />
                                </div>
                                <span className="relative z-10 -mt-7 ml-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary-700 font-serif text-xl font-bold text-white ring-4 ring-white transition-colors duration-300 group-hover:bg-gold-500 group-hover:text-obsidian-900">
                                    <span className="sr-only">Step </span>
                                    {index + 1}
                                </span>
                                <div className="flex flex-1 flex-col gap-2 px-3 pb-4 pt-3">
                                    <h3 className="text-[1.375rem] font-semibold leading-snug text-neutral-900">
                                        {step.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-cocoa">
                                        {step.text}
                                    </p>
                                </div>
                                {index < home.join.steps.length - 1 && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute -right-[1.15rem] top-1/3 z-10 hidden h-9 w-9 items-center justify-center rounded-full border border-line bg-cream text-primary-700 md:flex"
                                    >
                                        <ArrowRight
                                            size={16}
                                            strokeWidth={1.75}
                                        />
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>

                    {serviceTimes.length > 0 && (
                        <ServiceTimes
                            services={serviceTimes}
                            nextTitle={nextService?.title ?? null}
                        />
                    )}
                </section>

                {bestMember && <BestMemberSpotlight winner={bestMember} />}

                {!singleDepartment && (
                    <section className={CONTAINER}>
                        <SectionHeading
                            eyebrow="Serve with us"
                            title="Our"
                            accent="Departments"
                            action={
                                <ArrowLink
                                    href={route('departments')}
                                    label="All departments"
                                    tone="dark"
                                />
                            }
                        />
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {departments.map((department) => (
                                <DepartmentCard
                                    key={department.id}
                                    department={department}
                                />
                            ))}
                        </div>
                    </section>
                )}

                <section className={CONTAINER}>
                    <SectionHeading
                        title="News and"
                        accent="Events"
                        action={
                            <ArrowLink
                                href={route('news')}
                                label="See all"
                                tone="dark"
                            />
                        }
                    />
                    {posts.length === 0 ? (
                        <EmptyState
                            icon={Newspaper}
                            message="News and events will appear here soon."
                        />
                    ) : (
                        <PostShowcase posts={posts} />
                    )}
                </section>

                <section className={CONTAINER}>
                    <div className="reveal flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-primary-700 p-8 text-white md:p-10">
                        <div className="flex max-w-2xl flex-col gap-2">
                            <p className="font-mono text-xs uppercase text-gold-50">
                                1 Peter 4:10
                            </p>
                            <h2 className="text-[1.75rem] font-bold leading-tight md:text-4xl">
                                Every gift has a place in the{' '}
                                <em className="text-gold-50">work</em>
                            </h2>
                            <p className="text-sm leading-relaxed text-white/90">
                                “As every man hath received the gift, even so
                                minister the same one to another.”
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {accountActions('white')}
                        </div>
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
