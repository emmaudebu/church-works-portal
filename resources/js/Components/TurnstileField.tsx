import InputError from '@/Components/InputError';
import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

const SCRIPT_URL =
    'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

type TurnstileApi = {
    render: (
        element: HTMLElement,
        options: Record<string, unknown>,
    ) => string;
    remove: (widgetId: string) => void;
};

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

let loading: Promise<TurnstileApi> | null = null;

/** Cloudflare's script, added to the page once and shared by every form. */
function loadTurnstile(): Promise<TurnstileApi> {
    if (window.turnstile) {
        return Promise.resolve(window.turnstile);
    }

    loading ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');

        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () =>
            window.turnstile ? resolve(window.turnstile) : reject();
        script.onerror = () => {
            loading = null;
            reject();
        };
        document.head.appendChild(script);
    });

    return loading;
}

/**
 * Cloudflare's "Verify you are human" box. It passes its answer to the form
 * through `onToken`, and an empty one when the answer expires. Change
 * `resetKey` to show a fresh box, as after a failed submit, since each answer
 * can be used once. Shows nothing when the site has no Turnstile keys.
 */
export default function TurnstileField({
    onToken,
    resetKey = 0,
    error,
}: {
    onToken: (token: string) => void;
    resetKey?: number;
    error?: string;
}) {
    const siteKey = usePage<PageProps>().props.turnstileSiteKey;
    const box = useRef<HTMLDivElement>(null);
    const latest = useRef(onToken);

    latest.current = onToken;

    useEffect(() => {
        const element = box.current;

        if (!siteKey || !element) {
            return;
        }

        let widgetId: string | null = null;
        let cancelled = false;

        latest.current('');

        loadTurnstile()
            .then((turnstile) => {
                if (cancelled) {
                    return;
                }

                widgetId = turnstile.render(element, {
                    sitekey: siteKey,
                    theme: 'light',
                    callback: (token: string) => latest.current(token),
                    'expired-callback': () => latest.current(''),
                    'error-callback': () => latest.current(''),
                });
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;

            if (widgetId && window.turnstile) {
                window.turnstile.remove(widgetId);
            }
        };
    }, [siteKey, resetKey]);

    if (!siteKey) {
        return null;
    }

    return (
        <div className="mt-4">
            <div ref={box} className="min-h-[65px]" />
            <InputError message={error} className="mt-2" />
        </div>
    );
}
