<?php

namespace App\Notifications;

use App\Models\User;
use App\Support\MailSettings;
use App\Support\Offices;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Collection;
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
     * Who is emailed: super admins, Admins and the Head of the person's
     * department, as long as they may approve members.
     *
     * @return Collection<int, User>
     */
    public static function approvers(User $member): Collection
    {
        return User::where('status', 'active')
            ->where(fn ($query) => $query->role(['super_admin', Offices::ADMIN])
                ->orWhere(fn ($query) => $query->role(Offices::HEAD)->where('department_id', $member->department_id)))
            ->get()
            ->filter(fn (User $approver) => $approver->canManage($member))
            ->values();
    }

    /**
     * The approve link for one approver. It stops working once they may no
     * longer approve the person, or after a week.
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
