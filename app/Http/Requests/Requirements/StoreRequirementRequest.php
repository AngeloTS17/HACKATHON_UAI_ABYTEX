<?php

namespace App\Http\Requests\Requirements;

use App\Enums\RequirementPriority;
use App\Models\Project;
use App\Models\Requirement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRequirementRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Project|null $project */
        $project = $this->route('project');

        return $project !== null && ($this->user()?->can('create', [Requirement::class, $project]) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:requirement_categories,id'],
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'title' => ['required', 'string', 'max:200'],
            'description' => ['required', 'string'],
            'acceptance_criteria' => ['nullable', 'string'],
            'priority' => ['sometimes', Rule::in(RequirementPriority::values())],
            'estimated_hours' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'start_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'initial_update_description' => ['nullable', 'string'],
            'evidences' => ['sometimes', 'array', 'max:10'],
            'evidences.*' => ['file', 'max:51200'],
            'evidence_descriptions' => ['sometimes', 'array'],
            'evidence_descriptions.*' => ['nullable', 'string', 'max:500'],
        ];
    }
}
