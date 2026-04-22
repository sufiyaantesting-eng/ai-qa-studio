-- Add a member_id column for user-friendly IDs
ALTER TABLE public.project_members
ADD COLUMN member_id TEXT;

-- Create a function to generate sequential member IDs per project
CREATE OR REPLACE FUNCTION public.generate_member_id()
RETURNS TRIGGER AS $$
DECLARE
  next_num INTEGER;
BEGIN
  -- Get the next number for this project
  SELECT COALESCE(MAX(
    CASE 
      WHEN member_id ~ '^MBR-[0-9]+$' 
      THEN CAST(SUBSTRING(member_id FROM 5) AS INTEGER)
      ELSE 0 
    END
  ), 0) + 1
  INTO next_num
  FROM public.project_members
  WHERE project_id = NEW.project_id;
  
  NEW.member_id := 'MBR-' || LPAD(next_num::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger to auto-generate member_id
CREATE TRIGGER generate_member_id_trigger
BEFORE INSERT ON public.project_members
FOR EACH ROW
WHEN (NEW.member_id IS NULL)
EXECUTE FUNCTION public.generate_member_id();

-- Update existing members with generated IDs
DO $$
DECLARE
  proj_id UUID;
  member_rec RECORD;
  counter INTEGER;
BEGIN
  FOR proj_id IN SELECT DISTINCT project_id FROM public.project_members LOOP
    counter := 1;
    FOR member_rec IN SELECT id FROM public.project_members WHERE project_id = proj_id ORDER BY created_at LOOP
      UPDATE public.project_members 
      SET member_id = 'MBR-' || LPAD(counter::TEXT, 4, '0')
      WHERE id = member_rec.id;
      counter := counter + 1;
    END LOOP;
  END LOOP;
END $$;