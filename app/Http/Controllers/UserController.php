<?php

namespace App\Http\Controllers;

use App\Http\Requests\Users\StoreUserRequest;
use App\Http\Requests\Users\UpdateUserRequest;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class UserController extends Controller
{
    public function __construct(private readonly UserService $userService) {}

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', User::class);

        /** @var User $actor */
        $actor = $request->user();

        $query = $this->userService->visibleUsersQuery($actor)->orderBy('name');

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreUserRequest $request): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $user = $this->userService->createUser($actor, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $user], 201);
        }

        return redirect()
            ->route('admin.users.index')
            ->with('success', "Usuario {$user->name} creado correctamente.");
    }

    public function show(User $user): JsonResponse
    {
        Gate::authorize('view', $user);

        return response()->json([
            'data' => $user->load(['organization:id,name,type,is_active', 'roles:id,name,slug']),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $updated = $this->userService->updateUser($actor, $user, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $updated]);
        }

        return back()->with('success', "Usuario {$updated->name} actualizado.");
    }
}
