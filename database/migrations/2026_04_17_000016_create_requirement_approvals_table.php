<?php

use App\Enums\ApprovalDecision;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('requirement_approvals', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('requirement_id')->constrained('requirements')->restrictOnDelete();
            $table->foreignId('deployment_id')->nullable()->constrained('deployments')->restrictOnDelete();
            $table->foreignId('requirement_update_id')->constrained('requirement_updates')->restrictOnDelete();
            $table->foreignId('reviewed_by')->constrained('users')->restrictOnDelete();
            $table->enum('decision', ApprovalDecision::values());
            $table->text('observations')->nullable();
            $table->timestamp('reviewed_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('requirement_approvals');
    }
};
