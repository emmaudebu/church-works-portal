<?php

namespace App\Support;

use Illuminate\Support\Facades\Crypt;

/**
 * The SMTP server and sender the church's emails go out through, and which
 * emails are sent. Until a server is saved, mail follows the .env settings.
 */
class MailSettings
{
    public const ENCRYPTIONS = ['tls', 'ssl', 'none'];

    /** Emails an admin may switch off. The password reset email is always sent. */
    public const EMAILS = [
        'registration_received' => 'Registration received',
        'new_registration' => 'New registration (to admins and the Head of Department)',
        'account_approved' => 'Account approved',
        'password_changed' => 'Password changed',
    ];

    public const DEFAULTS = [
        'enabled' => false,
        'host' => '',
        'port' => 587,
        'encryption' => 'tls',
        'username' => '',
        'from_address' => '',
        'from_name' => '',
        'reply_to' => '',
        'emails' => [
            'registration_received' => true,
            'new_registration' => true,
            'account_approved' => true,
            'password_changed' => true,
        ],
    ];

    /**
     * @return array{enabled: bool, host: string, port: int, encryption: string, username: string, from_address: string, from_name: string, reply_to: string, emails: array<string, bool>}
     */
    public static function all(): array
    {
        $stored = Settings::get('mail', []);

        return [
            ...self::DEFAULTS,
            ...$stored,
            'emails' => [...self::DEFAULTS['emails'], ...($stored['emails'] ?? [])],
        ];
    }

    public static function password(): ?string
    {
        $stored = Settings::get('mail_password');

        return $stored ? Crypt::decryptString($stored) : null;
    }

    /**
     * Whether the church's own SMTP server is switched on and complete.
     */
    public static function isConfigured(): bool
    {
        $mail = self::all();

        return $mail['enabled'] && $mail['host'] !== '' && $mail['from_address'] !== '';
    }

    /**
     * Whether an email that admins may switch off is switched on.
     */
    public static function sends(string $email): bool
    {
        return self::all()['emails'][$email] ?? false;
    }

    /**
     * Point the mailer at the saved SMTP server. Emails are signed with the
     * church name unless another sender name is saved.
     */
    public static function apply(): void
    {
        if (! self::isConfigured()) {
            config(['mail.from.name' => Settings::churchName()]);

            return;
        }

        $mail = self::all();

        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp' => [
                'transport' => 'smtp',
                'scheme' => $mail['encryption'] === 'ssl' ? 'smtps' : 'smtp',
                'auto_tls' => $mail['encryption'] !== 'none',
                'host' => $mail['host'],
                'port' => $mail['port'],
                'username' => $mail['username'] ?: null,
                'password' => self::password(),
                'timeout' => 15,
            ],
            'mail.from' => [
                'address' => $mail['from_address'],
                'name' => $mail['from_name'] ?: Settings::churchName(),
            ],
            'mail.reply_to' => $mail['reply_to'] ? ['address' => $mail['reply_to'], 'name' => null] : null,
        ]);
    }
}
