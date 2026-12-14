<?php

namespace Database\Factories;

use App\Enums\OrganizationType;
use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Organization>
 */
class OrganizationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->company(),
            'tax_id' => fake()->numerify('20#########'),
            'type' => OrganizationType::Provider,
            'logo_path' => null,
            'is_active' => true,
        ];
    }

    public function provider(): static
    {
        return $this->state(fn (): array => [
            'type' => OrganizationType::Provider,
        ]);
    }

    public function client(): static
    {
        return $this->state(fn (): array => [
            'type' => OrganizationType::Client,
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn (): array => [
            'is_active' => false,
        ]);
    }
}
