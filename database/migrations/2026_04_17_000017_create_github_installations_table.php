<?php

use App\Enums\GithubInstallationStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('github_installations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->restrictOnDelete();
            $table->unsignedBigInteger('github_installation_id')->unique();
            $table->unsignedBigInteger('github_account_id');
            $table->string('account_login', 150);
            $table->string('account_type', 30);
            $table->foreignId('connected_by')->constrained('users')->restrictOnDelete();
            $table->enum('status', GithubInstallationStatus::values())->default(GithubInstallationStatus::Active->value);
            $table->timestamp('last_synced_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('github_installations');
    }
};
