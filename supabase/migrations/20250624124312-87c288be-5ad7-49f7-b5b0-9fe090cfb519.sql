
-- Create storage bucket for assignment files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('assignment-files', 'assignment-files', false);

-- Create storage policies for assignment files
CREATE POLICY "Users can upload assignment files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'assignment-files');

CREATE POLICY "Users can view their assignment files" ON storage.objects
  FOR SELECT USING (bucket_id = 'assignment-files');

CREATE POLICY "Users can update their assignment files" ON storage.objects
  FOR UPDATE USING (bucket_id = 'assignment-files');

CREATE POLICY "Users can delete their assignment files" ON storage.objects
  FOR DELETE USING (bucket_id = 'assignment-files');

-- Add file storage fields to assignments table
ALTER TABLE public.assignments 
ADD COLUMN original_file_path TEXT,
ADD COLUMN original_file_name TEXT,
ADD COLUMN file_uploaded_at TIMESTAMP WITH TIME ZONE;

-- Create table for storing parsed student answers
CREATE TABLE public.student_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_code TEXT NOT NULL,
  student_name TEXT,
  question_number INTEGER NOT NULL,
  answer_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for student_answers
ALTER TABLE public.student_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view student answers for their assignments" 
  ON public.student_answers FOR SELECT 
  USING (
    assignment_id IN (
      SELECT id FROM public.assignments WHERE created_by = auth.uid()
    )
  );

CREATE POLICY "Users can insert student answers for their assignments" 
  ON public.student_answers FOR INSERT 
  WITH CHECK (
    assignment_id IN (
      SELECT id FROM public.assignments WHERE created_by = auth.uid()
    )
  );

CREATE POLICY "Users can update student answers for their assignments" 
  ON public.student_answers FOR UPDATE 
  USING (
    assignment_id IN (
      SELECT id FROM public.assignments WHERE created_by = auth.uid()
    )
  );

CREATE POLICY "Users can delete student answers for their assignments" 
  ON public.student_answers FOR DELETE 
  USING (
    assignment_id IN (
      SELECT id FROM public.assignments WHERE created_by = auth.uid()
    )
  );

-- Create table for storing extracted keywords
CREATE TABLE public.assignment_keywords (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  keyword TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for assignment_keywords
ALTER TABLE public.assignment_keywords ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage keywords for their assignments" 
  ON public.assignment_keywords FOR ALL 
  USING (
    assignment_id IN (
      SELECT id FROM public.assignments WHERE created_by = auth.uid()
    )
  );
