<?php

namespace App\Http\Controllers;

use App\Http\Requests\Organizations\StoreOrganizationRequest;
use App\Http\Requests\Organizations\UpdateOrganizationRequest;
use App\Models\Organization;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class OrganizationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Organization::class);

        $query = Organization::query()->orderBy('name');

        if (is_string($request->query('type')) && $request->query('type') !== '') {
            $query->where('type', $request->query('type'));
        }

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreOrganizationRequest $request): JsonResponse|RedirectResponse
    {
        $organization = Organization::query()->create($request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $organization], 201);
        }

        return redirect()
            ->route('admin.organizations.index')
            ->with('success', "Organización {$organization->name} creada correctamente.");
    }

    public function show(Organization $organization): JsonResponse
    {
        Gate::authorize('view', $organization);

        return response()->json(['data' => $organization]);
    }

    public function update(UpdateOrganizationRequest $request, Organization $organization): JsonResponse|RedirectResponse
    {
        $organization->update($request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $organization->fresh()]);
        }

        return back()->with('success', "Organización {$organization->name} actualizada.");
    }
}
