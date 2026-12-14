<?php

namespace App\Models;

use App\Enums\EvidenceType;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $requirement_update_id
 * @property int $uploaded_by
 * @property string $original_name
 * @property string $file_path
 * @property string $disk
 * @property string $mime_type
 * @property int $file_size
 * @property EvidenceType $type
 * @property string|null $description
 * @property string|null $checksum
 * @property CarbonInterface $created_at
 */
class Evidence extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'evidences';

    /** @var list<string> */
    protected $fillable = [
        'requirement_update_id',
        'uploaded_by',
        'original_name',
        'file_path',
        'disk',
        'mime_type',
        'file_size',
        'type',
        'description',
        'checksum',
        'created_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'type' => EvidenceType::class,
            'created_at' => 'datetime',
        ];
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
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
