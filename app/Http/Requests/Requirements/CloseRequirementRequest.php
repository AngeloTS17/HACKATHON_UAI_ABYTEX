<?php

namespace App\Http\Requests\Requirements;

use App\Models\Requirement;
use Illuminate\Foundation\Http\FormRequest;

class CloseRequirementRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Requirement|null $requirement */
        $requirement = $this->route('requirement');

        return $requirement !== null && ($this->user()?->can('close', $requirement) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'closure_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
