<?php

namespace App\Policies;

use App\Models\Evidence;
use App\Models\User;

class EvidencePolicy
{
    public function view(User $user, Evidence $evidence): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        $project = $evidence->requirementUpdate->requirement->project;

        return in_array($user->organization_id, [$project->provider_id, $project->client_id], true)
            && $user->isActiveMemberOf($project);
    }
}
