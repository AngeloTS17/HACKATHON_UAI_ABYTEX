<?php

namespace App\Models;

use Database\Factories\RequirementCategoryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $name
 * @property string|null $description
 * @property string|null $color
 * @property bool $is_active
 */
class RequirementCategory extends Model
{
    /** @use HasFactory<RequirementCategoryFactory> */
    use HasFactory;

    protected $table = 'requirement_categories';

    public $timestamps = false;

    /** @var list<string> */
    protected $fillable = [
        'name',
        'description',
        'color',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Requirement, $this>
     */
    public function requirements(): HasMany
    {
        return $this->hasMany(Requirement::class, 'category_id');
    }
}
