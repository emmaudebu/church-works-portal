<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\DepartmentImage;
use App\Models\Post;
use App\Models\Service;
use App\Models\User;
use App\Support\BestMembers;
use App\Support\Offices;
use App\Support\ServiceGenerator;
use App\Support\Settings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class SiteController extends Controller
{
    private const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    /** How many of the latest pictures the department page shows. */
    private const RECENT_PICTURES = 8;

    /** How many of the newest pictures go round the top of the gallery page. */
    private const SHOWCASE_PICTURES = 12;

    private const OCCASIONS_PER_PAGE = 6;

    /**
     * Display the public homepage. Everything shown comes from live records.
     */
    public function home(): Response
    {
        ServiceGenerator::generate();

        $single = Department::single();

        return Inertia::render('Welcome', [
            'home' => Settings::presentHome(),
            'units' => $single?->units->pluck('name') ?? [],
            'bestMember' => $single
                ? BestMembers::forDepartments(collect([$single->id]))->first()?->toPublicCard()
                : null,
            'departments' => Department::forDisplay()->get()->map->toCard(),
            'posts' => Post::publicFacing()->latest('published_at')->limit(3)->get()->map->toCard(),
            'nextService' => $this->nextService(),
            'nextEvent' => Post::publicFacing()
                ->where('type', 'event')
                ->where('event_date', '>=', now())
                ->orderBy('event_date')
                ->first()
                ?->toCard(),
            'latestNews' => Post::publicFacing()->where('type', 'news')->latest('published_at')->first()?->toCard(),
            'serviceTimes' => collect(Settings::services())
                ->sortBy([['day', 'asc'], ['opens', 'asc']])
                ->map(fn (array $service) => [
                    'key' => $service['key'],
                    'title' => $service['title'],
                    'day' => self::DAYS[$service['day']],
                    'time' => Carbon::parse($service['opens'])->format('g:i A'),
                ])
                ->values(),
            'stats' => [
                'members' => User::where('status', 'active')
                    ->whereDoesntHave('roles', fn ($roles) => $roles->where('name', 'super_admin'))
                    ->count(),
                'departments' => Department::where('status', 'active')->count(),
                'units' => $single?->units->count() ?? 0,
                'services' => count(Settings::services()),
            ],
        ]);
    }

    /**
     * List every department, or go straight to the only one.
     */
    public function departments(): Response|RedirectResponse
    {
        $single = Department::single();

        if ($single) {
            return to_route('departments.show', $single->slug);
        }

        return Inertia::render('Site/Departments', [
            'departments' => Department::forDisplay()->get()->map->toCard(),
        ]);
    }

    /**
     * Display a department's own page.
     */
    public function department(Department $department): Response
    {
        $department->loadCount(['users as members_count' => fn ($users) => $users->where('status', 'active')]);

        $posts = Post::publicFacing()->where('department_id', $department->id);

        $people = $department->users()->where('status', 'active')->with('roles:id,name')->orderBy('full_name')->get();

        $officers = $people->filter->isOfficer()
            ->sortBy(fn (User $user) => array_search($user->getRoleNames()->first(), Offices::roles()))
            ->values();

        return Inertia::render('Site/Department', [
            'department' => [...$department->toCard(), 'image_url' => $department->bannerUrl()],
            'bestMember' => BestMembers::forDepartments(collect([$department->id]))->first()?->toPublicCard(),
            'units' => $department->units->pluck('name'),
            'gallery' => $department->images()->limit(self::RECENT_PICTURES)->get()->map->toCard(),
            'galleryCount' => $department->images()->count(),
            'officers' => $officers->map(fn (User $user) => [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'office' => $user->office(),
                'photo_url' => $user->publicPhotoUrl(),
            ]),
            'team' => $people->reject->isOfficer()
                ->where('show_on_site', true)
                ->values()
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'full_name' => $user->full_name,
                    'unit' => $user->unit,
                    'photo_url' => $user->publicPhotoUrl(),
                    'socials' => $user->publicSocials(),
                ]),
            'events' => (clone $posts)->where('type', 'event')->where('event_date', '>=', now())
                ->orderBy('event_date')->limit(3)->get()->map->toCard(),
            'news' => (clone $posts)->where('type', 'news')->latest('published_at')->limit(3)->get()->map->toCard(),
            'others' => Department::single()
                ? []
                : Department::forDisplay()->whereKeyNot($department->id)->limit(3)->get()->map->toCard(),
        ]);
    }

    /**
     * Display a department's pictures grouped by the service or event they were
     * taken at, newest first, a few groups at a time.
     */
    public function gallery(Department $department): Response
    {
        return Inertia::render('Site/Gallery', [
            'department' => [
                'name' => $department->name,
                'slug' => $department->slug,
                'image_url' => $department->bannerUrl(),
            ],
            'total' => $department->images()->count(),
            'showcase' => fn () => $department->images()->limit(self::SHOWCASE_PICTURES)->get()->map->toCard(),
            'occasions' => Inertia::scroll(fn () => $department->images()
                ->reorder()
                ->occasions()
                ->with('service')
                ->paginate(self::OCCASIONS_PER_PAGE)
                ->through(fn (DepartmentImage $occasion) => [
                    ...$occasion->occasion(),
                    'pictures_count' => $occasion->pictures_count,
                    'pictures' => DepartmentImage::sameOccasionAs($occasion)
                        ->oldest('id')
                        ->get()
                        ->map->toCard(),
                ])),
        ]);
    }

    /**
     * List news and events, and announcements for people who are logged in.
     */
    public function news(Request $request): mixed
    {
        $validated = $request->validate(['type' => ['nullable', 'in:news,event,announcement']]);

        $user = $request->user();
        $type = $validated['type'] ?? null;

        if ($type === 'announcement' && ! $user) {
            return to_route('login');
        }

        $visible = fn () => $user?->department_id ? Post::visibleTo($user) : Post::publicFacing();

        return Inertia::render('Site/News', [
            'type' => $type,
            'heroImages' => Settings::heroPictures(),
            'posts' => $visible()
                ->when($type, fn ($query) => $query->where('type', $type))
                ->latest('published_at')
                ->paginate(9)
                ->withQueryString()
                ->through(fn (Post $post) => $post->toCard()),
            'calendar' => $type === 'event'
                ? $visible()->where('type', 'event')->where('event_date', '>=', now()->subMonths(6))
                    ->orderBy('event_date')->get()->map(fn (Post $post) => [
                        'id' => $post->id,
                        'title' => $post->title,
                        'date' => $post->event_date->toDateString(),
                    ])
                : [],
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    private function nextService(): ?array
    {
        $service = Service::whereDate('date', '>=', today())
            ->where('closes_at', '>=', now())
            ->orderBy('opens_at')
            ->first();

        return $service ? [
            'title' => $service->title,
            'date_label' => $service->date->format('l, j F'),
            'time' => $service->opens_at->format('g:i A'),
            'opens_at' => $service->opens_at->toIso8601String(),
        ] : null;
    }
}
