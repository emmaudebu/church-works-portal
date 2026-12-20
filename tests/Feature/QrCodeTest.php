<?php

use App\Models\Department;
use App\Models\User;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([RoleSeeder::class, DepartmentSeeder::class]);

    $technical = Department::firstWhere('slug', 'technical-department');
    $choir = Department::firstWhere('slug', 'choir');

    $this->admin = User::factory()->create(['department_id' => $technical->id])->assignRole('dept_admin');
    $this->member = User::factory()->create(['department_id' => $technical->id])->assignRole('member');
    $this->outsider = User::factory()->create(['department_id' => $choir->id])->assignRole('member');
});

test('every user gets their own unguessable token', function () {
    expect($this->member->qr_token)->toHaveLength(40)
        ->and($this->member->qr_token)->not->toBe($this->admin->qr_token);
});

test('the seeder gives sample members tokens', function () {
    $this->seed();

    expect(User::whereNull('qr_token')->count())->toBe(0);
});

test('the token is never sent to the browser in page data', function () {
    $this->actingAs($this->member)->get('/my-qr')
        ->assertOk()
        ->assertDontSee($this->member->qr_token);

    expect($this->member->toArray())->not->toHaveKey('qr_token');
});

test('the code is an svg that holds no personal data', function () {
    $response = $this->actingAs($this->member)->get(route('qr.show', $this->member))->assertOk();

    expect($response->headers->get('Content-Type'))->toContain('image/svg+xml')
        ->and($response->getContent())->not->toContain($this->member->full_name)
        ->and($response->getContent())->not->toContain((string) $this->member->phone);
});

test('codes are limited to the member and admins who can view them', function () {
    $url = route('qr.show', $this->member);

    $this->get($url)->assertRedirect(route('login', absolute: false));
    $this->actingAs($this->outsider)->get($url)->assertForbidden();
    $this->actingAs($this->admin)->get($url)->assertOk();
    $this->actingAs($this->admin)->get(route('qr.show', $this->outsider))->assertForbidden();
});

test('a suspended member has no code or card', function () {
    $this->actingAs($this->member)->get('/my-qr')
        ->assertInertia(fn (Assert $page) => $page->component('Member/MyQr')->whereNot('qr_url', null));

    DB::table('users')->where('id', $this->member->id)->update(['status' => 'suspended']);

    $this->actingAs($this->admin)->get(route('qr.show', $this->member))->assertForbidden();
    $this->actingAs($this->admin)->get(route('id-card', $this->member))->assertForbidden();
});

test('the id card shows the member details but not their unit', function () {
    $this->member->update(['unit' => 'Sound']);

    $this->actingAs($this->admin)->get(route('id-card', $this->member))
        ->assertInertia(fn (Assert $page) => $page
            ->component('IdCard')
            ->where('member.full_name', $this->member->full_name)
            ->where('member.department', 'Technical Department')
            ->where('member.office', 'Member')
            ->missing('member.unit'));
});

test('a member can not open someone else id card', function () {
    $this->actingAs($this->outsider)->get(route('id-card', $this->member))->assertForbidden();
});

test('members can change the photo on their own id card', function () {
    Storage::fake('local');
    Storage::disk('local')->put('photos/old.jpg', 'old');
    $this->member->update(['photo' => 'photos/old.jpg']);

    $this->actingAs($this->member)->get(route('id-card', $this->member))
        ->assertInertia(fn (Assert $page) => $page->where('isOwnCard', true));

    $this->post(route('profile.photo'), ['photo' => UploadedFile::fake()->image('new.jpg', 400, 500)])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $photo = $this->member->fresh()->photo;

    expect($photo)->not->toBe('photos/old.jpg');
    Storage::disk('local')->assertExists($photo);
    Storage::disk('local')->assertMissing('photos/old.jpg');

    $this->get(route('id-card', $this->member))
        ->assertInertia(fn (Assert $page) => $page->where('member.photo_url', $this->member->fresh()->photoUrl()));
});

test('only the card owner is offered the photo change', function () {
    $this->actingAs($this->admin)->get(route('id-card', $this->member))
        ->assertInertia(fn (Assert $page) => $page->where('isOwnCard', false));
});

test('a new card photo must be a picture', function () {
    $this->actingAs($this->member)->post(route('profile.photo'), [
        'photo' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf'),
    ])->assertSessionHasErrors('photo');

    $this->post(route('profile.photo'))->assertSessionHasErrors('photo');

    expect($this->member->fresh()->photo)->toBe($this->member->photo);
});
