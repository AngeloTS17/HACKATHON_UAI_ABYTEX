import type { OrganizationSummary, Role } from './auth';

export type ProjectStatus = 'active' | 'paused' | 'completed';

export type RequirementStatus =
    | 'pending'
    | 'analysis'
    | 'in_progress'
    | 'in_review'
    | 'ready'
    | 'deployed'
    | 'validation'
    | 'closed';

export type RequirementPriority = 'low' | 'medium' | 'high' | 'critical';

export type RiskStatus = 'open' | 'monitoring' | 'mitigated' | 'accepted';

export type EvidenceType = 'image' | 'video' | 'document';

export type UserBrief = {
    id: number;
    name: string;
    email?: string;
    organization_id?: number;
    is_active?: boolean;
    roles?: Role[];
};

export type ProjectMemberItem = {
    id: number;
    project_id: number;
    user_id: number;
    added_by: number;
    joined_at: string;
    is_active: boolean;
    user: UserBrief;
    added_by_user?: UserBrief;
};

export type ProjectItem = {
    id: number;
    provider_id: number;
    client_id: number;
    name: string;
    code: string;
    description: string | null;
    repository_url: string | null;
    start_date: string | null;
    end_date: string | null;
    status: ProjectStatus;
    created_at: string;
    provider?: OrganizationSummary;
    client?: OrganizationSummary;
    requirements_count?: number;
    active_members_count?: number;
    average_progress?: number;
    project_members?: ProjectMemberItem[];
};

export type RequirementCategoryItem = {
    id: number;
    name: string;
    description: string | null;
    color: string | null;
    is_active: boolean;
};

export type EvidenceItem = {
    id: number;
    requirement_update_id: number;
    uploaded_by: number;
    original_name: string;
    mime_type: string;
    file_size: number;
    type: EvidenceType;
    description: string | null;
    created_at: string;
};

export type RequirementUpdateItem = {
    id: number;
    requirement_id: number;
    user_id: number;
    title: string;
    description: string;
    previous_progress: number;
    new_progress: number;
    previous_status: RequirementStatus;
    new_status: RequirementStatus;
    hours_spent: string | null;
    commit_hash: string | null;
    pull_request_url: string | null;
    created_at: string;
    user?: UserBrief;
    evidences?: EvidenceItem[];
    evidences_count?: number;
    requirement?: {
        id: number;
        code: string;
        title: string;
        status: RequirementStatus;
        progress: number;
    };
};

export type RiskItem = {
    id: number;
    requirement_id: number;
    reported_by: number;
    assigned_to: number | null;
    title: string;
    description: string;
    probability: number;
    impact: number;
    mitigation_plan: string | null;
    status: RiskStatus;
    resolved_at: string | null;
    created_at: string;
    updated_at: string;
    reporter?: UserBrief;
    assignee?: UserBrief | null;
};

export type RequirementItem = {
    id: number;
    project_id: number;
    category_id: number;
    created_by: number;
    assigned_to: number | null;
    code: string;
    title: string;
    description: string;
    acceptance_criteria: string | null;
    priority: RequirementPriority;
    status: RequirementStatus;
    progress: number;
    estimated_hours: string | null;
    start_date: string | null;
    due_date: string | null;
    closed_at: string | null;
    closed_by: number | null;
    closure_notes: string | null;
    created_at: string;
    updated_at: string;
    project?: {
        id: number;
        code: string;
        name: string;
        provider_id?: number;
        client_id?: number;
    };
    category?: RequirementCategoryItem;
    creator?: UserBrief;
    assignee?: UserBrief | null;
    closed_by_user?: UserBrief | null;
    updates?: RequirementUpdateItem[];
    risks?: RiskItem[];
    updates_count?: number;
    risks_count?: number;
};

export type TraceabilityRow = {
    update_id: number;
    recorded_at: string;
    project_code: string;
    project_name: string;
    requirement_code: string;
    requirement_title: string;
    category: string;
    priority: RequirementPriority;
    assignee: string;
    recorded_by: string;
    update_title: string;
    update_description: string;
    historical_previous_progress: number;
    historical_new_progress: number;
    historical_previous_status: RequirementStatus;
    historical_new_status: RequirementStatus;
    current_progress: number;
    current_status: RequirementStatus;
    hours_spent: number | null;
    evidences_count: number;
    open_risks_count: number;
};

export type DashboardData = {
    project: {
        id: number;
        code: string;
        name: string;
        status: ProjectStatus;
    };
    summary: {
        total_requirements: number;
        assigned_requirements: number;
        completed_progress_requirements: number;
        closed_requirements: number;
        average_progress: number;
    };
    requirements_by_status: Record<RequirementStatus, number>;
    requirements_by_priority: Record<RequirementPriority, number>;
    risks: {
        total: number;
        by_status: Record<RiskStatus, number>;
        by_severity: {
            low: number;
            moderate: number;
            high: number;
            critical: number;
        };
        active_heatmap: Record<string, number>;
    };
    recent_updates: RequirementUpdateItem[];
    generated_at: string;
};

export type AuditLogItem = {
    id: number;
    user_id: number | null;
    project_id: number | null;
    auditable_type: string;
    auditable_id: number;
    event: string;
    old_values: Record<string, unknown> | null;
    new_values: Record<string, unknown> | null;
    ip_address: string | null;
    created_at: string;
    user?: UserBrief | null;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export type GithubPullRequestState = 'open' | 'closed' | 'merged';
export type GithubInstallationStatus = 'active' | 'suspended' | 'revoked';
export type GithubWebhookEventStatus =
    | 'pending'
    | 'processed'
    | 'failed'
    | 'ignored';

export type GithubInstallationItem = {
    id: number;
    organization_id: number;
    github_installation_id: number;
    github_account_id: number;
    account_login: string;
    account_type: string;
    status: GithubInstallationStatus;
    last_synced_at: string | null;
    created_at: string;
    repositories_count?: number;
    organization?: OrganizationSummary;
    connected_by?: UserBrief;
};

export type GithubRepositoryItem = {
    id: number;
    project_id: number;
    github_installation_id: number;
    github_repository_id: number;
    owner: string;
    name: string;
    full_name: string;
    html_url: string;
    default_branch: string;
    is_private: boolean;
    is_active: boolean;
    last_synced_at: string | null;
    pull_requests_count?: number;
    project?: { id: number; code: string; name: string };
    installation?: {
        id: number;
        account_login: string;
        status: GithubInstallationStatus;
    };
};

export type GithubPullRequestItem = {
    id: number;
    repository_id?: number;
    repository_name?: string;
    repository_full_name?: string;
    github_pr_id?: number;
    number: number;
    title: string;
    body?: string | null;
    author_login?: string;
    head_branch?: string;
    base_branch?: string;
    head_sha?: string | null;
    merge_commit_sha?: string | null;
    html_url?: string;
    state: GithubPullRequestState;
    is_draft: boolean;
    additions?: number | null;
    deletions?: number | null;
    changed_files?: number | null;
    github_created_at?: string;
    github_updated_at: string;
    merged_at: string | null;
    closed_at: string | null;
    link_source?: 'manual' | 'automatic' | null;
    requirements?: {
        id: number;
        code: string;
        title: string;
        status: RequirementStatus;
        progress: number;
    }[];
};

export type TechnicalIntegrationSummary = {
    total_prs: number;
    merged_prs: number;
    open_prs: number;
    closed_prs: number;
    percentage: number | null;
    label: string;
};

export type GithubWebhookEventItem = {
    id: number;
    delivery_id: string;
    repository_id: number | null;
    event_type: string;
    action: string | null;
    status: GithubWebhookEventStatus;
    attempts: number;
    error_message: string | null;
    received_at: string;
    processed_at: string | null;
    repository?: { id: number; full_name: string; project_id: number } | null;
};
