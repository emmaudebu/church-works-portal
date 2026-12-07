import Avatar from '@/Components/Avatar';
import DepartmentCard from '@/Components/DepartmentCard';
import DepartmentIcon from '@/Components/DepartmentIcon';
import ArrowLink from '@/Components/Site/ArrowLink';
import BestMemberSpotlight, {
    Spotlight,
} from '@/Components/Site/BestMemberSpotlight';
import CountUp from '@/Components/Site/CountUp';
import Gallery from '@/Components/Site/Gallery';
import HeroBackdrop from '@/Components/Site/HeroBackdrop';
import Leadership, { Officer } from '@/Components/Site/Leadership';
import MemberCarousel, { TeamMember } from '@/Components/Site/MemberCarousel';
import PostShowcase from '@/Components/Site/PostShowcase';
import RiseText from '@/Components/Site/RiseText';
import SectionHeading from '@/Components/Site/SectionHeading';
import { KNOWN_UNITS } from '@/Components/Site/UnitGrid';
import { prefersReducedMotion, useScrollSpy } from '@/lib/motion';
import { photoSrcSet } from '@/lib/photos';
import PublicLayout from '@/Layouts/PublicLayout';
import {
    Department as DepartmentData,
    GalleryImage,
    PostCard as PostCardData,
} from '@/types';
import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    Bird,
    Crown,
    Cross,
    Layers,
    LucideIcon,
    Users,
    Wrench,
} from 'lucide-react';

const HERO_PICTURE_MS = 6000;

/** Shown until a department uploads pictures of its own. */
const SAMPLE_GALLERY: GalleryImage[] = [
    'worship',
    'stage',
    'auditorium',
    'praise',
    'congregation',
    'gathering',
    'surrender',
    'sunrise',
].map((name, index) => ({
    id: -index - 1,
    caption: null,
    url: `/images/site/${name}.jpg`,
}));

export default function Department({
    department,
    bestMember,
    units,
    gallery,
    galleryCount,
    officers,
    team,
    events,
    news,
    others,
}: {
    department: DepartmentData;
    bestMember: Spotlight | null;
    units: string[];
    gallery: GalleryImage[];
    galleryCount: number;
    officers: Officer[];
    team: TeamMember[];
    events: PostCardData[];
    news: PostCardData[];
    others: DepartmentData[];
}) {
    const active = department.status === 'active';
    const pictures = gallery.length > 0 ? gallery : SAMPLE_GALLERY;
    const head = officers[0];

    const aboutTitle =
        department.about_title ?? (active ? 'What we' : 'Opening');
    const aboutAccent =
        department.about_accent ??
        (department.about_title ? null : active ? 'do' : 'soon');

    const stats: { label: string; value: number; icon: LucideIcon }[] = [
        { label: 'Members', value: department.members_count, icon: Users },
        { label: 'Units', value: units.length, icon: Layers },
        { label: 'Executives', value: officers.length, icon: Crown },
    ];

    const sections = [
        { id: 'about', label: 'About' },
        ...(officers.length > 0 ? [{ id: 'leadership', label: 'Leadership' }] : []),
        ...(team.length > 0 ? [{ id: 'team', label: 'Members' }] : []),
        { id: 'gallery', label: 'Gallery' },
        ...(events.length > 0 ? [{ id: 'events', label: 'Events' }] : []),
        ...(news.length > 0 ? [{ id: 'news', label: 'News' }] : []),
    ];

    /** The best member always sits just before the last section. */
    const lastSection = sections[sections.length - 1].id;

    const spotlight = bestMember && (
        <div className="pt-8">
            <BestMemberSpotlight winner={bestMember} />
        </div>
    );

    if (bestMember) {
        sections.splice(sections.length - 1, 0, {
            id: 'best-member',
            label: 'Best Member',
        });
    }

    const current = useScrollSpy(sections.map((section) => section.id));

    /**
     * With slides off, only the banner. Otherwise the banner and the pictures
     * chosen for the slides, or the About and newest gallery pictures until
     * some are chosen.
     */
    const heroImages = [
        ...new Set(
            !department.hero_slides
                ? [department.image_url]
                : department.hero_images.length > 0
                  ? [department.image_url, ...department.hero_images]
                  : [
                        department.image_url,
                        department.about_image_url,
                        department.about_small_image_url,
                        ...gallery.slice(0, 3).map((image) => image.url),
                    ].filter((url): url is string => !!url),
        ),
    ];
    const [heroIndex, setHeroIndex] = useState(0);

    useEffect(() => {
        if (heroImages.length < 2 || prefersReducedMotion()) {
            return;
        }

        const timer = setInterval(
            () => setHeroIndex((index) => (index + 1) % heroImages.length),
            HERO_PICTURE_MS,
        );

        return () => clearInterval(timer);
    }, [heroImages.length]);

    return (
        <PublicLayout>
            <Head title={department.name} />

            <section className="px-3 md:px-4">
                <div className="relative isolate mx-auto flex min-h-[28rem] max-w-[90rem] flex-col overflow-hidden rounded-[2rem] bg-charcoal-900 text-white md:min-h-[calc(100svh-5.5rem)] lg:min-h-[40rem]">
                    <HeroBackdrop images={heroImages} active={heroIndex} />

                    <div className="mx-auto grid w-full max-w-7xl flex-1 items-end gap-6 px-5 pb-8 pt-14 md:gap-10 md:px-12 md:pb-10 md:pt-24 lg:grid-cols-[1fr_22rem] lg:pt-32">
                        <div>
                            <p className="inline-flex animate-fade-up items-center gap-2.5 rounded-full border border-white/15 bg-white/10 py-1.5 pl-1.5 pr-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300 backdrop-blur-md">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold-500 text-neutral-900">
                                    <DepartmentIcon
                                        name={department.icon}
                                        size={13}
                                    />
                                </span>
                                {department.description ?? 'Department'}
                            </p>
                            <h1 className="mt-4 max-w-3xl text-[2.25rem] font-medium leading-[1.02] sm:text-6xl md:mt-6 md:text-7xl xl:text-8xl">
                                <RiseText text={department.name} delay={150} />
                            </h1>
                            {department.about && (
                                <p
                                    className="mt-4 line-clamp-3 max-w-xl animate-fade-up text-[0.9375rem] text-white/80 md:mt-6 md:text-xl"
                                    style={{ animationDelay: '450ms' }}
                                >
                                    {department.about}
                                </p>
                            )}
                            <div
                                className="mt-6 flex animate-fade-up flex-wrap items-center gap-3 md:mt-9"
                                style={{ animationDelay: '600ms' }}
                            >
                                {active ? (
                                    <ArrowLink
                                        href={route('register')}
                                        label="Join this department"
                                        tone="white"
                                    />
                                ) : (
                                    <span className="rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-neutral-900">
                                        Coming soon
                                    </span>
                                )}
                                <a
                                    href="#about"
                                    className="inline-flex items-center rounded-full px-6 py-3 text-sm font-semibold ring-1 ring-white/30 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
                                >
                                    Discover more
                                </a>
                            </div>
                        </div>

                        {active && (
                            <aside
                                className="hidden animate-fade-up rounded-[1.75rem] border border-white/15 bg-white/10 p-5 backdrop-blur-xl md:block"
                                style={{ animationDelay: '500ms' }}
                            >
                                <p className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                                    At a glance
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-2.5 py-1 normal-case tracking-normal text-green-300">
                                        <span
                                            aria-hidden="true"
                                            className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400"
                                        />
                                        Active
                                    </span>
                                </p>
                                <dl className="mt-4 grid grid-cols-3 gap-2">
                                    {stats.map((stat) => (
                                        <div
                                            key={stat.label}
                                            className="rounded-2xl bg-charcoal-900/40 px-3 py-3"
                                        >
                                            <dt className="flex items-center gap-1 text-[11px] text-white/60">
                                                <stat.icon
                                                    size={12}
                                                    strokeWidth={1.75}
                                                    aria-hidden="true"
                                                    className="text-gold-300"
                                                />
                                                {stat.label}
                                            </dt>
                                            <dd className="mt-1 font-serif text-3xl tabular-nums">
                                                <CountUp value={stat.value} />
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                                {head && (
                                    <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-3 text-neutral-900">
                                        <Avatar
                                            name={head.full_name}
                                            src={head.photo_url}
                                            className="h-11 w-11 shrink-0"
                                        />
                                        <span className="min-w-0">
                                            <span className="block truncate font-serif text-lg font-semibold leading-tight">
                                                {head.full_name}
                                            </span>
                                            <span className="block truncate text-xs font-semibold uppercase tracking-[0.15em] text-primary-700">
                                                {head.office}
                                            </span>
                                        </span>
                                    </div>
                                )}
                            </aside>
                        )}
                    </div>
                </div>
            </section>

            <nav
                aria-label="On this page"
                className="sticky top-[4.75rem] z-20 mt-4 px-4"
            >
                <ul className="mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-white/90 p-1.5 shadow-soft ring-1 ring-neutral-200 backdrop-blur-xl">
                    {sections.map((section) => (
                        <li key={section.id} className="shrink-0">
                            <a
                                href={`#${section.id}`}
                                aria-current={
                                    current === section.id ? 'true' : undefined
                                }
                                className={`block rounded-full px-4 py-2 text-sm font-medium transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 ${
                                    current === section.id
                                        ? 'bg-charcoal-900 text-white'
                                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                                }`}
                            >
                                {section.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            <section
                id="about"
                className="mx-auto max-w-7xl scroll-mt-36 px-4 pt-20 md:px-8"
            >
                <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
                    <div className="reveal flex flex-col rounded-[2rem] bg-white p-8 ring-1 ring-neutral-200/70 md:p-10">
                        <p className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-700">
                            <Cross size={12} strokeWidth={2.25} aria-hidden="true" />
                            {department.about_label ?? 'About us'}
                        </p>
                        <h2 className="mt-5 text-4xl leading-[1.1] md:text-5xl">
                            {aboutTitle}{' '}
                            <em className="font-medium text-primary-700">
                                {aboutAccent}
                            </em>
                        </h2>
                        <p className="mt-5 whitespace-pre-line text-lg text-neutral-600">
                            {department.about ??
                                department.description ??
                                'More about this department is coming soon.'}
                        </p>

                        {units.length > 0 && (
                            <div className="mt-8 border-t border-neutral-200 pt-6">
                                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600">
                                    Our units
                                </h3>
                                <ul className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
                                    {units.map((unit) => {
                                        const Icon =
                                            KNOWN_UNITS[unit.toLowerCase()]
                                                ?.icon ?? Wrench;

                                        return (
                                            <li
                                                key={unit}
                                                className="group flex items-center gap-3 rounded-2xl bg-neutral-50 p-2 pr-4 text-sm font-medium ring-1 ring-neutral-200 transition duration-300 hover:bg-charcoal-900 hover:text-white hover:ring-charcoal-900 sm:inline-flex sm:gap-2 sm:rounded-full sm:py-1.5 sm:pl-1.5"
                                            >
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary-700 ring-1 ring-neutral-200 transition group-hover:bg-gold-500 group-hover:text-neutral-900 group-hover:ring-gold-500 sm:h-7 sm:w-7 sm:rounded-full">
                                                    <Icon
                                                        size={16}
                                                        strokeWidth={1.75}
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                {unit}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="order-first grid grid-cols-2 gap-4 lg:order-none lg:grid-cols-[1.6fr_1fr]">
                        <div className="reveal group relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-charcoal-900 lg:row-span-2 lg:aspect-auto lg:min-h-[20rem]">
                            <img
                                src={
                                    department.about_image_url ??
                                    pictures[0].url
                                }
                                srcSet={photoSrcSet(
                                    department.about_image_url ??
                                        pictures[0].url,
                                )}
                                sizes="(min-width: 1024px) 40vw, 50vw"
                                alt=""
                                loading="lazy"
                                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            />
                        </div>
                        <div className="reveal group relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-charcoal-900 lg:aspect-auto lg:min-h-[10rem]">
                            <img
                                src={
                                    department.about_small_image_url ??
                                    pictures[1 % pictures.length].url
                                }
                                srcSet={photoSrcSet(
                                    department.about_small_image_url ??
                                        pictures[1 % pictures.length].url,
                                )}
                                sizes="(min-width: 1024px) 25vw, 50vw"
                                alt=""
                                loading="lazy"
                                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            />
                        </div>
                        <figure className="reveal col-span-2 flex flex-col justify-between rounded-[2rem] bg-primary-700 p-6 text-white lg:col-span-1">
                            <Bird
                                size={24}
                                strokeWidth={1.5}
                                aria-hidden="true"
                                className="text-gold-300"
                            />
                            <div>
                                <blockquote className="mt-4 font-serif text-lg italic leading-snug md:text-xl">
                                    “As every man hath received the gift, even
                                    so minister the same one to another.”
                                </blockquote>
                                <figcaption className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                                    1 Peter 4:10
                                </figcaption>
                            </div>
                        </figure>
                    </div>
                </div>
            </section>

            {officers.length > 0 && <Leadership officers={officers} />}

            {team.length > 0 && (
                <section id="team" className="scroll-mt-36 px-3 md:px-4">
                    <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-white py-20 ring-1 ring-neutral-200/70">
                        <div className="mx-auto max-w-7xl px-4 md:px-8">
                            <SectionHeading
                                eyebrow="Serving together"
                                title="Meet Our"
                                accent="Members"
                            />
                            <MemberCarousel
                                members={team}
                                department={department.name}
                            />
                        </div>
                    </div>
                </section>
            )}

            {lastSection === 'gallery' && spotlight}

            <section
                id="gallery"
                className="mx-auto max-w-7xl scroll-mt-36 px-4 py-24 md:px-8"
            >
                <SectionHeading
                    eyebrow="Moments"
                    title="Our"
                    accent="Gallery"
                    action={
                        galleryCount > 0 && (
                            <ArrowLink
                                href={route(
                                    'departments.gallery',
                                    department.slug,
                                )}
                                label="View full gallery"
                                tone="dark"
                            />
                        )
                    }
                />
                <Gallery images={pictures} />
            </section>

            {lastSection === 'events' && spotlight}

            {events.length > 0 && (
                <section
                    id="events"
                    className="mx-auto max-w-7xl scroll-mt-36 px-4 py-24 md:px-8"
                >
                    <SectionHeading
                        eyebrow="Coming up"
                        title="Upcoming"
                        accent="Events"
                    />
                    <PostShowcase posts={events} />
                </section>
            )}

            {lastSection === 'news' && spotlight}

            {news.length > 0 && (
                <section
                    id="news"
                    className="mx-auto max-w-7xl scroll-mt-36 px-4 py-24 md:px-8"
                >
                    <SectionHeading
                        eyebrow="From the department"
                        title="Latest"
                        accent="News"
                    />
                    <PostShowcase posts={news} />
                </section>
            )}

            {others.length > 0 && (
                <section className="mx-auto max-w-7xl px-4 pb-8 md:px-8">
                    <SectionHeading
                        eyebrow="Keep exploring"
                        title="Other"
                        accent="Departments"
                    />
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {others.map((item) => (
                            <DepartmentCard key={item.id} department={item} />
                        ))}
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
