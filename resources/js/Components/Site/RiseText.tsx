const WORD_GAP_MS = 70;

/**
 * Words that rise into place one after another. Give it a new `key` to play
 * again, for example when a slide changes.
 */
export default function RiseText({
    text,
    delay = 0,
    className = '',
}: {
    text: string;
    delay?: number;
    className?: string;
}) {
    return (
        <span className={className}>
            {text
                .split(/\s+/)
                .filter(Boolean)
                .map((word, index, words) => (
                    <span
                        key={index}
                        className="-mr-[0.08em] inline-block overflow-hidden pb-[0.12em] pr-[0.08em] align-bottom"
                    >
                        <span
                            className="rise inline-block"
                            style={{
                                animationDelay: `${delay + index * WORD_GAP_MS}ms`,
                            }}
                        >
                            {word}
                            {index < words.length - 1 && ' '}
                        </span>
                    </span>
                ))}
        </span>
    );
}
