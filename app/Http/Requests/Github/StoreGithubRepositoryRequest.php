<?php

namespace App\Http\Requests\Github;

use App\Models\GithubRepository;
use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;

class StoreGithubRepositoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Project|null $project */
        $project = $this->route('project');

        return $project !== null && ($this->user()?->can('manage', [GithubRepository::class, $project]) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'github_installation_id' => ['required', 'integer', 'exists:github_installations,id'],
            'github_repository_id' => ['required', 'integer', 'min:1'],
            'owner' => ['required', 'string', 'max:150'],
            'name' => ['required', 'string', 'max:150'],
            'full_name' => ['nullable', 'string', 'max:300'],
            'html_url' => ['required', 'url', 'max:500'],
            'default_branch' => ['sometimes', 'string', 'max:100'],
            'is_private' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
