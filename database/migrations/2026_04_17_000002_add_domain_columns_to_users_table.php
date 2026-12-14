<?php

use App\Enums\OrganizationType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->unsignedBigInteger('organization_id')->nullable()->after('id');
            $table->string('avatar_path', 255)->nullable()->after('password');
            $table->boolean('is_active')->default(true)->after('avatar_path');
        });

        if (DB::table('users')->whereNull('organization_id')->exists()) {
            $organizationId = DB::table('organizations')
                ->where('type', OrganizationType::Provider->value)
                ->value('id');

            if ($organizationId === null) {
                $now = now();
                $organizationId = DB::table('organizations')->insertGetId([
                    'name' => 'Waytech Perú',
                    'tax_id' => null,
                    'type' => OrganizationType::Provider->value,
                    'logo_path' => null,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            DB::table('users')
                ->whereNull('organization_id')
                ->update(['organization_id' => $organizationId]);
        }

        Schema::table('users', function (Blueprint $table): void {
            $table->unsignedBigInteger('organization_id')->nullable(false)->change();
            $table->foreign('organization_id')
                ->references('id')
                ->on('organizations')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropForeign(['organization_id']);
            $table->dropColumn(['organization_id', 'avatar_path', 'is_active']);
        });
    }
};
