<?php

namespace App\Enums;

enum DeploymentStatus: string
{
    case Planned = 'planned';
    case Deployed = 'deployed';
    case Failed = 'failed';
    case RolledBack = 'rolled_back';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
