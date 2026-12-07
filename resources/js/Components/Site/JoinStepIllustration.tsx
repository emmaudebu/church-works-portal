import { prefersReducedMotion } from '@/lib/motion';
import { useEffect, useId, useRef, useState } from 'react';

const STEP_MS = 700;

const POP =
    '[transform-box:fill-box] origin-center transition duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]';
const GROW =
    '[transform-box:fill-box] origin-left transition-transform duration-700 ease-out';

/** Springs in from nothing once `shown` is true. */
function pop(shown: boolean) {
    return `${POP} ${shown ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`;
}

/** Fills from the left once `shown` is true, like text being typed. */
function grow(shown: boolean) {
    return `${GROW} ${shown ? 'scale-x-100' : 'scale-x-0'}`;
}

/**
 * Counts through the moments of an illustration over and over while it is on
 * screen. Starts on the last, complete moment, and stays there when motion
 * is reduced.
 */
function useMoment(count: number) {
    const picture = useRef<SVGSVGElement>(null);
    const [moment, setMoment] = useState(count - 1);

    useEffect(() => {
        const node = picture.current;

        if (
            !node ||
            prefersReducedMotion() ||
            !('IntersectionObserver' in window)
        ) {
            return;
        }

        let timer = 0;

        const observer = new IntersectionObserver(
            ([entry]) => {
                clearInterval(timer);

                if (entry.isIntersecting) {
                    setMoment(0);
                    timer = window.setInterval(
                        () => setMoment((current) => (current + 1) % count),
                        STEP_MS,
                    );
                }
            },
            { threshold: 0.3 },
        );

        observer.observe(node);

        return () => {
            observer.disconnect();
            clearInterval(timer);
        };
    }, [count]);

    return [picture, moment] as const;
}

/** The faint dotted paper every illustration is drawn on. */
function Paper({ id }: { id: string }) {
    return (
        <>
            <defs>
                <pattern
                    id={id}
                    width="16"
                    height="16"
                    patternUnits="userSpaceOnUse"
                >
                    <circle cx="2" cy="2" r="1.2" className="fill-primary-700/10" />
                </pattern>
            </defs>
            <rect width="360" height="240" fill={`url(#${id})`} />
            <circle cx="320" cy="30" r="70" className="fill-gold-300/25" />
            <circle cx="30" cy="230" r="80" className="fill-primary-700/[0.06]" />
        </>
    );
}

/** Head and shoulders, centred on 0,0. */
function Person({ className }: { className: string }) {
    return (
        <g className={className}>
            <circle cy="-6" r="7" />
            <path d="M-14 14a14 12 0 0 1 28 0z" />
        </g>
    );
}

/** A form being filled in with a photo, sent, then stamped by an officer. */
function RegisterIllustration() {
    const [picture, moment] = useMoment(10);
    const ids = useId().replace(/:/g, '');

    const fields = [
        { y: 84, width: 78 },
        { y: 114, width: 98 },
        { y: 144, width: 60 },
    ];

    return (
        <svg ref={picture} viewBox="0 0 360 240" className="h-full w-full">
            <Paper id={`${ids}-paper`} />

            <g transform="translate(96 22)">
                <rect
                    width="168"
                    height="196"
                    rx="18"
                    className="fill-white drop-shadow-[0_10px_18px_rgb(122_18_16/0.12)]"
                />

                <circle
                    cx="84"
                    cy="42"
                    r="24"
                    className="fill-neutral-50 stroke-line"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                />
                <g transform="translate(84 42)">
                    <g className={pop(moment >= 1)}>
                        <circle r="24" className="fill-gold-300" />
                        <g transform="translate(0 6)">
                            <Person className="fill-primary-700" />
                        </g>
                    </g>
                </g>

                {fields.map((field, index) => (
                    <g key={field.y} transform={`translate(20 ${field.y})`}>
                        <rect width="36" height="5" rx="2.5" className="fill-neutral-200" />
                        <rect
                            y="9"
                            width="128"
                            height="18"
                            rx="6"
                            className="fill-neutral-50 stroke-line"
                        />
                        <rect
                            x="8"
                            y="16"
                            width={field.width}
                            height="4"
                            rx="2"
                            className={`fill-obsidian-900/70 ${grow(moment >= index + 2)}`}
                        />
                    </g>
                ))}

                <rect
                    x="20"
                    y="172"
                    width="128"
                    height="16"
                    rx="8"
                    className={`transition-colors duration-300 ${
                        moment === 5 ? 'fill-primary-900' : 'fill-primary-700'
                    }`}
                />
                <text
                    x="84"
                    y="183"
                    textAnchor="middle"
                    className="fill-white font-sans text-[8px] font-semibold tracking-wider"
                >
                    REGISTER
                </text>
            </g>

            <g transform="translate(302 70)">
                <g className={pop(moment >= 5)}>
                    <circle r="24" className="fill-obsidian-900" />
                    <g transform="translate(0 4)">
                        <Person className="fill-gold-300" />
                    </g>
                    <rect x="-24" y="28" width="48" height="16" rx="8" className="fill-white stroke-line" />
                    <text
                        y="39"
                        textAnchor="middle"
                        className="fill-cocoa font-sans text-[7.5px] font-semibold"
                    >
                        Officer
                    </text>
                </g>
            </g>

            <g transform="translate(262 170) rotate(-12)">
                <g
                    className={`[transform-box:fill-box] origin-center transition duration-300 ease-out ${
                        moment >= 6 ? 'scale-100 opacity-100' : 'scale-150 opacity-0'
                    }`}
                >
                    <rect
                        x="-56"
                        y="-17"
                        width="112"
                        height="34"
                        rx="8"
                        className="fill-white/90 stroke-success"
                        strokeWidth="3"
                    />
                    <path
                        d="M-44 0l5 5 10-11"
                        className="fill-none stroke-success"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <text
                        x="12"
                        y="5"
                        textAnchor="middle"
                        className="fill-success font-sans text-[11.5px] font-extrabold tracking-wider"
                    >
                        APPROVED
                    </text>
                </g>
            </g>
        </svg>
    );
}

/** Which squares of the drawn QR code are dark, away from its three corners. */
const QR_CELLS = Array.from({ length: 100 }, (_, cell) => [cell % 10, Math.floor(cell / 10)])
    .filter(([x, y]) => !((x < 4 && y < 4) || (x > 5 && y < 4) || (x < 4 && y > 5)))
    .filter(([x, y]) => (x * 31 + y * 17 + x * y * 7) % 5 < 2);

/** A phone's code scanned at the door, then marked on the attendance card. */
function CheckInIllustration() {
    const [picture, moment] = useMoment(9);
    const ids = useId().replace(/:/g, '');
    const scanning = moment >= 1 && moment <= 3;

    return (
        <svg ref={picture} viewBox="0 0 360 240" className="h-full w-full">
            <Paper id={`${ids}-paper`} />

            <g transform="translate(66 22)">
                <rect
                    width="108"
                    height="196"
                    rx="20"
                    className="fill-obsidian-900 drop-shadow-[0_12px_20px_rgb(24_23_21/0.25)]"
                />
                <rect x="7" y="10" width="94" height="176" rx="14" className="fill-white" />
                <rect x="40" y="16" width="28" height="5" rx="2.5" className="fill-obsidian-900" />
                <rect x="18" y="32" width="44" height="5" rx="2.5" className="fill-primary-700" />

                <g transform="translate(19 48)">
                    {[
                        [0, 0],
                        [42, 0],
                        [0, 42],
                    ].map(([x, y]) => (
                        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                            <rect
                                x="2"
                                y="2"
                                width="24"
                                height="24"
                                rx="4"
                                className="fill-none stroke-obsidian-900"
                                strokeWidth="4"
                            />
                            <rect x="9" y="9" width="10" height="10" rx="2" className="fill-obsidian-900" />
                        </g>
                    ))}
                    {QR_CELLS.map(([x, y]) => (
                        <rect
                            key={`${x}-${y}`}
                            x={x * 7}
                            y={y * 7}
                            width="6"
                            height="6"
                            rx="1"
                            className="fill-obsidian-900"
                        />
                    ))}

                    <g className={`transition-opacity duration-300 ${scanning ? 'opacity-100' : 'opacity-0'}`}>
                        <path
                            d="M-8 6v-14h14M64 -8h14v14M78 64v14h-14M6 78h-14v-14"
                            className="fill-none stroke-gold-500"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <rect
                            x="-6"
                            y="0"
                            width="82"
                            height="3"
                            rx="1.5"
                            className="illo-scan fill-primary-700 drop-shadow-[0_0_6px_rgb(var(--primary-700))]"
                        />
                    </g>
                </g>

                <rect x="18" y="138" width="72" height="6" rx="3" className="fill-neutral-200" />
                <rect x="30" y="150" width="48" height="5" rx="2.5" className="fill-neutral-200" />
            </g>

            <g transform="translate(168 52)">
                <g className={pop(moment >= 4)}>
                    <circle r="17" className="fill-success" />
                    <path
                        d="M-7 0l5 5 9-10"
                        className="fill-none stroke-white"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </g>
            </g>

            <g transform="translate(204 70)">
                <rect
                    width="128"
                    height="120"
                    rx="16"
                    className="fill-white drop-shadow-[0_10px_18px_rgb(122_18_16/0.12)]"
                />
                <text x="14" y="24" className="fill-obsidian-900 font-sans text-[10px] font-bold">
                    Attendance
                </text>
                {Array.from({ length: 12 }, (_, day) => {
                    const today = day === 7;
                    const attended = day < 7;

                    return (
                        <g
                            key={day}
                            transform={`translate(${26 + (day % 4) * 26} ${48 + Math.floor(day / 4) * 24})`}
                        >
                            <circle
                                r="8"
                                className={
                                    attended
                                        ? 'fill-primary-700'
                                        : today
                                          ? 'fill-none stroke-primary-700'
                                          : 'fill-neutral-200'
                                }
                                strokeWidth="2"
                                strokeDasharray={today ? '3 3' : undefined}
                            />
                            {today && (
                                <circle r="9" className={`fill-gold-500 ${pop(moment >= 5)}`} />
                            )}
                        </g>
                    );
                })}
            </g>

            <g transform="translate(290 62)">
                <g className={pop(moment >= 4)}>
                    <rect x="-38" y="-12" width="76" height="24" rx="12" className="fill-success" />
                    <path
                        d="M-26 0l4 4 7-8"
                        className="fill-none stroke-white"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <text x="6" y="4" textAnchor="middle" className="fill-white font-sans text-[10px] font-bold">
                        Present
                    </text>
                </g>
            </g>
        </svg>
    );
}

/** News, an event and an announcement arriving, then a vote cast. */
function StayIllustration() {
    const [picture, moment] = useMoment(10);
    const ids = useId().replace(/:/g, '');

    return (
        <svg ref={picture} viewBox="0 0 360 240" className="h-full w-full">
            <Paper id={`${ids}-paper`} />
            <defs>
                <clipPath id={`${ids}-slot`}>
                    <rect width="360" height="126" />
                </clipPath>
            </defs>

            <g transform="translate(20 22)">
                <g className="illo-float">
                    <g className={pop(moment >= 1)}>
                        <rect
                            width="96"
                            height="74"
                            rx="12"
                            className="fill-white drop-shadow-[0_8px_14px_rgb(122_18_16/0.12)]"
                        />
                        <rect x="8" y="8" width="80" height="30" rx="6" className="fill-primary-700/15" />
                        <circle cx="24" cy="20" r="5" className="fill-gold-500" />
                        <path d="M8 38l22-14 16 10 14-8 28 12z" className="fill-primary-700/40" />
                        <rect x="8" y="46" width="64" height="5" rx="2.5" className="fill-obsidian-900/70" />
                        <rect x="8" y="57" width="46" height="4" rx="2" className="fill-neutral-200" />
                        <rect x="62" y="-8" width="34" height="16" rx="8" className="fill-primary-700" />
                        <text x="79" y="3" textAnchor="middle" className="fill-white font-sans text-[8px] font-bold">
                            News
                        </text>
                    </g>
                </g>
            </g>

            <g transform="translate(262 22)">
                <g className="illo-float [animation-delay:-1.4s]">
                    <g className={pop(moment >= 2)}>
                        <rect
                            width="78"
                            height="78"
                            rx="12"
                            className="fill-white drop-shadow-[0_8px_14px_rgb(122_18_16/0.12)]"
                        />
                        <path d="M0 12a12 12 0 0 1 12-12h54a12 12 0 0 1 12 12v10h-78z" className="fill-primary-700" />
                        <text x="39" y="16" textAnchor="middle" className="fill-white font-sans text-[9px] font-bold tracking-widest">
                            SUN
                        </text>
                        <text x="39" y="56" textAnchor="middle" className="fill-obsidian-900 font-serif text-[28px] font-bold">
                            14
                        </text>
                        <rect x="22" y="64" width="34" height="4" rx="2" className="fill-gold-500" />
                    </g>
                </g>
            </g>

            <g transform="translate(22 120)">
                <g className="illo-float [animation-delay:-0.7s]">
                    <g className={pop(moment >= 3)}>
                        <path
                            d="M12 0h70a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12h-58l-12 10v-10a12 12 0 0 1-12-12v-24a12 12 0 0 1 12-12z"
                            className="fill-white drop-shadow-[0_8px_14px_rgb(122_18_16/0.12)]"
                        />
                        <circle cx="22" cy="24" r="13" className="fill-gold-300" />
                        <path d="M15 21h4l9-6v18l-9-6h-4z" className="fill-primary-700" />
                        <rect x="42" y="16" width="40" height="5" rx="2.5" className="fill-obsidian-900/70" />
                        <rect x="42" y="27" width="28" height="4" rx="2" className="fill-neutral-200" />
                    </g>
                </g>
            </g>

            <g clipPath={`url(#${ids}-slot)`}>
                <g transform="translate(155 30)">
                    <g
                        className={`${moment === 0 ? '' : 'transition duration-500 ease-in'} ${
                            moment < 4
                                ? '-translate-y-3 opacity-0'
                                : moment === 4
                                  ? 'translate-y-0 opacity-100'
                                  : 'translate-y-[100px] opacity-100'
                        }`}
                    >
                        <rect width="50" height="62" rx="5" className="fill-white stroke-line" strokeWidth="1.5" />
                        <rect x="9" y="10" width="11" height="11" rx="2" className="fill-none stroke-primary-700" strokeWidth="2" />
                        <path
                            d="M11 15l3 3 6-7"
                            className="fill-none stroke-primary-700"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <rect x="25" y="13" width="17" height="4" rx="2" className="fill-obsidian-900/70" />
                        <rect x="9" y="30" width="11" height="11" rx="2" className="fill-none stroke-neutral-200" strokeWidth="2" />
                        <rect x="25" y="33" width="17" height="4" rx="2" className="fill-neutral-200" />
                    </g>
                </g>
            </g>

            <g transform="translate(130 122)">
                <rect x="-6" y="0" width="112" height="16" rx="6" className="fill-primary-900" />
                <rect x="24" y="5" width="52" height="5" rx="2.5" className="fill-obsidian-900" />
                <rect y="14" width="100" height="84" rx="10" className="fill-primary-700" />
                <text x="50" y="66" textAnchor="middle" className="fill-gold-300 font-serif text-[20px] font-bold tracking-wider">
                    VOTE
                </text>
                <rect x="34" y="74" width="32" height="3" rx="1.5" className="fill-gold-300/60" />
            </g>

            {[
                { x: 118, y: 112, size: 7 },
                { x: 246, y: 118, size: 5 },
                { x: 238, y: 98, size: 4 },
            ].map((sparkle, index) => (
                <g key={index} transform={`translate(${sparkle.x} ${sparkle.y})`}>
                    <path
                        d={`M0 ${-sparkle.size}L${sparkle.size * 0.3} ${-sparkle.size * 0.3}L${sparkle.size} 0L${sparkle.size * 0.3} ${sparkle.size * 0.3}L0 ${sparkle.size}L${-sparkle.size * 0.3} ${sparkle.size * 0.3}L${-sparkle.size} 0L${-sparkle.size * 0.3} ${-sparkle.size * 0.3}z`}
                        className={`fill-gold-500 ${pop(moment >= 6)}`}
                    />
                </g>
            ))}

            <g transform="translate(298 150)">
                <g className={pop(moment >= 6)}>
                    <circle r="20" className="fill-white drop-shadow-[0_8px_14px_rgb(122_18_16/0.12)]" />
                    <path
                        d="M-8 0l5 5 11-11"
                        className="fill-none stroke-success"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </g>
            </g>
        </svg>
    );
}

const ILLUSTRATIONS = [RegisterIllustration, CheckInIllustration, StayIllustration];

/**
 * A small moving drawing that acts out one of the three "join the team"
 * steps: registering, checking in with the QR code, and staying involved.
 */
export default function JoinStepIllustration({ step }: { step: number }) {
    const Illustration = ILLUSTRATIONS[step] ?? ILLUSTRATIONS[0];

    return <Illustration />;
}
