<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class PaymentSubmitted extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $member, public string $purpose, public int $amount) {}

    /**
     * The bell always; the push message only reaches devices that switched it on.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', WebPushChannel::class];
    }

    /**
     * What the bell in the portal and the push message both show.
     *
     * @return array{title: string, body: string, url: string}
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Proof of payment to approve',
            'body' => "{$this->member} paid ₦".number_format($this->amount / 100, 2)." for {$this->purpose}.",
            'url' => route('admin.dashboard', absolute: false),
        ];
    }

    public function toWebPush(object $notifiable, mixed $notification): WebPushMessage
    {
        $message = $this->toArray($notifiable);

        return (new WebPushMessage)
            ->title($message['title'])
            ->body($message['body'])
            ->icon('/images/icons/icon-192.png')
            ->data(['url' => $message['url']]);
    }
}
