<?php

namespace App\Notifications;

use App\Support\MailSettings;
use App\Support\Settings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Lets a member know their password changed, in case it was not them.
 */
class PasswordChanged extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return MailSettings::sends('password_changed') ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $church = Settings::churchName();

        return (new MailMessage)
            ->subject("Your {$church} password was changed")
            ->greeting("Hello {$notifiable->firstName()},")
            ->line("The password for your {$church} account was just changed.")
            ->line('If this was you, there is nothing more to do.')
            ->line('If it was not you, reset your password now and tell a department admin.')
            ->action('Reset my password', route('password.request'));
    }
}
