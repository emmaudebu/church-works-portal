<?php

namespace App\Notifications;

use App\Models\Post;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class PostPublished extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Post $post) {}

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
            'title' => $this->post->title,
            'body' => $this->post->toCard()['excerpt'],
            'url' => route('posts.show', $this->post, absolute: false),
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
