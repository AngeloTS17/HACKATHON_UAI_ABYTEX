<?php

namespace App\Enums;

enum PullRequestLinkSource: string
{
    case Manual = 'manual';
    case Automatic = 'automatic';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
