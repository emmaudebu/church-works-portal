/**
 * The built-in site photos also come 800px wide for phones, so small screens
 * can skip the full-size file. Uploaded pictures come in one size only.
 */
export function photoSrcSet(url: string): string | undefined {
    const match = url.match(/^\/images\/site\/([\w-]+)\.(jpg|webp)$/);

    return match
        ? `/images/site/${match[1]}-800.webp 800w, ${url} 1600w`
        : undefined;
}
