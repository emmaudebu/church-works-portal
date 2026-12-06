<?php

use App\Models\User;
use App\Notifications\PasswordChanged;
use App\Notifications\ResetPasswordNotification;
use App\Support\Settings;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Notification;

test('reset password link screen can be rendered', function () {
    $response = $this->get('/forgot-password');

    $response->assertStatus(200);
});

test('reset password link can be requested', function () {
    Notification::fake();

    $user = User::factory()->create();

    $this->post('/forgot-password', ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPasswordNotification::class);
});

test('reset password screen can be rendered', function () {
    Notification::fake();

    $user = User::factory()->create();

    $this->post('/forgot-password', ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPasswordNotification::class, function ($notification) {
        $response = $this->get('/reset-password/'.$notification->token);

        $response->assertStatus(200);

        return true;
    });
});

test('password can be reset with valid token', function () {
    Notification::fake();

    $user = User::factory()->create();

    $this->post('/forgot-password', ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPasswordNotification::class, function ($notification) use ($user) {
        $response = $this->post('/reset-password', [
            'token' => $notification->token,
            'email' => $user->email,
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('login'));

        return true;
    });
});

test('the reset email greets the member and links to the reset page', function () {
    Notification::fake();

    $user = User::factory()->create(['full_name' => 'Grace Okafor']);

    $this->post('/forgot-password', ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPasswordNotification::class, function (ResetPasswordNotification $notification) use ($user) {
        $mail = $notification->toMail($user);
        $html = (string) $mail->render();

        return $mail->subject === 'Reset your '.Settings::churchName().' password'
            && $mail->greeting === 'Hello Grace,'
            && $mail->actionUrl === route('password.reset', ['token' => $notification->token, 'email' => $user->email])
            && str_contains($html, Settings::churchName());
    });
});

test('resetting a password emails the member that it changed', function () {
    Notification::fake();

    $user = User::factory()->create();

    $this->post('/forgot-password', ['email' => $user->email]);

    Notification::assertSentTo($user, ResetPasswordNotification::class, function (ResetPasswordNotification $notification) use ($user) {
        $this->post('/reset-password', [
            'token' => $notification->token,
            'email' => $user->email,
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        return true;
    });

    Notification::assertSentTo($user, PasswordChanged::class);
});

test('a reset link that can not be sent shows a message instead of an error page', function () {
    Settings::set('mail', ['enabled' => true, 'host' => '127.0.0.1', 'port' => 1, 'encryption' => 'none', 'from_address' => 'no-reply@example.org']);
    Settings::set('mail_password', Crypt::encryptString('secret'));

    $user = User::factory()->create();

    $this->post('/forgot-password', ['email' => $user->email])
        ->assertSessionHasErrors(['email' => 'We could not send the email just now. Please try again later or ask a department admin to reset your password.']);
});
