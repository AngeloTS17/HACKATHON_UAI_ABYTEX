<?php

namespace App\Models;

use App\Enums\ApprovalDecision;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $requirement_id
 * @property int|null $deployment_id
 * @property int $requirement_update_id
 * @property int $reviewed_by
 * @property ApprovalDecision $decision
 * @property string|null $observations
 * @property CarbonInterface $reviewed_at
 */
class RequirementApproval extends Model
{
    public $timestamps = false;

    protected $table = 'requirement_approvals';

    /** @var list<string> */
    protected $fillable = [
        'requirement_id',
        'deployment_id',
        'requirement_update_id',
        'reviewed_by',
        'decision',
        'observations',
        'reviewed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'decision' => ApprovalDecision::class,
            'reviewed_at' => 'datetime',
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
     * @return BelongsTo<Deployment, $this>
     */
    public function deployment(): BelongsTo
    {
        return $this->belongsTo(Deployment::class, 'deployment_id');
    }

    /**
     * @return BelongsTo<RequirementUpdate, $this>
     */
    public function requirementUpdate(): BelongsTo
    {
        return $this->belongsTo(RequirementUpdate::class, 'requirement_update_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
