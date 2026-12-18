<?php

use App\Support\Offices;
use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    /**
     * Add the church-wide Admin role and the permissions only it can be given.
     */
    public function up(): void
    {
        foreach (array_keys(Offices::ADMIN_PERMISSIONS) as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $role = Role::findOrCreate(Offices::ADMIN, 'web');

        if ($role->permissions()->doesntExist()) {
            $role->syncPermissions(Offices::ADMIN_DEFAULTS);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Role::findByName(Offices::ADMIN, 'web')->delete();
        Permission::whereIn('name', array_keys(Offices::ADMIN_PERMISSIONS))->delete();

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
};
