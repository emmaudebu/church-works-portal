<?php

namespace App\Http\Requests;

use App\Support\Phone;
use Illuminate\Foundation\Http\FormRequest;

abstract class MemberRequest extends FormRequest
{
    /**
     * Details that only apply after a "yes", cleared when the answer is "no".
     */
    private const FOLLOW_UPS = [
        'born_again' => 'born_again_on',
        'baptized' => 'baptized_on',
        'foundation_class_done' => 'foundation_class_on',
        'wofbi_done' => 'wofbi_levels',
        'has_technical_experience' => 'technical_skills',
    ];

    /**
     * Put phone numbers in international format before they are validated, and
     * drop dates or courses left over from a "yes" that was changed to "no".
     */
    protected function prepareForValidation(): void
    {
        foreach (['phone', 'next_of_kin_phone', 'guarantor_phone'] as $field) {
            if ($this->filled($field)) {
                $this->merge([$field => Phone::normalize((string) $this->input($field))]);
            }
        }

        foreach (self::FOLLOW_UPS as $answer => $detail) {
            if ($this->has($answer) && $this->input($answer) !== null && ! $this->boolean($answer)) {
                $this->merge([$detail => null]);
            }
        }
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.required' => 'Your email is needed so you can reset a forgotten password.',
            'phone.regex' => 'Enter a full phone number, for example 0801 234 5678.',
            'next_of_kin_phone.regex' => 'Enter a full phone number, for example 0801 234 5678.',
            'guarantor_phone.regex' => 'Enter a full phone number, for example 0801 234 5678.',
            'wofbi_levels.required_if_accepted' => 'Tick the WOFBI courses you have finished.',
            'born_again.required' => 'Please answer yes or no.',
            'baptized.required' => 'Please answer yes or no.',
            'has_technical_experience.required' => 'Please answer yes or no.',
            'declaration.accepted' => 'Please tick the declaration to confirm your details are true.',
            'socials.whatsapp.regex' => 'Enter a full phone number, for example 0801 234 5678.',
            'socials.*.regex' => 'Enter your username or a link to your page on this site.',
            'foundation_certificate.required_if_accepted' => 'Please upload your Foundation class certificate.',
            'wofbi_certificate.required_if_accepted' => 'Please upload your WOFBI certificate.',
            'foundation_certificate.mimes' => 'Upload a PDF or a photo (JPG, PNG or WebP).',
            'wofbi_certificate.mimes' => 'Upload a PDF or a photo (JPG, PNG or WebP).',
            'foundation_certificate.uploaded' => 'That file could not be uploaded. Please use a smaller one, up to 8 MB.',
            'wofbi_certificate.uploaded' => 'That file could not be uploaded. Please use a smaller one, up to 8 MB.',
        ];
    }
}
