-- خاص بـ«طلبات البيت»، بعد maqadi-src/supabase. هل الجوال ما زال مسجلاً للإشعارات؟ ومع p_send يرسل له وحده تجربة.
create or replace function public.orders_push_check(p_key text, p_endpoint text, p_send boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare h uuid; c public.push_conf;
begin
  select id into h from public.homes where p_key in (admin_key, member_key, adder_key);
  if h is null then raise exception 'bad_code'; end if;
  if not exists (select 1 from public.push_subs where home = h and endpoint = p_endpoint) then return false; end if;
  if p_send then
    select * into c from public.push_conf where id = 1;
    perform net.http_post(url := regexp_replace(c.url, '/push$', '/orders-push-test'), body := jsonb_build_object('endpoint', p_endpoint),
      headers := jsonb_build_object('content-type', 'application/json', 'x-hook', c.hook));
  end if;
  return true;
end $$;
revoke all on function public.orders_push_check(text, text, boolean) from public, authenticated;
grant execute on function public.orders_push_check(text, text, boolean) to anon;
