/**
 * Glide to a section when a link points further down the same page. Done here
 * rather than with CSS scroll-behavior, which would also animate the jump back
 * to the top that Inertia makes on every page change.
 */
export function smoothScrollAnchorLinks() {
    document.addEventListener('click', (event) => {
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        const link = (event.target as Element).closest<HTMLAnchorElement>(
            'a[href^="#"]',
        );
        const id = link?.hash.slice(1);
        const target = id
            ? document.getElementById(decodeURIComponent(id))
            : null;

        if (!link || !target) {
            return;
        }

        event.preventDefault();

        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        target.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start',
        });
        history.replaceState(history.state, '', link.hash);
    });
}
