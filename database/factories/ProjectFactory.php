<?php

namespace Database\Factories;

use App\Enums\ProjectStatus;
use App\Models\Organization;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'provider_id' => Organization::factory()->provider(),
            'client_id' => Organization::factory()->client(),
            'name' => fake()->words(3, true),
            'code' => strtoupper(fake()->unique()->lexify('PRJ????')),
            'description' => fake()->paragraph(),
            'repository_url' => null,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addMonths(6)->toDateString(),
            'status' => ProjectStatus::Active,
        ];
    }
}
