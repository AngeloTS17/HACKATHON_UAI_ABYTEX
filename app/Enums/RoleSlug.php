<?php

namespace App\Enums;

enum RoleSlug: string
{
    case Superadmin = 'superadmin';
    case Manager = 'manager';
    case TechnicalLead = 'technical_lead';
    case Developer = 'developer';
    case Client = 'client';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
