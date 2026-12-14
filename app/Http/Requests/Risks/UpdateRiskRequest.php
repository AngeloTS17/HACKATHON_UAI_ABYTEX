<?php

namespace App\Http\Requests\Risks;

use App\Enums\RiskStatus;
use App\Models\Risk;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRiskRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Risk|null $risk */
        $risk = $this->route('risk');

        return $risk !== null && ($this->user()?->can('update', $risk) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'assigned_to' => ['nullable', 'integer', 'exists:users,id'],
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'description' => ['sometimes', 'required', 'string'],
            'probability' => ['sometimes', 'required', 'integer', 'min:1', 'max:5'],
            'impact' => ['sometimes', 'required', 'integer', 'min:1', 'max:5'],
            'mitigation_plan' => ['nullable', 'string'],
            'status' => ['sometimes', 'required', Rule::in(RiskStatus::values())],
        ];
    }
}
