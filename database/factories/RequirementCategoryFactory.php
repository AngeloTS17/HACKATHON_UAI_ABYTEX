<?php

namespace Database\Factories;

use App\Models\RequirementCategory;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RequirementCategory>
 */
class RequirementCategoryFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->words(2, true),
            'description' => fake()->sentence(),
            'color' => fake()->hexColor(),
            'is_active' => true,
        ];
    }
}
