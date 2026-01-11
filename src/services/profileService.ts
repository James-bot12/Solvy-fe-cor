import { api } from '@/lib/axios';

export interface ProfileData {
    id: number;
    email: string;
    name: string;
    role: string;
    school_id: number | null;
    school_name: string | null;
    remaining_tokens: number;
    end_date: string;
    subscription_active: boolean;
    subscription_name: string;
    subscription_type: string;
    created_at: string;
    updated_at: string;
}

export interface UsageLog {
    id: number;
    teacher_subscription_id: number;
    user_id: number;
    tokens_used: number;
    activity_type: string;
    details: string | null;
    created_at: string;
    teacher_email: string;
    teacher_name: string;
    subscription_name: string;
}

interface ProfileResponse {
    success: boolean;
    data: ProfileData;
}

interface UsageLogsResponse {
    success: boolean;
    data: UsageLog[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    };
}

export const profileService = {
    getProfile: async (): Promise<ProfileData> => {
        const response = await api.get<any>('/auth/profile');
        return response.data.data || response.data;
    },

    getUsageLogs: async (): Promise<UsageLog[]> => {
        const response = await api.get<UsageLogsResponse>('/auth/profile/subscriptions/usage-logs');
        return response.data.data;
    },

    updateProfile: async (name: string): Promise<void> => {
        await api.put('/auth/profile', { name });
    }
};
