import { Crown, Cross } from 'lucide-react';

export type Officer = {
    id: number;
    full_name: string;
    office: string | null;
    photo_url: string | null;
};

function initials(name: string) {
    return name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

/** A portrait inside an arched frame, like a church window. */
function ArchPortrait({
    officer,
    className,
    initialsClass,
}: {
    officer: Officer;
    className: string;
    initialsClass: string;
}) {
    return (
        <div
            className={`relative overflow-hidden rounded-t-full bg-gradient-to-b from-primary-500 to-primary-900 ${className}`}
        >
            {officer.photo_url ? (
                <img
                    src={officer.photo_url}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                />
            ) : (
                <span
                    className={`flex h-full items-center justify-center font-serif text-gold-300 ${initialsClass}`}
                >
                    {initials(officer.full_name)}
                </span>
            )}
        </div>
    );
}

function HeadFeature({ officer }: { officer: Officer }) {
    return (
        <article className="reveal group relative mx-auto w-full max-w-sm pb-10">
            <div
                aria-hidden="true"
                className="absolute inset-x-6 top-8 bottom-16 rounded-t-full border border-gold-500/30"
            />
            <div
                aria-hidden="true"
                className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-gold-500/25 blur-3xl"
            />

            <div className="relative mx-auto w-[85%] animate-float rounded-t-full bg-gradient-to-b from-gold-300 via-gold-500 to-gold-500/40 p-[3px] shadow-[0_30px_60px_rgb(0_0_0/0.45)]">
                <ArchPortrait
                    officer={officer}
                    className="aspect-[4/5]"
                    initialsClass="text-7xl"
                />
                <span className="absolute left-1/2 top-0 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold-500 text-neutral-900 shadow-soft ring-4 ring-charcoal-900">
                    <Crown size={22} strokeWidth={1.75} aria-hidden="true" />
                </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 mx-auto w-[92%] rounded-[1.5rem] border border-white/15 bg-white/10 p-5 text-center backdrop-blur-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                    {officer.office}
                </p>
                <h3 className="mt-1 text-3xl text-white">{officer.full_name}</h3>
            </div>
        </article>
    );
}

function OfficerCard({ officer, index }: { officer: Officer; index: number }) {
    return (
        <article className="reveal group relative flex items-center gap-4 overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-3 pr-5 transition duration-300 hover:-translate-y-1 hover:border-gold-500/50 hover:bg-white/[0.08]">
            <div className="shrink-0 rounded-t-full bg-gradient-to-b from-gold-300 to-gold-500/30 p-[2px] transition duration-300 group-hover:shadow-[0_0_24px_rgb(var(--gold-500)/0.45)]">
                <ArchPortrait
                    officer={officer}
                    className="h-24 w-20"
                    initialsClass="text-2xl"
                />
            </div>
            <div className="min-w-0">
                <p className="font-serif text-sm text-white/40">
                    {String(index + 2).padStart(2, '0')}
                </p>
                <h3 className="mt-0.5 text-xl leading-snug text-white">
                    {officer.full_name}
                </h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.15em] text-gold-300">
                    {officer.office}
                </p>
            </div>
        </article>
    );
}

export default function Leadership({ officers }: { officers: Officer[] }) {
    const [head, ...others] = officers;

    return (
        <section id="leadership" className="mt-24 scroll-mt-36 px-3 md:px-4">
            <div className="relative isolate mx-auto max-w-[90rem] overflow-hidden rounded-[2rem] bg-charcoal-900 px-6 py-20 md:px-12 md:py-24">
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_25%_40%,rgb(var(--primary-700)/0.45),transparent),radial-gradient(ellipse_40%_40%_at_90%_10%,rgb(var(--gold-500)/0.12),transparent)]"
                />
                <Cross
                    aria-hidden="true"
                    strokeWidth={0.5}
                    className="absolute -right-16 -top-10 -z-10 h-96 w-96 text-white/[0.04]"
                />

                <div className="reveal mx-auto max-w-2xl text-center">
                    <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                        <Cross size={12} strokeWidth={2.25} aria-hidden="true" />
                        Serving as executives
                    </p>
                    <h2 className="mt-4 text-4xl leading-[1.1] text-white md:text-5xl">
                        Our{' '}
                        <em className="font-medium text-gold-300">
                            Leadership
                        </em>
                    </h2>
                    <p className="mt-4 text-lg text-white/70">
                        The officers who guide the department, care for its
                        members and keep the work in order.
                    </p>
                </div>

                <div
                    className={`mx-auto mt-14 grid max-w-6xl items-center gap-12 ${
                        others.length > 0 ? 'lg:grid-cols-[1fr_1.25fr]' : ''
                    }`}
                >
                    <HeadFeature officer={head} />

                    {others.length > 0 && (
                        <div className="grid gap-4 sm:grid-cols-2">
                            {others.map((officer, index) => (
                                <OfficerCard
                                    key={officer.id}
                                    officer={officer}
                                    index={index}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
