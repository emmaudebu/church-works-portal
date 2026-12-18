<?php

namespace App\Support;

/**
 * The offices a department can have and what each may do. "dept_admin" is the
 * Head of Department and always has every permission, so nobody gets locked out.
 */
class Offices
{
    public const HEAD = 'dept_admin';

    /**
     * A church-wide admin: works across every department like a super admin,
     * but can only do what the super admin has ticked for them.
     */
    public const ADMIN = 'admin';

    public const LABELS = [
        self::HEAD => 'Head of Department',
        'vice_head' => 'Vice Head of Department',
        'secretary' => 'Secretary',
        'treasurer' => 'Treasurer',
        'financial_secretary' => 'Financial Secretary',
        'welfare_officer' => 'Welfare Officer',
    ];

    public const PERMISSIONS = [
        'manage_members' => 'Approve, edit and suspend members',
        'take_attendance' => 'Take attendance',
        'manage_services' => 'Manage services',
        'view_reports' => 'View attendance reports',
        'manage_posts' => 'Publish posts',
        'manage_elections' => 'Run elections',
        'view_payments' => 'View payments',
        'manage_payments' => 'Create dues and levies',
        'record_payments' => 'Record cash payments',
        'approve_payments' => 'Approve proofs of payment',
        'manage_department' => 'Manage units and gallery',
        'upload_gallery' => 'Upload gallery pictures',
    ];

    /**
     * Church-wide permissions, which only the Admin role can be given.
     */
    public const ADMIN_PERMISSIONS = [
        'manage_departments' => 'Manage departments and give out offices',
        'view_visitors' => 'See the visitors page',
        'manage_best_member' => 'Choose the best members',
    ];

    /**
     * What a new Admin can do until the super admin changes it. Money and
     * department changes stay off.
     */
    public const ADMIN_DEFAULTS = [
        'manage_members', 'take_attendance', 'manage_services', 'view_reports', 'manage_posts',
        'manage_elections', 'view_payments', 'manage_department', 'upload_gallery', 'view_visitors',
    ];

    public const DEFAULTS = [
        'secretary' => ['manage_members', 'take_attendance', 'manage_services', 'view_reports', 'manage_posts'],
        'treasurer' => ['view_payments', 'manage_payments', 'record_payments', 'view_reports'],
        'financial_secretary' => ['view_payments', 'record_payments', 'approve_payments'],
        'welfare_officer' => ['view_reports', 'manage_posts'],
    ];

    /**
     * @return array<int, string>
     */
    public static function roles(): array
    {
        return array_keys(self::LABELS);
    }

    /**
     * @return array<int, string>
     */
    public static function permissions(): array
    {
        return array_keys(self::PERMISSIONS);
    }

    /**
     * Every permission there is, department and church-wide.
     *
     * @return array<int, string>
     */
    public static function allPermissions(): array
    {
        return [...self::permissions(), ...array_keys(self::ADMIN_PERMISSIONS)];
    }
}
