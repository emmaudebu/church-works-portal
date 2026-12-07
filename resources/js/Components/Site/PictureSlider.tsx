import { prefersReducedMotion } from '@/lib/motion';
import { photoSrcSet } from '@/lib/photos';
import { PropsWithChildren, useEffect, useState } from 'react';

const PICTURE_MS = 5000;
const FADE_MS = 1000;

/**
 * Pictures that fade from one to the next, with dots to jump between them.
 * Fills a `relative` box. Children, such as a shade, sit over the pictures and
 * under the dots. Only the picture on show, the one fading out and the next
 * one are loaded.
 */
export default function PictureSlider({
    pictures,
    label,
    sizes,
    className = '',
    children,
}: PropsWithChildren<{
    pictures: string[];
    label: string;
    sizes: string;
    className?: string;
}>) {
    const [shown, setShown] = useState({ current: 0, previous: 0 });

    const show = (index: number) =>
        setShown((state) =>
            state.current === index
                ? state
                : { current: index, previous: state.current },
        );

    useEffect(() => {
        if (pictures.length < 2 || prefersReducedMotion()) {
            return;
        }

        const timer = setInterval(
            () =>
                setShown((state) => ({
                    current: (state.current + 1) % pictures.length,
                    previous: state.current,
                })),
            PICTURE_MS,
        );

        return () => clearInterval(timer);
    }, [pictures.length, shown.current]);

    // Once the fade is over, the picture underneath goes back to waiting its
    // turn, so with only two pictures the next change still fades.
    useEffect(() => {
        if (shown.previous === shown.current) {
            return;
        }

        const timer = setTimeout(
            () =>
                setShown((state) => ({ ...state, previous: state.current })),
            FADE_MS,
        );

        return () => clearTimeout(timer);
    }, [shown]);

    return (
        <div
            role="group"
            aria-roledescription="carousel"
            aria-label={label}
            className="absolute inset-0 isolate"
        >
            {pictures.map((picture, index) => {
                const current = index === shown.current;
                const previous = index === shown.previous && !current;
                const next = index === (shown.current + 1) % pictures.length;

                if (!current && !previous && !next) {
                    return null;
                }

                return (
                    <img
                        key={picture}
                        src={picture}
                        srcSet={photoSrcSet(picture)}
                        sizes={sizes}
                        alt=""
                        loading="lazy"
                        style={{ transitionDuration: `${FADE_MS}ms` }}
                        className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-in-out ${className} ${
                            current ? 'z-[1] opacity-100' : previous ? 'opacity-100' : 'opacity-0'
                        }`}
                    />
                );
            })}

            <div className="absolute inset-0 z-10">{children}</div>

            {pictures.length > 1 && (
                <div className="absolute bottom-6 right-5 z-20 flex gap-1.5">
                    {pictures.map((picture, index) => (
                        <button
                            key={picture}
                            type="button"
                            aria-label={`Show picture ${index + 1}`}
                            aria-current={index === shown.current}
                            onClick={() => show(index)}
                            className="flex h-6 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <span
                                className={`block h-1.5 rounded-full transition-all duration-300 ${
                                    index === shown.current
                                        ? 'w-6 bg-white'
                                        : 'w-1.5 bg-white/60 hover:bg-white'
                                }`}
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
