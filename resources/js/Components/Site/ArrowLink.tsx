import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

const buttonClass =
    'group inline-flex items-center gap-3 rounded-full px-6 py-3 text-sm font-semibold transition-colors duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

/** A rounded button that ends in an arrow. */
export default function ArrowLink({
    href,
    label,
    tone = 'red',
}: {
    href: string;
    label: string;
    tone?: 'red' | 'white' | 'dark';
}) {
    const external = href.startsWith('http');
    const Anchor = external ? 'a' : Link;
    const colors = {
        red: 'bg-primary-700 text-white hover:bg-primary-900 focus-visible:ring-primary-700',
        white: 'bg-white text-neutral-900 hover:bg-gold-50 focus-visible:ring-white',
        dark: 'bg-obsidian-900 text-white hover:bg-primary-700 focus-visible:ring-obsidian-900',
    }[tone];

    return (
        <Anchor
            href={href}
            {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
            className={`${buttonClass} ${colors}`}
        >
            {label}
            <ArrowRight
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
            />
        </Anchor>
    );
}
