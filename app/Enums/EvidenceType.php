<?php

namespace App\Enums;

enum EvidenceType: string
{
    case Image = 'image';
    case Video = 'video';
    case Document = 'document';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
