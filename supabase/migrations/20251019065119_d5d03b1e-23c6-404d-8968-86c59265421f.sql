-- Update the handle_new_user function to include contact_number
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, hostel, room_number, contact_number)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'hostel', ''),
    COALESCE(NEW.raw_user_meta_data->>'room_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'contact_number', '')
  );
  RETURN NEW;
END;
$$;