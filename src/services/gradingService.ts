import { api } from '@/lib/axios';

export interface GradingSession {
    id: number;
    teacher_id: number;
    subject_id: number;
    performance_criteria_id: number;
    title: string;
    description: string;
    status: string;
    semester: string;
    min_score: string;
    max_score: string;
    interval_score: string;
    created_at: string;
    updated_at: string;
    subject_name: string | null;
    criteria_code: string;
    criteria_description: string;
    grade_level?: string;
    class_name?: string;
    questions?: {
        question_text: string;
        correct_answer: string;
        similarity?: number;
        criteria_code?: string;
        keywords?: string[]; // Keep raw keywords if needed, but user said focus on logic_rules
        logic_rules: {
            type: string;
            logic: string;
            keywords: string[];
        }[];
    }[];
    student_answers?: {
        student_name: string;
        answers: {
            question_index: number;
            answer_text: string;
        }[];
    }[];
}

export interface CreateSessionPayload {
    teacher_id: number;
    title: string;
    description: string;
    subject_id: number;
    performance_criteria_id: number;
    semester: string;
    min_score: number;
    max_score: number;
    interval_score: number;
    questions: {
        question_text: string;
        correct_answer: string;
        keywords?: string[];
        logic_rules: {
            type: string;
            logic: string;
            keywords: string[];
        }[];
    }[];
    student_answers: {
        student_name: string;
        answers: {
            question_index: number;
            answer_text: string;
        }[];
    }[];
    class_name: string;
    grade_level: string;
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

export interface GradingSessionsResponse {
    success: boolean;
    data: GradingSession[];
    pagination: Pagination;
}

export interface CriteriaDetail {
    score: number;
    keywords: string[];
    question_id: number;
}

export interface CriteriaBreakdown {
    details: CriteriaDetail[];
}

export interface StudentResult {
    id: number;
    grading_session_id: number;
    student_name: string;
    total_score: number | string; // API returns string "130.00" but often treated as number
    normalized_score: number | string;
    final_grade: string | null;
    criteria_breakdown: CriteriaBreakdown;
    keyword_analysis: any;
    grading_duration: number | null;
    status: string;
    completed_at: string | null;
    feedback: string | null;
    teacher_notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface SessionResultsResponse {
    success: boolean;
    data: StudentResult[];
}

export interface RuleResult {
    type?: string;     // Using loose type for backward compatibility or strict 'rule_type'
    rule_type?: string; 
    logic?: string;
    logic_operator?: string;
    keywords: string[];
    matched_keywords?: string[];
    matchedKeywords?: string[]; // User reported legacy field
    passed?: boolean;
    description?: string;
    key_a?: string[]; // Legacy
    key_b?: string[]; // Legacy
    optional?: string[]; // Legacy
    ruleIndex?: number; // User reported field
    expressions?: string[]; // LLM 추천 표현
}

export interface LogicSuggestion {
    type: string;
    logic: string;
    keywords: string[];
    expressions?: string[];
}

export interface AnswerDetail {
    answer_id: number;
    question_text: string;
    correct_answer: string;
    expected_keywords: string[];
    logic_rules: RuleResult[];
    answer_text: string;
    keywords_matched: string[];
    rules_applied: RuleResult[];
    raw_score: string;
    normalized_score: string;
    feedback: string | null;
    confidence_score: string;
}

export interface StudentResultDetailData {
    student_name: string;
    summary: StudentResult;
    details: AnswerDetail[];
}

export interface StudentResultDetailResponse {
    success: boolean;
    data: StudentResultDetailData;
}

export const gradingService = {
    getGradingSessions: async (page: number = 1, limit: number = 40): Promise<GradingSessionsResponse> => {
        const response = await api.get<GradingSessionsResponse>(`/auth/grading-sessions?page=${page}&limit=${limit}`);
        return response.data;
    },

    getSessionResults: async (sessionId: number | string): Promise<StudentResult[]> => {
        const response = await api.get<SessionResultsResponse>(`/auth/grading-sessions/${sessionId}/results`);
        return response.data.data;
    },

    getStudentResultDetail: async (resultId: number | string): Promise<StudentResultDetailData> => {
        const response = await api.get<StudentResultDetailResponse>(`/auth/grading-results/${resultId}`);
        return response.data.data;
    },

    getGradingSession: async (sessionId: number | string): Promise<GradingSession> => {
        const response = await api.get<{ success: boolean; data: GradingSession }>(`/auth/grading-sessions/${sessionId}`);
        return response.data.data;
    },

    createGradingSession: async (payload: CreateSessionPayload): Promise<{ success: boolean; data: GradingSession }> => {
        const response = await api.post<{ success: boolean; data: GradingSession }>('/auth/grading-sessions', payload);
        return response.data;
    },

    updateGradingSession: async (sessionId: number | string, payload: CreateSessionPayload): Promise<{ success: boolean; data: GradingSession }> => {
        const response = await api.put<{ success: boolean; data: GradingSession }>(`/auth/grading-sessions/${sessionId}`, payload);
        return response.data;
    },

    startGrading: async (sessionId: number | string): Promise<{ success: boolean }> => {
        const response = await api.post<{ success: boolean }>(`/auth/grading-sessions/${sessionId}/grade`);
        return response.data;
    },

    deleteGradingSession: async (sessionId: number | string): Promise<{ success: boolean }> => {
        const response = await api.delete<{ success: boolean }>(`/auth/grading-sessions/${sessionId}`);
        return response.data;
    },

    updateGradingResult: async (resultId: number | string, data: { feedback?: string; teacher_notes?: string }): Promise<{ success: boolean }> => {
        const response = await api.put<{ success: boolean }>(`/auth/grading-results/${resultId}`, data);
        return response.data;
    },

    updateStudentAnswer: async (answerId: number | string, data: { normalized_score?: number; feedback?: string }): Promise<{ success: boolean }> => {
        const response = await api.put<{ success: boolean }>(`/auth/student-answers/${answerId}`, data);
        return response.data;
    },

    generateQuestionFeedback: async (answerId: number | string): Promise<{ success: boolean; data: { feedback: string } }> => {
        const response = await api.post<{ success: boolean; data: { feedback: string } }>(`/auth/student-answers/${answerId}/feedback/generate`);
        return response.data;
    },

    generateOverallFeedback: async (resultId: number | string): Promise<{ success: boolean; data: { feedback: string } }> => {
        const response = await api.post<{ success: boolean; data: { feedback: string } }>(`/auth/grading-results/${resultId}/feedback/generate`);
        return response.data;
    },

    getLogicSuggestions: async (sessionId: number | string): Promise<LogicSuggestion[][]> => {
        const response = await api.get<{ success: boolean; data: { question_id: number; suggestions: LogicSuggestion[] }[] }>(`/auth/grading-sessions/${sessionId}/logic-suggestions`);
        return response.data.data.map(item => item.suggestions);
    },

    previewLogicSuggestions: async (payload: { question_text: string; correct_answer: string; keywords?: string[] }): Promise<LogicSuggestion[]> => {
        const response = await api.post<{ success: boolean; data: LogicSuggestion[] }>(`/auth/grading-sessions/logic-suggestions`, payload);
        return response.data.data;
    }
};
