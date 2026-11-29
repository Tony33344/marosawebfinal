-- Persist telephone_nr from signup metadata in handle_new_user.
-- Required once email confirmation is enabled: without a session the
-- client-side profile upsert cannot run, so the trigger must carry it.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  shipping_address jsonb;
begin
  begin
    shipping_address := (new.raw_user_meta_data->>'default_shipping_address')::jsonb;
  exception when others then
    raise log 'Error parsing shipping_address: %', SQLERRM;
    shipping_address := null;
  end;

  insert into public.profiles (
    id,
    email,
    full_name,
    username,
    avatar_url,
    website,
    updated_at,
    default_shipping_address,
    telephone_nr
  ) values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    '',
    '',
    now(),
    shipping_address,
    coalesce(new.raw_user_meta_data->>'telephone_nr', '')
  );

  return new;
exception
  when others then
    raise log 'Error in handle_new_user: %', SQLERRM;
    return new;
end;
$function$;
