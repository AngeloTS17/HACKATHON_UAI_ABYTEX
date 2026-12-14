<?php

namespace App\Http\Controllers;

use App\Http\Requests\Risks\StoreRiskRequest;
use App\Http\Requests\Risks\UpdateRiskRequest;
use App\Models\Requirement;
use App\Models\Risk;
use App\Models\User;
use App\Services\RiskService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class RiskController extends Controller
{
    public function __construct(private readonly RiskService $riskService) {}

    public function index(Request $request, Requirement $requirement): JsonResponse
    {
        Gate::authorize('viewAny', [Risk::class, $requirement]);

        $query = $requirement->risks()
            ->with(['reporter:id,name,email', 'assignee:id,name,email'])
            ->orderByDesc('created_at');

        if (is_string($request->query('status')) && $request->query('status') !== '') {
            $query->where('status', $request->query('status'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(StoreRiskRequest $request, Requirement $requirement): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $risk = $this->riskService->createRisk($requirement, $actor, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $risk], 201);
        }

        return redirect()
            ->route('requirements.show', $requirement)
            ->with('success', 'Riesgo registrado correctamente.');
    }

    public function update(UpdateRiskRequest $request, Risk $risk): JsonResponse|RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $updated = $this->riskService->updateRisk($risk, $actor, $request->validated());

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['data' => $updated]);
        }

        return back()->with('success', 'Riesgo actualizado.');
    }
}
