<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('requirement_updates', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('requirement_id')->constrained('requirements')->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->string('title', 200);
            $table->text('description');
            $table->unsignedTinyInteger('previous_progress');
            $table->unsignedTinyInteger('new_progress');
            $table->string('previous_status', 30);
            $table->string('new_status', 30);
            $table->decimal('hours_spent', 8, 2)->nullable();
            $table->string('commit_hash', 64)->nullable();
            $table->string('pull_request_url', 500)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['requirement_id', 'created_at'], 'idx_updates_requirement_date');
            $table->index(['created_at'], 'idx_updates_date');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE requirement_updates ADD CONSTRAINT chk_updates_previous_progress CHECK (previous_progress >= 0 AND previous_progress <= 100)');
            DB::statement('ALTER TABLE requirement_updates ADD CONSTRAINT chk_updates_new_progress CHECK (new_progress >= 0 AND new_progress <= 100)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('requirement_updates');
    }
};
