import { useEffect, useState } from 'react';

function remaining(target: number) {
    const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));

    return {
        Days: Math.floor(seconds / 86400),
        Hrs: Math.floor(seconds / 3600) % 24,
        Min: Math.floor(seconds / 60) % 60,
        Sec: seconds % 60,
    };
}

export default function Countdown({
    to,
    tone = 'dark',
}: {
    to: string;
    tone?: 'dark' | 'light';
}) {
    const target = new Date(to).getTime();
    const [time, setTime] = useState(() => remaining(target));

    useEffect(() => {
        const timer = setInterval(() => setTime(remaining(target)), 1000);

        return () => clearInterval(timer);
    }, [target]);

    if (target <= Date.now()) {
        return (
            <p
                className={`text-sm font-semibold ${tone === 'dark' ? 'text-gold-300' : 'text-success'}`}
            >
                Happening now
            </p>
        );
    }

    return (
        <div
            role="timer"
            aria-label={`Starts in ${time.Days} days, ${time.Hrs} hours and ${time.Min} minutes`}
            className={`grid grid-cols-4 divide-x overflow-hidden rounded-xl ${
                tone === 'dark'
                    ? 'divide-white/10 bg-black/35 ring-1 ring-white/10'
                    : 'divide-line bg-white ring-1 ring-line'
            }`}
        >
            {Object.entries(time).map(([label, value], index) => (
                <div
                    key={label}
                    aria-hidden="true"
                    className="px-1 py-2 text-center"
                >
                    <span
                        className={`block font-body text-xl font-bold leading-none tabular-nums ${
                            index === 0
                                ? tone === 'dark'
                                    ? 'text-gold-300'
                                    : 'text-primary-700'
                                : tone === 'dark'
                                  ? 'text-white'
                                  : 'text-neutral-900'
                        }`}
                    >
                        {String(value).padStart(2, '0')}
                    </span>
                    <span
                        className={`mt-1 block text-[0.625rem] font-semibold uppercase tracking-wider ${
                            tone === 'dark' ? 'text-white/65' : 'text-cocoa'
                        }`}
                    >
                        {label}
                    </span>
                </div>
            ))}
        </div>
    );
}
