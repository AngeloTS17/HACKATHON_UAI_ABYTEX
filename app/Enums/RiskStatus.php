<?php

namespace App\Enums;

enum RiskStatus: string
{
    case Open = 'open';
    case Monitoring = 'monitoring';
    case Mitigated = 'mitigated';
    case Accepted = 'accepted';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
