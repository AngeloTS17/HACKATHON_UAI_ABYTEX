<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('github_repositories', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->restrictOnDelete();
            $table->foreignId('github_installation_id')->constrained('github_installations')->restrictOnDelete();
            $table->unsignedBigInteger('github_repository_id')->unique();
            $table->string('owner', 150);
            $table->string('name', 150);
            $table->string('full_name', 300);
            $table->string('html_url', 500);
            $table->string('default_branch', 100);
            $table->boolean('is_private');
            $table->boolean('is_active')->default(true);
            $table->timestamp('last_synced_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('github_repositories');
    }
};
