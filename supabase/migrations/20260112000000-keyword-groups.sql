-- Add canonical/variants/grouping support for assignment keywords
ALTER TABLE public.assignment_keywords
  ADD COLUMN IF NOT EXISTS canonical TEXT,
  ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS group_id TEXT;

-- Backfill existing rows so canonical mirrors keyword
UPDATE public.assignment_keywords
SET canonical = COALESCE(canonical, keyword),
    variants = CASE
      WHEN variants IS NULL OR jsonb_typeof(variants) IS DISTINCT FROM 'array' THEN to_jsonb(ARRAY[keyword])
      ELSE variants
    END
WHERE canonical IS NULL OR variants IS NULL;

-- Helpful indexes for lookups
CREATE INDEX IF NOT EXISTS idx_assignment_keywords_canonical ON public.assignment_keywords (canonical);
CREATE INDEX IF NOT EXISTS idx_assignment_keywords_group ON public.assignment_keywords (group_id);
CREATE INDEX IF NOT EXISTS idx_assignment_keywords_assignment ON public.assignment_keywords (assignment_id);

