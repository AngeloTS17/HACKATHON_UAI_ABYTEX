<?php

namespace App\Http\Requests\Requirements;

use App\Enums\RequirementStatus;
use App\Models\Requirement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReopenRequirementRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Requirement|null $requirement */
        $requirement = $this->route('requirement');

        return $requirement !== null && ($this->user()?->can('reopen', $requirement) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $allowedTargets = array_map(
            static fn (RequirementStatus $status): string => $status->value,
            RequirementStatus::reopenTargetStatuses(),
        );

        return [
            'reason' => ['required', 'string', 'max:2000'],
            'new_status' => ['sometimes', 'string', Rule::in($allowedTargets)],
            'new_progress' => ['sometimes', 'integer', 'min:0', 'max:100'],
        ];
    }
}
