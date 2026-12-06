import { Award, Sparkles } from 'lucide-react';

export type Spotlight = {
    full_name: string;
    unit: string | null;
    department: string;
    photo_url: string | null;
    month: string;
};

export default function BestMemberSpotlight({ winner }: { winner: Spotlight }) {
    const initials = winner.full_name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

    const [monthName] = winner.month.split(' ');

    return (
        <section
            id="best-member"
            className="mx-auto w-full max-w-7xl scroll-mt-36 px-4 md:px-8"
        >
            <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl border border-gold-300/70 bg-gradient-to-br from-[#FFF6DC] via-gold-50 to-[#F3DC9B] p-8 md:grid-cols-12 md:p-10">
                <div
                    aria-hidden="true"
                    className="absolute -left-20 top-1/2 -z-10 h-80 w-80 -translate-y-1/2 rounded-full bg-primary-700/10 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="absolute -right-10 -top-16 -z-10 h-72 w-72 rounded-full bg-white/70 blur-3xl"
                />
                <Sparkles
                    aria-hidden="true"
                    strokeWidth={1}
                    className="absolute right-8 top-8 -z-10 hidden h-16 w-16 text-gold-500/60 md:block"
                />
                <div className="reveal flex justify-center md:col-span-4">
                    <div className="relative flex h-72 w-60 flex-col items-center justify-between overflow-hidden rounded-[1.25rem] border border-gold-500/60 bg-gradient-to-b from-primary-500 via-primary-700 to-primary-900 p-6 text-center text-white shadow-[0_24px_48px_rgb(var(--primary-900)/0.3)]">
                        {winner.photo_url && (
                            <>
                                <img
                                    src={winner.photo_url}
                                    alt=""
                                    className="absolute inset-0 h-full w-full object-cover object-top"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-primary-900 via-primary-900/30 to-transparent" />
                            </>
                        )}
                        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gold-300 text-obsidian-900">
                            <Award
                                size={18}
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                        </span>
                        {!winner.photo_url && (
                            <span
                                aria-hidden="true"
                                className="font-serif text-6xl font-bold text-gold-300"
                            >
                                {initials}
                            </span>
                        )}
                        <div className="relative">
                            <p className="font-serif text-lg font-semibold leading-snug">
                                {winner.full_name}
                            </p>
                            {winner.unit && (
                                <p className="text-xs font-medium uppercase tracking-wider text-white/75">
                                    {winner.unit}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="reveal flex flex-col gap-3 md:col-span-8">
                    <p className="font-mono text-xs uppercase text-primary-700">
                        Congratulations · {winner.month}
                    </p>
                    <h2 className="text-[1.75rem] font-bold leading-tight text-neutral-900 md:text-4xl">
                        Best Member of the Month —{' '}
                        <em className="text-primary-700">{monthName}</em>
                    </h2>
                    <p className="max-w-prose text-base leading-relaxed text-cocoa">
                        Congratulations to {winner.full_name}, honoured for
                        faithful attendance and punctuality in the{' '}
                        {winner.department} throughout {winner.month}.
                    </p>
                </div>
            </div>
        </section>
    );
}
