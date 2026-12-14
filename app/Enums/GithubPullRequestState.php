<?php

namespace App\Enums;

enum GithubPullRequestState: string
{
    case Open = 'open';
    case Closed = 'closed';
    case Merged = 'merged';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
