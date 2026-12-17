<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id', 'next_of_kin_name', 'next_of_kin_relationship', 'next_of_kin_phone',
    'occupation', 'technical_skills', 'has_technical_experience', 'marital_status',
    'born_again', 'born_again_on', 'baptized', 'baptized_on', 'foundation_class_on', 'wofbi_levels',
    'guarantor_name', 'guarantor_phone', 'guarantor_address', 'declared_at', 'admin_notes',
])]
#[Hidden(['admin_notes'])]
class MemberProfile extends Model
{
    /**
     * Fields a member or admin fills in on the bio data forms.
     */
    public const BIO_FIELDS = [
        'next_of_kin_name', 'next_of_kin_relationship', 'next_of_kin_phone',
        'occupation', 'technical_skills', 'has_technical_experience', 'marital_status',
        'born_again', 'born_again_on', 'baptized', 'baptized_on', 'foundation_class_on', 'wofbi_levels',
        'guarantor_name', 'guarantor_phone', 'guarantor_address',
    ];

    /**
     * Word of Faith Bible Institute courses, in the order they are taken.
     */
    public const WOFBI_LEVELS = [
        'bcc' => 'Basic Certificate Course (BCC)',
        'lcc' => 'Leadership Certificate Course (LCC)',
        'ldc' => 'Leadership Diploma Course (LDC)',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'technical_skills' => 'array',
            'has_technical_experience' => 'boolean',
            'born_again' => 'boolean',
            'born_again_on' => 'date:Y-m-d',
            'baptized' => 'boolean',
            'baptized_on' => 'date:Y-m-d',
            'foundation_class_on' => 'date:Y-m-d',
            'wofbi_levels' => 'array',
            'declared_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
