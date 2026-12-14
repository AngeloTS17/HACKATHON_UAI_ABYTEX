<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Enums\OrganizationType;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, mixed>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'organization_id' => ['nullable', 'integer', 'exists:organizations,id'],
        ])->validate();

        $organizationId = isset($input['organization_id']) && is_numeric($input['organization_id'])
            ? (int) $input['organization_id']
            : $this->resolveDefaultOrganizationId();

        return User::create([
            'organization_id' => $organizationId,
            'name' => (string) $input['name'],
            'email' => (string) $input['email'],
            'password' => (string) $input['password'],
            'is_active' => true,
        ]);
    }

    private function resolveDefaultOrganizationId(): int
    {
        $organization = Organization::query()
            ->where('is_active', true)
            ->orderByRaw('CASE WHEN type = ? THEN 0 ELSE 1 END', [OrganizationType::Provider->value])
            ->first();

        if ($organization !== null) {
            return $organization->id;
        }

        return Organization::query()->create([
            'name' => 'Waytech Perú',
            'type' => OrganizationType::Provider,
            'is_active' => true,
        ])->id;
    }
}
