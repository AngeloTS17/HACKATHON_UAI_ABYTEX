export type Role = {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
};

export type OrganizationSummary = {
    id: number;
    name: string;
    tax_id?: string | null;
    type: 'provider' | 'client';
    logo_path?: string | null;
    is_active: boolean;
    created_at?: string;
};

export type User = {
    id: number;
    organization_id: number;
    name: string;
    email: string;
    avatar?: string;
    avatar_path?: string | null;
    is_active: boolean;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    organization?: OrganizationSummary | null;
    roles?: Role[];
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
