
-- Create file_downloads table for tracking download history (if not exists)
CREATE TABLE IF NOT EXISTS public.file_downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_path TEXT NOT NULL,
  assignment_id UUID REFERENCES public.assignments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  ip_address TEXT,
  user_agent TEXT
);

-- Enable RLS on file_downloads table
ALTER TABLE public.file_downloads ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for file_downloads table (with IF NOT EXISTS equivalent)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'file_downloads' AND policyname = 'Users can view their own download history') THEN
    CREATE POLICY "Users can view their own download history" 
      ON public.file_downloads FOR SELECT 
      USING (user_id = auth.uid());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'file_downloads' AND policyname = 'Users can insert their own download records') THEN
    CREATE POLICY "Users can insert their own download records" 
      ON public.file_downloads FOR INSERT 
      WITH CHECK (user_id = auth.uid());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'file_downloads' AND policyname = 'Teachers can view downloads of their assignments') THEN
    CREATE POLICY "Teachers can view downloads of their assignments" 
      ON public.file_downloads FOR SELECT 
      USING (
        assignment_id IN (
          SELECT id FROM public.assignments WHERE created_by = auth.uid()
        )
      );
  END IF;

  -- Create assignment policies only if they don't exist
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'assignments' AND policyname = 'Users can view assignments they created') THEN
    CREATE POLICY "Users can view assignments they created" 
      ON public.assignments FOR SELECT 
      USING (created_by = auth.uid());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'assignments' AND policyname = 'Users can create assignments') THEN
    CREATE POLICY "Users can create assignments" 
      ON public.assignments FOR INSERT 
      WITH CHECK (created_by = auth.uid());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'assignments' AND policyname = 'Users can update their own assignments') THEN
    CREATE POLICY "Users can update their own assignments" 
      ON public.assignments FOR UPDATE 
      USING (created_by = auth.uid());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'assignments' AND policyname = 'Users can delete their own assignments') THEN
    CREATE POLICY "Users can delete their own assignments" 
      ON public.assignments FOR DELETE 
      USING (created_by = auth.uid());
  END IF;
END $$;

-- Create function to log file downloads
CREATE OR REPLACE FUNCTION public.log_file_download(
  p_file_path TEXT,
  p_assignment_id UUID,
  p_ip_address TEXT DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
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
