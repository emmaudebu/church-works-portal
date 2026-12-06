<?php

use App\Models\User;
use App\Notifications\TestEmail;
use App\Support\MailSettings;
use App\Support\Settings;
use Database\Seeders\RoleSeeder;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(RoleSeeder::class);

    $this->superAdmin = User::factory()->create()->assignRole('super_admin');
});

function mailSettings(array $overrides = []): array
{
    return [
        'enabled' => true,
        'host' => 'mail.example.org',
        'port' => 465,
        'encryption' => 'ssl',
        'username' => 'no-reply@example.org',
        'mail_password' => 'smtp-secret',
        'from_address' => 'no-reply@example.org',
        'from_name' => '',
        'reply_to' => 'office@example.org',
        'emails' => ['registration_received' => true, 'account_approved' => false, 'password_changed' => true],
        'password' => 'password',
        ...$overrides,
    ];
}

test('only super admins can change the email settings', function () {
    $admin = User::factory()->create()->assignRole('dept_admin');

    $this->actingAs($admin)->put(route('admin.settings.mail'), mailSettings())->assertForbidden();
    $this->actingAs($admin)->post(route('admin.settings.mail.test'), ['email' => 'a@example.org'])->assertForbidden();

    expect(MailSettings::isConfigured())->toBeFalse();
});

test('saved email settings send mail through the church server', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.mail'), mailSettings())
        ->assertRedirect()->assertSessionHasNoErrors();

    MailSettings::apply();

    expect(config('mail.default'))->toBe('smtp')
        ->and(config('mail.mailers.smtp'))->toMatchArray([
            'scheme' => 'smtps',
            'host' => 'mail.example.org',
            'port' => 465,
            'username' => 'no-reply@example.org',
            'password' => 'smtp-secret',
        ])
        ->and(config('mail.from'))->toBe(['address' => 'no-reply@example.org', 'name' => Settings::churchName()])
        ->and(config('mail.reply_to.address'))->toBe('office@example.org')
        ->and(MailSettings::sends('account_approved'))->toBeFalse()
        ->and(MailSettings::sends('password_changed'))->toBeTrue();
});

test('the server password is stored encrypted and never sent to the browser', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.mail'), mailSettings());

    expect(Settings::get('mail_password'))->not->toContain('smtp-secret')
        ->and(Crypt::decryptString(Settings::get('mail_password')))->toBe('smtp-secret');

    $this->actingAs($this->superAdmin)->get('/admin/settings')
        ->assertDontSee('smtp-secret')
        ->assertInertia(fn (Assert $page) => $page
            ->where('mail.password_saved', true)
            ->where('mail.configured', true)
            ->missing('mail.mail_password'));
});

test('leaving the server password empty keeps the saved one', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.mail'), mailSettings());
    $this->actingAs($this->superAdmin)->put(route('admin.settings.mail'), mailSettings(['mail_password' => '', 'port' => 587, 'encryption' => 'tls']))
        ->assertSessionHasNoErrors();

    expect(MailSettings::password())->toBe('smtp-secret')
        ->and(MailSettings::all()['encryption'])->toBe('tls');
});

test('switched off, mail keeps using the .env mailer', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.mail'), mailSettings(['enabled' => false]))
        ->assertSessionHasNoErrors();

    MailSettings::apply();

    expect(MailSettings::isConfigured())->toBeFalse()
        ->and(config('mail.default'))->toBe('array')
        ->and(config('mail.from.name'))->toBe(Settings::churchName());
});

test('the email settings are checked before saving', function (array $changes, string $error) {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.mail'), mailSettings($changes))
        ->assertSessionHasErrors($error);

    expect(Settings::get('mail'))->toBeNull();
})->with([
    'a wrong admin password' => [['password' => 'wrong'], 'password'],
    'no server when switched on' => [['host' => ''], 'host'],
    'no sender when switched on' => [['from_address' => ''], 'from_address'],
    'a sender that is not an email' => [['from_address' => 'church'], 'from_address'],
    'an unknown encryption' => [['encryption' => 'starttls'], 'encryption'],
    'a port out of range' => [['port' => 70000], 'port'],
]);

test('a test email can be sent to any address', function () {
    Notification::fake();

    $this->actingAs($this->superAdmin)->post(route('admin.settings.mail.test'), ['email' => 'pastor@example.org'])
        ->assertSessionHas('success', 'Test email sent to pastor@example.org.');

    Notification::assertSentOnDemand(TestEmail::class, fn (TestEmail $notification, array $channels, AnonymousNotifiable $notifiable) => $notifiable->routes['mail'] === 'pastor@example.org');
});

test('a test email that can not reach the server says why', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.mail'), mailSettings(['host' => '127.0.0.1', 'port' => 1, 'encryption' => 'none']));

    $this->actingAs($this->superAdmin)->post(route('admin.settings.mail.test'), ['email' => 'pastor@example.org'])
        ->assertSessionHasErrors('email');

    expect(session('errors')->first('email'))->toStartWith('The email could not be sent: Connection could not be established with host "127.0.0.1:1"');
});
