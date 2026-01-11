-- 보안 이슈 수정

-- 1. class_performance_analytics 뷰를 SECURITY DEFINER에서 일반 뷰로 변경
DROP VIEW IF EXISTS public.class_performance_analytics;

CREATE VIEW public.class_performance_analytics AS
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
WHERE c.teacher_id = auth.uid() -- RLS를 통해 교사의 학급만 보이도록
GROUP BY c.id, c.name, c.grade, c.school_name;

-- 2. search_path 수정 - 기존 함수들 업데이트
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.calculate_level_from_experience(exp_points integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN GREATEST(1, FLOOR(exp_points / 100) + 1);
END;
$$;

CREATE OR REPLACE FUNCTION public.update_student_progress()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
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
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_file_download(p_file_path text, p_assignment_id uuid, p_ip_address text DEFAULT NULL::text, p_user_agent text DEFAULT NULL::text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  download_id UUID;
BEGIN
  INSERT INTO public.file_downloads (
    file_path,
    assignment_id,
    user_id,
    ip_address,
    user_agent
  ) VALUES (
    p_file_path,
    p_assignment_id,
    auth.uid(),
    p_ip_address,
    p_user_agent
  ) RETURNING id INTO download_id;
  
  RETURN download_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() 
    AND role = 'admin'
  );
END;
$$;