import CurvedPictureRow from '@/Components/Site/CurvedPictureRow';
import RiseText from '@/Components/Site/RiseText';
import { GalleryImage } from '@/types';
import { Images } from 'lucide-react';

/** A hand-drawn arrow curving down to the left, ending in a small head. */
function CurlyArrow({ className }: { className: string }) {
    return (
        <svg
            viewBox="0 0 90 70"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            <path d="M4 8c30-6 66 4 68 24 2 16-14 26-26 30" />
            <path d="M52 54l-8 9 11 3" />
        </svg>
    );
}

/**
 * The opening of the gallery page: a light banner with the heading in the
 * middle, notes in handwriting, the newest pictures gliding along a curve
 * and a button down to the albums.
 */
export default function GalleryHero({
    departmentName,
    total,
    pictures,
}: {
    departmentName: string;
    total: number;
    pictures: GalleryImage[];
}) {
    return (
        <section className="px-3 md:px-4">
            <div className="relative mx-auto max-w-[90rem] overflow-hidden rounded-[2rem] border border-line bg-sand pb-10 pt-10 md:pb-14 md:pt-14">
                <div className="relative mx-auto flex max-w-3xl flex-col items-center px-5 text-center">
                    <p className="inline-flex animate-fade-up items-center gap-2 rounded-full bg-gold-300/60 px-4 py-1.5 text-xs font-semibold text-obsidian-900 md:text-sm">
                        <Images size={15} strokeWidth={2} aria-hidden="true" />
                        {total > 0
                            ? `${total} ${total === 1 ? 'photo' : 'photos'} from ${departmentName}`
                            : departmentName}
                    </p>

                    <h1 className="mt-5 text-balance text-[2.4rem] font-semibold leading-[1.05] text-neutral-900 md:mt-7 md:text-6xl lg:text-7xl">
                        <RiseText text="Moments From" delay={120} />{' '}
                        <RiseText
                            text="Every Service"
                            delay={330}
                            className="italic text-primary-700"
                        />
                    </h1>

                    <p
                        className="mt-4 max-w-xl animate-fade-up text-pretty text-[0.9375rem] leading-relaxed text-cocoa md:mt-6 md:text-base"
                        style={{ animationDelay: '450ms' }}
                    >
                        Pictures from our services and events, kept together
                        for everyone who serves with us and everyone we serve.
                    </p>

                    <span
                        aria-hidden="true"
                        className="absolute -left-2 top-[46%] hidden text-primary-700 lg:block"
                    >
                        <svg
                            viewBox="0 0 30 24"
                            className="h-6 w-8"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M6 20L12 4M16 22l8-12" />
                        </svg>
                    </span>
                </div>

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-[7%] top-[38%] hidden flex-col items-end text-obsidian-900 lg:flex"
                >
                    <p className="rotate-[14deg] font-hand text-2xl leading-none">
                        Our latest
                        <br />
                        moments
                    </p>
                    <CurlyArrow className="mr-12 mt-1 h-16 w-20 -scale-x-100" />
                </div>

                {pictures.length > 0 && (
                    <div
                        className="mt-8 animate-fade-up md:mt-10"
                        style={{ animationDelay: '600ms' }}
                    >
                        <CurvedPictureRow pictures={pictures} />
                    </div>
                )}

                <div className="relative mt-8 flex justify-center md:mt-10">
                    <div
                        aria-hidden="true"
                        className="absolute right-1/2 top-1 mr-28 hidden -rotate-12 flex-col items-end text-obsidian-900 sm:flex"
                    >
                        <CurlyArrow className="h-8 w-10 -rotate-[100deg] -scale-y-100" />
                        <p className="-mt-1 font-hand text-xl leading-none">
                            Newest first
                        </p>
                    </div>
                    <span className="rounded-full border border-dashed border-primary-700/40 p-1.5">
                        <a
                            href="#albums"
                            className="inline-flex items-center rounded-full bg-primary-700 px-7 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgb(var(--primary-700)/0.3)] transition hover:bg-primary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                        >
                            Browse the albums
                        </a>
                    </span>
                </div>
            </div>
        </section>
    );
}
