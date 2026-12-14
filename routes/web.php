<?php

use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectMemberController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::get('roles', [RoleController::class, 'index'])->name('roles.index');

    Route::apiResource('organizations', OrganizationController::class)->only(['index', 'store', 'show', 'update']);
    Route::apiResource('users', UserController::class)->only(['index', 'store', 'show', 'update']);
    Route::apiResource('projects', ProjectController::class)->only(['index', 'store', 'show', 'update']);

    Route::get('projects/{project}/members', [ProjectMemberController::class, 'index'])->name('projects.members.index');
    Route::post('projects/{project}/members', [ProjectMemberController::class, 'store'])->name('projects.members.store');
    Route::patch('projects/{project}/members/{member}', [ProjectMemberController::class, 'update'])->name('projects.members.update');
});

require __DIR__.'/settings.php';
