import { prefersReducedMotion } from '@/lib/motion';
import { photoSrcSet } from '@/lib/photos';
import { GalleryImage } from '@/types';
import { useEffect, useRef } from 'react';

/** Pixels the row moves each second. */
const SPEED = 28;
const GAP = 16;
/** How much bigger the pictures at the very edges are than the middle one. */
const EDGE_GROWTH = 0.35;
/** Extra room between the grown cards, for the turn and the perspective. */
const EDGE_SPREAD = 1.3;
/** How far the pictures at the edges turn towards the middle. */
const EDGE_TURN_DEG = 26;
/** Enough cards to fill the widest screen with one to spare on each side. */
const WIDEST = 1600;

function cardWidth(rowWidth: number) {
    if (rowWidth < 640) {
        return 112;
    }

    return rowWidth < 1024 ? 150 : 168;
}

/**
 * Pictures gliding sideways along the inside of a curve: small in the middle,
 * growing and turning towards you at the edges. Stands still, still curved,
 * when motion is reduced.
 */
export default function CurvedPictureRow({
    pictures,
}: {
    pictures: GalleryImage[];
}) {
    const row = useRef<HTMLDivElement>(null);

    const repeats = Math.max(
        1,
        Math.ceil(
            (WIDEST + 2 * (168 + GAP)) / (pictures.length * (112 + GAP)),
        ),
    );
    const cards = Array.from({ length: repeats }, () => pictures).flat();

    useEffect(() => {
        const node = row.current;

        if (!node) {
            return;
        }

        const items = [...node.children] as HTMLElement[];
        let width = node.clientWidth;
        let card = cardWidth(width);
        let offset = 0;
        let last = performance.now();
        let frame = 0;
        let running = false;

        const size = () => {
            width = node.clientWidth;
            card = cardWidth(width);
            items.forEach((item) => {
                item.style.width = `${card}px`;
                item.style.height = `${Math.round(card * 1.3)}px`;
                item.style.marginTop = `${-Math.round(card * 0.65)}px`;
            });
        };

        const place = () => {
            const step = card + GAP;
            const loop = items.length * step;
            const half = width / 2;

            items.forEach((item, index) => {
                // Where the card sits on an even line, measured from the middle.
                const along =
                    ((((index * step - offset) % loop) + loop) % loop) -
                    loop / 2;
                const middle = along / half;
                // Cards grow towards the edges, so spread them out to match.
                const x =
                    half +
                    along * (1 + (EDGE_GROWTH * EDGE_SPREAD * middle ** 2) / 3) -
                    card / 2;
                const distance = Math.max(-1.6, Math.min(1.6, middle));

                item.style.transform = `translate3d(${x}px, 0, 0) rotateY(${
                    -distance * EDGE_TURN_DEG
                }deg) scale(${1 + EDGE_GROWTH * distance * distance})`;
            });
        };

        const tick = (now: number) => {
            offset += (SPEED * Math.min(now - last, 100)) / 1000;
            last = now;
            place();
            frame = requestAnimationFrame(tick);
        };

        const start = () => {
            if (running || prefersReducedMotion()) {
                return;
            }

            running = true;
            last = performance.now();
            frame = requestAnimationFrame(tick);
        };

        const stop = () => {
            running = false;
            cancelAnimationFrame(frame);
        };

        size();
        place();

        const resize = new ResizeObserver(() => {
            size();
            place();
        });
        const visible = new IntersectionObserver(([entry]) =>
            entry.isIntersecting ? start() : stop(),
        );

        resize.observe(node);
        visible.observe(node);

        return () => {
            stop();
            resize.disconnect();
            visible.disconnect();
        };
    }, [cards.length]);

    return (
        <div
            ref={row}
            aria-hidden="true"
            className="relative h-[14rem] overflow-x-clip [perspective:1100px] sm:h-[18rem] lg:h-[21rem]"
        >
            {cards.map((picture, index) => (
                <div
                    key={`${picture.id}-${index}`}
                    className="absolute left-0 top-1/2 overflow-hidden rounded-2xl bg-neutral-200 shadow-[0_14px_30px_rgb(24_23_21/0.18)] [backface-visibility:hidden] will-change-transform"
                >
                    <img
                        src={picture.url}
                        srcSet={photoSrcSet(picture.url)}
                        sizes="(min-width: 1024px) 260px, 180px"
                        alt=""
                        loading={index < 12 ? 'eager' : 'lazy'}
                        className="h-full w-full object-cover"
                    />
                </div>
            ))}
        </div>
    );
}
