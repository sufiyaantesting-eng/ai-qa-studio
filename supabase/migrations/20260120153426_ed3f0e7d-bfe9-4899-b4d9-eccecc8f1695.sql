-- Create a flexible search function for finding users by partial name match
CREATE OR REPLACE FUNCTION public.search_users_by_name(_search_term text)
RETURNS TABLE(user_id uuid, username text, display_name text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.user_id, p.username, p.display_name 
  FROM public.profiles p
  WHERE 
    LOWER(p.username) LIKE '%' || LOWER(_search_term) || '%'
    OR LOWER(COALESCE(p.display_name, '')) LIKE '%' || LOWER(_search_term) || '%'
  LIMIT 10;
$$;