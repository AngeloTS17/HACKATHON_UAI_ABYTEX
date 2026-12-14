<?php

namespace App\Http\Requests\Risks;

use App\Enums\RiskStatus;
use App\Models\Requirement;
use App\Models\Risk;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRiskRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Requirement|null $requirement */
        $requirement = $this->route('requirement');

        return $requirement !== null && ($this->user()?->can('create', [Risk::class, $requirement]) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'title' => ['required', 'string', 'max:200'],
            'description' => ['required', 'string'],
            'probability' => ['required', 'integer', 'min:1', 'max:5'],
            'impact' => ['required', 'integer', 'min:1', 'max:5'],
            'mitigation_plan' => ['nullable', 'string'],
            'status' => ['sometimes', Rule::in(RiskStatus::values())],
        ];
    }
}
