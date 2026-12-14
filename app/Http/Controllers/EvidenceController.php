<?php

namespace App\Http\Controllers;

use App\Models\Evidence;
use App\Services\EvidenceService;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EvidenceController extends Controller
{
    public function __construct(private readonly EvidenceService $evidenceService) {}

    public function download(Evidence $evidence): StreamedResponse
    {
        Gate::authorize('view', $evidence);

        return $this->evidenceService->download($evidence);
    }
}
