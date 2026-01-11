import { api } from '@/lib/axios';

export interface SubjectOption {
    key: string;
    value: string;
    code: string;
}

export interface CriteriaOption {
    id: number;
    value: string;
    code: string;
}

interface SubjectsResponse {
    success: boolean;
    data: SubjectOption[];
}

interface CriteriaResponse {
    success: boolean;
    data: CriteriaOption[];
}

export const referenceService = {
    getSubjects: async (gradeLevel: string): Promise<SubjectOption[]> => {
        const response = await api.get<SubjectsResponse>(`/public/subjects/dropdown?grade_level=${gradeLevel}`);
        return response.data.data;
    },

    getCriteria: async (subjectId: string): Promise<CriteriaOption[]> => {
        const response = await api.get<CriteriaResponse>(`/public/criteria/dropdown?subject_id=${subjectId}`);
        return response.data.data;
    },

    searchReferenceQuestions: async (data: { question_text: string; limit?: number }): Promise<{ similar_questions: any[], total_found: number }> => {
        const response = await api.post('/auth/reference-questions', data);
        return response.data.data;
    },

    generateReferenceQuestions: async (data: { criteria_id: number; question_text: string; correct_answer: string }): Promise<any> => {
        const response = await api.post('/auth/generate-reference-questions', data);
        return response.data;
    }
};
