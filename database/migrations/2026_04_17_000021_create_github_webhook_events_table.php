<?php

use App\Enums\GithubWebhookEventStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('github_webhook_events', function (Blueprint $table): void {
            $table->id();
            $table->string('delivery_id', 100)->unique();
            $table->foreignId('repository_id')->nullable()->constrained('github_repositories')->restrictOnDelete();
            $table->string('event_type', 100);
            $table->string('action', 100)->nullable();
            $table->json('payload');
            $table->enum('status', GithubWebhookEventStatus::values())->default(GithubWebhookEventStatus::Pending->value);
            $table->integer('attempts')->default(0);
            $table->text('error_message')->nullable();
            $table->timestamp('received_at')->useCurrent();
            $table->timestamp('processed_at')->nullable();

            $table->index(['status', 'received_at'], 'idx_github_events_status_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('github_webhook_events');
    }
};
