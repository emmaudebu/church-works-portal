import PostCard, { POST_TYPE_LABELS } from '@/Components/PostCard';
import { photoSrcSet } from '@/lib/photos';
import { PostCard as PostCardData } from '@/types';
import { Link } from '@inertiajs/react';

/** A short post line with a small picture, for the side of the showcase. */
function PostRow({ post }: { post: PostCardData }) {
    return (
        <Link
            href={route('posts.show', post.id)}
            className="reveal group flex flex-1 items-center gap-4 rounded-3xl border border-line bg-white p-5 transition-colors duration-150 hover:border-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
        >
            <img
                src={post.image_url}
                srcSet={photoSrcSet(post.image_url)}
                sizes="7rem"
                alt=""
                loading="lazy"
                className="h-24 w-24 shrink-0 rounded-[1.25rem] bg-obsidian-900 object-cover sm:h-28 sm:w-28"
            />
            <span className="flex min-w-0 flex-col gap-1.5">
                <span
                    className={`font-mono text-xs uppercase ${
                        post.type === 'news'
                            ? 'text-gold-700'
                            : 'text-primary-700'
                    }`}
                >
                    {POST_TYPE_LABELS[post.type]} · {post.day} {post.month}
                </span>
                <span className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-neutral-900 transition-colors group-hover:text-primary-700">
                    {post.title}
                </span>
                <span className="line-clamp-2 text-xs leading-relaxed text-cocoa">
                    {post.excerpt}
                </span>
            </span>
        </Link>
    );
}

/** The newest post large on the left, the next two listed beside it. */
export default function PostShowcase({ posts }: { posts: PostCardData[] }) {
    const [first, ...rest] = posts;

    if (rest.length === 0) {
        return (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <PostCard post={first} />
            </div>
        );
    }

    return (
        <div className="grid gap-6 lg:grid-cols-12">
            <div className="flex lg:col-span-7 [&>a]:flex-1">
                <PostCard post={first} />
            </div>
            <div className="flex flex-col gap-6 lg:col-span-5">
                {rest.slice(0, 2).map((post) => (
                    <PostRow key={post.id} post={post} />
                ))}
            </div>
        </div>
    );
}
