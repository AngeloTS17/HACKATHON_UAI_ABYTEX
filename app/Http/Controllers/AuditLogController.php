<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AuditLogController extends Controller
{
    public function index(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('viewAny', [AuditLog::class, $project]);

        $query = AuditLog::query()
            ->where('project_id', $project->id)
            ->with('user:id,name,email')
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if (is_string($request->query('auditable_type')) && $request->query('auditable_type') !== '') {
            $query->where('auditable_type', $request->query('auditable_type'));
        }

        if (is_string($request->query('event')) && $request->query('event') !== '') {
            $query->where('event', $request->query('event'));
        }

        return response()->json($query->paginate(25));
    }
}
