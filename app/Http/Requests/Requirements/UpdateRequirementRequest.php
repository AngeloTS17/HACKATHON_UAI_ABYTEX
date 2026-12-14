<?php

namespace App\Http\Requests\Requirements;

use App\Enums\RequirementPriority;
use App\Models\Requirement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRequirementRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Requirement|null $requirement */
        $requirement = $this->route('requirement');
        $user = $this->user();

        if ($requirement === null || $user === null) {
            return false;
        }

        if ($this->has('assigned_to') && ! $user->can('assign', $requirement)) {
            return false;
        }

        return $user->can('update', $requirement);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['sometimes', 'required', 'integer', 'exists:requirement_categories,id'],
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'description' => ['sometimes', 'required', 'string'],
            'acceptance_criteria' => ['nullable', 'string'],
            'priority' => ['sometimes', Rule::in(RequirementPriority::values())],
            'estimated_hours' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'start_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ];
    }
}
