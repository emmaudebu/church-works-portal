import {
    Camera,
    Clapperboard,
    Laptop,
    Lightbulb,
    LucideIcon,
    Palette,
    Projector,
    Video,
    Volume2,
    Wrench,
} from 'lucide-react';

export const KNOWN_UNITS: Record<string, { icon: LucideIcon; text: string }> = {
    sound: {
        icon: Volume2,
        text: 'Keeps every word and every note clear, from the mixing desk to the last row.',
    },
    media: {
        icon: Video,
        text: 'Captures each service in pictures and video so the message travels further.',
    },
    lighting: {
        icon: Lightbulb,
        text: 'Sets the stage and keeps the auditorium bright and focused.',
    },
    projection: {
        icon: Projector,
        text: 'Puts scriptures, songs and notes on screen at the right moment.',
    },
    laptop: {
        icon: Laptop,
        text: 'Prepares and runs the computers that every service depends on.',
    },
    'graphic designing': {
        icon: Palette,
        text: 'Makes the visuals, announcements and slide graphics for worship.',
    },
    photographying: {
        icon: Camera,
        text: 'Captures fellowship moments and the milestones of the ministry.',
    },
    videographing: {
        icon: Clapperboard,
        text: 'Runs the auditorium cameras and the video switching.',
    },
};

/** Every unit as a card: icon, name and what it does, for dark backgrounds. */
export default function UnitGrid({ units }: { units: string[] }) {
    return (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {units.map((unit) => {
                const known = KNOWN_UNITS[unit.toLowerCase()];
                const Icon = known?.icon ?? Wrench;

                return (
                    <li
                        key={unit}
                        className="reveal group flex flex-col gap-3 rounded-[1.25rem] border border-obsidian-700 bg-obsidian-800 p-5 transition-colors duration-150 hover:border-gold-300/60"
                    >
                        <Icon
                            size={22}
                            strokeWidth={1.75}
                            aria-hidden="true"
                            className="text-gold-300 transition-transform duration-300 group-hover:-rotate-6"
                        />
                        <h3 className="font-body text-base font-semibold text-white">
                            {unit}
                        </h3>
                        <p className="text-xs leading-relaxed text-white/70">
                            {known?.text ??
                                'Part of the team that keeps every service running.'}
                        </p>
                    </li>
                );
            })}
        </ul>
    );
}
