import { photoSrcSet } from '@/lib/photos';
import { PostCard as PostCardData } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, MapPin } from 'lucide-react';

export const POST_TYPE_LABELS = {
    news: 'News',
    event: 'Event',
    announcement: 'Announcement',
};

export default function PostCard({
    post,
    featured = false,
}: {
    post: PostCardData;
    featured?: boolean;
}) {
    return (
        <Link
            href={route('posts.show', post.id)}
            className={`reveal group flex flex-col overflow-hidden rounded-3xl border border-line bg-white transition-colors duration-150 hover:border-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2 ${
                featured ? 'sm:col-span-2 md:flex-row' : ''
            }`}
        >
            <span
                className={`relative block shrink-0 overflow-hidden bg-obsidian-900 ${
                    featured
                        ? 'h-56 sm:h-64 md:h-auto md:min-h-72 md:w-3/5'
                        : 'h-56 sm:h-64'
                }`}
            >
                <img
                    src={post.image_url}
                    srcSet={photoSrcSet(post.image_url)}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-medium text-neutral-900">
                    {POST_TYPE_LABELS[post.type]}
                </span>
                <span className="absolute bottom-4 right-4 rounded-xl bg-obsidian-900 px-3 py-1.5 text-center text-white">
                    <span className="block font-mono text-base font-bold leading-none tabular-nums">
                        {post.day}
                    </span>
                    <span className="text-xs font-medium uppercase">
                        {post.month}
                    </span>
                </span>
            </span>
            <span
                className={`flex flex-1 flex-col justify-between gap-4 p-6 ${featured ? 'md:justify-center md:p-8' : ''}`}
            >
                <span>
                    <span
                        className={`block font-serif font-semibold leading-snug text-neutral-900 transition-colors group-hover:text-primary-700 ${
                            featured
                                ? 'text-2xl md:text-3xl'
                                : 'text-[1.375rem]'
                        }`}
                    >
                        {post.title}
                    </span>
                    <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-cocoa">
                        {post.excerpt}
                    </span>
                </span>
                <span className="flex items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-cocoa">
                        {post.venue && (
                            <>
                                <MapPin
                                    size={16}
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                    className="shrink-0"
                                />
                                <span className="truncate">{post.venue}</span>
                            </>
                        )}
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-neutral-900 transition-colors duration-150 group-hover:border-primary-700 group-hover:bg-primary-700 group-hover:text-white">
                        <ArrowUpRight
                            size={16}
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                    </span>
                </span>
            </span>
        </Link>
    );
}
