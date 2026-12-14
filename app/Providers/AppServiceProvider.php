<?php

namespace App\Providers;

use App\Models\Deployment;
use App\Models\Evidence;
use App\Models\GithubInstallation;
use App\Models\GithubPullRequest;
use App\Models\GithubRepository;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Requirement;
use App\Models\RequirementApproval;
use App\Models\RequirementComment;
use App\Models\RequirementUpdate;
use App\Models\Risk;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureMorphMap();
    }

    protected function configureMorphMap(): void
    {
        Relation::morphMap([
            'Organization' => Organization::class,
            'User' => User::class,
            'Project' => Project::class,
            'ProjectMember' => ProjectMember::class,
            'Requirement' => Requirement::class,
            'RequirementUpdate' => RequirementUpdate::class,
            'Evidence' => Evidence::class,
            'Risk' => Risk::class,
            'RequirementComment' => RequirementComment::class,
            'Deployment' => Deployment::class,
            'RequirementApproval' => RequirementApproval::class,
            'GithubInstallation' => GithubInstallation::class,
            'GithubRepository' => GithubRepository::class,
            'GithubPullRequest' => GithubPullRequest::class,
        ]);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
