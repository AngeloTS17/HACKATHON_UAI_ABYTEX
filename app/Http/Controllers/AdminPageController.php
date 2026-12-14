<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Organization;
use App\Models\Project;
use App\Models\RequirementCategory;
use App\Models\Role;
use App\Models\User;
use App\Services\ProjectService;
use App\Services\UserService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AdminPageController extends Controller
{
    public function __construct(
        private readonly UserService $userService,
        private readonly ProjectService $projectService,
    ) {}

    public function organizations(Request $request): Response
    {
        Gate::authorize('viewAny', Organization::class);

        /** @var User $actor */
        $actor = $request->user();

        $organizations = Organization::query()
            ->withCount(['users', 'providedProjects', 'clientProjects'])
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/organizations/index', [
            'organizations' => $organizations,
            'canCreate' => $actor->can('create', Organization::class),
        ]);
    }

    public function users(Request $request): Response
    {
        Gate::authorize('viewAny', User::class);

        /** @var User $actor */
        $actor = $request->user();

        $users = $this->userService
            ->visibleUsersQuery($actor)
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        $organizations = $actor->isSuperAdmin()
            ? Organization::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'type'])
            : Organization::query()->where('id', $actor->organization_id)->get(['id', 'name', 'type']);

        $roles = Role::query()->orderBy('id')->get();

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'organizations' => $organizations,
            'roles' => $roles,
            'canCreate' => $actor->can('create', User::class),
        ]);
    }

    public function roles(): Response
    {
        $roles = Role::query()
            ->withCount('users')
            ->orderBy('id')
            ->get();

        return Inertia::render('admin/roles/index', [
            'roles' => $roles,
        ]);
    }

    public function categories(): Response
    {
        $categories = RequirementCategory::query()
            ->withCount('requirements')
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/categories/index', [
            'categories' => $categories,
        ]);
    }

    public function auditLogs(Request $request): Response
    {
        /** @var User $actor */
        $actor = $request->user();

        $projects = $this->projectService
            ->visibleProjectsQuery($actor)
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'provider_id', 'client_id'])
            ->filter(static fn (Project $project): bool => $actor->can('viewAny', [AuditLog::class, $project]))
            ->values();

        $selectedProject = is_numeric($request->query('project_id'))
            ? $projects->firstWhere('id', (int) $request->query('project_id'))
            : $projects->first();

        $logs = $selectedProject instanceof Project
            ? AuditLog::query()
                ->where('project_id', $selectedProject->id)
                ->with('user:id,name,email')
                ->when(
                    is_string($request->query('event')) && $request->query('event') !== '',
                    fn ($q) => $q->where('event', $request->query('event')),
                )
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->paginate(25)
                ->withQueryString()
            : null;

        return Inertia::render('admin/audit-logs/index', [
            'projects' => $projects,
            'selectedProjectId' => $selectedProject?->id,
            'eventFilter' => (string) $request->query('event', ''),
            'logs' => $logs,
        ]);
    }
}
