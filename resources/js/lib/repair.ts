const REPAIRED_KEY = 'portal:repaired-downloads';

/**
 * Loads a page's code, and if it will not run, mends the browser's saved
 * copies once and reloads. A file cut off mid-download (as when the server is
 * overloaded) stays broken in the browser's cache, since the site's files are
 * marked as never changing, and every page using it comes up blank.
 */
export async function loadPageOrRepair<T>(load: () => Promise<T>): Promise<T> {
    try {
        const page = await load();

        forgetRepair();

        return page;
    } catch (error) {
        if (alreadyRepaired()) {
            throw error;
        }

        await downloadSiteFilesAgain();
        window.location.reload();

        return new Promise<T>(() => undefined);
    }
}

function alreadyRepaired(): boolean {
    try {
        if (sessionStorage.getItem(REPAIRED_KEY)) {
            return true;
        }

        sessionStorage.setItem(REPAIRED_KEY, '1');
    } catch {
        // Without storage there is no way to stop a reload loop.
        return true;
    }

    return false;
}

function forgetRepair() {
    try {
        sessionStorage.removeItem(REPAIRED_KEY);
    } catch {
        // Nothing was stored.
    }
}

async function downloadSiteFilesAgain() {
    const files = performance
        .getEntriesByType('resource')
        .map((entry) => entry.name)
        .filter((url) => url.includes('/build/assets/'));

    await Promise.allSettled(
        [...new Set(files)].map((url) => fetch(url, { cache: 'reload' })),
    );
}
