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

    /**
     * Allowed functional transitions for regular progress updates.
     * Closing and reopening are handled through dedicated actions.
     *
     * @return list<self>
     */
    public function allowedNextStatuses(): array
    {
        return match ($this) {
            self::Pending => [self::Pending, self::Analysis, self::InProgress],
            self::Analysis => [self::Analysis, self::InProgress, self::Pending],
            self::InProgress => [self::InProgress, self::Analysis, self::InReview],
            self::InReview => [self::InReview, self::InProgress, self::Ready],
            self::Ready => [self::Ready, self::InProgress, self::InReview, self::Deployed],
            self::Deployed => [self::Deployed, self::InProgress, self::Validation],
            self::Validation => [self::Validation, self::InProgress, self::InReview, self::Deployed],
            self::Closed => [],
        };
    }

    public function canTransitionTo(self $next): bool
    {
        return in_array($next, $this->allowedNextStatuses(), true);
    }

    /**
     * @return list<self>
     */
    public static function reopenTargetStatuses(): array
    {
        return [
            self::Analysis,
            self::InProgress,
            self::InReview,
            self::Validation,
        ];
    }
}
