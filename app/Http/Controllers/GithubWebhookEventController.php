<?php

namespace App\Http\Controllers;

use App\Enums\GithubWebhookEventStatus;
use App\Jobs\ProcessGithubWebhookEventJob;
use App\Models\GithubInstallation;
use App\Models\GithubWebhookEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class GithubWebhookEventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('manageWebhooks', GithubInstallation::class);

        $query = GithubWebhookEvent::query()
            ->with('repository:id,full_name,project_id')
            ->orderByDesc('received_at')
            ->orderByDesc('id');

        if (is_string($request->query('status')) && $request->query('status') !== '') {
            $query->where('status', $request->query('status'));
        }

        return response()->json($query->paginate(25));
    }

    public function retry(Request $request, GithubWebhookEvent $event): JsonResponse|RedirectResponse
    {
        Gate::authorize('manageWebhooks', GithubInstallation::class);

        if ($event->status !== GithubWebhookEventStatus::Failed) {
            if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                return response()->json([
                    'message' => 'Solo se pueden reintentar eventos en estado fallido.',
                ], 422);
            }

            return back()->with('error', 'Solo se pueden reintentar eventos en estado fallido.');
        }

        $event->update([
            'status' => GithubWebhookEventStatus::Pending,
            'error_message' => null,
        ]);

        ProcessGithubWebhookEventJob::dispatch($event->id);

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'message' => 'Evento reencolado para procesamiento.',
                'data' => $event->fresh(),
            ], 202);
        }

        return back()->with('success', 'Evento de webhook reencolado para procesamiento.');
    }
}
