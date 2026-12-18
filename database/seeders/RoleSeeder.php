<?php

namespace Database\Seeders;

use App\Support\Offices;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleSeeder extends Seeder
{
    /**
     * Seed the roles, offices and permissions. Permissions a super admin has
     * already changed are left alone.
     */
    public function run(): void
    {
        foreach (Offices::allPermissions() as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        foreach (['super_admin', Offices::ADMIN, 'member', ...Offices::roles()] as $name) {
            $role = Role::findOrCreate($name, 'web');

            if ($name === Offices::HEAD) {
                $role->syncPermissions(Offices::permissions());
            } elseif ($name === 'vice_head' && $role->permissions()->doesntExist()) {
                $role->syncPermissions(array_diff(Offices::permissions(), ['approve_payments']));
            } elseif ($name === Offices::ADMIN && $role->permissions()->doesntExist()) {
                $role->syncPermissions(Offices::ADMIN_DEFAULTS);
            } elseif (isset(Offices::DEFAULTS[$name]) && $role->permissions()->doesntExist()) {
                $role->syncPermissions(Offices::DEFAULTS[$name]);
            }
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
