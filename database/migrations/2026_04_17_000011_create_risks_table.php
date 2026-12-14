<?php

use App\Enums\RiskStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('risks', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('requirement_id')->constrained('requirements')->restrictOnDelete();
            $table->foreignId('reported_by')->constrained('users')->restrictOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->restrictOnDelete();
            $table->string('title', 200);
            $table->text('description');
            $table->tinyInteger('probability');
            $table->tinyInteger('impact');
            $table->text('mitigation_plan')->nullable();
            $table->enum('status', RiskStatus::values())->default(RiskStatus::Open->value);
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();

            $table->index(['requirement_id', 'status'], 'idx_risks_requirement_status');
        });

        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE risks ADD CONSTRAINT chk_risks_probability CHECK (probability >= 1 AND probability <= 5)');
            DB::statement('ALTER TABLE risks ADD CONSTRAINT chk_risks_impact CHECK (impact >= 1 AND impact <= 5)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('risks');
    }
};
