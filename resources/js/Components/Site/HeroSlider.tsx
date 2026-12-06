import HeroBackdrop from '@/Components/Site/HeroBackdrop';
import RiseText from '@/Components/Site/RiseText';
import { prefersReducedMotion } from '@/lib/motion';
import { HeroSettings, HomeSlide } from '@/types';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { CSSProperties, ReactNode, useEffect, useState } from 'react';

const SLIDE_MS = 7000;

/** On wide screens: the shape of the photos, the screen below the header, or a set height. */
const HEIGHTS: Record<HeroSettings['height'], string> = {
    photo: 'lg:aspect-[3/2]',
    screen: 'lg:min-h-[calc(100svh-7.5rem)]',
    custom: 'lg:min-h-[var(--hero-height)]',
};

/** The sizes set in the admin are for wide screens; smaller screens scale them down. */
const TITLE_SIZE =
    'clamp(1.875rem, 6vw + var(--hero-title) * 0.12, var(--hero-title))';
const TEXT_SIZE =
    'clamp(0.9375rem, 1.2vw + var(--hero-text) * 0.55, var(--hero-text))';

const labelClass =
    'inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[0.6875rem] font-medium uppercase tracking-wider text-white shadow-[0_4px_16px_rgb(0_0_0/0.2)] backdrop-blur-md [text-shadow:none] md:px-3.5 md:py-1.5 md:text-xs';
const titleClass = 'text-balance font-bold leading-[1.08] text-white';
const textClass =
    'max-w-prose text-pretty leading-relaxed text-white/80';
const wordsClass =
    'flex flex-col items-start gap-3 [grid-area:1/1] md:gap-5';

const controlClass =
    'flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300';

/**
 * The homepage opening: pictures that wipe from one to the next behind the
 * slide's words, an optional card beside them, and a strip of numbered slide
 * chips with the controls along the bottom.
 */
export default function HeroSlider({
    slides,
    actions,
    aside,
    settings,
}: {
    slides: HomeSlide[];
    actions: ReactNode;
    aside?: ReactNode;
    settings: HeroSettings;
}) {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(prefersReducedMotion);

    useEffect(() => {
        if (paused) {
            return;
        }

        const timer = setInterval(
            () => setActive((index) => (index + 1) % slides.length),
            SLIDE_MS,
        );

        return () => clearInterval(timer);
    }, [paused, slides.length, active]);

    const go = (index: number) =>
        setActive((index + slides.length) % slides.length);

    const slide = slides[active];

    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Welcome"
            className={`relative isolate flex flex-col overflow-hidden border-obsidian-700 bg-obsidian-900 text-white ${HEIGHTS[settings.height]} ${
                settings.width === 'full' ? 'border-y' : 'rounded-3xl border'
            }`}
            style={
                {
                    '--hero-height': `${settings.custom_height}px`,
                    '--hero-title': `${settings.title_size}px`,
                    '--hero-text': `${settings.text_size}px`,
                } as CSSProperties
            }
        >
            <HeroBackdrop
                images={slides.map((item) => item.image)}
                active={active}
            />

            <div
                className="grid min-h-[28rem] flex-1 items-end gap-6 px-5 pb-10 pt-10 md:min-h-[calc(100svh-12rem)] md:gap-8 md:p-12 md:pb-20 lg:min-h-0 lg:grid-cols-2 lg:p-16 lg:pb-28"
            >
                <div
                    aria-live={paused ? 'polite' : 'off'}
                    className="flex flex-col items-start gap-3 [text-shadow:0_2px_16px_rgb(0_0_0/0.55)] md:gap-5"
                >
                    {/* Every slide's words take the same room, so the hero keeps one height as they change. */}
                    <div className="grid w-full items-end">
                        {slides.map(
                            (item, index) =>
                                index !== active && (
                                    <div
                                        key={item.id}
                                        aria-hidden="true"
                                        className={`invisible ${wordsClass}`}
                                    >
                                        <p className={labelClass}>
                                            <span className="h-2 w-2" />
                                            {item.label}
                                        </p>
                                        <p
                                            className={titleClass}
                                            style={{ fontSize: TITLE_SIZE }}
                                        >
                                            <RiseText text={item.title} />{' '}
                                            <RiseText text={item.accent} className="italic" />
                                        </p>
                                        <p
                                            className={textClass}
                                            style={{ fontSize: TEXT_SIZE }}
                                        >
                                            {item.text}
                                        </p>
                                    </div>
                                ),
                        )}
                        <div key={active} className={wordsClass}>
                            <p className={`animate-fade-up ${labelClass}`}>
                                <span className="h-2 w-2 rounded-full bg-gold-300" />
                                {slide.label}
                            </p>
                            <h1
                                className={titleClass}
                                style={{ fontSize: TITLE_SIZE }}
                            >
                                <RiseText text={slide.title} delay={150} />{' '}
                                <RiseText
                                    text={slide.accent}
                                    delay={150 + slide.title.split(' ').length * 70}
                                    className="italic text-gold-300"
                                />
                            </h1>
                            <p
                                className={`animate-fade-up ${textClass}`}
                                style={{
                                    animationDelay: '550ms',
                                    fontSize: TEXT_SIZE,
                                }}
                            >
                                {slide.text}
                            </p>
                        </div>
                    </div>
                    <div
                        className="flex animate-fade-up flex-wrap gap-3 pt-1 md:pt-2"
                        style={{ animationDelay: '700ms' }}
                    >
                        {actions}
                    </div>
                </div>

                {aside && (
                    <div className="hidden md:-mb-8 md:block lg:-mb-10 lg:w-[17rem] lg:justify-self-end">
                        {aside}
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 bg-obsidian-900/35 px-5 py-3 backdrop-blur-xl md:px-8 md:py-4">
                <ol className="-mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-0.5">
                    {slides.map((item, index) => {
                        const current = index === active;

                        return (
                            <li key={item.id} className="shrink-0">
                                <button
                                    type="button"
                                    aria-label={`Show slide ${index + 1}: ${item.label}`}
                                    aria-current={current}
                                    onClick={() => go(index)}
                                    className={`relative overflow-hidden whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-xs transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 ${
                                        current
                                            ? 'bg-primary-700 text-white'
                                            : 'border border-white/20 bg-white/10 text-white/85 backdrop-blur-md hover:border-gold-300 hover:text-white'
                                    }`}
                                >
                                    {String(index + 1).padStart(2, '0')}{' '}
                                    {item.label}
                                    {current && !paused && (
                                        <span
                                            key={active}
                                            aria-hidden="true"
                                            className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gold-300"
                                            style={{
                                                animation: `progress ${SLIDE_MS}ms linear both`,
                                            }}
                                        />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ol>

                <div className="flex shrink-0 items-center gap-3">
                    <p
                        aria-hidden="true"
                        className="font-mono text-xs tabular-nums text-white/85"
                    >
                        {String(active + 1).padStart(2, '0')} /{' '}
                        {String(slides.length).padStart(2, '0')}
                    </p>
                    <button
                        type="button"
                        aria-label={paused ? 'Play slides' : 'Pause slides'}
                        onClick={() => setPaused((value) => !value)}
                        className={`${controlClass} border border-white/20 bg-white/10 backdrop-blur-md hover:border-gold-300`}
                    >
                        {paused ? (
                            <Play size={14} strokeWidth={1.75} />
                        ) : (
                            <Pause size={14} strokeWidth={1.75} />
                        )}
                    </button>
                    <button
                        type="button"
                        aria-label="Previous slide"
                        onClick={() => go(active - 1)}
                        className={`${controlClass} border border-white/20 bg-white/10 backdrop-blur-md hover:border-gold-300`}
                    >
                        <ArrowLeft size={16} strokeWidth={1.75} />
                    </button>
                    <button
                        type="button"
                        aria-label="Next slide"
                        onClick={() => go(active + 1)}
                        className={`${controlClass} bg-gold-300 text-obsidian-900 hover:bg-gold-50`}
                    >
                        <ArrowRight size={16} strokeWidth={1.75} />
                    </button>
                </div>
            </div>
        </div>
    );
}
