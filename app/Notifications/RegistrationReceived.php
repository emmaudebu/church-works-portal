<?php

namespace App\Notifications;

use App\Support\MailSettings;
use App\Support\Settings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class RegistrationReceived extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return MailSettings::sends('registration_received') ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $church = Settings::churchName();

        return (new MailMessage)
            ->subject("We received your {$church} registration")
            ->greeting("Hello {$notifiable->firstName()},")
            ->line("Thank you for registering with {$church}. Your member ID is **{$notifiable->member_id}**.")
            ->line('An admin will check your details and approve your account. We will email you as soon as you can log in.')
            ->line('God bless you.');
    }
}
