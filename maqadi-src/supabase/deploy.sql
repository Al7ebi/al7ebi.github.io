-- بعد schema.sql في مشروع Supabase (وبعد نشر الدالة push). ضع رابط مشروعك مكان PROJECT.
create extension if not exists pg_net;
create extension if not exists pg_cron;
grant select, update on public.push_conf to service_role;
grant select, delete on public.push_subs to service_role;
update public.push_conf set url = 'https://PROJECT.supabase.co/functions/v1/push' where id = 1;
select cron.schedule('maqadi-remind', '* * * * *', 'select public.maqadi_remind()');
-- أول نداء يولّد مفاتيح الإرسال داخل القاعدة:
select net.http_post(url := url, body := '{}'::jsonb, headers := jsonb_build_object('content-type', 'application/json', 'x-hook', hook)) from public.push_conf;
-- إنشاء منزل العائلة، والناتج رمز المدير:
-- select public.maqadi_create();
