<?php

use App\Http\Controllers\AdminPageController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EvidenceController;
use App\Http\Controllers\GithubInstallationController;
use App\Http\Controllers\GithubIntegrationPageController;
use App\Http\Controllers\GithubPullRequestController;
use App\Http\Controllers\GithubRepositoryController;
use App\Http\Controllers\GithubWebhookEventController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectDashboardController;
use App\Http\Controllers\ProjectMemberController;
use App\Http\Controllers\RequirementCategoryController;
use App\Http\Controllers\RequirementController;
use App\Http\Controllers\RequirementPullRequestController;
use App\Http\Controllers\RequirementUpdateController;
use App\Http\Controllers\RiskController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\TraceabilityReportController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
    Route::get('requirement-categories', [RequirementCategoryController::class, 'index'])->name('requirement-categories.index');

    Route::apiResource('organizations', OrganizationController::class)->only(['index', 'store', 'show', 'update']);
    Route::apiResource('users', UserController::class)->only(['index', 'store', 'show', 'update']);

    Route::get('projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::get('projects/create', [ProjectController::class, 'create'])->name('projects.create');
    Route::post('projects', [ProjectController::class, 'store'])->name('projects.store');
    Route::get('projects/{project}', [ProjectController::class, 'show'])->name('projects.show');
    Route::get('projects/{project}/edit', [ProjectController::class, 'edit'])->name('projects.edit');
    Route::match(['put', 'patch'], 'projects/{project}', [ProjectController::class, 'update'])->name('projects.update');

    Route::get('projects/{project}/dashboard', [ProjectDashboardController::class, 'show'])->name('projects.dashboard');
    Route::get('projects/{project}/audit-logs', [AuditLogController::class, 'index'])->name('projects.audit-logs.index');

    Route::get('projects/{project}/members', [ProjectMemberController::class, 'index'])->name('projects.members.index');
    Route::post('projects/{project}/members', [ProjectMemberController::class, 'store'])->name('projects.members.store');
    Route::patch('projects/{project}/members/{member}', [ProjectMemberController::class, 'update'])->name('projects.members.update');

    Route::get('requirements', [RequirementController::class, 'catalog'])->name('requirements.catalog');
    Route::get('requirements/create', [RequirementController::class, 'create'])->name('requirements.create');

    Route::get('projects/{project}/requirements', [RequirementController::class, 'index'])->name('projects.requirements.index');
    Route::post('projects/{project}/requirements', [RequirementController::class, 'store'])->name('projects.requirements.store');

    Route::get('requirements/{requirement}', [RequirementController::class, 'show'])->name('requirements.show');
    Route::patch('requirements/{requirement}', [RequirementController::class, 'update'])->name('requirements.update');
    Route::delete('requirements/{requirement}', [RequirementController::class, 'destroy'])->name('requirements.destroy');
    Route::post('requirements/{requirement}/close', [RequirementController::class, 'close'])->name('requirements.close');
    Route::post('requirements/{requirement}/reopen', [RequirementController::class, 'reopen'])->name('requirements.reopen');

    Route::get('requirements/{requirement}/updates/create', [RequirementController::class, 'createUpdate'])->name('requirements.updates.create');
    Route::get('requirements/{requirement}/updates', [RequirementUpdateController::class, 'index'])->name('requirements.updates.index');
    Route::post('requirements/{requirement}/updates', [RequirementUpdateController::class, 'store'])->name('requirements.updates.store');

    Route::get('evidences/{evidence}/download', [EvidenceController::class, 'download'])->name('evidences.download');

    Route::get('requirements/{requirement}/risks/create', [RequirementController::class, 'createRisk'])->name('requirements.risks.create');
    Route::get('requirements/{requirement}/risks', [RiskController::class, 'index'])->name('requirements.risks.index');
    Route::post('requirements/{requirement}/risks', [RiskController::class, 'store'])->name('requirements.risks.store');
    Route::patch('risks/{risk}', [RiskController::class, 'update'])->name('risks.update');

    Route::get('reports/traceability', [TraceabilityReportController::class, 'index'])->name('reports.traceability.index');
    Route::get('reports/traceability/export', [TraceabilityReportController::class, 'export'])->name('reports.traceability.export');

    Route::get('github/installations', [GithubInstallationController::class, 'index'])->name('github.installations.index');
    Route::post('github/installations', [GithubInstallationController::class, 'store'])->name('github.installations.store');
    Route::get('projects/{project}/github/repositories', [GithubRepositoryController::class, 'index'])->name('projects.github.repositories.index');
    Route::post('projects/{project}/github/repositories', [GithubRepositoryController::class, 'store'])->name('projects.github.repositories.store');
    Route::patch('github/repositories/{repository}', [GithubRepositoryController::class, 'update'])->name('github.repositories.update');
    Route::get('projects/{project}/github/pull-requests', [GithubPullRequestController::class, 'index'])->name('projects.github.pull-requests.index');
    Route::post('github/repositories/{repository}/pull-requests/sync', [GithubPullRequestController::class, 'sync'])->name('github.repositories.pull-requests.sync');
    Route::get('requirements/{requirement}/pull-requests', [RequirementPullRequestController::class, 'index'])->name('requirements.pull-requests.index');
    Route::post('requirements/{requirement}/pull-requests', [RequirementPullRequestController::class, 'store'])->name('requirements.pull-requests.store');
    Route::delete('requirements/{requirement}/pull-requests/{pullRequest}', [RequirementPullRequestController::class, 'destroy'])->name('requirements.pull-requests.destroy');
    Route::get('github/webhook-events', [GithubWebhookEventController::class, 'index'])->name('github.webhook-events.index');
    Route::post('github/webhook-events/{event}/retry', [GithubWebhookEventController::class, 'retry'])->name('github.webhook-events.retry');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('organizations', [AdminPageController::class, 'organizations'])->name('organizations.index');
        Route::get('users', [AdminPageController::class, 'users'])->name('users.index');
        Route::get('roles', [AdminPageController::class, 'roles'])->name('roles.index');
        Route::get('categories', [AdminPageController::class, 'categories'])->name('categories.index');
        Route::get('audit-logs', [AdminPageController::class, 'auditLogs'])->name('audit-logs.index');
    });

    Route::get('integrations/github', [GithubIntegrationPageController::class, 'index'])->name('integrations.github.index');
});

require __DIR__.'/settings.php';
