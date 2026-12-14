<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $requirement_id
 * @property int $user_id
 * @property string $title
 * @property string $description
 * @property int $previous_progress
 * @property int $new_progress
 * @property string $previous_status
 * @property string $new_status
 * @property string|null $hours_spent
 * @property string|null $commit_hash
 * @property string|null $pull_request_url
 * @property CarbonInterface $created_at
 */
class RequirementUpdate extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'requirement_updates';

    /** @var list<string> */
    protected $fillable = [
        'requirement_id',
        'user_id',
        'title',
        'description',
        'previous_progress',
        'new_progress',
        'previous_status',
        'new_status',
        'hours_spent',
        'commit_hash',
        'pull_request_url',
        'created_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'previous_progress' => 'integer',
            'new_progress' => 'integer',
            'hours_spent' => 'decimal:2',
            'created_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Requirement, $this>
     */
    public function requirement(): BelongsTo
    {
        return $this->belongsTo(Requirement::class, 'requirement_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * @return HasMany<Evidence, $this>
     */
    public function evidences(): HasMany
    {
        return $this->hasMany(Evidence::class, 'requirement_update_id');
    }

    /**
     * @return HasMany<RequirementApproval, $this>
     */
    public function approvals(): HasMany
    {
        return $this->hasMany(RequirementApproval::class, 'requirement_update_id');
    }
}
