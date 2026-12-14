<?php

use App\Enums\EvidenceType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('evidences', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('requirement_update_id')->constrained('requirement_updates')->restrictOnDelete();
            $table->foreignId('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->string('original_name', 255);
            $table->string('file_path', 500);
            $table->string('disk', 50);
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('file_size');
            $table->enum('type', EvidenceType::values());
            $table->text('description')->nullable();
            $table->char('checksum', 64)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evidences');
    }
};
