<?php

use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\EvidenceController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectDashboardController;
use App\Http\Controllers\ProjectMemberController;
use App\Http\Controllers\RequirementCategoryController;
use App\Http\Controllers\RequirementController;
use App\Http\Controllers\RequirementUpdateController;
use App\Http\Controllers\RiskController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\TraceabilityReportController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
    Route::get('requirement-categories', [RequirementCategoryController::class, 'index'])->name('requirement-categories.index');

    Route::apiResource('organizations', OrganizationController::class)->only(['index', 'store', 'show', 'update']);
    Route::apiResource('users', UserController::class)->only(['index', 'store', 'show', 'update']);
    Route::apiResource('projects', ProjectController::class)->only(['index', 'store', 'show', 'update']);

    Route::get('projects/{project}/dashboard', [ProjectDashboardController::class, 'show'])->name('projects.dashboard');
    Route::get('projects/{project}/audit-logs', [AuditLogController::class, 'index'])->name('projects.audit-logs.index');

    Route::get('projects/{project}/members', [ProjectMemberController::class, 'index'])->name('projects.members.index');
    Route::post('projects/{project}/members', [ProjectMemberController::class, 'store'])->name('projects.members.store');
    Route::patch('projects/{project}/members/{member}', [ProjectMemberController::class, 'update'])->name('projects.members.update');

    Route::get('projects/{project}/requirements', [RequirementController::class, 'index'])->name('projects.requirements.index');
    Route::post('projects/{project}/requirements', [RequirementController::class, 'store'])->name('projects.requirements.store');

    Route::get('requirements/{requirement}', [RequirementController::class, 'show'])->name('requirements.show');
    Route::patch('requirements/{requirement}', [RequirementController::class, 'update'])->name('requirements.update');
    Route::delete('requirements/{requirement}', [RequirementController::class, 'destroy'])->name('requirements.destroy');
    Route::post('requirements/{requirement}/close', [RequirementController::class, 'close'])->name('requirements.close');
    Route::post('requirements/{requirement}/reopen', [RequirementController::class, 'reopen'])->name('requirements.reopen');

    Route::get('requirements/{requirement}/updates', [RequirementUpdateController::class, 'index'])->name('requirements.updates.index');
    Route::post('requirements/{requirement}/updates', [RequirementUpdateController::class, 'store'])->name('requirements.updates.store');

    Route::get('evidences/{evidence}/download', [EvidenceController::class, 'download'])->name('evidences.download');

    Route::get('requirements/{requirement}/risks', [RiskController::class, 'index'])->name('requirements.risks.index');
    Route::post('requirements/{requirement}/risks', [RiskController::class, 'store'])->name('requirements.risks.store');
    Route::patch('risks/{risk}', [RiskController::class, 'update'])->name('risks.update');

    Route::get('reports/traceability', [TraceabilityReportController::class, 'index'])->name('reports.traceability.index');
    Route::get('reports/traceability/export', [TraceabilityReportController::class, 'export'])->name('reports.traceability.export');
});

require __DIR__.'/settings.php';
