import EmptyState from '@/Components/EmptyState';
import EventsCalendar, { CalendarEvent } from '@/Components/EventsCalendar';
import Pagination, { PageLink } from '@/Components/Pagination';
import PostCard from '@/Components/PostCard';
import PageHero from '@/Components/Site/PageHero';
import MemberLayout from '@/Layouts/MemberLayout';
import { PostCard as PostCardData } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Newspaper } from 'lucide-react';

const TABS = [
    { label: 'All', type: null, text: 'Everything happening in your department.' },
    { label: 'News', type: 'news', text: 'Stories and updates from the team.' },
    { label: 'Events', type: 'event', text: 'See what is coming up and add it to your calendar.' },
    { label: 'Announcements', type: 'announcement', text: 'Important notices for members.' },
];

export default function Feed({
    type,
    posts,
    calendar,
    heroImages,
}: {
    type: string | null;
    heroImages: string[];
    posts: { data: PostCardData[]; links: PageLink[] };
    calendar: CalendarEvent[];
}) {
    const current = TABS.findIndex((tab) => tab.type === type);

    return (
        <MemberLayout wide>
            <Head title="News & Events" />

            <PageHero
                compact
                image={heroImages[Math.max(0, current) % heroImages.length]}
                eyebrow={current > 0 ? 'News & Events' : 'Your department'}
                title={
                    current > 0 ? TABS[current].label : 'News & Events'
                }
            >
                <p className="mt-3">{TABS[Math.max(0, current)].text}</p>
            </PageHero>

            <nav
                aria-label="Post types"
                className="-mx-4 mb-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1"
            >
                {TABS.map((tab) => (
                    <Link
                        key={tab.label}
                        href={route(
                            'member.events',
                            tab.type ? { type: tab.type } : {},
                        )}
                        aria-current={type === tab.type ? 'page' : undefined}
                        className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 ${
                            type === tab.type
                                ? 'bg-primary-700 text-white'
                                : 'bg-white text-neutral-600'
                        }`}
                    >
                        {tab.label}
                    </Link>
                ))}
            </nav>

            {type === 'event' && <EventsCalendar events={calendar} />}

            {posts.data.length === 0 ? (
                <EmptyState icon={Newspaper} message="Nothing here yet." />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.data.map((post, index) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            featured={index === 0}
                        />
                    ))}
                </div>
            )}

            <Pagination links={posts.links} />
        </MemberLayout>
    );
}
