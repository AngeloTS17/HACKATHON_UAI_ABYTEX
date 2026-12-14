<?php

namespace App\Http\Requests\Github;

use App\Models\GithubRepository;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SyncPullRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var GithubRepository|null $repository */
        $repository = $this->route('repository');

        return $repository !== null && ($this->user()?->can('sync', $repository) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'id' => ['required', 'integer', 'min:1'],
            'number' => ['required', 'integer', 'min:1'],
            'title' => ['required', 'string', 'max:500'],
            'body' => ['nullable', 'string'],
            'author_login' => ['required', 'string', 'max:150'],
            'github_author_id' => ['nullable', 'integer', 'min:1'],
            'head_branch' => ['required', 'string', 'max:255'],
            'base_branch' => ['required', 'string', 'max:255'],
            'head_sha' => ['nullable', 'string', 'max:64'],
            'merge_commit_sha' => ['nullable', 'string', 'max:64'],
            'html_url' => ['required', 'url', 'max:500'],
            'state' => ['required', 'string', Rule::in(['open', 'closed'])],
            'merged' => ['sometimes', 'boolean'],
            'draft' => ['sometimes', 'boolean'],
            'additions' => ['nullable', 'integer', 'min:0'],
            'deletions' => ['nullable', 'integer', 'min:0'],
            'changed_files' => ['nullable', 'integer', 'min:0'],
            'created_at' => ['required', 'date'],
            'updated_at' => ['required', 'date'],
            'merged_at' => ['nullable', 'date'],
            'closed_at' => ['nullable', 'date'],
        ];
    }
}
