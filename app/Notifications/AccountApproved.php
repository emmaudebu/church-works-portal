<?php

namespace App\Notifications;

use App\Support\MailSettings;
use App\Support\Settings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AccountApproved extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return MailSettings::sends('account_approved') ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $church = Settings::churchName();

        return (new MailMessage)
            ->subject("Welcome to {$church}, your account is ready")
            ->greeting("Hello {$notifiable->firstName()},")
            ->line("Your {$church} account has been approved. You can now log in to see your ID card, mark attendance, follow news and events, and vote in elections.")
            ->action('Log in', route('login'))
            ->line("Your member ID is **{$notifiable->member_id}**. Log in with the email address and password you registered with.");
    }
}
