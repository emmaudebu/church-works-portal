<?php

namespace App\Notifications;

use App\Models\User;
use App\Support\MailSettings;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\HtmlString;

class NewRegistration extends Notification implements ShouldQueue
{
    use Queueable;

    /** How long the approve button in the email keeps working. */
    public const LINK_DAYS = 7;

    public function __construct(public User $member) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return MailSettings::sends('new_registration') ? ['mail'] : [];
    }

    /**
     * The approve link for one super admin. It stops working once they are no
     * longer a super admin, or after a week.
     */
    public static function approvalUrl(User $member, User $approver): string
    {
        return URL::temporarySignedRoute(
            'register.approve',
            now()->addDays(self::LINK_DAYS),
            ['member' => $member, 'by' => $approver->id],
        );
    }

    public function toMail(object $notifiable): MailMessage
    {
        $member = $this->member->loadMissing('department');

        $details = collect([
            'Member ID' => $member->member_id,
            'Department' => $member->department?->name,
            'Unit' => $member->unit,
            'Phone' => $member->phone,
            'Email' => $member->email,
        ])->filter()->map(fn (string $value, string $label) => '**'.$label.':** '.e($value))->implode('<br>');

        return (new MailMessage)
            ->success()
            ->subject("New registration: {$member->full_name}")
            ->greeting("Hello {$notifiable->firstName()},")
            ->line("**{$member->full_name}** has just registered and is waiting for your approval.")
            ->line(new HtmlString($details))
            ->action('Approve '.$member->full_name, self::approvalUrl($member, $notifiable))
            ->line('The button opens a page where you confirm with one tap. It works for '.self::LINK_DAYS.' days.')
            ->line('To read everything they filled in first, [open their profile]('.route('admin.members.show', $member).') in the portal.');
    }
}
