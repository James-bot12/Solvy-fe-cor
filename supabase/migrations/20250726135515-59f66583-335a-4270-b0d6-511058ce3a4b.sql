-- Add students table for storing student information
CREATE TABLE IF NOT EXISTS public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on students table
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- Create policies for students table
CREATE POLICY "Teachers can manage students in their classes" 
ON public.students 
FOR ALL 
USING (class_id IN (
  SELECT id FROM public.classes WHERE teacher_id = auth.uid()
));

-- Create trigger for updating timestamps
CREATE TRIGGER update_students_updated_at
BEFORE UPDATE ON public.students
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add questions table for storing assignment questions
CREATE TABLE IF NOT EXISTS public.assignment_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID REFERENCES public.assignments(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  context_text TEXT,
  question_image_url TEXT,
  max_score INTEGER DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(assignment_id, question_number)
);

-- Enable RLS on assignment_questions table
ALTER TABLE public.assignment_questions ENABLE ROW LEVEL SECURITY;

-- Create policies for assignment_questions table
CREATE POLICY "Teachers can manage questions for their assignments" 
ON public.assignment_questions 
FOR ALL 
USING (assignment_id IN (
  SELECT id FROM public.assignments WHERE created_by = auth.uid()
));

-- Create trigger for updating timestamps
CREATE TRIGGER update_assignment_questions_updated_at
BEFORE UPDATE ON public.assignment_questions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update student_answers table to reference questions table
ALTER TABLE public.student_answers 
ADD COLUMN IF NOT EXISTS question_id UUID REFERENCES public.assignment_questions(id) ON DELETE CASCADE;

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_students_class_id ON public.students(class_id);
CREATE INDEX IF NOT EXISTS idx_assignment_questions_assignment_id ON public.assignment_questions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_student_answers_question_id ON public.student_answers(question_id);