import { PageProps } from '@/types';
import {
    CloseButton,
    Popover,
    PopoverButton,
    PopoverPanel,
} from '@headlessui/react';
import { Link, usePage } from '@inertiajs/react';
import { Bell, BellOff } from 'lucide-react';

/**
 * The bell in the top bar: a count of unread notifications and a panel of
 * the newest ones, each leading to what it is about.
 */
export default function NotificationBell() {
    const { notifications } = usePage<PageProps>().props;

    if (!notifications) {
        return null;
    }

    const { unread, recent } = notifications;

    return (
        <Popover>
            <PopoverButton
                aria-label={
                    unread > 0
                        ? `Notifications, ${unread} unread`
                        : 'Notifications'
                }
                className="relative rounded-lg p-2 text-neutral-600 transition hover:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 data-[open]:text-primary-700"
            >
                <Bell size={20} strokeWidth={1.75} aria-hidden="true" />
                {unread > 0 && (
                    <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-700 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </PopoverButton>

            <PopoverPanel
                anchor={{ to: 'bottom end', gap: 8, padding: 16 }}
                className="card z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden ring-1 ring-neutral-200 focus:outline-none"
            >
                <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                    <p className="text-sm font-semibold text-neutral-900">
                        Notifications
                    </p>
                    {unread > 0 && (
                        <Link
                            href={route('notifications.read-all')}
                            method="post"
                            as="button"
                            preserveScroll
                            className="text-xs font-medium text-primary-700 hover:underline focus:outline-none focus-visible:underline"
                        >
                            Mark all as read
                        </Link>
                    )}
                </div>

                {recent.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                        <BellOff
                            size={24}
                            strokeWidth={1.5}
                            className="text-neutral-400"
                            aria-hidden="true"
                        />
                        <p className="text-sm text-neutral-600">
                            No notifications yet. New posts and payment updates
                            will show here.
                        </p>
                    </div>
                ) : (
                    <ul className="max-h-[min(24rem,70svh)] divide-y divide-neutral-100 overflow-y-auto">
                        {recent.map((notification) => (
                            <li key={notification.id}>
                                <CloseButton
                                    as={Link}
                                    href={route(
                                        'notifications.open',
                                        notification.id,
                                    )}
                                    className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-neutral-50 focus:outline-none focus-visible:bg-primary-50 ${
                                        notification.read
                                            ? ''
                                            : 'bg-primary-50/50'
                                    }`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                            notification.read
                                                ? 'bg-transparent'
                                                : 'bg-primary-700'
                                        }`}
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-baseline justify-between gap-2">
                                            <span
                                                className={`truncate text-sm text-neutral-900 ${
                                                    notification.read
                                                        ? ''
                                                        : 'font-semibold'
                                                }`}
                                            >
                                                {notification.title}
                                            </span>
                                            <span className="shrink-0 text-xs text-neutral-500">
                                                {notification.time}
                                            </span>
                                        </span>
                                        {notification.body && (
                                            <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-neutral-600">
                                                {notification.body}
                                            </span>
                                        )}
                                        {!notification.read && (
                                            <span className="sr-only">
                                                (unread)
                                            </span>
                                        )}
                                    </span>
                                </CloseButton>
                            </li>
                        ))}
                    </ul>
                )}
            </PopoverPanel>
        </Popover>
    );
}
