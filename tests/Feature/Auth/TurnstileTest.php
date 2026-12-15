<?php

use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

beforeEach(function () {
    config(['services.turnstile.site_key' => 'site-key', 'services.turnstile.secret_key' => 'secret-key']);
});

test('the login page gets the site key only when the check is set up', function () {
    $this->get('/login')->assertInertia(fn (Assert $page) => $page->where('turnstileSiteKey', 'site-key'));

    config(['services.turnstile.secret_key' => null]);

    $this->get('/login')->assertInertia(fn (Assert $page) => $page->where('turnstileSiteKey', null));
});

test('logging in needs the human check to pass with Cloudflare', function () {
    Http::fake([SITEVERIFY => Http::response(['success' => true])]);
    $user = User::factory()->create();

    $this->post('/login', ['login' => $user->email, 'password' => 'password'])
        ->assertSessionHasErrors('turnstile_token');
    $this->assertGuest();

    $this->post('/login', ['login' => $user->email, 'password' => 'password', 'turnstile_token' => 'good-token']);

    $this->assertAuthenticated();
    Http::assertSent(fn (Request $request) => $request->url() === SITEVERIFY
        && $request['secret'] === 'secret-key'
        && $request['response'] === 'good-token');
});

test('a token Cloudflare rejects is refused', function () {
    Http::fake([SITEVERIFY => Http::response(['success' => false, 'error-codes' => ['invalid-input-response']])]);
    $user = User::factory()->create();

    $this->post('/login', ['login' => $user->email, 'password' => 'password', 'turnstile_token' => 'bad-token'])
        ->assertSessionHasErrors('turnstile_token');

    $this->assertGuest();
});

test('the password reset form needs the human check too', function () {
    Http::fake([SITEVERIFY => Http::response(['success' => false])]);

    $this->post('/forgot-password', ['email' => 'someone@example.com', 'turnstile_token' => 'bad-token'])
        ->assertSessionHasErrors('turnstile_token');
});

test('without keys there is no check', function () {
    config(['services.turnstile.site_key' => null, 'services.turnstile.secret_key' => null]);
    Http::fake();
    $user = User::factory()->create();

    $this->post('/login', ['login' => $user->email, 'password' => 'password']);

    $this->assertAuthenticated();
    Http::assertNothingSent();
});
