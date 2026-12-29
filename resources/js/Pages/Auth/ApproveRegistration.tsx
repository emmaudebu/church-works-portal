import ChurchBanner, { ChurchDetails } from '@/Components/ChurchBanner';
import GuestLayout from '@/Layouts/GuestLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Building2,
    Check,
    Clock,
    ExternalLink,
    IdCard,
    Link2Off,
    LoaderCircle,
    LogIn,
    Mail,
    Phone,
    Sparkle,
    UserCheck,
    Users,
} from 'lucide-react';
import { CSSProperties } from 'react';

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

interface Registration {
    full_name: string;
    member_id: string | null;
    status: string;
    department: string | null;
    unit: string | null;
    phone: string | null;
    email: string | null;
    registered_at: string;
    photo_url: string | null;
    profile_url: string;
}

const initials = (name: string) =>
    name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

/** Shown when the link is expired, changed, or its super admin lost the role. */
function LinkExpired() {
    return (
        <section className="mt-6 animate-fade-up rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-soft">
            <span className="mx-auto flex h-16 w-16 animate-popup-zoom items-center justify-center rounded-full bg-primary-50 text-primary-700">
                <Link2Off size={30} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl">This link no longer works</h1>
            <p className="mx-auto mt-2 max-w-sm text-neutral-600">
                Approve links last a week and only work for the super admin they
                were sent to. Log in and approve them from the Members page
                instead.
            </p>
            <Link
                href={route('admin.members', { status: 'pending' })}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
            >
                <LogIn size={16} strokeWidth={2} aria-hidden="true" />
                Log in to approve
            </Link>
        </section>
    );
}

export default function ApproveRegistration({
    church,
    approver,
    member,
    action,
    emailsApproval,
}: {
    church: ChurchDetails;
    approver: string | null;
    member: Registration | null;
    action: string;
    emailsApproval: boolean;
}) {
    const { flash } = usePage<PageProps>().props;
    const form = useForm({});

    const approved = member?.status === 'active';
    const waiting = member?.status === 'pending';

    const details = member
        ? [
              { icon: IdCard, label: 'Member ID', value: member.member_id },
              {
                  icon: Building2,
                  label: 'Department',
                  value: member.department,
              },
              { icon: Users, label: 'Unit', value: member.unit },
              { icon: Phone, label: 'Phone', value: member.phone },
              { icon: Mail, label: 'Email', value: member.email },
              {
                  icon: Clock,
                  label: 'Registered',
                  value: member.registered_at,
              },
          ].filter((detail) => detail.value)
        : [];

    const approve = () => form.post(action, { preserveScroll: true });

    return (
        <GuestLayout withLogo={false}>
            <Head title="Approve a new member" />

            <ChurchBanner church={church} title="Approve a new member" />

            {!member ? (
                <LinkExpired />
            ) : (
                <section className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-soft">
                    <div
                        className={`relative bg-gradient-to-b px-5 pb-5 pt-8 text-center transition-colors duration-700 ${
                            approved
                                ? 'from-emerald-50 to-white'
                                : 'from-gold-50 to-white'
                        }`}
                    >
                        <div
                            aria-hidden="true"
                            className="relative mx-auto flex h-36 items-center justify-center"
                        >
                            {approved ? (
                                <>
                                    <span className="absolute h-28 w-28 animate-ping rounded-full border-2 border-emerald-400 [animation-duration:2.4s] [animation-iteration-count:2]" />
                                    {[
                                        'left-[20%] top-2',
                                        'right-[22%] top-6',
                                        'left-[26%] bottom-3',
                                        'right-[18%] bottom-6',
                                    ].map((place, index) => (
                                        <Sparkle
                                            key={place}
                                            size={14 + (index % 2) * 6}
                                            fill="currentColor"
                                            className={`absolute animate-twinkle text-emerald-500 ${place}`}
                                            style={delay(index * 500)}
                                        />
                                    ))}
                                </>
                            ) : (
                                <span className="absolute h-32 w-32 animate-glow rounded-full bg-gold-300/40 blur-xl" />
                            )}

                            <span className="relative animate-popup-zoom">
                                {member.photo_url ? (
                                    <img
                                        src={member.photo_url}
                                        alt=""
                                        className="h-28 w-28 rounded-full object-cover shadow-lg ring-4 ring-white"
                                    />
                                ) : (
                                    <span className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 via-amber-500 to-primary-700 font-serif text-4xl text-white shadow-lg ring-4 ring-white">
                                        {initials(member.full_name)}
                                    </span>
                                )}
                                {approved && (
                                    <span
                                        className="absolute -bottom-1 -right-1 flex h-10 w-10 animate-popup-zoom items-center justify-center rounded-full bg-emerald-600 text-white ring-4 ring-white"
                                        style={delay(300)}
                                    >
                                        <Check size={20} strokeWidth={3} />
                                    </span>
                                )}
                            </span>
                        </div>

                        <p
                            className={`mx-auto mt-2 inline-flex animate-fade-up items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
                                approved
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : waiting
                                      ? 'bg-amber-50 text-amber-800'
                                      : 'bg-neutral-100 text-neutral-700'
                            }`}
                            style={delay(150)}
                        >
                            {approved ? (
                                <>
                                    <Check
                                        size={14}
                                        strokeWidth={3}
                                        aria-hidden="true"
                                    />
                                    Approved
                                </>
                            ) : waiting ? (
                                'Waiting for approval'
                            ) : (
                                `Account ${member.status}`
                            )}
                        </p>
                        <h1
                            className="mt-3 animate-fade-up text-balance text-3xl"
                            style={delay(250)}
                        >
                            {member.full_name}
                        </h1>
                        <p
                            className="mx-auto mt-2 max-w-sm animate-fade-up text-neutral-600"
                            style={delay(350)}
                            role={approved ? 'status' : undefined}
                        >
                            {approved
                                ? flash.success
                                    ? `Thank you${approver ? `, ${approver}` : ''}. They can log in now.${emailsApproval ? ' We have emailed them.' : ''}`
                                    : 'Already approved. They can log in.'
                                : waiting
                                  ? 'Check their details, then approve them so they can log in.'
                                  : 'This account is not waiting for approval.'}
                        </p>
                    </div>

                    <dl className="grid gap-px border-y border-neutral-200 bg-neutral-200 sm:grid-cols-2">
                        {details.map(({ icon: Icon, label, value }, index) => (
                            <div
                                key={label}
                                className="flex animate-fade-up items-center gap-3 bg-white px-5 py-3 [&:last-child:nth-child(odd)]:sm:col-span-2"
                                style={delay(450 + index * 70)}
                            >
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                                    <Icon
                                        size={16}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="min-w-0">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-neutral-600">
                                        {label}
                                    </dt>
                                    <dd className="break-words font-semibold">
                                        {value}
                                    </dd>
                                </div>
                            </div>
                        ))}
                    </dl>

                    <div
                        className="grid animate-fade-up gap-3 p-5 sm:p-6"
                        style={delay(900)}
                    >
                        {waiting && (
                            <button
                                type="button"
                                onClick={approve}
                                disabled={form.processing}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 px-5 py-4 text-base font-bold text-white shadow-soft transition hover:from-emerald-700 hover:to-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:opacity-70"
                            >
                                {form.processing ? (
                                    <LoaderCircle
                                        size={20}
                                        className="animate-spin"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <UserCheck
                                        size={20}
                                        strokeWidth={2.25}
                                        aria-hidden="true"
                                    />
                                )}
                                {form.processing
                                    ? 'Approving...'
                                    : `Approve ${member.full_name}`}
                            </button>
                        )}
                        <a
                            href={member.profile_url}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary-700 px-4 py-3 text-sm font-semibold text-primary-700 transition hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
                        >
                            <ExternalLink
                                size={16}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                            See their full form in the portal
                        </a>
                    </div>
                </section>
            )}
        </GuestLayout>
    );
}
