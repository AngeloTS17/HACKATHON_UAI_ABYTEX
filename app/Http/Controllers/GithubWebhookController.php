<?php

namespace App\Http\Controllers;

use App\Services\GithubWebhookService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GithubWebhookController extends Controller
{
    public function __construct(private readonly GithubWebhookService $webhookService) {}

    public function handle(Request $request): JsonResponse
    {
        $rawBody = $request->getContent();
        $signature = $request->header('X-Hub-Signature-256');

        if (! $this->webhookService->verifySignature($rawBody, is_string($signature) ? $signature : null)) {
            return response()->json(['message' => 'Firma de webhook inválida.'], 401);
        }

        $deliveryId = $request->header('X-GitHub-Delivery');
        $eventType = $request->header('X-GitHub-Event');

        if (! is_string($deliveryId) || trim($deliveryId) === '' || ! is_string($eventType) || trim($eventType) === '') {
            return response()->json(['message' => 'Encabezados de GitHub incompletos.'], 400);
        }

        $decoded = json_decode($rawBody, true);
        if (! is_array($decoded)) {
            return response()->json(['message' => 'Payload JSON inválido.'], 400);
        }

        /** @var array<string, mixed> $payload */
        $payload = $decoded;

        $result = $this->webhookService->receiveDelivery(trim($deliveryId), trim($eventType), $payload);

        if ($result['duplicate']) {
            return response()->json([
                'status' => 'duplicate',
                'delivery_id' => $result['event']->delivery_id,
            ], 200);
        }

        return response()->json([
            'status' => 'accepted',
            'delivery_id' => $result['event']->delivery_id,
        ], 202);
    }
}
