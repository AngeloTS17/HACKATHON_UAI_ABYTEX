<?php

namespace App\Models;

use App\Enums\OrganizationType;
use Carbon\CarbonInterface;
use Database\Factories\OrganizationFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $name
 * @property string|null $tax_id
 * @property OrganizationType $type
 * @property string|null $logo_path
 * @property bool $is_active
 * @property CarbonInterface|null $created_at
 * @property CarbonInterface|null $updated_at
 */
class Organization extends Model
{
    /** @use HasFactory<OrganizationFactory> */
    use HasFactory;

    protected $table = 'organizations';

    /** @var list<string> */
    protected $fillable = [
        'name',
        'tax_id',
        'type',
        'logo_path',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => OrganizationType::class,
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<User, $this>
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'organization_id');
    }

    /**
     * @return HasMany<Project, $this>
     */
    public function providedProjects(): HasMany
    {
        return $this->hasMany(Project::class, 'provider_id');
    }

    /**
     * @return HasMany<Project, $this>
     */
    public function clientProjects(): HasMany
    {
        return $this->hasMany(Project::class, 'client_id');
    }

    /**
     * @return HasMany<GithubInstallation, $this>
     */
    public function githubInstallations(): HasMany
    {
        return $this->hasMany(GithubInstallation::class, 'organization_id');
    }
}
