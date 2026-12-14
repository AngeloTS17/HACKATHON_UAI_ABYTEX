<?php

namespace App\Enums;

enum OrganizationType: string
{
    case Provider = 'provider';
    case Client = 'client';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
