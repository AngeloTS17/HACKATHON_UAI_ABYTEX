<?php

namespace App\Http\Requests\Github;

use App\Models\Requirement;
use Illuminate\Foundation\Http\FormRequest;

class LinkRequirementPullRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Requirement|null $requirement */
        $requirement = $this->route('requirement');

        return $requirement !== null && ($this->user()?->can('update', $requirement) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'pull_request_id' => ['required', 'integer', 'exists:github_pull_requests,id'],
        ];
    }
}
