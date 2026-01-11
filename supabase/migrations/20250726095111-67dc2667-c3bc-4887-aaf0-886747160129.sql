-- 학급/그룹 관리를 위한 테이블
CREATE TABLE public.classes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  school_name TEXT,
  grade INTEGER,
  teacher_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 학급-학생 관계 테이블
CREATE TABLE public.class_students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(class_id, student_id)
);

-- 학생별 과제 할당 테이블
CREATE TABLE public.student_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  due_date TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'assigned' CHECK (status IN ('assigned', 'in_progress', 'submitted', 'graded')),
  UNIQUE(assignment_id, student_id)
);

-- 과제 제출 테이블 (기존 submissions 테이블과 별개)
CREATE TABLE public.assignment_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_assignment_id UUID REFERENCES public.student_assignments(id) ON DELETE CASCADE,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  content TEXT NOT NULL,
  score INTEGER,
  feedback TEXT,
  graded_at TIMESTAMP WITH TIME ZONE,
  graded_by UUID REFERENCES auth.users(id)
);

-- 학생 진도 및 게이미피케이션 데이터
CREATE TABLE public.student_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  total_assignments_completed INTEGER DEFAULT 0,
  total_experience_points INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  weekly_study_hours DECIMAL(5,2) DEFAULT 0,
  monthly_study_hours DECIMAL(5,2) DEFAULT 0,
  last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS 정책 설정
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;

-- 클래스 정책
CREATE POLICY "Teachers can manage their classes" 
ON public.classes 
FOR ALL 
USING (teacher_id = auth.uid());

CREATE POLICY "Students can view their classes" 
ON public.classes 
FOR SELECT 
USING (id IN (
  SELECT class_id FROM public.class_students WHERE student_id = auth.uid()
));

-- 학급-학생 관계 정책
CREATE POLICY "Teachers can manage their class students" 
ON public.class_students 
FOR ALL 
USING (class_id IN (
  SELECT id FROM public.classes WHERE teacher_id = auth.uid()
));

CREATE POLICY "Students can view their class memberships" 
ON public.class_students 
FOR SELECT 
USING (student_id = auth.uid());

-- 학생 과제 할당 정책
CREATE POLICY "Teachers can manage assignments for their students" 
ON public.student_assignments 
FOR ALL 
USING (assignment_id IN (
  SELECT id FROM public.assignments WHERE created_by = auth.uid()
));

CREATE POLICY "Students can view their assigned tasks" 
ON public.student_assignments 
FOR SELECT 
USING (student_id = auth.uid());

-- 과제 제출 정책
CREATE POLICY "Students can manage their submissions" 
ON public.assignment_submissions 
FOR ALL 
USING (student_assignment_id IN (
  SELECT id FROM public.student_assignments WHERE student_id = auth.uid()
));

CREATE POLICY "Teachers can view submissions for their assignments" 
ON public.assignment_submissions 
FOR SELECT 
USING (student_assignment_id IN (
  SELECT sa.id FROM public.student_assignments sa
  JOIN public.assignments a ON sa.assignment_id = a.id
  WHERE a.created_by = auth.uid()
));

-- 학생 진도 정책
CREATE POLICY "Students can view and update their own progress" 
ON public.student_progress 
FOR ALL 
USING (student_id = auth.uid());

-- 업데이트 타임스탬프 트리거 함수
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 트리거 생성
CREATE TRIGGER update_classes_updated_at
  BEFORE UPDATE ON public.classes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_student_progress_updated_at
  BEFORE UPDATE ON public.student_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 경험치 계산 함수
CREATE OR REPLACE FUNCTION public.calculate_level_from_experience(exp_points INTEGER)
RETURNS INTEGER AS $$
BEGIN
  -- 간단한 레벨 계산: 100 경험치당 1레벨
  RETURN GREATEST(1, FLOOR(exp_points / 100) + 1);
END;
$$ LANGUAGE plpgsql;

-- 학생 진도 업데이트 함수
CREATE OR REPLACE FUNCTION public.update_student_progress()
RETURNS TRIGGER AS $$
BEGIN
  -- 과제 완료시 경험치 추가 (기본 50점)
  IF NEW.status = 'graded' AND OLD.status != 'graded' THEN
    INSERT INTO public.student_progress (student_id, total_assignments_completed, total_experience_points, current_level)
    VALUES (
      NEW.student_id, 
      1, 
      50,
      public.calculate_level_from_experience(50)
    )
    ON CONFLICT (student_id) 
    DO UPDATE SET 
      total_assignments_completed = student_progress.total_assignments_completed + 1,
      total_experience_points = student_progress.total_experience_points + 50,
      current_level = public.calculate_level_from_experience(student_progress.total_experience_points + 50),
      last_activity_at = now(),
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 과제 완료시 진도 업데이트 트리거
CREATE TRIGGER update_progress_on_assignment_completion
  AFTER UPDATE ON public.student_assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_student_progress();