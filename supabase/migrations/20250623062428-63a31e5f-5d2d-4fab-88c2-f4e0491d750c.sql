
-- 기존 테이블들 삭제 (외래키 참조 순서를 고려하여 역순으로 삭제)
DROP TABLE IF EXISTS public.satisfaction_surveys CASCADE;
DROP TABLE IF EXISTS public.learning_resources CASCADE;
DROP TABLE IF EXISTS public.analysis_reports CASCADE;
DROP TABLE IF EXISTS public.grading_results CASCADE;
DROP TABLE IF EXISTS public.feedbacks CASCADE;
DROP TABLE IF EXISTS public.rubrics CASCADE;
DROP TABLE IF EXISTS public.student_answers CASCADE;
DROP TABLE IF EXISTS public.assignments CASCADE;
DROP TABLE IF EXISTS public.activity_metrics CASCADE;
DROP TABLE IF EXISTS public.admin_logs CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- 새로운 테이블 구조 생성

-- 1. users 테이블
CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
    grade INTEGER,
    subject TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. assignments 테이블
CREATE TABLE public.assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    grade_level INTEGER,
    subject TEXT,
    created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. submissions 테이블
CREATE TABLE public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    answer_text TEXT NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    grading_time_seconds INTEGER DEFAULT 0,
    keyword_edited BOOLEAN DEFAULT false
);

-- 4. scores 테이블
CREATE TABLE public.scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    rubric_feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. reports 테이블
CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    grade_analysis JSONB,
    subject_analysis JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. feedback_logs 테이블
CREATE TABLE public.feedback_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
    regenerate_count INTEGER DEFAULT 0,
    last_generated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 7. assignment_logs 테이블
CREATE TABLE public.assignment_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    assignment_created_count INTEGER DEFAULT 0,
    last_created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 8. admin_logs 테이블
CREATE TABLE public.admin_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    login_count INTEGER DEFAULT 0,
    last_login_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    action_type TEXT,
    action_target TEXT,
    action_detail TEXT
);

-- Row Level Security 활성화 (필요한 경우)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

-- 기본 RLS 정책 생성 (모든 테이블에 대해 인증된 사용자가 접근 가능하도록 설정)
CREATE POLICY "Enable access for authenticated users" ON public.users FOR ALL USING (true);
CREATE POLICY "Enable access for authenticated users" ON public.assignments FOR ALL USING (true);
CREATE POLICY "Enable access for authenticated users" ON public.submissions FOR ALL USING (true);
CREATE POLICY "Enable access for authenticated users" ON public.scores FOR ALL USING (true);
CREATE POLICY "Enable access for authenticated users" ON public.reports FOR ALL USING (true);
CREATE POLICY "Enable access for authenticated users" ON public.feedback_logs FOR ALL USING (true);
CREATE POLICY "Enable access for authenticated users" ON public.assignment_logs FOR ALL USING (true);
CREATE POLICY "Enable access for authenticated users" ON public.admin_logs FOR ALL USING (true);

-- 샘플 데이터 삽입
INSERT INTO public.users (name, email, role, grade, subject) VALUES
('관리자', 'admin@school.com', 'admin', NULL, NULL),
('김선생', 'teacher1@school.com', 'teacher', NULL, '수학'),
('이선생', 'teacher2@school.com', 'teacher', NULL, '과학'),
('홍길동', 'student1@school.com', 'student', 1, '수학'),
('김영희', 'student2@school.com', 'student', 1, '과학');
