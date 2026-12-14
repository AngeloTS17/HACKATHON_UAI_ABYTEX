<?php

namespace App\Http\Controllers;

use App\Models\RequirementCategory;
use Illuminate\Http\JsonResponse;

class RequirementCategoryController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => RequirementCategory::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(),
        ]);
    }
}
