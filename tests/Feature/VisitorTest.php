<?php

use App\Models\Department;
use App\Models\PageView;
use App\Models\User;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Artisan;
use Inertia\Testing\AssertableInertia as Assert;

const BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1';

beforeEach(function () {
    $this->seed([RoleSeeder::class, DepartmentSeeder::class]);

    $technical = Department::firstWhere('slug', 'technical-department');

    $this->superAdmin = User::factory()->create()->assignRole('super_admin');
    $this->admin = User::factory()->create(['department_id' => $technical->id])->assignRole('dept_admin');
    $this->member = User::factory()->create(['department_id' => $technical->id])->assignRole('member');
});

test('opening a page is counted without keeping the address', function () {
    $this->withHeaders(['User-Agent' => BROWSER])->get('/')->assertOk();

    $view = PageView::sole();

    expect($view->path)->toBe('/')
        ->and($view->user_id)->toBeNull()
        ->and($view->visitor)->toHaveLength(32)
        ->and($view->visitor)->not->toContain('127.0.0.1');
});

test('a member is counted as one visitor on every device', function () {
    $this->actingAs($this->member)->withHeaders(['User-Agent' => BROWSER])->get('/');
    $this->actingAs($this->member)->withHeaders(['User-Agent' => 'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0'])->get('/');

    expect(PageView::where('user_id', $this->member->id)->distinct()->count('visitor'))->toBe(1);
});

test('prefetches, partial reloads, robots, files and form posts are not counted', function () {
    $this->withHeaders(['User-Agent' => BROWSER, 'Purpose' => 'prefetch'])->get('/');
    $this->withHeaders(['User-Agent' => BROWSER, 'Sec-Purpose' => 'prefetch'])->get('/');
    $this->withHeaders(['User-Agent' => BROWSER, 'X-Inertia-Partial-Data' => 'posts'])->get('/');
    $this->withHeaders(['User-Agent' => 'Mozilla/5.0 (compatible; Googlebot/2.1)'])->get('/');
    $this->withHeaders(['User-Agent' => 'python-requests/2.32'])->get('/');
    $this->withHeaders(['User-Agent' => ''])->get('/');
    $this->actingAs($this->member)->withHeaders(['User-Agent' => BROWSER])->get(route('qr.show', $this->member))->assertOk();
    $this->withHeaders(['User-Agent' => BROWSER])->get('/no-such-page')->assertNotFound();

    expect(PageView::count())->toBe(0);
});

test('only super admins can see the visitors page', function () {
    $this->actingAs($this->member)->get(route('admin.visitors'))->assertForbidden();
    $this->actingAs($this->admin)->get(route('admin.visitors'))->assertForbidden();
    $this->actingAs($this->superAdmin)->get(route('admin.visitors'))->assertOk();
});

test('the visitors page counts people, not page opens', function () {
    $this->travelTo('2026-12-17 12:00:00');

    $guest = str_repeat('a', 32);
    $member = str_repeat('b', 32);

    PageView::create(['visitor' => $guest, 'path' => '/']);
    PageView::create(['visitor' => $guest, 'path' => '/news']);
    PageView::create(['visitor' => $member, 'user_id' => $this->member->id, 'path' => '/member']);
    PageView::create(['visitor' => $guest, 'path' => '/'])->forceFill(['created_at' => now()->subDays(3)])->save();
    PageView::create(['visitor' => str_repeat('c', 32), 'path' => '/'])->forceFill(['created_at' => now()->subDays(20)])->save();
    PageView::create(['visitor' => str_repeat('d', 32), 'path' => '/'])->forceFill(['created_at' => now()->subDays(40)])->save();
    PageView::create(['visitor' => $member, 'user_id' => $this->member->id, 'path' => '/member'])->forceFill(['created_at' => now()->subMinutes(10)])->save();

    $this->actingAs($this->superAdmin)->get(route('admin.visitors'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Visitors')
            ->where('summary.online', 2)
            ->where('summary.today', 2)
            ->where('summary.views_today', 4)
            ->where('summary.week', 2)
            ->where('summary.month', 3)
            ->where('summary.members', 1)
            ->where('summary.guests', 2)
            ->has('daily', 30)
            ->where('daily.29', ['date' => '2026-12-17', 'label' => '17 Dec', 'visitors' => 2, 'views' => 4])
            ->where('daily.28.visitors', 0)
            ->where('daily.26.visitors', 1)
            ->has('online', 1)
            ->where('online.0.full_name', $this->member->full_name)
            ->where('topPages.0', ['path' => '/', 'views' => 3]));
});

test('views older than a year are deleted', function () {
    $old = PageView::create(['visitor' => str_repeat('a', 32), 'path' => '/']);
    $old->forceFill(['created_at' => now()->subYear()->subDay()])->save();
    $recent = PageView::create(['visitor' => str_repeat('a', 32), 'path' => '/']);

    Artisan::call('model:prune', ['--model' => [PageView::class]]);

    expect(PageView::pluck('id')->all())->toBe([$recent->id]);
});
