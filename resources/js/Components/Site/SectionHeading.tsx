import { ReactNode } from 'react';

/** A small label, a serif title with an italic accent, and optional text and action. */
export default function SectionHeading({
    eyebrow,
    title,
    accent,
    text,
    action,
    dark = false,
}: {
    eyebrow?: string;
    title: string;
    accent?: string;
    text?: string;
    action?: ReactNode;
    dark?: boolean;
}) {
    return (
        <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-6">
            <div className="flex max-w-2xl flex-col gap-2">
                {eyebrow && (
                    <p
                        className={`text-xs font-semibold uppercase tracking-wider ${dark ? 'text-gold-300' : 'text-primary-700'}`}
                    >
                        {eyebrow}
                    </p>
                )}
                <h2
                    className={`text-[1.75rem] font-bold leading-tight md:text-4xl ${dark ? 'text-white' : 'text-neutral-900'}`}
                >
                    {title}{' '}
                    {accent && (
                        <em
                            className={
                                dark ? 'text-gold-300' : 'text-primary-700'
                            }
                        >
                            {accent}
                        </em>
                    )}
                </h2>
                {text && (
                    <p
                        className={`text-sm leading-relaxed ${dark ? 'text-white/75' : 'text-cocoa'}`}
                    >
                        {text}
                    </p>
                )}
            </div>
            {action}
        </div>
    );
}
