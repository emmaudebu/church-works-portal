<?php

namespace App\Notifications;

use App\Support\Settings;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent from the email settings to check the SMTP server works.
 */
class TestEmail extends Notification
{
    use Queueable;

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $church = Settings::churchName();

        return (new MailMessage)
            ->subject("Test email from {$church}")
            ->greeting('It works!')
            ->line("This test email shows that {$church} can send emails. Password reset links and member emails will arrive like this one.")
            ->action('Open the website', route('home'));
    }
}
