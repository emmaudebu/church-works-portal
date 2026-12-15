<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Translation\PotentiallyTranslatedString;

/**
 * The Cloudflare "Verify you are human" check on public forms. Without keys
 * (on a developer's machine or in tests) there is nothing to check.
 */
class Turnstile implements ValidationRule
{
    public const FIELD = 'turnstile_token';

    private const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

    public static function enabled(): bool
    {
        return filled(config('services.turnstile.site_key')) && filled(config('services.turnstile.secret_key'));
    }

    /**
     * The rules for a form's check, empty when it is switched off.
     *
     * @return array<string, array<int, mixed>>
     */
    public static function rules(): array
    {
        return self::enabled() ? [self::FIELD => ['required', 'string', new self]] : [];
    }

    /**
     * Run the validation rule.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        try {
            $passed = Http::asForm()->timeout(10)->post(self::VERIFY_URL, [
                'secret' => config('services.turnstile.secret_key'),
                'response' => $value,
                'remoteip' => request()->ip(),
            ])->json('success') === true;
        } catch (ConnectionException $exception) {
            // Cloudflare being unreachable should not lock everyone out.
            Log::warning('Turnstile could not be reached: '.$exception->getMessage());

            return;
        }

        if (! $passed) {
            $fail('Please tick "Verify you are human" again, then try once more.');
        }
    }
}
