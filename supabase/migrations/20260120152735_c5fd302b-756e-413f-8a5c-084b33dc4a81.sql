-- Update the handle_new_user function to use simple email prefix as username
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  base_username TEXT;
  final_username TEXT;
  counter INTEGER := 0;
BEGIN
  -- Use email prefix as base username
  base_username := LOWER(SPLIT_PART(NEW.email, '@', 1));
  final_username := base_username;
  
  -- Check for collisions and add number if needed
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE LOWER(username) = final_username) LOOP
    counter := counter + 1;
    final_username := base_username || counter::TEXT;
  END LOOP;
  
  INSERT INTO public.profiles (user_id, username, display_name)
  VALUES (NEW.id, final_username, SPLIT_PART(NEW.email, '@', 1));
  
  RETURN NEW;
END;
$function$;

-- Update existing profiles to use simple usernames
UPDATE public.profiles
SET username = LOWER(SPLIT_PART(
  (SELECT email FROM auth.users WHERE id = profiles.user_id),
  '@', 1
))
WHERE username LIKE '%\_%';