<?php

use App\Enums\PullRequestLinkSource;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('requirement_pull_request', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('requirement_id')->constrained('requirements')->restrictOnDelete();
            $table->foreignId('pull_request_id')->constrained('github_pull_requests')->restrictOnDelete();
            $table->foreignId('linked_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->enum('link_source', PullRequestLinkSource::values())->default(PullRequestLinkSource::Manual->value);
            $table->timestamps();

            $table->unique(['requirement_id', 'pull_request_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('requirement_pull_request');
    }
};
