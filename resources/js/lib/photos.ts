/** Built-in site photos, and pictures uploaded through the site, which are saved as JPEG. */
const PHOTOS = [
    /^(.*\/images\/site\/[\w-]+)\.(?:jpg|webp)$/,
    /^(.*\/storage\/(?:posts|gallery|popups)\/[\w-]+)\.jpg$/,
];

/**
 * These photos also come 800px wide for phones, so small screens can skip
 * the full-size file.
 */
export function photoSrcSet(url: string | null | undefined): string | undefined {
    const name = PHOTOS.map((pattern) => url?.match(pattern)?.[1]).find(Boolean);

    return name ? `${name}-800.webp 800w, ${url} 1600w` : undefined;
}
