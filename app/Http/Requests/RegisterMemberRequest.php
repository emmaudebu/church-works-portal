<?php

namespace App\Http\Requests;

use App\Rules\Turnstile;
use App\Support\MemberRules;
use Illuminate\Support\Arr;

class RegisterMemberRequest extends MemberRequest
{
    /**
     * Join the surname, first name and middle name into the full name, surname first.
     */
    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();

        $parts = array_map(fn (string $field) => trim((string) $this->input($field)), ['surname', 'first_name', 'middle_name']);

        if (array_filter($parts)) {
            $this->merge(['full_name' => preg_replace('/\s+/', ' ', implode(' ', array_filter($parts)))]);
        }
    }

    /**
     * Get the validation rules for one wizard step, or every step on final submit.
     *
     * @return array<string, array<mixed>>
     */
    public function rules(): array
    {
        $steps = [
            1 => [
                'surname' => ['required', 'string', 'max:80'],
                'first_name' => ['required', 'string', 'max:80'],
                'middle_name' => ['nullable', 'string', 'max:80'],
                ...MemberRules::personal(),
                'marital_status' => ['required', ...MemberRules::emergencyAndExtra()['marital_status']],
            ],
            2 => [
                ...MemberRules::department(),
                ...MemberRules::church($this->integer('department_id') ?: null),
                ...MemberRules::faith(required: true),
                'wofbi_levels' => ['required_if_accepted:wofbi_done', 'nullable', 'array'],
                ...MemberRules::certificates(required: false),
            ],
            3 => [
                ...Arr::except(MemberRules::emergencyAndExtra(), 'marital_status'),
                'has_technical_experience' => ['required', 'boolean'],
                ...MemberRules::guarantor(required: true),
            ],
        ];

        if ($this->routeIs('register.check')) {
            return $steps[$this->integer('step')] ?? [];
        }

        return [
            ...array_merge(...$steps),
            ...MemberRules::password(),
            'photo' => ['required', ...MemberRules::photo()],
            'declaration' => ['accepted'],
            ...Turnstile::rules(),
        ];
    }
}
