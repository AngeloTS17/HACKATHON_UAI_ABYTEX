<?php

namespace App\Http\Requests\Requirements;

use App\Enums\RequirementStatus;
use App\Models\Requirement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRequirementUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Requirement|null $requirement */
        $requirement = $this->route('requirement');

        return $requirement !== null && ($this->user()?->can('recordUpdate', $requirement) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'description' => ['required', 'string'],
            'new_progress' => ['required', 'integer', 'min:0', 'max:100'],
            'new_status' => ['sometimes', 'string', Rule::in(RequirementStatus::values())],
            'hours_spent' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'commit_hash' => ['nullable', 'string', 'max:64'],
            'pull_request_url' => ['nullable', 'url', 'max:500'],
            'evidences' => ['sometimes', 'array', 'max:10'],
            'evidences.*' => ['file', 'max:51200'],
            'evidence_descriptions' => ['sometimes', 'array'],
            'evidence_descriptions.*' => ['nullable', 'string', 'max:500'],
        ];
    }
}
