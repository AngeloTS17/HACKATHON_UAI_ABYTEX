<?php

use App\Enums\DeploymentEnvironment;
use App\Enums\DeploymentStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deployments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->restrictOnDelete();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->string('version', 50);
            $table->string('title', 200);
            $table->text('release_notes')->nullable();
            $table->enum('environment', DeploymentEnvironment::values());
            $table->enum('status', DeploymentStatus::values())->default(DeploymentStatus::Planned->value);
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('deployed_at')->nullable();
            $table->timestamps();

            $table->index(['project_id', 'deployed_at'], 'idx_deployments_project_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deployments');
    }
};
