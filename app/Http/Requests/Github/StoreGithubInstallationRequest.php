<?php

namespace App\Http\Requests\Github;

use App\Enums\GithubInstallationStatus;
use App\Models\GithubInstallation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreGithubInstallationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', GithubInstallation::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'organization_id' => ['required', 'integer', 'exists:organizations,id'],
            'github_installation_id' => ['required', 'integer', 'min:1'],
            'github_account_id' => ['required', 'integer', 'min:1'],
            'account_login' => ['required', 'string', 'max:150'],
            'account_type' => ['required', 'string', Rule::in(['User', 'Organization'])],
            'status' => ['sometimes', Rule::in(GithubInstallationStatus::values())],
        ];
    }
}
