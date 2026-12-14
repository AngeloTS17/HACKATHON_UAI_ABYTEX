<?php

use App\Enums\RequirementPriority;
use App\Enums\RequirementStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('requirements', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->restrictOnDelete();
            $table->foreignId('category_id')->constrained('requirement_categories')->restrictOnDelete();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->restrictOnDelete();
            $table->string('code', 30)->unique();
            $table->string('title', 200);
            $table->text('description');
            $table->text('acceptance_criteria')->nullable();
            $table->enum('priority', RequirementPriority::values())->default(RequirementPriority::Medium->value);
            $table->enum('status', RequirementStatus::values())->default(RequirementStatus::Pending->value);
            $table->unsignedTinyInteger('progress')->default(0);
            $table->decimal('estimated_hours', 8, 2)->nullable();
            $table->date('start_date')->nullable();
            $table->date('due_date')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->foreignId('closed_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->text('closure_notes')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['project_id', 'status'], 'idx_requirements_project_status');
            $table->index(['project_id', 'priority'], 'idx_requirements_project_priority');
            $table->index(['project_id', 'created_at'], 'idx_requirements_project_date');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE requirements ADD CONSTRAINT chk_requirements_progress CHECK (progress >= 0 AND progress <= 100)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('requirements');
    }
};
