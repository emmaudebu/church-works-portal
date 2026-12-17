<?php

namespace App\Support;

use App\Models\PageView;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;

/**
 * Counts for the visitors report. A visitor is one person on one device, or
 * one member on any device.
 */
class VisitorStats
{
    /** How recently someone must have opened a page to count as online. */
    public const ONLINE_MINUTES = 5;

    /**
     * @return array{online: int, today: int, views_today: int, week: int, month: int, members: int, guests: int}
     */
    public static function summary(): array
    {
        $month = self::since(today()->subDays(29));

        return [
            'online' => self::since(now()->subMinutes(self::ONLINE_MINUTES))->distinct()->count('visitor'),
            'today' => self::since(today())->distinct()->count('visitor'),
            'views_today' => self::since(today())->count(),
            'week' => self::since(today()->subDays(6))->distinct()->count('visitor'),
            'month' => (clone $month)->distinct()->count('visitor'),
            'members' => (clone $month)->whereNotNull('user_id')->distinct()->count('user_id'),
            'guests' => (clone $month)->whereNull('user_id')->distinct()->count('visitor'),
        ];
    }

    /**
     * Visitors and page views for each of the last days, quiet days included.
     *
     * @return array<int, array{date: string, label: string, visitors: int, views: int}>
     */
    public static function daily(int $days = 30): array
    {
        $rows = self::since(today()->subDays($days - 1))
            ->selectRaw('DATE(created_at) as day, COUNT(DISTINCT visitor) as visitors, COUNT(*) as views')
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        return collect(range($days - 1, 0))->map(function (int $ago) use ($rows) {
            $date = today()->subDays($ago);
            $row = $rows->get($date->toDateString());

            return [
                'date' => $date->toDateString(),
                'label' => $date->format('j M'),
                'visitors' => (int) ($row->visitors ?? 0),
                'views' => (int) ($row->views ?? 0),
            ];
        })->all();
    }

    /**
     * Members who opened a page in the last few minutes, most recent first.
     *
     * @return array<int, array{id: int, full_name: string, photo_url: ?string, last_seen: string}>
     */
    public static function membersOnline(): array
    {
        $lastSeen = self::since(now()->subMinutes(self::ONLINE_MINUTES))
            ->whereNotNull('user_id')
            ->selectRaw('user_id, MAX(created_at) as last_seen')
            ->groupBy('user_id')
            ->orderByDesc('last_seen')
            ->limit(30)
            ->pluck('last_seen', 'user_id');

        $users = User::whereIn('id', $lastSeen->keys())->get()->keyBy('id');

        return $lastSeen->map(fn (string $seen, int $id) => [
            'id' => $id,
            'full_name' => $users[$id]->full_name,
            'photo_url' => $users[$id]->photoUrl(),
            'last_seen' => now()->parse($seen)->diffForHumans(),
        ])->values()->all();
    }

    /**
     * The most opened pages over the last 30 days.
     *
     * @return array<int, array{path: string, views: int}>
     */
    public static function topPages(int $limit = 8): array
    {
        return self::since(today()->subDays(29))
            ->selectRaw('path, COUNT(*) as views')
            ->groupBy('path')
            ->orderByDesc('views')
            ->limit($limit)
            ->get()
            ->map(fn (PageView $row) => ['path' => $row->path, 'views' => (int) $row->views])
            ->all();
    }

    /**
     * @return Builder<PageView>
     */
    private static function since(CarbonInterface $from): Builder
    {
        return PageView::where('created_at', '>=', $from);
    }
}
