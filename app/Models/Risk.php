<?php

namespace App\Models;

use App\Enums\RiskStatus;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $requirement_id
 * @property int $reported_by
 * @property int|null $assigned_to
 * @property string $title
 * @property string $description
 * @property int $probability
 * @property int $impact
 * @property string|null $mitigation_plan
 * @property RiskStatus $status
 * @property CarbonInterface|null $resolved_at
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class Risk extends Model
{
    protected $table = 'risks';

    /** @var list<string> */
    protected $fillable = [
        'requirement_id',
        'reported_by',
        'assigned_to',
        'title',
        'description',
        'probability',
        'impact',
        'mitigation_plan',
        'status',
        'resolved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'probability' => 'integer',
            'impact' => 'integer',
            'status' => RiskStatus::class,
            'resolved_at' => 'datetime',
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
    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reported_by');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function getScoreAttribute(): int
    {
        return $this->probability * $this->impact;
    }
}
