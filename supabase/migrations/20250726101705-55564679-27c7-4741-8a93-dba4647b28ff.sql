-- Phase 3 & 4: 교사용 기능 확장 및 관리자 시스템 구현

-- assignments 테이블에 class_id 추가 (어떤 학급에 할당된 과제인지)
ALTER TABLE public.assignments 
ADD COLUMN class_id UUID REFERENCES public.classes(id);

-- 요금제 관리를 위한 테이블 생성
CREATE TABLE public.subscription_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price_monthly DECIMAL(10,2),
  price_yearly DECIMAL(10,2),
  max_students INTEGER,
  max_assignments INTEGER,
  max_storage_gb INTEGER,
  features JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 학교/기관의 구독 정보
CREATE TABLE public.subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
  start_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  end_date TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'cancelled', 'expired')),
  billing_email TEXT,
  payment_method JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 시스템 사용량 추적
CREATE TABLE public.usage_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  action_type TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  metadata JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 시스템 모니터링 로그
CREATE TABLE public.system_monitoring (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  metric_type TEXT NOT NULL, -- 'cpu_usage', 'memory_usage', 'disk_usage', 'api_response_time' 등
  metric_value DECIMAL(10,4),
  metric_unit TEXT,
  server_name TEXT,
  additional_data JSONB,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 고객 지원 티켓
CREATE TABLE public.support_tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  category TEXT, -- 'technical', 'billing', 'feature_request' 등
  assigned_to UUID, -- 관리자 ID
  resolution_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- 컨텐츠 관리 (학습 자료, 문제 은행 등)
CREATE TABLE public.content_library (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  content_type TEXT NOT NULL, -- 'problem', 'learning_material', 'template' 등
  subject TEXT,
  grade_level INTEGER,
  difficulty_level TEXT CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  content_data JSONB NOT NULL,
  tags TEXT[],
  created_by UUID,
  is_public BOOLEAN DEFAULT false,
  download_count INTEGER DEFAULT 0,
  rating DECIMAL(3,2),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 학급별 성과 분석을 위한 뷰 생성
CREATE OR REPLACE VIEW public.class_performance_analytics AS
SELECT 
  c.id as class_id,
  c.name as class_name,
  c.grade,
  c.school_name,
  COUNT(DISTINCT cs.student_id) as total_students,
  COUNT(DISTINCT sa.id) as total_assignments,
  COUNT(DISTINCT CASE WHEN sa.status = 'completed' THEN sa.id END) as completed_assignments,
  AVG(CASE WHEN asub.score IS NOT NULL THEN asub.score END) as average_score,
  COUNT(DISTINCT CASE WHEN asub.score < 60 THEN asub.id END) as failing_submissions
FROM public.classes c
LEFT JOIN public.class_students cs ON c.id = cs.class_id
LEFT JOIN public.student_assignments sa ON cs.student_id = sa.student_id
LEFT JOIN public.assignment_submissions asub ON sa.id = asub.student_assignment_id
GROUP BY c.id, c.name, c.grade, c.school_name;

-- RLS 정책 설정
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_library ENABLE ROW LEVEL SECURITY;

-- 관리자 역할 확인 함수
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() 
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- subscription_plans 정책 (관리자만 관리 가능)
CREATE POLICY "Admins can manage subscription plans" 
ON public.subscription_plans 
FOR ALL 
USING (public.is_admin());

CREATE POLICY "Everyone can view active plans" 
ON public.subscription_plans 
FOR SELECT 
USING (is_active = true);

-- subscriptions 정책
CREATE POLICY "Admins can manage all subscriptions" 
ON public.subscriptions 
FOR ALL 
USING (public.is_admin());

-- usage_analytics 정책
CREATE POLICY "Admins can view all usage analytics" 
ON public.usage_analytics 
FOR SELECT 
USING (public.is_admin());

CREATE POLICY "Users can insert their own usage" 
ON public.usage_analytics 
FOR INSERT 
WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- system_monitoring 정책 (관리자만)
CREATE POLICY "Admins can manage system monitoring" 
ON public.system_monitoring 
FOR ALL 
USING (public.is_admin());

-- support_tickets 정책
CREATE POLICY "Users can manage their own tickets" 
ON public.support_tickets 
FOR ALL 
USING (user_id = auth.uid() OR public.is_admin());

-- content_library 정책
CREATE POLICY "Everyone can view public content" 
ON public.content_library 
FOR SELECT 
USING (is_public = true OR created_by = auth.uid() OR public.is_admin());

CREATE POLICY "Users can create content" 
ON public.content_library 
FOR INSERT 
WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update their own content" 
ON public.content_library 
FOR UPDATE 
USING (created_by = auth.uid() OR public.is_admin());

-- 트리거 추가
CREATE TRIGGER update_subscription_plans_updated_at
BEFORE UPDATE ON public.subscription_plans
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at
BEFORE UPDATE ON public.subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_support_tickets_updated_at
BEFORE UPDATE ON public.support_tickets
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_content_library_updated_at
BEFORE UPDATE ON public.content_library
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 기본 구독 플랜 데이터 삽입
INSERT INTO public.subscription_plans (name, description, price_monthly, price_yearly, max_students, max_assignments, max_storage_gb, features) VALUES
('Basic', '소규모 학급용 기본 플랜', 29.99, 299.99, 30, 50, 5, '{"auto_grading": true, "basic_analytics": true, "email_support": true}'),
('Professional', '중간 규모 학교용 전문 플랜', 79.99, 799.99, 150, 200, 20, '{"auto_grading": true, "advanced_analytics": true, "priority_support": true, "custom_rubrics": true}'),
('Enterprise', '대규모 기관용 엔터프라이즈 플랜', 199.99, 1999.99, 500, 1000, 100, '{"auto_grading": true, "advanced_analytics": true, "dedicated_support": true, "custom_rubrics": true, "api_access": true, "white_label": true}');