import { WOFBI_LEVELS } from '@/Components/Members/Fields';
import PhotoPreview from '@/Components/Members/PhotoPreview';
import EmptyState from '@/Components/EmptyState';
import InputLabel from '@/Components/InputLabel';
import {
    approveMembers,
    useMemberActions,
} from '@/Components/Members/MemberActions';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import StatusBadge from '@/Components/StatusBadge';
import AdminLayout from '@/Layouts/AdminLayout';
import { actionGrid } from '@/lib/layout';
import { naira } from '@/lib/money';
import { useWhatsapp } from '@/lib/whatsapp';
import { MemberRecord } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Ban,
    History,
    IdCard,
    KeyRound,
    MessageCircle,
    Pencil,
} from 'lucide-react';
import { FormEventHandler, PropsWithChildren } from 'react';

type Log = {
    id: number;
    action: 'suspended' | 'reactivated';
    reason: string | null;
    by: string | null;
    created_at: string;
};

function titleCase(value?: string | null) {
    return value ? value[0].toUpperCase() + value.slice(1) : value;
}

function answered(answer?: boolean | null, date?: string | null) {
    if (answer === null || answer === undefined) {
        return null;
    }

    return answer ? (date ? `Yes, ${date}` : 'Yes') : 'No';
}

function Section({ title, children }: PropsWithChildren<{ title: string }>) {
    return (
        <section className="card p-4 sm:p-6">
            <h2 className="text-xl">{title}</h2>
            <div className="mt-4">{children}</div>
        </section>
    );
}

function Details({ rows }: { rows: [string, string | null | undefined][] }) {
    return (
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            {rows.map(([label, value]) => (
                <div key={label}>
                    <dt className="text-neutral-600">{label}</dt>
                    <dd className="font-medium">{value || '—'}</dd>
                </div>
            ))}
        </dl>
    );
}

export default function Show({
    member,
    can_manage,
    logs,
    attendance,
    payments,
}: {
    member: MemberRecord;
    can_manage: boolean;
    logs: Log[];
    payments: {
        id: number;
        purpose: string;
        period: string;
        amount: number;
    }[];
    attendance: {
        attended: number;
        total: number;
        rate: number | null;
        recent: {
            id: number;
            service: string;
            date: string;
            marked_by: string | null;
        }[];
    };
}) {
    const actions = useMemberActions();
    const whatsapp = useWhatsapp();
    const profile = member.profile;

    const notes = useForm({ admin_notes: profile?.admin_notes ?? '' });

    const saveNotes: FormEventHandler = (e) => {
        e.preventDefault();

        notes.patch(route('admin.members.notes', member.id), {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout>
            <Head title={member.full_name} />

            <div className="max-w-4xl space-y-6">
                <section className="card border-t-2 border-gold-500 p-4 sm:p-6">
                    <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left">
                        <PhotoPreview
                            name={member.full_name}
                            src={member.photo_url}
                            className="h-24 w-24 text-2xl sm:h-20 sm:w-20 sm:text-xl"
                        />
                        <div className="min-w-0 flex-1">
                            <h1 className="break-words text-2xl leading-tight">
                                {member.full_name}
                            </h1>
                            <p className="mt-1 text-sm text-neutral-600">
                                {member.member_id ?? 'No member ID'} ·{' '}
                                {member.department ?? 'No department'}
                            </p>
                            <div className="mt-2">
                                <StatusBadge status={member.status} />
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 space-y-2 border-t border-neutral-200 pt-4 sm:flex sm:flex-wrap sm:gap-2 sm:space-y-0">
                        {can_manage && member.status === 'pending' && (
                            <PrimaryButton
                                type="button"
                                className="w-full py-3 sm:w-auto sm:py-2.5"
                                onClick={() => approveMembers([member.id])}
                            >
                                Approve
                            </PrimaryButton>
                        )}
                        {can_manage && member.status === 'suspended' && (
                            <PrimaryButton
                                type="button"
                                className="w-full py-3 sm:w-auto sm:py-2.5"
                                onClick={() => actions.reactivate(member)}
                            >
                                Reactivate
                            </PrimaryButton>
                        )}
                        <div className={`${actionGrid} sm:contents`}>
                            {member.phone && (
                                <a
                                    href={whatsapp.greeting(
                                        member.phone,
                                        member.full_name,
                                    )}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary-700 bg-white px-4 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
                                >
                                    <MessageCircle
                                        size={16}
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                    WhatsApp
                                </a>
                            )}
                            {member.status === 'active' && (
                                <a
                                    href={route('id-card', member.id)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary-700 bg-white px-4 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
                                >
                                    <IdCard
                                        size={16}
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                    Print ID card
                                </a>
                            )}
                            {can_manage && (
                                <>
                                    <Link
                                        href={route(
                                            'admin.members.edit',
                                            member.id,
                                        )}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary-700 bg-white px-4 py-2.5 text-sm font-semibold text-primary-700 hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
                                    >
                                        <Pencil
                                            size={16}
                                            strokeWidth={1.75}
                                            aria-hidden="true"
                                        />
                                        Edit
                                    </Link>
                                    <SecondaryButton
                                        className="gap-1.5"
                                        onClick={() =>
                                            actions.resetPassword(member)
                                        }
                                    >
                                        <KeyRound
                                            size={16}
                                            strokeWidth={1.75}
                                            aria-hidden="true"
                                        />
                                        Reset password
                                    </SecondaryButton>
                                    {member.status !== 'suspended' && (
                                        <DangerButton
                                            type="button"
                                            className="gap-1.5"
                                            onClick={() =>
                                                actions.suspend(member)
                                            }
                                        >
                                            <Ban
                                                size={16}
                                                strokeWidth={1.75}
                                                aria-hidden="true"
                                            />
                                            Suspend
                                        </DangerButton>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </section>

                {member.status === 'suspended' && member.suspension_reason && (
                    <p className="rounded-lg bg-primary-50 p-4 text-sm text-danger">
                        Suspended: {member.suspension_reason}
                    </p>
                )}

                <Section title="Personal details">
                    <Details
                        rows={[
                            ['Gender', titleCase(member.gender)],
                            ['Date of birth', member.date_of_birth],
                            ['Phone', member.phone],
                            ['Email', member.email],
                            ['Home address', member.address],
                            [
                                'Marital status',
                                titleCase(profile?.marital_status),
                            ],
                            ['Occupation', profile?.occupation],
                        ]}
                    />
                </Section>

                <Section title="Church details">
                    <Details
                        rows={[
                            ['Unit', member.unit],
                            ['Date joined', member.date_joined],
                            [
                                'Born again',
                                answered(
                                    profile?.born_again,
                                    profile?.born_again_on,
                                ),
                            ],
                            [
                                'Baptised',
                                answered(
                                    profile?.baptized,
                                    profile?.baptized_on,
                                ),
                            ],
                            [
                                "Believer's Foundation class",
                                answered(
                                    member.foundation_class_done,
                                    profile?.foundation_class_on,
                                ),
                            ],
                            [
                                'WOFBI',
                                member.wofbi_done
                                    ? WOFBI_LEVELS.filter((level) =>
                                          profile?.wofbi_levels?.includes(
                                              level.value,
                                          ),
                                      )
                                          .map((level) => level.short)
                                          .join(', ') || 'Yes'
                                    : 'No',
                            ],
                            [
                                'Technical experience',
                                answered(profile?.has_technical_experience),
                            ],
                            [
                                'Technical skills',
                                profile?.technical_skills?.join(', '),
                            ],
                        ]}
                    />
                    <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-neutral-200 pt-4 text-sm sm:grid-cols-2">
                        {(
                            [
                                [
                                    'Foundation certificate',
                                    member.foundation_class_done,
                                    member.certificate_urls.foundation,
                                ],
                                [
                                    'WOFBI certificate',
                                    member.wofbi_done,
                                    member.certificate_urls.wofbi,
                                ],
                            ] as const
                        ).map(([label, completed, url]) => (
                            <div key={label}>
                                <dt className="text-neutral-600">{label}</dt>
                                <dd className="font-medium">
                                    {url ? (
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-primary-700 underline"
                                        >
                                            View certificate
                                        </a>
                                    ) : completed ? (
                                        'Not uploaded'
                                    ) : (
                                        '—'
                                    )}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Section>

                <Section title="Emergency contact">
                    <Details
                        rows={[
                            ['Next of kin', profile?.next_of_kin_name],
                            ['Relationship', profile?.next_of_kin_relationship],
                            ['Phone', profile?.next_of_kin_phone],
                        ]}
                    />
                </Section>

                <Section title="Guarantor">
                    <Details
                        rows={[
                            ['Name', profile?.guarantor_name],
                            ['Phone', profile?.guarantor_phone],
                            ['Home address', profile?.guarantor_address],
                            [
                                'Declaration',
                                profile?.declared_at
                                    ? `Agreed on ${new Date(profile.declared_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
                                    : null,
                            ],
                        ]}
                    />
                </Section>

                <Section title="Attendance">
                    <p className="text-sm text-neutral-600">
                        {attendance.rate === null
                            ? 'No services held yet.'
                            : `${attendance.rate}% (${attendance.attended} of ${attendance.total} service days)`}
                    </p>
                    {attendance.recent.length > 0 && (
                        <ul className="mt-3 divide-y divide-neutral-200 text-sm">
                            {attendance.recent.map((row) => (
                                <li
                                    key={row.id}
                                    className="flex justify-between gap-4 py-2"
                                >
                                    <span>
                                        {row.service}
                                        {row.marked_by && (
                                            <span className="block text-xs text-neutral-600">
                                                Marked present by{' '}
                                                {row.marked_by}
                                            </span>
                                        )}
                                    </span>
                                    <span className="text-neutral-600">
                                        {row.date}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Section>

                <Section title="Payments">
                    {payments.length === 0 ? (
                        <p className="text-sm text-neutral-600">
                            No payments recorded.
                        </p>
                    ) : (
                        <ul className="divide-y divide-neutral-200 text-sm">
                            {payments.map((payment) => (
                                <li
                                    key={payment.id}
                                    className="flex justify-between gap-4 py-2"
                                >
                                    <span>
                                        {payment.purpose} · {payment.period}
                                    </span>
                                    <span className="tabular-nums">
                                        {naira(payment.amount)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Section>

                <Section title="Suspension log">
                    {logs.length === 0 ? (
                        <EmptyState
                            icon={History}
                            message="No suspensions recorded."
                        />
                    ) : (
                        <ul className="divide-y divide-neutral-200 text-sm">
                            {logs.map((log) => (
                                <li key={log.id} className="py-3">
                                    <p className="font-medium capitalize">
                                        {log.action}
                                    </p>
                                    {log.reason && <p>{log.reason}</p>}
                                    <p className="text-neutral-600">
                                        {log.created_at}
                                        {log.by ? ` by ${log.by}` : ''}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </Section>

                {can_manage && (
                    <Section title="Admin notes">
                        <form onSubmit={saveNotes}>
                            <InputLabel
                                htmlFor="admin_notes"
                                value="Only admins can see these notes"
                            />
                            <textarea
                                id="admin_notes"
                                rows={4}
                                value={notes.data.admin_notes}
                                onChange={(e) =>
                                    notes.setData('admin_notes', e.target.value)
                                }
                                className="mt-1 block w-full rounded-lg border-neutral-200 focus:border-primary-700 focus:ring-primary-700"
                            />
                            <PrimaryButton
                                disabled={notes.processing}
                                className="mt-3"
                            >
                                Save notes
                            </PrimaryButton>
                        </form>
                    </Section>
                )}
            </div>

            {actions.modals}
        </AdminLayout>
    );
}
