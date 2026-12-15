import { router } from '@inertiajs/react';

const HOVER_DELAY_MS = 400;

/**
 * Start loading a page as soon as someone shows they mean to open it: the
 * pointer resting on the link, or a finger touching it. On a slow line this
 * takes a good part of the wait off the click.
 */
export function prefetchOnIntent(href: string) {
    let timer: number | undefined;

    const load = () =>
        router.prefetch(href, { method: 'get' }, { cacheFor: '30s' });

    return {
        onMouseEnter: () => {
            timer = window.setTimeout(load, HOVER_DELAY_MS);
        },
        onMouseLeave: () => window.clearTimeout(timer),
        onTouchStart: load,
    };
}

/** A page loaded ahead of a save could show what was there before it. */
export function forgetPrefetchedPagesAfterChanges() {
    router.on('finish', (event) => {
        if (event.detail.visit.method !== 'get') {
            router.flushAll();
        }
    });
}
