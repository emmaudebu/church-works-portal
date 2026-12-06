<?php

namespace App\Notifications;

use App\Support\Settings;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

/**
 * The forgot password email, worded for the church. It is sent straight away
 * rather than queued, so the member is not left waiting for it.
 */
class ResetPasswordNotification extends ResetPassword
{
    /**
     * @param  mixed  $notifiable
     */
    public function toMail($notifiable): MailMessage
    {
        $church = Settings::churchName();
        $minutes = config('auth.passwords.'.config('auth.defaults.passwords').'.expire');

        return (new MailMessage)
            ->subject("Reset your {$church} password")
            ->greeting("Hello {$notifiable->firstName()},")
            ->line("We received a request to reset the password for your {$church} account.")
            ->action('Choose a new password', $this->resetUrl($notifiable))
            ->line("This link works for {$minutes} minutes and can only be used once.")
            ->line('If you did not ask for this, you can ignore this email. Your password stays the same.');
    }
}
