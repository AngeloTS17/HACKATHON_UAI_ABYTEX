<?php

use App\Enums\GithubPullRequestState;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('github_pull_requests', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('repository_id')->constrained('github_repositories')->restrictOnDelete();
            $table->unsignedBigInteger('github_pr_id')->unique();
            $table->unsignedInteger('number');
            $table->string('title', 500);
            $table->longText('body')->nullable();
            $table->string('author_login', 150);
            $table->unsignedBigInteger('github_author_id')->nullable();
            $table->string('head_branch', 255);
            $table->string('base_branch', 255);
            $table->string('head_sha', 64)->nullable();
            $table->string('merge_commit_sha', 64)->nullable();
            $table->string('html_url', 500);
            $table->enum('state', GithubPullRequestState::values())->default(GithubPullRequestState::Open->value);
            $table->boolean('is_draft')->default(false);
            $table->integer('additions')->nullable();
            $table->integer('deletions')->nullable();
            $table->integer('changed_files')->nullable();
            $table->timestamp('github_created_at');
            $table->timestamp('github_updated_at');
            $table->timestamp('merged_at')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();

            $table->unique(['repository_id', 'number']);
            $table->index(['repository_id', 'state'], 'idx_github_pr_repository_state');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('github_pull_requests');
    }
};
