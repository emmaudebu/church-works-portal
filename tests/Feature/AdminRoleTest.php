<?php

use App\Models\Department;
use App\Models\User;
use App\Support\CurrentDepartment;
use App\Support\Offices;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\RoleSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->seed([RoleSeeder::class, DepartmentSeeder::class]);

    $this->technical = Department::firstWhere('slug', 'technical-department');
    $this->other = Department::create(['name' => 'Hospitality', 'slug' => 'hospitality', 'status' => 'active']);

    $this->superAdmin = User::factory()->create()->assignRole('super_admin');
    $this->admin = User::factory()->create(['department_id' => $this->technical->id])->assignRole(Offices::ADMIN);
    $this->member = User::factory()->create(['department_id' => $this->technical->id])->assignRole('member');
    $this->usher = User::factory()->pending()->create(['department_id' => $this->other->id])->assignRole('member');
});

test('a super admin makes someone an Admin, ending any office, and can take it away', function () {
    $secretary = User::factory()->create(['department_id' => $this->technical->id])->assignRole('secretary');

    $this->actingAs($this->superAdmin)->post(route('admin.settings.admins.store'), ['user_id' => $secretary->id, 'password' => 'wrong'])
        ->assertSessionHasErrors('password');

    $this->actingAs($this->superAdmin)->post(route('admin.settings.admins.store'), ['user_id' => $secretary->id, 'password' => 'password'])
        ->assertSessionHasNoErrors();

    expect($secretary->fresh()->getRoleNames()->all())->toBe([Offices::ADMIN]);

    $this->actingAs($this->superAdmin)->delete(route('admin.settings.admins.destroy', $secretary))->assertRedirect();

    expect($secretary->fresh()->getRoleNames()->all())->toBe(['member']);
});

test('only an active member who is not a super admin can be made an Admin', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.admins.store'), ['user_id' => $this->usher->id, 'password' => 'password'])
        ->assertSessionHasErrors('user_id');

    $this->actingAs($this->superAdmin)->post(route('admin.settings.admins.store'), ['user_id' => $this->superAdmin->id, 'password' => 'password'])
        ->assertSessionHasErrors('user_id');

    expect($this->usher->fresh()->hasRole(Offices::ADMIN))->toBeFalse()
        ->and($this->superAdmin->fresh()->hasRole('super_admin'))->toBeTrue();
});

test('an Admin can not use settings or hand out admin roles', function () {
    $this->actingAs($this->admin)->get('/admin/settings')->assertForbidden();
    $this->actingAs($this->admin)->put(route('admin.settings.permissions'), ['offices' => [Offices::ADMIN => Offices::allPermissions()]])->assertForbidden();
    $this->actingAs($this->admin)->post(route('admin.settings.admins.store'), ['user_id' => $this->member->id, 'password' => 'password'])->assertForbidden();
    $this->actingAs($this->admin)->post(route('admin.settings.super-admins.store'), ['user_id' => $this->admin->id, 'password' => 'password'])->assertForbidden();

    expect($this->member->fresh()->hasRole(Offices::ADMIN))->toBeFalse()
        ->and($this->admin->fresh()->hasRole('super_admin'))->toBeFalse();
});

test('an Admin works in every department, switching between them', function () {
    $this->actingAs($this->admin)->post(route('admin.current-department'), ['department_id' => $this->other->id])->assertRedirect();

    expect(CurrentDepartment::idFor($this->admin))->toBe($this->other->id);

    $this->actingAs($this->admin)->get(route('admin.members'))
        ->assertInertia(fn (Assert $page) => $page->where('members.data.0.id', $this->usher->id));

    $this->actingAs($this->admin)->post(route('admin.members.approve'), ['ids' => [$this->usher->id]])->assertRedirect();

    expect($this->usher->fresh()->status)->toBe('active');
});

test('a department officer can not switch departments', function () {
    $head = User::factory()->create(['department_id' => $this->technical->id])->assignRole(Offices::HEAD);

    $this->actingAs($head)->post(route('admin.current-department'), ['department_id' => $this->other->id])->assertForbidden();
});

test('an Admin can only do what is ticked for Admins', function () {
    $this->actingAs($this->admin)->get(route('admin.visitors'))->assertOk();
    $this->actingAs($this->admin)->get(route('admin.departments'))->assertForbidden();
    $this->actingAs($this->admin)->post(route('admin.dues.store'), [])->assertForbidden();
    $this->actingAs($this->admin)->post(route('admin.best-member.recalculate'))->assertForbidden();

    $this->actingAs($this->superAdmin)->put(route('admin.settings.permissions'), [
        'offices' => [Offices::ADMIN => ['manage_departments']],
    ])->assertSessionHasNoErrors();

    $this->actingAs($this->admin->fresh())->get(route('admin.departments'))->assertOk();
    $this->actingAs($this->admin->fresh())->get(route('admin.visitors'))->assertForbidden();
});

test('church-wide permissions can not be given to a department office', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.permissions'), [
        'offices' => ['secretary' => ['view_reports', 'manage_departments'], Offices::ADMIN => Offices::ADMIN_DEFAULTS],
    ])->assertSessionHasNoErrors();

    expect(Role::findByName('secretary', 'web')->permissions->pluck('name')->all())->toBe(['view_reports']);
});

test('only a super admin can act on an Admin, and an Admin can act on officers', function () {
    $head = User::factory()->create(['department_id' => $this->technical->id])->assignRole(Offices::HEAD);
    $otherAdmin = User::factory()->create(['department_id' => $this->technical->id])->assignRole(Offices::ADMIN);

    expect($head->canManage($this->admin))->toBeFalse()
        ->and($otherAdmin->canManage($this->admin))->toBeFalse()
        ->and($this->admin->canManage($this->superAdmin))->toBeFalse()
        ->and($this->admin->canManage($head))->toBeTrue()
        ->and($this->superAdmin->canManage($this->admin))->toBeTrue();

    $this->actingAs($head)->post(route('admin.members.suspend', $this->admin), ['reason' => 'No'])->assertNotFound();

    expect($this->admin->fresh()->isActive())->toBeTrue();
});

test('an Admin can not be given a department office, which would end their role', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.departments.admins.store', $this->technical), [
        'user_id' => $this->admin->id, 'office' => 'secretary',
    ])->assertStatus(422);

    expect($this->admin->fresh()->hasRole(Offices::ADMIN))->toBeTrue();
});
