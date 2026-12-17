import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';

export interface ChurchDetails {
    name: string;
    branch: string | null;
}

/** The red church heading at the top of the login and registration pages. */
export default function ChurchBanner({
    church,
    title,
}: {
    church: ChurchDetails;
    title: string;
}) {
    const { branding } = usePage<PageProps>().props;

    return (
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-900 via-primary-700 to-primary-500 p-5 text-white shadow-soft sm:p-6">
            <span
                aria-hidden="true"
                className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-500/25"
            />
            <span
                aria-hidden="true"
                className="absolute -bottom-12 right-16 h-28 w-28 rounded-full bg-white/10"
            />
            <div className="relative flex items-center gap-4">
                <img
                    src={branding.logo_dark_url}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-full bg-white/10 object-contain p-1 sm:h-16 sm:w-16"
                />
                <div className="min-w-0">
                    <p className="text-lg font-extrabold uppercase leading-tight tracking-wide sm:text-xl">
                        {church.name}
                        {church.branch && (
                            <span className="text-gold-300">
                                , {church.branch}
                            </span>
                        )}
                    </p>
                    <p className="mt-1 text-sm font-semibold uppercase tracking-widest text-gold-300">
                        {title}
                    </p>
                </div>
            </div>
        </header>
    );
}
