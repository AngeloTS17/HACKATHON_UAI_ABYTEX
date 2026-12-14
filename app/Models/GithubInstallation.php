<?php

namespace App\Models;

use App\Enums\GithubInstallationStatus;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $organization_id
 * @property int $github_installation_id
 * @property int $github_account_id
 * @property string $account_login
 * @property string $account_type
 * @property int $connected_by
 * @property GithubInstallationStatus $status
 * @property CarbonInterface|null $last_synced_at
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class GithubInstallation extends Model
{
    protected $table = 'github_installations';

    /** @var list<string> */
    protected $fillable = [
        'organization_id',
        'github_installation_id',
        'github_account_id',
        'account_login',
        'account_type',
        'connected_by',
        'status',
        'last_synced_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'github_installation_id' => 'integer',
            'github_account_id' => 'integer',
            'status' => GithubInstallationStatus::class,
            'last_synced_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'organization_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function connectedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'connected_by');
    }

    /**
     * @return HasMany<GithubRepository, $this>
     */
    public function repositories(): HasMany
    {
        return $this->hasMany(GithubRepository::class, 'github_installation_id', 'id');
    }
}
