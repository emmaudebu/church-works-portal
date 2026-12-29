<?php

use App\Models\Department;
use App\Models\User;
use App\Notifications\AccountApproved;
use App\Notifications\NewRegistration;
use App\Support\Offices;
use App\Support\Settings;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->seed([RoleSeeder::class, DepartmentSeeder::class]);

    Storage::fake('local');

    $this->technical = Department::firstWhere('slug', 'technical-department');
    $this->superAdmin = User::factory()->create()->assignRole('super_admin');
    $this->head = User::factory()->create(['department_id' => $this->technical->id])->assignRole(Offices::HEAD);
    $this->newcomer = User::factory()->pending()->create([
        'department_id' => $this->technical->id,
        'photo' => UploadedFile::fake()->image('me.jpg')->store('photos', 'local'),
    ])->assignRole('member');
});

test('a new registration emails super admins, Admins and the Head of their department an approve button', function () {
    Notification::fake();
    $admin = User::factory()->create()->assignRole(Offices::ADMIN);
    $suspendedSuperAdmin = User::factory()->suspended()->create()->assignRole('super_admin');
    $otherHead = User::factory()->create(['department_id' => Department::create(['name' => 'Hospitality', 'slug' => 'hospitality', 'status' => 'active'])->id])->assignRole(Offices::HEAD);
    $secretary = User::factory()->create(['department_id' => $this->technical->id])->assignRole('secretary');

    $this->post('/register', [
        'surname' => 'Newman', 'first_name' => 'Grace', 'gender' => 'female', 'marital_status' => 'single',
        'date_of_birth' => '1995-04-12', 'phone' => '08012345678', 'email' => 'grace@example.com',
        'address' => '12 Faith Avenue', 'department_id' => $this->technical->id, 'unit' => 'Sound',
        'born_again' => false, 'baptized' => false, 'foundation_class_done' => false, 'wofbi_done' => false,
        'next_of_kin_name' => 'Kin', 'next_of_kin_relationship' => 'Sister', 'next_of_kin_phone' => '08098765432',
        'has_technical_experience' => false,
        'guarantor_name' => 'Guarantor', 'guarantor_phone' => '08033334444', 'guarantor_address' => '5 Hope Street',
        'photo' => UploadedFile::fake()->image('me.jpg', 800, 1000), 'declaration' => true,
        'password' => 'password', 'password_confirmation' => 'password',
    ])->assertRedirect(route('register.pending'));

    $grace = User::firstWhere('email', 'grace@example.com');

    foreach ([$this->superAdmin, $admin, $this->head] as $approver) {
        Notification::assertSentTo($approver, NewRegistration::class, function (NewRegistration $notification) use ($grace, $approver) {
            $mail = $notification->toMail($approver);

            return $notification->member->is($grace)
                && str_starts_with($mail->actionUrl, route('register.approve', $grace))
                && str_contains($mail->actionUrl, 'signature=');
        });
    }
    Notification::assertNotSentTo([$suspendedSuperAdmin, $otherHead, $secretary], NewRegistration::class);
});

test('an Admin not allowed to approve members is not emailed', function () {
    $admin = User::factory()->create()->assignRole(Offices::ADMIN);
    Role::findByName(Offices::ADMIN, 'web')->revokePermissionTo('manage_members');

    expect(NewRegistration::approvers($this->newcomer)->modelKeys())->not->toContain($admin->id);
});

test('the new registration email is not sent when switched off', function () {
    Notification::fake();
    Settings::set('mail', ['emails' => ['new_registration' => false]]);

    $this->superAdmin->notify(new NewRegistration($this->newcomer));

    Notification::assertNotSentTo($this->superAdmin, NewRegistration::class);
});

test('the approve link shows the person without logging in, and only the tap approves them', function () {
    Notification::fake();
    $link = NewRegistration::approvalUrl($this->newcomer, $this->superAdmin);

    $this->get($link)->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Auth/ApproveRegistration')
        ->where('member.full_name', $this->newcomer->full_name)
        ->where('member.status', 'pending')
        ->where('action', $link));

    expect($this->newcomer->fresh()->status)->toBe('pending');

    $this->post($link)->assertRedirect($link)->assertSessionHas('success');

    expect($this->newcomer->fresh()->status)->toBe('active');
    Notification::assertSentTo($this->newcomer, AccountApproved::class);
    $this->assertGuest();
});

test('the Head of Department approves from their own link', function () {
    Notification::fake();
    $link = NewRegistration::approvalUrl($this->newcomer, $this->head);

    $this->post($link)->assertRedirect($link);

    expect($this->newcomer->fresh()->status)->toBe('active');
});

test('an approved person is not approved or emailed again', function () {
    Notification::fake();
    $this->newcomer->update(['status' => 'active']);

    $this->post(NewRegistration::approvalUrl($this->newcomer, $this->superAdmin))->assertSessionMissing('success');

    Notification::assertNothingSent();
});

test('an expired, changed or no longer allowed link shows nothing and approves no one', function (string $url) {
    $this->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page->where('member', null));
    $this->post($url)->assertForbidden();

    expect($this->newcomer->fresh()->status)->toBe('pending');
})->with([
    'expired' => function () {
        $url = NewRegistration::approvalUrl($this->newcomer, $this->superAdmin);
        $this->travel(NewRegistration::LINK_DAYS + 1)->days();

        return $url;
    },
    'sent to someone else' => fn () => str_replace(
        'by='.$this->superAdmin->id,
        'by='.User::factory()->create()->assignRole('super_admin')->id,
        NewRegistration::approvalUrl($this->newcomer, $this->superAdmin),
    ),
    'no longer a super admin' => function () {
        $url = NewRegistration::approvalUrl($this->newcomer, $this->superAdmin);
        $this->superAdmin->syncRoles(['member']);

        return $url;
    },
    'Head moved to another department' => function () {
        $url = NewRegistration::approvalUrl($this->newcomer, $this->head);
        $this->head->update(['department_id' => Department::create(['name' => 'Hospitality', 'slug' => 'hospitality', 'status' => 'active'])->id]);

        return $url;
    },
    'not signed' => fn () => route('register.approve', ['member' => $this->newcomer, 'by' => $this->superAdmin->id]),
]);

test('the passport photo on the approve page needs its signed link', function () {
    $this->get(URL::temporarySignedRoute('register.approve.photo', now()->addHour(), $this->newcomer))->assertOk();
    $this->get(route('register.approve.photo', $this->newcomer))->assertForbidden();
});
