<?php

namespace App\Enums;

enum DeploymentEnvironment: string
{
    case Development = 'development';
    case Staging = 'staging';
    case Production = 'production';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
