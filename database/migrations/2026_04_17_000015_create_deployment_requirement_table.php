<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deployment_requirement', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('deployment_id')->constrained('deployments')->restrictOnDelete();
            $table->foreignId('requirement_id')->constrained('requirements')->restrictOnDelete();
            $table->foreignId('requirement_update_id')->nullable()->constrained('requirement_updates')->restrictOnDelete();
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['deployment_id', 'requirement_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deployment_requirement');
    }
};
