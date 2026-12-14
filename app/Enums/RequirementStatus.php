<?php

namespace App\Enums;

enum RequirementStatus: string
{
    case Pending = 'pending';
    case Analysis = 'analysis';
    case InProgress = 'in_progress';
    case InReview = 'in_review';
    case Ready = 'ready';
    case Deployed = 'deployed';
    case Validation = 'validation';
    case Closed = 'closed';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
