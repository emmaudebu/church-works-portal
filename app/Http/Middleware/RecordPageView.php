<?php

namespace App\Http\Middleware;

use App\Models\PageView;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RecordPageView
{
    private const BOTS = '/bot|crawl|spider|slurp|preview|headless|python|curl|wget|monitor|scan|http-client|okhttp|java\//i';

    /**
     * Count each page a person opens, for the visitors report. Prefetches,
     * partial reloads, files and robots are left out.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if ($this->isPageVisit($request, $response)) {
            rescue(fn () => PageView::create([
                'visitor' => $this->visitor($request),
                'user_id' => $request->user()?->id,
                'path' => mb_substr('/'.ltrim($request->path(), '/'), 0, 255),
            ]), report: false);
        }

        return $response;
    }

    private function isPageVisit(Request $request, Response $response): bool
    {
        $userAgent = (string) $request->userAgent();

        return $request->isMethod('GET')
            && $response->getStatusCode() === 200
            && ($request->header('X-Inertia') || str_contains((string) $response->headers->get('Content-Type'), 'text/html'))
            && ! $request->header('X-Inertia-Partial-Data')
            && $request->header('Purpose') !== 'prefetch'
            && $request->header('Sec-Purpose') !== 'prefetch'
            && $userAgent !== ''
            && ! preg_match(self::BOTS, $userAgent);
    }

    /**
     * The same person on the same device gets the same value, and a member
     * the same one on every device, without storing who they are.
     */
    private function visitor(Request $request): string
    {
        $identity = $request->user() ? 'user:'.$request->user()->id : $request->ip().'|'.$request->userAgent();

        return substr(hash_hmac('sha256', $identity, (string) config('app.key')), 0, 32);
    }
}
