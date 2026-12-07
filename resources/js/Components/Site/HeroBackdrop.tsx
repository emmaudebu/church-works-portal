import { prefersReducedMotion } from '@/lib/motion';
import { photoSrcSet } from '@/lib/photos';
import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

const PARALLAX_PX = 12;
const FADE_MS = 1200;

/** Loads and decodes a picture at the size the hero asks for. */
function decodePicture(url: string) {
    const picture = new Image();

    picture.sizes = '100vw';
    picture.srcset = photoSrcSet(url) ?? '';
    picture.src = url;

    return picture.decode().catch(() => undefined);
}

/** "#1A1A1A" and 0.5 as "rgb(26 26 26 / 0.5)". */
function tint(hex: string, alpha: number) {
    const [red, green, blue] = [1, 3, 5].map((start) =>
        parseInt(hex.slice(start, start + 2), 16),
    );

    return `rgb(${red} ${green} ${blue} / ${alpha})`;
}

/**
 * The hero shade: an even tint over the whole picture, a little stronger on
 * the left behind the words. The strength runs from 0 (the photo as it is)
 * to 100 (covered completely).
 */
export function heroOverlay(color: string, strength: number) {
    const alpha = strength / 100;

    return `linear-gradient(to right, ${tint(color, alpha * 0.5)}, transparent 60%), linear-gradient(${tint(color, alpha)}, ${tint(color, alpha)})`;
}

/**
 * The picture behind a hero: pictures that fade into each other (or a single
 * one that drifts slowly), leaning away from the pointer, under the shade
 * chosen in the settings and a wandering red glow. Place it first inside a
 * `relative isolate overflow-hidden` element.
 */
export default function HeroBackdrop({
    images,
    active = 0,
}: {
    images: string[];
    active?: number;
}) {
    const shade = usePage<PageProps>().props.heroOverlay;
    const layer = useRef<HTMLDivElement>(null);
    const [shown, setShown] = useState({ current: active, previous: active });

    const wanted = images[active];
    const upcoming = images[(shown.current + 1) % images.length];

    // Fade to the next picture only once it is ready, so it never arrives half drawn.
    useEffect(() => {
        let cancelled = false;

        decodePicture(wanted).then(() => {
            if (!cancelled) {
                setShown((state) =>
                    state.current === active
                        ? state
                        : { current: active, previous: state.current },
                );
            }
        });

        return () => {
            cancelled = true;
        };
    }, [active, wanted]);

    // Get the picture after this one ready now, so the change comes with the words.
    useEffect(() => {
        if (images.length > 1) {
            decodePicture(upcoming);
        }
    }, [upcoming, images.length]);

    // Once the fade is over, the picture underneath can go back to waiting its turn.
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

    useEffect(() => {
        const node = layer.current;
        const area = node?.parentElement;

        if (!node || !area || prefersReducedMotion()) {
            return;
        }

        let frame = 0;

        const move = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') {
                return;
            }

            const box = area.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width - 0.5;
            const y = (event.clientY - box.top) / box.height - 0.5;

            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() =>
                node.style.setProperty(
                    'transform',
                    `translate3d(${-x * PARALLAX_PX}px, ${-y * PARALLAX_PX}px, 0)`,
                ),
            );
        };

        const leave = () => node.style.setProperty('transform', 'none');

        area.addEventListener('pointermove', move);
        area.addEventListener('pointerleave', leave);

        return () => {
            cancelAnimationFrame(frame);
            area.removeEventListener('pointermove', move);
            area.removeEventListener('pointerleave', leave);
        };
    }, []);

    return (
        <>
            <div
                ref={layer}
                aria-hidden="true"
                className="absolute -inset-2 -z-10 transition-transform duration-700 ease-out"
            >
                {images.map((image, index) => {
                    const current = index === shown.current;
                    const previous = index === shown.previous && !current;
                    const next = index === (shown.current + 1) % images.length;

                    // Fetch a picture only when it is on screen or comes next.
                    if (!current && !previous && !next) {
                        return null;
                    }

                    return (
                        <img
                            key={`${image}-${index}`}
                            src={image}
                            srcSet={photoSrcSet(image)}
                            sizes="100vw"
                            alt=""
                            style={{ transitionDuration: `${FADE_MS}ms` }}
                            className={`absolute inset-0 h-full w-full origin-top object-cover object-[50%_22%] transition-opacity ease-in-out will-change-[opacity] ${
                                images.length === 1 ? 'hero-drift' : ''
                            } ${
                                current
                                    ? 'z-10 opacity-100'
                                    : previous
                                      ? 'opacity-100'
                                      : 'opacity-0'
                            }`}
                        />
                    );
                })}
            </div>

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
            >
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: heroOverlay(
                            shade.color,
                            shade.opacity,
                        ),
                    }}
                />
                <div className="aurora-a absolute -left-[10%] top-[10%] h-[60%] w-[45%] rounded-full bg-primary-700/10 blur-[120px]" />
            </div>
        </>
    );
}
