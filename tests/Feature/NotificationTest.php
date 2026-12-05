<?php

use App\Models\Department;
use App\Models\Post;
use App\Models\User;
use App\Notifications\PostPublished;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([RoleSeeder::class, DepartmentSeeder::class]);

    $this->technical = Department::firstWhere('slug', 'technical-department');

    $this->admin = User::factory()->create(['department_id' => $this->technical->id])->assignRole('dept_admin');
    $this->member = User::factory()->create(['department_id' => $this->technical->id])->assignRole('member');
});

test('a published post reaches the bell of members with no device switched on, but not its author', function () {
    $this->actingAs($this->admin)->post(route('admin.posts.store'), [
        'type' => 'news', 'title' => 'Rehearsal moved', 'body' => '<p>Saturday at 4pm</p>', 'publish' => true, 'notify' => true,
    ]);

    $post = Post::sole();

    $this->actingAs($this->member)->get(route('member.home'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notifications.unread', 1)
            ->where('notifications.recent.0.title', 'Rehearsal moved')
            ->where('notifications.recent.0.body', fn (string $body) => str_starts_with($body, 'Saturday at 4pm'))
            ->where('notifications.recent.0.read', false));

    expect($this->member->notifications()->sole()->data['url'])->toBe(route('posts.show', $post, absolute: false))
        ->and($this->admin->notifications()->count())->toBe(0);
});

test('the bell shows the ten newest notifications and counts every unread one', function () {
    $posts = Post::factory()->count(12)->create(['department_id' => $this->technical->id]);

    $posts->each(function (Post $post, int $index) {
        $this->travel($index)->minutes();
        $this->member->notify(new PostPublished($post));
    });

    $this->actingAs($this->member)->get(route('member.home'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notifications.unread', 12)
            ->has('notifications.recent', 10)
            ->where('notifications.recent.0.title', $posts->last()->title));
});

test('opening a notification marks it read and goes to what it is about', function () {
    $post = Post::factory()->create(['department_id' => $this->technical->id]);
    $this->member->notify(new PostPublished($post));
    $notification = $this->member->notifications()->sole();

    $this->actingAs($this->member)->get(route('notifications.open', $notification->id))
        ->assertRedirect(route('posts.show', $post, absolute: false));

    expect($notification->fresh()->read_at)->not->toBeNull();
});

test('a member can not open someone else\'s notification', function () {
    $this->admin->notify(new PostPublished(Post::factory()->create(['department_id' => $this->technical->id])));

    $this->actingAs($this->member)->get(route('notifications.open', $this->admin->notifications()->sole()->id))
        ->assertNotFound();

    expect($this->admin->unreadNotifications()->count())->toBe(1);
});

test('marking all as read clears only your own', function () {
    $post = Post::factory()->create(['department_id' => $this->technical->id]);
    $this->member->notify(new PostPublished($post));
    $this->member->notify(new PostPublished($post));
    $this->admin->notify(new PostPublished($post));

    $this->actingAs($this->member)->post(route('notifications.read-all'))->assertRedirect();

    expect($this->member->unreadNotifications()->count())->toBe(0)
        ->and($this->admin->unreadNotifications()->count())->toBe(1);
});

test('guests can not use notifications', function () {
    $this->post(route('notifications.read-all'))->assertRedirect(route('login'));
});
