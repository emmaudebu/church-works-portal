import Avatar from '@/Components/Avatar';
import VisitorsChart, { VisitorDay } from '@/Components/VisitorsChart';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import {
    CalendarDays,
    CalendarRange,
    LucideIcon,
    Radio,
    Sun,
} from 'lucide-react';
import { PropsWithChildren } from 'react';

function StatTile({
    label,
    value,
    note,
    icon: Icon,
}: {
    label: string;
    value: number;
    note: string;
    icon: LucideIcon;
}) {
    return (
        <div className="card flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-50 text-primary-700 sm:h-11 sm:w-11">
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="min-w-0">
                <span className="block text-2xl font-semibold tabular-nums sm:text-3xl">
                    {value.toLocaleString()}
                </span>
                <span className="text-sm font-medium">{label}</span>
                <span className="block text-xs text-neutral-600">{note}</span>
            </span>
        </div>
    );
}

function Panel({ title, children }: PropsWithChildren<{ title: string }>) {
    return (
        <section className="card p-4 sm:p-6">
            <h2 className="text-xl">{title}</h2>
            <div className="mt-4">{children}</div>
        </section>
    );
}

export default function Visitors({
    summary,
    daily,
    online,
    topPages,
    onlineMinutes,
}: {
    summary: {
        online: number;
        today: number;
        views_today: number;
        week: number;
        month: number;
        members: number;
        guests: number;
    };
    daily: VisitorDay[];
    online: {
        id: number;
        full_name: string;
        photo_url: string | null;
        last_seen: string;
    }[];
    topPages: { path: string; views: number }[];
    onlineMinutes: number;
}) {
    return (
        <AdminLayout>
            <Head title="Visitors" />

            <div>
                <h1 className="text-3xl">Visitors</h1>
                <div className="gold-rule" />
                <p className="mt-2 max-w-2xl text-sm text-neutral-600">
                    How many people are using the website and the portal. A
                    visitor is one person on one device, and a logged-in
                    member counts once on all their devices. Robots and
                    search engines are left out.
                </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <StatTile
                    label="Online now"
                    value={summary.online}
                    note={`In the last ${onlineMinutes} minutes`}
                    icon={Radio}
                />
                <StatTile
                    label="Today"
                    value={summary.today}
                    note={`${summary.views_today.toLocaleString()} pages opened`}
                    icon={Sun}
                />
                <StatTile
                    label="Last 7 days"
                    value={summary.week}
                    note="Different visitors"
                    icon={CalendarDays}
                />
                <StatTile
                    label="Last 30 days"
                    value={summary.month}
                    note={`${summary.members.toLocaleString()} members, ${summary.guests.toLocaleString()} guests`}
                    icon={CalendarRange}
                />
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2">
                    <Panel title="Visitors per day, last 30 days">
                        <VisitorsChart data={daily} />
                    </Panel>
                </div>

                <div className="space-y-6">
                    <Panel title="Members online now">
                        {online.length === 0 ? (
                            <p className="text-sm text-neutral-600">
                                No members have opened a page in the last{' '}
                                {onlineMinutes} minutes.
                            </p>
                        ) : (
                            <ul className="space-y-3 text-sm">
                                {online.map((member) => (
                                    <li
                                        key={member.id}
                                        className="flex items-center gap-3"
                                    >
                                        <Avatar
                                            name={member.full_name}
                                            src={member.photo_url}
                                        />
                                        <span className="min-w-0">
                                            <Link
                                                href={route(
                                                    'admin.members.show',
                                                    member.id,
                                                )}
                                                className="block truncate font-medium hover:text-primary-700"
                                            >
                                                {member.full_name}
                                            </Link>
                                            <span className="text-neutral-600">
                                                {member.last_seen}
                                            </span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>

                    <Panel title="Most opened pages, last 30 days">
                        {topPages.length === 0 ? (
                            <p className="text-sm text-neutral-600">
                                Pages appear here once people start visiting.
                            </p>
                        ) : (
                            <ol className="space-y-2 text-sm">
                                {topPages.map((page) => (
                                    <li
                                        key={page.path}
                                        className="flex justify-between gap-3"
                                    >
                                        <span className="truncate font-mono text-xs leading-5">
                                            {page.path}
                                        </span>
                                        <span className="shrink-0 tabular-nums text-neutral-600">
                                            {page.views.toLocaleString()}
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </Panel>
                </div>
            </div>
        </AdminLayout>
    );
}
