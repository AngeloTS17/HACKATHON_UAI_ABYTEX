<?php

use App\Http\Controllers\GithubWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('webhooks/github', [GithubWebhookController::class, 'handle'])
    ->name('api.webhooks.github');
