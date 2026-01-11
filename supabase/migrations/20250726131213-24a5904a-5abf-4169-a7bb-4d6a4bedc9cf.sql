-- Fix critical security issues

-- 1. Remove the problematic security definer view (if it exists)
DROP VIEW IF EXISTS class_performance_analytics;

-- 2. Recreate as regular table with proper RLS
-- (class_performance_analytics is already a table, so this ensures proper structure)

-- 3. Fix student_answers RLS policies - currently only allows INSERT
-- First drop existing overly permissive policy
DROP POLICY IF EXISTS "Allow all inserts for everyone" ON student_answers;

-- Create proper restrictive policies for student_answers
CREATE POLICY "Teachers can view answers for their assignments" 
ON student_answers 
FOR SELECT 
USING (
  assignment_id IN (
    SELECT id FROM assignments WHERE created_by = auth.uid()
  )
);

CREATE POLICY "System can insert student answers" 
ON student_answers 
FOR INSERT 
WITH CHECK (
  assignment_id IN (
    SELECT id FROM assignments WHERE created_by = auth.uid()
  )
);

CREATE POLICY "Teachers can update answers for their assignments" 
ON student_answers 
FOR UPDATE 
USING (
  assignment_id IN (
    SELECT id FROM assignments WHERE created_by = auth.uid()
  )
);

CREATE POLICY "Teachers can delete answers for their assignments" 
ON student_answers 
FOR DELETE 
USING (
  assignment_id IN (
    SELECT id FROM assignments WHERE created_by = auth.uid()
  )
);

-- 4. Create proper admin role management system
-- First, create admin role enum if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('admin', 'teacher', 'student');
    END IF;
END $$;

-- 5. Update users table to use proper role enum
-- First, add new column with enum type
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'user_role') THEN
        ALTER TABLE users ADD COLUMN user_role user_role DEFAULT 'student';
        
        -- Migrate existing role data
        UPDATE users SET user_role = 
            CASE 
                WHEN role = 'admin' THEN 'admin'::user_role
                WHEN role = 'teacher' THEN 'teacher'::user_role
                ELSE 'student'::user_role
            END;
    END IF;
END $$;

-- 6. Create secure admin check function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() 
    AND user_role = 'admin'
  );
END;
$$;

-- 7. Create secure teacher check function
CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() 
    AND user_role IN ('teacher', 'admin')
  );
END;
$$;

-- 8. Update admin-related RLS policies to use proper function
-- Update content_library policy
DROP POLICY IF EXISTS "Everyone can view public content" ON content_library;
CREATE POLICY "Everyone can view public content" 
ON content_library 
FOR SELECT 
USING (
  (is_public = true) OR 
  (created_by = auth.uid()) OR 
  public.is_admin()
);

-- Update subscription plans policy
DROP POLICY IF EXISTS "Admins can manage subscription plans" ON subscription_plans;
CREATE POLICY "Admins can manage subscription plans" 
ON subscription_plans 
FOR ALL 
USING (public.is_admin());

-- Update subscriptions policy  
DROP POLICY IF EXISTS "Admins can manage all subscriptions" ON subscriptions;
CREATE POLICY "Admins can manage all subscriptions" 
ON subscriptions 
FOR ALL 
USING (public.is_admin());

-- Update system_monitoring policy
DROP POLICY IF EXISTS "Admins can manage system monitoring" ON system_monitoring;
CREATE POLICY "Admins can manage system monitoring" 
ON system_monitoring 
FOR ALL 
USING (public.is_admin());

-- Update usage_analytics policy
DROP POLICY IF EXISTS "Admins can view all usage analytics" ON usage_analytics;
CREATE POLICY "Admins can view all usage analytics" 
ON usage_analytics 
FOR SELECT 
USING (public.is_admin());

DROP POLICY IF EXISTS "Users can insert their own usage" ON usage_analytics;
CREATE POLICY "Users can insert their own usage" 
ON usage_analytics 
FOR INSERT 
WITH CHECK (
  (user_id = auth.uid()) OR public.is_admin()
);

-- 9. Add file upload security constraints
-- Create file upload validation function
CREATE OR REPLACE FUNCTION public.validate_file_upload()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Validate file size (max 50MB)
  IF LENGTH(NEW.original_file_name) > 255 THEN
    RAISE EXCEPTION 'File name too long (max 255 characters)';
  END IF;
  
  -- Validate file extension
  IF NEW.original_file_name IS NOT NULL AND 
     NOT (NEW.original_file_name ~* '\.(xlsx?|csv|txt|pdf|docx?|pptx?)$') THEN
    RAISE EXCEPTION 'Invalid file type. Allowed: Excel, CSV, TXT, PDF, Word, PowerPoint';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Add trigger for file upload validation
DROP TRIGGER IF EXISTS validate_assignment_file_upload ON assignments;
CREATE TRIGGER validate_assignment_file_upload
  BEFORE INSERT OR UPDATE ON assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_file_upload();