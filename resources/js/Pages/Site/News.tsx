import EmptyState from '@/Components/EmptyState';
import EventsCalendar, { CalendarEvent } from '@/Components/EventsCalendar';
import Pagination, { PageLink } from '@/Components/Pagination';
import PostCard from '@/Components/PostCard';
import PageHero from '@/Components/Site/PageHero';
import PublicLayout from '@/Layouts/PublicLayout';
import { PageProps, PostCard as PostCardData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Newspaper } from 'lucide-react';

const PAGES: Record<
    string,
    { title: string; eyebrow: string; picture: number; text: string }
> = {
    all: {
        picture: 0,
        title: 'News, Events and Announcements',
        eyebrow: "What's happening",
        text: 'Everything happening across the department.',
    },
    news: {
        picture: 1,
        title: 'News',
        eyebrow: 'Latest stories',
        text: 'Stories and updates from across our departments.',
    },
    event: {
        picture: 2,
        title: 'Events',
        eyebrow: 'Dates for your diary',
        text: 'See what is coming up and add it to your calendar.',
    },
    announcement: {
        picture: 3,
        title: 'Announcements',
        eyebrow: 'For the team',
        text: 'Important notices for members.',
    },
};

const TABS = [
    { label: 'All', type: null },
    { label: 'News', type: 'news' },
    { label: 'Events', type: 'event' },
    { label: 'Announcements', type: 'announcement' },
];

export default function News({
    type,
    posts,
    calendar,
    heroImages,
}: {
    type: string | null;
    heroImages: string[];
    posts: { data: PostCardData[]; links: PageLink[]; current_page: number };
    calendar: CalendarEvent[];
}) {
    const { user } = usePage<PageProps>().props.auth;
    const page = PAGES[type ?? 'all'];

    return (
        <PublicLayout>
            <Head title={page.title} />

            <PageHero
                image={heroImages[page.picture % heroImages.length]}
                eyebrow={page.eyebrow}
                title={page.title}
            >
                <p className="mt-5 text-lg">{page.text}</p>
            </PageHero>

            <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 md:px-8">
                <nav
                    aria-label="Post types"
                    className="reveal mb-10 flex justify-center"
                >
                    <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1.5 shadow-soft ring-1 ring-neutral-200">
                    {TABS.map((tab) => (
                        <Link
                            key={tab.label}
                            href={route(
                                'news',
                                tab.type ? { type: tab.type } : {},
                            )}
                            aria-current={
                                type === tab.type ? 'page' : undefined
                            }
                            className={`shrink-0 rounded-full px-5 py-2 text-sm font-medium transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 ${
                                type === tab.type
                                    ? 'bg-charcoal-900 text-white'
                                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                            }`}
                        >
                            {tab.label}
                            {tab.type === 'announcement' &&
                                !user &&
                                ' (login)'}
                        </Link>
                    ))}
                    </div>
                </nav>

                {type === 'event' && (
                    <div className="mx-auto max-w-lg">
                        <EventsCalendar events={calendar} />
                    </div>
                )}

                {posts.data.length === 0 ? (
                    <EmptyState icon={Newspaper} message="Nothing here yet." />
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.data.map((post, index) => (
                            <PostCard
                                key={post.id}
                                post={post}
                                featured={
                                    index === 0 && posts.current_page === 1
                                }
                            />
                        ))}
                    </div>
                )}

                <Pagination links={posts.links} />
            </section>
        </PublicLayout>
    );
}
