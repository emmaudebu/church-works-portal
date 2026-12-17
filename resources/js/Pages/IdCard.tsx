import PhotoField from '@/Components/Members/PhotoField';
import PrimaryButton from '@/Components/PrimaryButton';
import { IdCardDetails, PageProps } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

interface CardProps {
    member: Member;
    card: IdCardDetails;
    logo: string;
}

interface Member {
    full_name: string;
    member_id: string | null;
    unit: string | null;
    department: string | null;
    office: string;
    photo_url: string | null;
    qr_url: string;
}

/**
 * The curved bands in the corners of the card. The small ones on the back
 * stay clear of its text.
 */
function CornerWaves({
    flip = false,
    small = false,
}: {
    flip?: boolean;
    small?: boolean;
}) {
    const size = small ? 'h-1/2 w-3/5' : 'h-full w-full';
    const corner = flip ? 'bottom-0 right-0 rotate-180' : 'left-0 top-0';

    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 100 160"
            preserveAspectRatio="none"
            className={`pointer-events-none absolute ${size} ${corner}`}
        >
            <path
                d="M0 0 H62 C40 6 18 14 0 30 Z"
                className="fill-primary-700"
            />
            <path
                d="M0 30 C18 14 40 6 62 0 H70 C46 8 22 18 0 36 Z"
                className="fill-gold-500"
            />
        </svg>
    );
}

function Front({ member, card, logo }: CardProps) {
    const [firstName, ...otherNames] = member.full_name.split(/\s+/);

    return (
        <article className="id-card relative flex flex-col overflow-hidden rounded-[0.9em] bg-white text-charcoal-900 shadow-soft">
            <img
                src={logo}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[52%] w-[92%] -translate-x-1/2 -translate-y-1/2 opacity-[0.1]"
            />

            <header className="relative px-[1.2em] pt-[1.3em] text-center">
                <img src={logo} alt="" className="mx-auto h-[3.4em] w-auto" />
                <p className="mt-[0.35em] text-balance text-[1.75em] font-extrabold uppercase leading-[1.05] tracking-tight text-primary-900">
                    {card.church_name}
                </p>
                {card.tagline && (
                    <p className="mt-[0.15em] text-[1em] font-semibold uppercase leading-tight text-charcoal-900">
                        {card.tagline}
                    </p>
                )}
                {card.branch && (
                    <p className="mt-[0.1em] text-[1.1em] font-bold uppercase leading-tight text-primary-700">
                        {card.branch}
                    </p>
                )}
            </header>

            <div className="relative mx-auto mt-[0.8em] aspect-[4/5] w-[58%] overflow-hidden border-[0.15em] border-primary-700 bg-neutral-50">
                {member.photo_url ? (
                    <img
                        src={member.photo_url}
                        alt={member.full_name}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <span className="flex h-full w-full items-center justify-center font-serif text-[3em] text-primary-700">
                        {member.full_name
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join('')
                            .toUpperCase()}
                    </span>
                )}
            </div>

            <div className="relative my-auto px-[1em] py-[0.5em] text-center">
                <h1 className="text-balance font-sans text-[1.6em] font-extrabold leading-tight">
                    <span className="uppercase">{firstName}</span>{' '}
                    {otherNames.join(' ')}
                </h1>
                <p className="mt-[0.15em] text-[1.1em] font-bold uppercase italic tracking-wide text-primary-700">
                    {member.office}
                </p>
                {member.unit && (
                    <p className="text-[0.75em] text-neutral-600">
                        {member.unit}
                    </p>
                )}
            </div>

            <footer className="relative mt-auto flex min-h-[3.6em] items-center justify-center bg-primary-700 px-[0.8em] py-[0.7em] text-center">
                <p className="text-balance text-[1.45em] font-extrabold uppercase leading-none text-white">
                    {member.department}
                </p>
            </footer>
        </article>
    );
}

function Back({ member, card, logo }: CardProps) {
    const churchName = card.church_name;

    return (
        <article className="id-card relative flex flex-col overflow-hidden rounded-[0.9em] bg-white text-center text-charcoal-900 shadow-soft">
            <CornerWaves small />
            <CornerWaves small flip />

            <div className="relative flex flex-1 flex-col items-center px-[1.6em] pt-[3.2em]">
                <p className="text-[0.78em] leading-snug text-neutral-600">
                    This is to certify that the person whose photograph and
                    name appear overleaf is a member of
                </p>

                <div className="mt-[0.6em] flex items-center gap-[0.5em]">
                    <img src={logo} alt="" className="h-[1.8em] w-auto" />
                    <div className="text-left">
                        <p className="font-serif text-[0.95em] font-bold uppercase leading-tight text-primary-900">
                            {churchName}
                        </p>
                        {card.branch && (
                            <p className="text-[0.75em] font-semibold uppercase leading-tight text-primary-700">
                                {card.branch}
                            </p>
                        )}
                    </div>
                </div>
                {member.department &&
                    member.department.toLowerCase() !==
                        churchName.toLowerCase() && (
                        <p className="mt-[0.3em] text-[1.15em] font-extrabold uppercase leading-tight tracking-wide">
                            {member.department}
                        </p>
                    )}

                <div className="mt-[1em] w-[64%] rounded-[0.4em] border-[0.15em] border-gold-500 bg-white p-[0.3em]">
                    <img
                        src={member.qr_url}
                        alt="Attendance QR code"
                        className="w-full"
                    />
                </div>
                {member.member_id && (
                    <p className="mt-[0.3em] text-[0.85em] font-semibold tabular-nums tracking-wider">
                        {member.member_id}
                    </p>
                )}
                <p className="text-[0.65em] uppercase tracking-[0.15em] text-primary-700">
                    Scan for attendance
                </p>

                <p className="mt-[0.6em] text-[0.7em] leading-snug text-neutral-600">
                    If found, please return to the church office or the
                    nearest police station.
                </p>

                <div className="mt-auto w-[70%] pb-[0.4em]">
                    <div className="flex h-[2.6em] items-end justify-center border-b border-charcoal-900">
                        {card.signature_url && (
                            <img
                                src={card.signature_url}
                                alt="Authorised signature"
                                className="max-h-full max-w-full object-contain"
                            />
                        )}
                    </div>
                    <p className="mt-[0.2em] text-[0.75em] font-semibold">
                        Authorised Signature
                    </p>
                </div>
            </div>

            <footer className="relative bg-charcoal-900 px-[1em] py-[0.5em]">
                <p className="text-[0.68em] text-white">
                    This ID card is only valid in the church premises
                </p>
            </footer>
        </article>
    );
}

/** Lets members swap the photo on their own card, saved straight away. */
function ChangePhoto({ member }: { member: Member }) {
    const errors = usePage().props.errors as Record<string, string>;
    const [status, setStatus] = useState<string | null>(null);

    const save = (photo: File) => {
        setStatus('Saving your new photo...');

        router.post(
            route('profile.photo'),
            { photo },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setStatus('Photo updated on your card.'),
                onError: () => setStatus(null),
            },
        );
    };

    return (
        <section className="w-full max-w-sm rounded-lg border border-neutral-200 bg-white p-4 print:hidden">
            <PhotoField
                name={member.full_name}
                currentUrl={member.photo_url}
                onChange={save}
                error={errors.photo}
                required
            />
            {status && (
                <p role="status" className="mt-2 text-sm text-neutral-600">
                    {status}
                </p>
            )}
        </section>
    );
}

export default function IdCard({
    member,
    card,
    isOwnCard,
}: {
    member: Member;
    card: IdCardDetails;
    isOwnCard: boolean;
}) {
    const { branding } = usePage<PageProps>().props;
    const shared = { member, card, logo: branding.logo_light_url };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-50 p-4 print:block print:min-h-0 print:bg-white print:p-0">
            <Head title={`ID card - ${member.full_name}`} />

            <div className="flex flex-wrap items-start justify-center gap-6 print:block">
                <section className="flex flex-col items-center gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600 print:hidden">
                        Front
                    </h2>
                    <Front {...shared} />
                </section>
                <section className="flex flex-col items-center gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600 print:hidden">
                        Back
                    </h2>
                    <Back {...shared} />
                </section>
            </div>

            {isOwnCard && <ChangePhoto member={member} />}

            <p className="max-w-sm text-center text-sm text-neutral-600 print:hidden">
                Prints the front and back as two card-sized pages, ready for
                a card printer or for gluing back to back.
            </p>

            <PrimaryButton
                type="button"
                onClick={() => window.print()}
                className="print:hidden"
            >
                Print
            </PrimaryButton>
        </main>
    );
}
